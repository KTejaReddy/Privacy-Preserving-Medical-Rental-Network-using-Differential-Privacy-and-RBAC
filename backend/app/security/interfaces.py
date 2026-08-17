from abc import ABC, abstractmethod
from typing import Any, Dict

class PermissionInterface(ABC):
    @abstractmethod
    def has_permission(self, role: str, resource: str, action: str) -> bool:
        pass

class EncryptionInterface(ABC):
    @abstractmethod
    def encrypt(self, data: str) -> str:
        pass

    @abstractmethod
    def decrypt(self, encrypted_data: str) -> str:
        pass

class JWTInterface(ABC):
    @abstractmethod
    def create_token(self, data: dict, expires_delta: int) -> str:
        pass
    
    @abstractmethod
    def decode_token(self, token: str) -> dict:
        pass

class RateLimitInterface(ABC):
    @abstractmethod
    async def is_rate_limited(self, identifier: str, limit: int, window: int) -> bool:
        pass
