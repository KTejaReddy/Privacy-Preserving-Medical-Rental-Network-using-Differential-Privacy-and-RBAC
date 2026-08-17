import random
from typing import Any, List

class MockDataGenerator:
    def __init__(self, seed: int = 42):
        self.seed = seed
        self._reset_rng()
        
    def _reset_rng(self):
        random.seed(self.seed)
        
    def generate_entities(self, count: int, generator_func) -> List[Any]:
        return [generator_func(i) for i in range(count)]
        
    # Domain specific mock data should be registered by modules via a provider.
    # The platform core only provides the deterministic RNG foundation.
