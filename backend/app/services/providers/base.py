from abc import ABC, abstractmethod
from typing import AsyncIterator

class AIProvider(ABC):
    name: str

    @abstractmethod
    async def chat(self, messages, temperature=0.7, max_tokens=1000, model=None) -> str:
        raise NotImplementedError

    async def stream(self, messages, temperature=0.7, max_tokens=1000, model=None) -> AsyncIterator[str]:
        yield await self.chat(messages, temperature, max_tokens, model)
