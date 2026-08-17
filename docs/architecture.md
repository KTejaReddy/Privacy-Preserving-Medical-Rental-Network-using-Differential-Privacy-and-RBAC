# MediShare Secure Architecture

This document describes the overarching software architecture for the MediShare Secure platform.

## 1. Clean Architecture

The platform follows Clean Architecture principles, ensuring that business logic is completely isolated from UI, frameworks, and external services.

```mermaid
graph TD
    UI[Frontend / UI Layer] --> API[FastAPI Controllers / Routing]
    API --> UseCases[Use Cases / Business Logic]
    UseCases --> Entities[Domain Entities / Models]
    
    UseCases -.-> Interfaces[Repository / Provider Interfaces]
    DBAdapter[Database Adapters] -.-> Interfaces
    ExternalAdapter[External API Adapters] -.-> Interfaces
    
    style Entities fill:#4caf50,stroke:#388e3c,stroke-width:2px,color:#fff
    style UseCases fill:#2196f3,stroke:#1976d2,stroke-width:2px,color:#fff
    style API fill:#ff9800,stroke:#f57c00,stroke-width:2px,color:#fff
    style UI fill:#9c27b0,stroke:#7b1fa2,stroke-width:2px,color:#fff
```

## 2. Feature-Based Architecture

Both frontend and backend are organized by features rather than purely by technical layers.

```mermaid
graph LR
    subgraph Frontend[Frontend Features]
        F_Dash[Dashboard]
        F_Equip[Equipment]
        F_Rent[Rentals]
        F_Priv[Differential Privacy]
    end
    
    subgraph Backend[Backend Modules]
        B_Dash[Analytics API]
        B_Equip[Equipment Service]
        B_Rent[Rental Workflow]
        B_Priv[Privacy Engine]
    end
    
    F_Dash --> B_Dash
    F_Equip --> B_Equip
    F_Rent --> B_Rent
    F_Priv --> B_Priv
```

## 3. Dependency Flow & State Management

**Frontend Dependency Flow:**
- Components depend on Hooks.
- Hooks depend on Services (API clients) and Stores (Global State).
- Services depend on the generic HTTP client (Axios) configured with environment variables.

```mermaid
graph TD
    Component[React Component] --> Hook[Custom Hook]
    Hook --> Store[Zustand/Context Store]
    Hook --> Query[TanStack Query]
    Query --> APIClient[Axios API Client]
    APIClient --> Backend[Backend Server]
```

## 4. Security Architecture (MLAC & RBAC)

The application enforces Multi-Level Access Control.

```mermaid
sequenceDiagram
    participant User
    participant Router as Frontend Router
    participant API as Backend API
    participant AuthZ as Permission Engine
    
    User->>Router: Access Protected Route
    Router->>AuthZ: Check Current Role Permissions
    alt Permitted
        Router->>API: Fetch Data (Include Role Header)
        API->>AuthZ: Validate Role against Route config
        AuthZ-->>API: Authorized
        API-->>Router: 200 OK + Data
        Router-->>User: Render Page
    else Denied
        AuthZ-->>Router: Unauthorized
        Router-->>User: Redirect to Access Denied
    end
```

## 5. Differential Privacy Architecture

The Differential Privacy Engine ensures analytical queries do not expose raw user data.

```mermaid
graph TD
    RawData[(Raw Database)]
    Query[Analytics Query]
    DPEngine[Differential Privacy Engine]
    BudgetManager[Privacy Budget Manager]
    Noise[Laplace Noise Generator]
    Result[Anonymized Data]
    
    Query --> DPEngine
    DPEngine --> RawData
    RawData --> DPEngine
    DPEngine <--> BudgetManager
    BudgetManager --> Noise
    Noise --> DPEngine
    DPEngine --> Result
```

## 6. Integration and Configuration Layers

All external integrations are defined as interfaces (Providers) in the domain layer and implemented in the adapters layer. 

- **Auth Provider**: Mock Auth (Demo Switcher) or OAuth.
- **Storage Provider**: Local Filesystem or AWS S3.
- **Database Provider**: SQLite, Postgres, or MongoDB.
- **Configuration**: `config` directories handle loading `.env` securely.
