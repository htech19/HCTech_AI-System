import os
from openai import AsyncOpenAI
from .base import AIProvider

class GroqProvider(AIProvider):
    name = "groq"
    def __init__(self):
        key = os.getenv("GROQ_API_KEY")
        self.client = AsyncOpenAI(api_key=key, base_url="https://api.groq.com/openai/v1") if key else None
        self.default_model = os.getenv("GROQ_MODEL", "llama-3.1-8b-instant")

    async def chat(self, messages, temperature=0.7, max_tokens=1000, model=None):
        if not self.client: raise ValueError("Groq não configurado. Adicione GROQ_API_KEY no .env")
        r = await self.client.chat.completions.create(model=model or self.default_model, messages=messages, temperature=temperature, max_tokens=max_tokens)
        return r.choices[0].message.content or ""

    async def stream(self, messages, temperature=0.7, max_tokens=1000, model=None):
        if not self.client: raise ValueError("Groq não configurado")
        stream = await self.client.chat.completions.create(model=model or self.default_model, messages=messages, temperature=temperature, max_tokens=max_tokens, stream=True)
        async for chunk in stream:
            text = chunk.choices[0].delta.content
            if text: yield text
