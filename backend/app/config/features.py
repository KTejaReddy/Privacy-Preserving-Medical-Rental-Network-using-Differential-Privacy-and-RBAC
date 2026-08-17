from pydantic import BaseModel

class FeatureFlags(BaseModel):
    enable_differential_privacy: bool = True
    enable_audit_logs: bool = True
    enable_notifications: bool = False
    enable_ai: bool = False
    enable_payments: bool = False
    enable_maps: bool = False
    enable_mock_data: bool = True
    enable_analytics: bool = True

feature_flags = FeatureFlags()

def is_feature_enabled(flag_name: str) -> bool:
    return getattr(feature_flags, flag_name, False)
