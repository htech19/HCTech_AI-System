import os
from openai import AsyncOpenAI
from .base import AIProvider

class OpenRouterProvider(AIProvider):
    name = "openrouter"
    def __init__(self):
        key = os.getenv("OPENROUTER_API_KEY")
        self.client = AsyncOpenAI(api_key=key, base_url="https://openrouter.ai/api/v1") if key else None
        self.default_model = os.getenv("OPENROUTER_MODEL", "meta-llama/llama-3.3-70b-instruct:free")

    async def chat(self, messages, temperature=0.7, max_tokens=1000, model=None):
        if not self.client: raise ValueError("OpenRouter não configurado. Adicione OPENROUTER_API_KEY no .env")
        r = await self.client.chat.completions.create(model=model or self.default_model, messages=messages, temperature=temperature, max_tokens=max_tokens)
        return r.choices[0].message.content or ""

    async def stream(self, messages, temperature=0.7, max_tokens=1000, model=None):
        if not self.client: raise ValueError("OpenRouter não configurado")
        stream = await self.client.chat.completions.create(model=model or self.default_model, messages=messages, temperature=temperature, max_tokens=max_tokens, stream=True)
        async for chunk in stream:
            text = chunk.choices[0].delta.content
            if text: yield text
