"""API de OmniRoute - Roteamento multicanal de mensagens para agentes IA.
HC Tech AI System v2.1 - Roteamento de WhatsApp, Facebook, Instagram, Google Maps, Email
"""
from datetime import datetime
from typing import Optional, List
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import select
from loguru import logger

from app.database import (
    AsyncSessionLocal,
    Agent,
    OmniRouteRule,
    Conversation,
)
from app.services.ai_service import ai_service

router = APIRouter(prefix="/api/omniroute", tags=["OmniRoute"])


# ============================================================
# MODELOS PYDANTIC
# ============================================================

class OmniRouteRuleCreate(BaseModel):
    name: str
    channel: str  # whatsapp, facebook, instagram, google_maps, email
    condition_type: str  # keyword, sender, time, priority, all
    condition_value: str = ""
    target_agent_id: str
    priority: int = 1
    auto_reply: bool = False
    auto_reply_template: Optional[str] = None


class OmniRouteRuleUpdate(BaseModel):
    name: Optional[str] = None
    channel: Optional[str] = None
    condition_type: Optional[str] = None
    condition_value: Optional[str] = None
    target_agent_id: Optional[str] = None
    priority: Optional[int] = None
    auto_reply: Optional[bool] = None
    auto_reply_template: Optional[str] = None
    is_active: Optional[bool] = None


class OmniRouteRuleResponse(BaseModel):
    id: int
    name: str
    channel: str
    condition_type: str
    condition_value: str
    target_agent_id: str
    priority: int
    auto_reply: bool
    auto_reply_template: Optional[str]
    is_active: bool
    created_at: datetime
    updated_at: datetime


class MessageRouteRequest(BaseModel):
    channel: str
    sender: str
    content: str
    metadata: Optional[dict] = {}


class MessageRouteResponse(BaseModel):
    routed_to: str
    agent_name: str
    response: Optional[str] = None
    rule_applied: Optional[dict] = None


# ============================================================
# ENDPOINTS - REGRAS DE ROTEAMENTO
# ============================================================

@router.get("/rules", response_model=List[OmniRouteRuleResponse])
async def list_rules(
    channel: Optional[str] = Query(None, description="Filtrar por canal (whatsapp, facebook, instagram, google_maps, email)"),
    active_only: bool = Query(True, description="Apenas regras ativas"),
):
    """Listar todas as regras de roteamento OmniRoute."""
    async with AsyncSessionLocal() as session:
        stmt = select(OmniRouteRule).order_by(OmniRouteRule.priority.asc(), OmniRouteRule.created_at.asc())
        if active_only:
            stmt = stmt.where(OmniRouteRule.is_active == True)
        if channel:
            stmt = stmt.where(OmniRouteRule.channel == channel)
        result = await session.execute(stmt)
        rules = result.scalars().all()
    return [
        OmniRouteRuleResponse(
            id=r.id, name=r.name, channel=r.channel, condition_type=r.condition_type,
            condition_value=r.condition_value, target_agent_id=r.target_agent_id,
            priority=r.priority, auto_reply=r.auto_reply,
            auto_reply_template=r.auto_reply_template, is_active=r.is_active,
            created_at=r.created_at, updated_at=r.updated_at,
        )
        for r in rules
    ]


@router.post("/rules", response_model=OmniRouteRuleResponse)
async def create_rule(data: OmniRouteRuleCreate):
    """Criar uma nova regra de roteamento OmniRoute."""
    async with AsyncSessionLocal() as session:
        # Verificar se o agente destino existe
        result = await session.execute(select(Agent).where(Agent.id == data.target_agent_id))
        agent = result.scalar_one_or_none()
        if not agent:
            raise HTTPException(status_code=404, detail=f"Agente '{data.target_agent_id}' não encontrado")

        rule = OmniRouteRule(
            name=data.name,
            channel=data.channel,
            condition_type=data.condition_type,
            condition_value=data.condition_value,
            target_agent_id=data.target_agent_id,
            priority=data.priority,
            auto_reply=data.auto_reply,
            auto_reply_template=data.auto_reply_template,
        )
        session.add(rule)
        await session.commit()
        await session.refresh(rule)
    return OmniRouteRuleResponse(
        id=rule.id, name=rule.name, channel=rule.channel, condition_type=rule.condition_type,
        condition_value=rule.condition_value, target_agent_id=rule.target_agent_id,
        priority=rule.priority, auto_reply=rule.auto_reply,
        auto_reply_template=rule.auto_reply_template, is_active=rule.is_active,
        created_at=rule.created_at, updated_at=rule.updated_at,
    )


@router.patch("/rules/{rule_id}", response_model=OmniRouteRuleResponse)
async def update_rule(rule_id: int, data: OmniRouteRuleUpdate):
    """Atualizar uma regra de roteamento existente."""
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(OmniRouteRule).where(OmniRouteRule.id == rule_id))
        rule = result.scalar_one_or_none()
        if not rule:
            raise HTTPException(status_code=404, detail="Regra não encontrada")

        if data.name is not None:
            rule.name = data.name
        if data.channel is not None:
            rule.channel = data.channel
        if data.condition_type is not None:
            rule.condition_type = data.condition_type
        if data.condition_value is not None:
            rule.condition_value = data.condition_value
        if data.target_agent_id is not None:
            # Verificar se o agente destino existe
            result_agent = await session.execute(select(Agent).where(Agent.id == data.target_agent_id))
            agent = result_agent.scalar_one_or_none()
            if not agent:
                raise HTTPException(status_code=404, detail=f"Agente '{data.target_agent_id}' não encontrado")
            rule.target_agent_id = data.target_agent_id
        if data.priority is not None:
            rule.priority = data.priority
        if data.auto_reply is not None:
            rule.auto_reply = data.auto_reply
        if data.auto_reply_template is not None:
            rule.auto_reply_template = data.auto_reply_template
        if data.is_active is not None:
            rule.is_active = data.is_active
        rule.updated_at = datetime.utcnow()
        await session.commit()
        await session.refresh(rule)
    return OmniRouteRuleResponse(
        id=rule.id, name=rule.name, channel=rule.channel, condition_type=rule.condition_type,
        condition_value=rule.condition_value, target_agent_id=rule.target_agent_id,
        priority=rule.priority, auto_reply=rule.auto_reply,
        auto_reply_template=rule.auto_reply_template, is_active=rule.is_active,
        created_at=rule.created_at, updated_at=rule.updated_at,
    )


@router.delete("/rules/{rule_id}")
async def delete_rule(rule_id: int):
    """Excluir uma regra de roteamento."""
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(OmniRouteRule).where(OmniRouteRule.id == rule_id))
        rule = result.scalar_one_or_none()
        if not rule:
            raise HTTPException(status_code=404, detail="Regra não encontrada")
        await session.delete(rule)
        await session.commit()
    return {"message": "Regra excluída com sucesso"}


# ============================================================
# ENDPOINT DE ROTEAMENTO DE MENSAGEM
# ============================================================

@router.post("/route", response_model=MessageRouteResponse)
async def route_message(req: MessageRouteRequest):
    """Rotear uma mensagem recebida para o agente apropriado com base nas regras OmniRoute."""
    async with AsyncSessionLocal() as session:
        # Buscar todas as regras ativas do canal, ordenadas por prioridade
        result = await session.execute(
            select(OmniRouteRule)
            .where(OmniRouteRule.channel == req.channel)
            .where(OmniRouteRule.is_active == True)
            .order_by(OmniRouteRule.priority.asc(), OmniRouteRule.created_at.asc())
        )
        rules = result.scalars().all()

        matched_rule = None
        for rule in rules:
            if _matches_condition(rule, req):
                matched_rule = rule
                break

        if not matched_rule:
            return MessageRouteResponse(
                routed_to="nenhum",
                agent_name="Sem regra",
                response=None,
                rule_applied=None,
            )

        # Buscar o agente destino
        result_agent = await session.execute(
            select(Agent).where(Agent.id == matched_rule.target_agent_id)
        )
        agent = result_agent.scalar_one_or_none()
        if not agent:
            raise HTTPException(status_code=404, detail=f"Agente destino '{matched_rule.target_agent_id}' não encontrado")

        response_text = None
        if matched_rule.auto_reply and matched_rule.auto_reply_template:
            # Gerar resposta automática usando o template e IA
            try:
                response_text = await ai_service.chat(
                    messages=[{"role": "user", "content": req.content}],
                    provider=agent.ai_provider or "ollama",
                    system_prompt=agent.system_prompt,
                    model=agent.model,
                    stream=False,
                )
            except Exception as e:
                logger.error(f"Erro ao gerar resposta automática OmniRoute: {e}")
                response_text = matched_rule.auto_reply_template

        # Salvar conversa no banco
        session.add(Conversation(
            agent_id=matched_rule.target_agent_id,
            role="user",
            content=req.content,
            ai_provider=agent.ai_provider or "ollama",
            created_at=datetime.utcnow(),
        ))
        if response_text:
            session.add(Conversation(
                agent_id=matched_rule.target_agent_id,
                role="assistant",
                content=response_text,
                ai_provider=agent.ai_provider or "ollama",
                created_at=datetime.utcnow(),
            ))
        await session.commit()

        return MessageRouteResponse(
            routed_to=matched_rule.target_agent_id,
            agent_name=agent.name,
            response=response_text,
            rule_applied={
                "id": matched_rule.id,
                "name": matched_rule.name,
                "condition_type": matched_rule.condition_type,
                "channel": matched_rule.channel,
            },
        )


def _matches_condition(rule: OmniRouteRule, req: MessageRouteRequest) -> bool:
    """Verificar se uma mensagem corresponde à condição de uma regra."""
    ctype = rule.condition_type.lower()
    cvalue = (rule.condition_value or "").strip().lower()

    if ctype == "all":
        return True

    if ctype == "keyword":
        if not cvalue:
            return False
        return cvalue in req.content.lower()

    if ctype == "sender":
        if not cvalue:
            return False
        return cvalue in req.sender.lower()

    if ctype == "priority":
        # Qualquer mensagem com prioridade (não implementado no payload ainda)
        return bool(cvalue)

    if ctype == "time":
        # Condição baseada em horário - pode ser expandida
        return True

    return False


# ============================================================
# ENDPOINTS DE STATUS E CANAIS
# ============================================================

@router.get("/channels")
async def list_channels():
    """Listar canais suportados pelo OmniRoute."""
    return {
        "channels": [
            {
                "id": "whatsapp",
                "name": "WhatsApp",
                "icon": "💬",
                "description": "Mensagens do WhatsApp Business",
            },
            {
                "id": "facebook",
                "name": "Facebook",
                "icon": "📘",
                "description": "Comentários e mensagens do Facebook",
            },
            {
                "id": "instagram",
                "name": "Instagram",
                "icon": "📸",
                "description": "DMs e comentários do Instagram",
            },
            {
                "id": "google_maps",
                "name": "Google Maps",
                "icon": "📍",
                "description": "Avaliações e perguntas do Google Maps",
            },
            {
                "id": "email",
                "name": "Email",
                "icon": "✉️",
                "description": "Emails de clientes e fornecedores",
            },
        ],
        "condition_types": [
            {"id": "all", "label": "Todas as mensagens"},
            {"id": "keyword", "label": "Por palavra-chave"},
            {"id": "sender", "label": "Por remetente"},
            {"id": "priority", "label": "Por prioridade"},
            {"id": "time", "label": "Por horário"},
        ],
    }


@router.get("/test")
async def test_route(
    channel: str = Query("whatsapp"),
    sender: str = Query("cliente@exemplo.com"),
    content: str = Query("Preciso consertar tela iPhone"),
):
    """Endpoint de teste para simular roteamento de mensagem."""
    req = MessageRouteRequest(
        channel=channel,
        sender=sender,
        content=content,
    )
    return await route_message(req)
