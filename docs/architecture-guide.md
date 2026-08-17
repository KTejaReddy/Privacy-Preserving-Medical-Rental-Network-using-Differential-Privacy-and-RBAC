# Architecture Guide (v1.0)

MediShare Secure is built on a highly modular, event-driven architecture, designed to act as an Enterprise Platform rather than a monolithic application.

## Core Pillars

### 1. Platform Core (v1.0 Frozen)
The bedrock of the application. It has zero knowledge of Healthcare or Privacy logic.
- **ModuleRegistry**: Handles dynamic loading of feature plugins (Healthcare, Security, Privacy, Operations).
- **EventBus**: A centralized Pub/Sub message broker facilitating loosely coupled communication between modules.

### 2. Multi-Level Access Control (MLAC)
Located in the Security Module, MLAC evaluates hierarchical roles (`Super Admin` > `Admin` > `Hospital` > `Staff`).
- Utilizes "Default Deny" logic.
- Returns `ExplainableDecision` payloads, explicitly detailing the inheritance path that permitted or denied an action.

### 3. Differential Privacy (DP) Engine
Located in the Privacy Intelligence Platform. 
- Protects statistical aggregation queries by injecting mathematically scaled symmetric noise (Laplace Mechanism).
- Governed by the `PrivacyBudgetManager` which strictly tracks global $\epsilon$ exhaustion to prevent data reconstruction attacks.

### 4. Integration Hub
Located in the Enterprise Operations Module.
- A dynamic registry of 3rd-party services (SMTP, Stripe, AI).
- Defaults to Educational Mock providers to ensure 100% uptime during demonstrations without managing API secrets.
