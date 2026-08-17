import math
import random
from typing import Tuple

from app.core.config import settings


def add_laplace_noise(value: float, epsilon: float, sensitivity: float = 1.0) -> float:
    if epsilon <= 0:
        return value
    scale = sensitivity / epsilon
    noise = random.gauss(0, scale * math.sqrt(2))
    return value + noise


def calculate_privacy_budget(epsilon: float, delta: float) -> float:
    if epsilon <= 0 or delta <= 0:
        return 0.0
    return 1.0 / (epsilon * math.log(1.0 / delta)) if delta < 1.0 else 0.0


def validate_epsilon(epsilon: float) -> float:
    if epsilon <= 0:
        return settings.PRIVACY_DEFAULT_EPSILON
    if epsilon > 100:
        return 100.0
    return epsilon


def laplace_mechanism(value: float, epsilon: float, sensitivity: float = 1.0) -> float:
    validated_eps = validate_epsilon(epsilon)
    return add_laplace_noise(value, validated_eps, sensitivity)


def compute_noisy_stats(original_value: float, epsilon: float, sensitivity: float = 1.0) -> Tuple[float, float, float]:
    noisy = laplace_mechanism(original_value, epsilon, sensitivity)
    budget = calculate_privacy_budget(epsilon, settings.PRIVACY_DEFAULT_DELTA)
    return noisy, epsilon, budget


def get_noisy_value(original: float, epsilon: float) -> dict:
    noisy, eps_used, budget = compute_noisy_stats(original, epsilon)
    return {
        "original": round(original, 2),
        "noisy": round(noisy, 2),
        "epsilon_used": round(eps_used, 4),
        "privacy_budget": round(budget, 6),
    }
