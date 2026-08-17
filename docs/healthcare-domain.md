# Healthcare Domain Architecture

This document defines the comprehensive domain model, business rules, lifecycles, and privacy classifications for the Healthcare Module, designed as a production-quality enterprise SaaS ecosystem.

## 1. Domain Entities & Relationships (ERD)

```mermaid
erDiagram
    HOSPITAL ||--o{ DEPARTMENT : "contains"
    HOSPITAL ||--o{ STAFF : "employs"
    DEPARTMENT ||--o{ PATIENT : "manages"
    
    VENDOR ||--o{ VENDOR_BRANCH : "operates"
    VENDOR ||--o{ EQUIPMENT_MODEL : "supplies"
    VENDOR_BRANCH ||--o{ WAREHOUSE : "owns"
    
    EQUIPMENT_CATEGORY ||--o{ EQUIPMENT_MODEL : "categorizes"
    EQUIPMENT_MODEL ||--o{ EQUIPMENT : "defines"
    
    WAREHOUSE ||--o{ INVENTORY_ITEM : "stores"
    INVENTORY_ITEM ||--|| EQUIPMENT : "represents"
    
    EQUIPMENT ||--o{ MAINTENANCE_RECORD : "undergoes"
    MAINTENANCE_SCHEDULE ||--o{ MAINTENANCE_RECORD : "generates"
    EQUIPMENT ||--o{ MAINTENANCE_SCHEDULE : "has"
    
    PATIENT ||--o{ PRESCRIPTION : "receives"
    PRESCRIPTION ||--o{ RENTAL : "authorizes"
    
    EQUIPMENT ||--o{ RENTAL : "fulfilled by"
    RENTAL ||--o{ RENTAL_EXTENSION : "extended by"
    
    RENTAL ||--o{ DELIVERY : "requires"
    RENTAL ||--o{ PICKUP : "requires"
    RENTAL ||--o{ INSPECTION : "undergoes"
    INSPECTION ||--o{ DAMAGE_REPORT : "may generate"
    
    RENTAL ||--o{ INVOICE : "bills"
    INVOICE ||--o{ PAYMENT : "paid via"
    
    STAFF ||--o{ RENTAL : "approves/manages"
```

## 2. Core Entities

### Equipment & Inventory
- **Equipment Category**: High-level classification (e.g., Mobility, Respiratory).
- **Equipment Model**: Specific make/model (e.g., ResMed AirSense 10).
- **Equipment**: Physical serialized asset.
- **Inventory Item**: The current stock representation of Equipment in a specific Warehouse.

### Vendor & Sourcing
- **Vendor**: Medical supplier company.
- **Vendor Branch**: Regional office.
- **Warehouse**: Storage facility for inventory.

### Care Providers & Patients
- **Hospital**: Medical institution.
- **Department**: Ward or specialty unit (e.g., ICU, Cardiology).
- **Staff**: Doctors, nurses, administrators.
- **Patient**: End user of the equipment.
- **Prescription**: Medical authorization requiring specific equipment models.

### Lifecycle & Operations
- **Rental**: Contract linking Patient, Equipment, and Timeframe.
- **Reservation**: Hold on inventory before rental activation.
- **Rental Extension**: Request to prolong an active rental.
- **Maintenance Schedule**: Preventative maintenance timelines.
- **Maintenance Record**: Log of repairs or routine servicing.
- **Delivery / Pickup**: Logistics tracking.
- **Inspection**: Quality control post-pickup.
- **Damage Report**: Details of equipment failure or abuse.

## 3. State Machines

### Equipment Lifecycle
`Available` ➔ `Reserved` ➔ `Rented` ➔ `In Maintenance` ➔ `Available`
*Alternate transitions:* `Rented` ➔ `Damaged` ➔ `In Maintenance` ➔ `Available` (or `Retired`)

### Rental Lifecycle
`Draft` ➔ `Reserved` ➔ `Approved` ➔ `Delivered` ➔ `Active`
*From Active:* ➔ `Extension Requested` ➔ `Extended` (returns to Active)
*End of Life:* ➔ `Return Scheduled` ➔ `Returned` ➔ `Completed`
*Exceptions:* ➔ `Cancelled`

### Patient Lifecycle
`Active` ➔ `Inactive` (post-treatment) ➔ `Archived` (retention policy met)
*Exceptions:* ➔ `Blocked` (compliance issues)

### Vendor Lifecycle
`Pending` ➔ `Verified` ➔ `Inactive`
*Exceptions:* ➔ `Suspended` (quality breaches)

### Maintenance Lifecycle
`Scheduled` ➔ `In Progress` ➔ `Completed`
*Exceptions:* ➔ `Failed`, `Cancelled`

## 4. Business Rules

1. **Equipment Availability**: Equipment cannot be rented or reserved if its state is `In Maintenance`, `Damaged`, or `Retired`.
2. **Damaged Re-entry**: Damaged equipment cannot transition to `Available` without a completed `Maintenance Record` passing inspection.
3. **Vendor Verification**: Only `Verified` vendors can supply inventory or approve rentals.
4. **Reservation Expiry**: `Reserved` rentals expire automatically after 48 hours without approval.
5. **Extension Limits**: `Rental Extensions` cannot exceed the configuration limit (e.g., 3 extensions max) without Supervisor override.
6. **Maintenance Compliance**: Equipment must automatically transition to `In Maintenance` if the `Maintenance Schedule` date is passed, regardless of availability.
7. **Prescription Requirement**: Respiratory equipment requires a valid, unexpired `Prescription` linked to the `Rental`.

## 5. Privacy Classification Matrix

| Data Element | Classification | Handling Rules |
| :--- | :--- | :--- |
| Patient Name/SSN | **Sensitive Medical** | Encrypted at rest. Strict MLAC. |
| Patient Diagnosis | **Sensitive Medical** | Encrypted. Visible only to assigned Staff. |
| Prescription Details | **Confidential** | Visible to Hospital Staff and fulfillment Vendor. |
| Rental Duration | **Internal** | Accessible to billing and logistics. |
| Equipment Usage Stats | **Differential Privacy** | Noise added before Analytics exposure. |
| Vendor Branch Address | **Public** | No restrictions. |

## 6. Audit Event Matrix

Every transition fires via the Event Bus to the `IAuditService`.

| Entity | Action | Audit Event Code |
| :--- | :--- | :--- |
| Equipment | Create / Update Status | `EQP_CREATED`, `EQP_STATUS_CHANGED` |
| Rental | Approve / Extend / Cancel | `RNT_APPROVED`, `RNT_EXTENDED`, `RNT_CANCELLED` |
| Maintenance | Complete / Fail | `MNT_COMPLETED`, `MNT_FAILED` |
| Patient | Archive / Block | `PAT_ARCHIVED`, `PAT_BLOCKED` |
| Inspection | Log Damage | `INSP_DAMAGE_LOGGED` |

## 7. Permission Matrix

Permissions map to `[Module]:[Action]` (e.g., `equipment:create`).

| Role | Equipment | Rentals | Patients | Maintenance | Vendors |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hospital Admin** | Read | R, W, Approve, Cancel | R, W, Archive | Read | Read |
| **Vendor** | R, W, Delete | Read, Approve, Reject | Read | R, W | R, W |
| **Delivery Staff**| Read | Read, Update Status | Read | None | None |
| **Maintenance** | R, Update Status | None | None | R, W | None |
| **Auditor** | Read | Read | Read (Anonymized)| Read | Read |

## 8. Healthcare Submodule Breakdown

To keep code manageable, the Healthcare Module will register the following logical submodules with the Platform `ModuleRegistry`:
1. `EquipmentModule`: Catalog, Models, Inventory.
2. `RentalModule`: Reservations, Active Rentals, Extensions, Logistics.
3. `PatientModule`: Demographics, Prescriptions.
4. `VendorModule`: Sourcing, Warehouses.
5. `MaintenanceModule`: Schedules, Inspections, Damages.
6. `HospitalModule`: Departments, Staff.
