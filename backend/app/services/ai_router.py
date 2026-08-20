"""Provider router: local-first, low-cost fallback, premium last."""
import os
from .providers.groq_provider import GroqProvider
from .providers.openrouter_provider import OpenRouterProvider

class AIRouter:
    def __init__(self):
        self.providers = {}
        if os.getenv("OLLAMA_API_URL", ""): self.providers["ollama"] = None
        self.providers["groq"] = GroqProvider()
        self.providers["openrouter"] = OpenRouterProvider()
        self.default = os.getenv("DEFAULT_AI_PROVIDER", "ollama")
        self.fallbacks = [x.strip() for x in os.getenv("AI_FALLBACK_PROVIDERS", "groq,openrouter").split(",") if x.strip()]

    def status(self):
        return {"default": self.default, "fallbacks": self.fallbacks, "providers": {k: (v is not None and getattr(v, "client", None) is not None) if v else True for k, v in self.providers.items()}}

ai_router = AIRouter()
