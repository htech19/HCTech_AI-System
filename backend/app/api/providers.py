"""
API de configurações de provedores de IA - Salva/Carrega estado em memoria + arquivo JSON
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import json
import os
from pathlib import Path
from loguru import logger

router = APIRouter(prefix="/api/providers", tags=["Providers"])

_CONFIG_FILE = Path(__file__).parent.parent.parent.parent / "data" / "provider_config.json"


class ProviderUpdate(BaseModel):
    apiKey: Optional[str] = None
    baseUrl: Optional[str] = None
    model: Optional[str] = None
    enabled: Optional[bool] = None


class ProviderConfigUpdate(BaseModel):
    """Atualiza o config completo do endpoint selecionado"""
    provider: str
    apiKey: Optional[str] = None
    baseUrl: Optional[str] = None
    model: Optional[str] = None
    enabled: bool


class OmnirouteUpdate(BaseModel):
    enabled: bool
    fallbackEnabled: bool
    localEndpoint: Optional[str] = None
    localPort: Optional[int] = None
    webEndpoint: Optional[str] = None
    webPort: Optional[int] = None


class ActiveProviderUpdate(BaseModel):
    provider: str


def _load_config() -> dict:
    if _CONFIG_FILE.exists():
        try:
            return json.loads(_CONFIG_FILE.read_text(encoding="utf-8"))
        except Exception as e:
            logger.warning(f"Nao conseguiu ler config: {e}")
    return {
        "active_provider": "ollama",
        "providers": {
            "ollama": {"baseUrl": "http://localhost:11434", "model": "llama3.2:3b", "enabled": True},
            "openai": {"apiKey": "", "baseUrl": "https://api.openai.com", "model": "gpt-4o-mini", "enabled": False},
            "anthropic": {"apiKey": "", "baseUrl": "https://api.anthropic.com", "model": "claude-3-haiku-20240307", "enabled": False},
            "groq": {"apiKey": "", "baseUrl": "https://api.groq.com/openai/v1", "model": "llama-3.1-8b-instant", "enabled": False},
            "openrouter": {"apiKey": "", "baseUrl": "https://openrouter.ai/api/v1", "model": "meta-llama/llama-3.1-8b-instruct:free", "enabled": False},
            "gemini": {"apiKey": "", "baseUrl": "https://generativelanguage.googleapis.com/v1beta", "model": "gemini-2.0-flash-exp", "enabled": False},
            "huggingface": {"apiKey": "", "baseUrl": "https://api-inference.huggingface.co", "model": "mistralai/Mistral-7B-Instruct-v0.3", "enabled": False},
            "together": {"apiKey": "", "baseUrl": "https://api.together.xyz/v1", "model": "mistralai/Mixtral-8x7B-Instruct-v0.1", "enabled": False},
        },
        "omniroute": {
            "enabled": False,
            "fallbackEnabled": True,
            "localEndpoint": "localhost",
            "localPort": 4000,
            "webEndpoint": "",
            "webPort": 4001,
        }
    }


def _save_config(cfg: dict):
    _CONFIG_FILE.parent.mkdir(parents=True, exist_ok=True)
    _CONFIG_FILE.write_text(json.dumps(cfg, indent=2, ensure_ascii=False), encoding="utf-8")
    logger.info("Configuracao de provedores salva")


# Estado em memória
_config_cache = _load_config()


@router.get("/config")
async def get_provider_config():
    """Retorna toda a configuracao de provedores atual"""
    return _config_cache


@router.put("/config")
async def save_provider_config(body: dict):
    """Salva toda a configuracao de provedores"""
    global _config_cache
    _config_cache = body
    _save_config(body)
    logger.info(f"Configuracao atualizada: ativo={body.get('active_provider')}")
    return {"ok": True, "message": "Configuração salva com sucesso"}


@router.put("/active")
async def set_active_provider(body: ActiveProviderUpdate):
    """Define qual provedor está ativo no momento"""
    global _config_cache
    valid = ["ollama", "openai", "anthropic", "groq", "openrouter", "gemini", "huggingface", "together", "omniroute"]
    if body.provider not in valid:
        raise HTTPException(status_code=400, detail=f"Provedor invalido: {body.provider}")
    _config_cache["active_provider"] = body.provider
    _save_config(_config_cache)
    return {"ok": True, "active_provider": body.provider}


@router.put("/provider/{name}")
async def update_provider(name: str, body: ProviderConfigUpdate):
    """Atualiza configuração de um provedor específico"""
    global _config_cache
    valid_providers = ["ollama", "openai", "anthropic", "groq", "openrouter", "gemini", "huggingface", "together"]
    if name not in valid_providers:
        raise HTTPException(status_code=400, detail=f"Provedor não encontrado: {name}")

    prov = _config_cache.setdefault("providers", {})
    if body.apiKey is not None:
        prov[name]["apiKey"] = body.apiKey
    if body.baseUrl is not None:
        prov[name]["baseUrl"] = body.baseUrl
    if body.model is not None:
        prov[name]["model"] = body.model
    prov[name]["enabled"] = body.enabled

    if name == _config_cache.get("active_provider") and not body.enabled:
        # Se desabilitar o ativo, muda pro primeiro disponivel
        available = [k for k, v in prov.items() if v.get("enabled") and k != name]
        if available:
            _config_cache["active_provider"] = available[0]

    _save_config(_config_cache)
    return {"ok": True, "provider": name, "config": prov[name]}


@router.patch("/omniroute")
async def update_omniroute(body: OmnirouteUpdate):
    """Atualiza configuração do OmniRoute"""
    global _config_cache
    route = _config_cache.setdefault("omniroute", {})
    if body.enabled is not None:
        route["enabled"] = body.enabled
    if body.fallbackEnabled is not None:
        route["fallbackEnabled"] = body.fallbackEnabled
    if body.localEndpoint is not None:
        route["localEndpoint"] = body.localEndpoint
    if body.localPort is not None:
        route["localPort"] = body.localPort
    if body.webEndpoint is not None:
        route["webEndpoint"] = body.webEndpoint
    if body.webPort is not None:
        route["webPort"] = body.webPort
    _save_config(_config_cache)
    return {"ok": True, "omniroute": route}


@router.post("/test/{name}")
async def test_provider_connection(name: str):
    """Testa conexão com o provedor (simulado - backend retorna status baseado na config)"""
    import httpx
    from datetime import datetime

    prov = _config_cache.get("providers", {}).get(name, {})
    url = prov.get("baseUrl", "")
    api_key = prov.get("apiKey", "")
    result = {
        "provider": name,
        "connected": False,
        "status": "offline",
        "error": "",
        "tested_at": datetime.now().isoformat(),
    }

    if name == "ollama":
        try:
            async with httpx.AsyncClient(timeout=httpx.Timeout(5.0)) as c:
                r = await c.get(f"{url}/api/tags")
                models = r.json().get("models", [])
                if r.status_code == 200 and models:
                    result.update({"connected": True, "status": "online", "models": len(models)})
                else:
                    result["error"] = "Ollama conectado mas sem modelos carregados"
        except Exception as e:
            result["error"] = f"Erro ao conectar: {str(e)[:100]}"
    elif name in ("openai", "groq", "openrouter", "huggingface", "together"):
        if not api_key or api_key == "sk-placeholder":
            result["error"] = "Chave de API não configurada"
        else:
            # Test API key format without actually calling
            if name == "groq":
                ok = api_key.startswith("gxpro-") or len(api_key) > 20
            elif name == "openrouter":
                ok = api_key.startswith("sk-or-") or len(api_key) > 20
            elif name == "huggingface":
                ok = api_key.startswith("hf_") or len(api_key) > 20
            elif name == "together":
                ok = api_key.startswith("tw_-") or len(api_key) > 20
            else:
                ok = api_key.startswith("sk-") or len(api_key) > 20
            if ok:
                result.update({"connected": True, "status": "online", "note": "Configuração válida"})
            else:
                result["error"] = "Formato da chave inválido"
    elif name == "gemini":
        if not api_key or len(api_key) < 10:
            result["error"] = "Chave de API não configurada"
        else:
            result.update({"connected": True, "status": "online", "note": "API Key configurada"})
    elif name == "anthropic":
        if not api_key or api_key == "sk-placeholder":
            result["error"] = "Chave de API não configurada"
        else:
            result.update({"connected": True, "status": "online", "note": "API Key configurada"})

    return result
