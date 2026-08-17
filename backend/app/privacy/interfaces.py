from abc import ABC, abstractmethod
from typing import Any, List, Dict

class PrivacyBudgetManager(ABC):
    @abstractmethod
    def consume_budget(self, amount: float) -> bool:
        pass
        
    @abstractmethod
    def get_remaining_budget(self) -> float:
        pass

class NoiseGenerator(ABC):
    @abstractmethod
    def add_laplace_noise(self, value: float, sensitivity: float, epsilon: float) -> float:
        pass
        
    @abstractmethod
    def add_laplace_noise_vector(self, values: List[float], sensitivity: float, epsilon: float) -> List[float]:
        pass

class PrivacyPipeline(ABC):
    @abstractmethod
    def process_analytics_query(self, query: str, raw_data: Any, epsilon: float) -> Any:
        pass
