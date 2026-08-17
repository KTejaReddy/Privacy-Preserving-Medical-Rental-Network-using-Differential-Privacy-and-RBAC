# Enterprise Security Architecture

This document outlines the security architecture for the MediShare Enterprise platform, acting as the foundation for the Differential Privacy capabilities introduced in Phase 5.

## 1. Multi-Level Access Control (MLAC)

The Platform Core implements an advanced Multi-Level Access Control (MLAC) engine via the `PermissionProvider.tsx`.

### Core Capabilities
- **Hierarchical Roles**: Permissions cascade down the hierarchy. `Super Admin` inherits all permissions. `Admin` inherits `Hospital` and `Vendor` permissions.
- **Explainable Decisions**: The MLAC engine does not just return a boolean. It returns an `ExplainableDecision` containing:
  - `allowed`: Boolean decision.
  - `reason`: English justification (e.g., "Permission inherited from Admin").
  - `matchedRole`: The role in the hierarchy that granted the permission.
- **Default Deny**: Any request lacking a direct or inherited policy match is explicitly denied and triggers an audit event (`SECURITY_PERMISSION_DENIED`).

### Security Simulator
The Security Center module provides an interactive `MLACSimulatorPage` allowing Administrators and Auditors to trace and debug permission evaluation paths dynamically without altering live data.

## 2. Data Classification Engine

All entities and UI forms are tagged with a `PrivacyLevel`. This acts as metadata guiding the eventual Differential Privacy Engine and MLAC matrices.

- **Public**: Safe for exposure.
- **Internal**: Protected by basic AuthZ.
- **Confidential**: Sensitive business data (e.g., Contracts, Billing).
- **Sensitive Medical**: Strict PHI (Protected Health Information) requiring elevated MLAC auditing (e.g., Patient Names, Diagnoses).
- **Encrypted**: Data utilizing the `EncryptionService` at rest.
- **Differential Privacy Protected**: Analytics fields requiring epsilon noise addition prior to querying.

UI Components use the `ClassificationBadge` to make privacy boundaries highly visible to the operator.

## 3. Encryption Framework

The `EncryptionService.ts` abstracts cryptography.
- **IEncryptionProvider**: An interface for implementing actual KMS (Key Management Services) or AES-256-GCM algorithms.
- **MockAESProvider**: Currently active, simulating asynchronous encryption/decryption latency and returning `ENC[...]` wrapped strings for testing.

## 4. Audit Center

The `AuditService.ts` is the immutable ledger of the platform.
- Every event is tagged with a `RiskScore` (0.0 to 10.0) and a `CorrelationId`.
- **High-Risk Events**: MLAC denies (`SECURITY_PERMISSION_DENIED`) and Encryption Failures (`SECURITY_ENCRYPTION_FAILURE`) are automatically injected into the Audit stream with high risk scores.
- The `AuditCenterPage` exposes this timeline to authorized Auditors, featuring real-time tracking and threat analysis.

## 5. Threat Model Mitigation

| Threat | Mitigation |
| :--- | :--- |
| **Privilege Escalation** | MLAC engine evaluates against a strictly defined hierarchy. `Default Deny` prevents implicit access. |
| **Data Exfiltration** | Data Classification Engine tags Sensitive Medical records. High-volume reads trigger High-Risk Audit events. |
| **Audit Tampering** | The `AuditService` acts as an append-only singleton stream designed for export to cold storage (SIEM). |
| **Unauthorized Role Assignment** | Security Modules are strictly gated behind `Admin` and `Auditor` base permissions via `ModuleRegistry`. |

---
*Frozen at Phase 4.*
