# ERP Architecture Specification

## Overview

The platform evolves from a configurable business dashboard into a modular ERP ecosystem with SaaS capabilities and installable business applications.

Core goals:

- Modular architecture
- Tenant-safe SaaS foundation
- Enterprise permissions
- Shared platform services
- Extensible integrations
- Industry-specific deployment packs

---

## Frontend Architecture

### Current Stack

- React 18
- TypeScript
- Vite
- Zustand
- React Router
- TailwindCSS

---

### Target Frontend Structure

#### Core Platform Layer

Shared platform services:

- Authentication
- Permissions
- Tenant context
- Notifications
- Global settings
- Event handling
- Shared layout system

#### Module Layer

Independent ERP modules:

- Inventory
- Accounting
- CRM
- POS
- HR
- Manufacturing

Each module should contain:

- Routes
- Pages
- API services
- State management
- Permissions
- Navigation definitions

---

### Dynamic Navigation Strategy

Navigation should be generated dynamically from installed modules.

Requirements:

- Module-aware sidebar
- Permission-aware menus
- Tenant-aware features
- Dynamic route registration

---

### Shared ERP Component System

Reusable UI standards:

- Data tables
- Forms
- Filters
- Dialogs
- Activity feeds
- KPI widgets
- Charts
- Approval components

---

## Backend Architecture

### Current Stack

- Node.js
- PostgreSQL
- JWT authentication

---

### Target Backend Structure

#### Core Platform Services

Shared infrastructure:

- Authentication
- Permissions
- Tenants
- Branches
- Settings
- Notifications
- Audit logs
- Workflow engine
- File management
- Event bus

#### Domain Modules

Business domains:

- Inventory
- Accounting
- CRM
- Sales
- Purchasing
- HR
- Manufacturing
- POS

Each module should remain isolated and reusable.

---

### Infrastructure Layer

Shared infrastructure services:

- Database layer
- Queue processing
- Cache layer
- Websocket services
- Background jobs
- File storage
- Integration adapters

---

## Modular ERP Engine

### Objective

Allow businesses to install only the ERP modules they need.

---

### Core Interfaces

```ts
interface ModuleDefinition {}
interface ModuleRoute {}
interface ModulePermission {}
interface ModuleMenu {}
interface ModuleMigration {}
```

---

### Required Features

- Runtime module registration
- Dynamic route loading
- Module dependencies
- Module lifecycle management
- Module-level permissions
- Module configuration
- Migration orchestration

---

## Multi-Tenant SaaS Architecture

### Requirements

- Tenant isolation
- Company hierarchy
- Branch support
- White-label support
- Subscription plans
- Usage limits

Current foundation implemented:

- Frontend tenant context store
- Tenant plan metadata structure
- Branch metadata structure
- Tenant-enabled module tracking foundation

---

## Settings Architecture

### Goals

- Centralized ERP configuration
- Tenant-specific settings
- Module-specific settings
- Runtime feature customization

### Current Foundation

- Shared ERP settings store
- Module setting definitions
- Tenant-aware setting structure

---

### Database Strategy

Core entities should support:

- `tenant_id`
- `company_id`
- `branch_id`
- audit ownership

Tenant isolation must be enforced at the service layer.

---

## Enterprise RBAC System

### Required Permission Levels

- Module-level access
- Action-level access
- Branch-level access
- Warehouse-level restrictions
- Field-level visibility
- Approval permissions

---

### Role Strategy

Support:

- Dynamic roles
- Role templates
- Tenant-specific roles
- Permission inheritance

---

## Workflow & Automation Engine

### Purpose

Allow businesses to configure operational logic without code changes.

---

### Automation Features

- Event triggers
- Scheduled jobs
- Conditions
- Actions
- Approval workflows
- Notification workflows

Examples:

- Low stock procurement
- Overdue invoice reminders
- Approval escalation

---

## Reporting & BI Architecture

### Features

- Custom dashboards
- Saved reports
- KPI widgets
- Exports
- Forecasting
- Drill-down analytics

---

## API Standards

### Internal APIs

- Shared response formats
- Standard error handling
- Module-aware routing
- Tenant-safe queries

---

### External APIs

- REST APIs
- Webhooks
- Third-party integrations
- SDK preparation

---

## Industry Pack Strategy

Industry packs bundle:

- Modules
- Settings
- Permissions
- Reports
- Workflows

Example packs:

- Restaurant
- Pharmacy
- Grocery
- Salon
- Distribution

---

## Deployment Topology

### Initial Deployment

- Single application deployment
- Shared PostgreSQL database
- Shared frontend/backend hosting

---

### Future Scaling

- Containerized services
- Queue workers
- CDN assets
- Dedicated reporting services
- Horizontal scaling

---

## Governance Rules

Every major implementation must:

1. Update `TASKS.md`
2. Update architecture documentation
3. Record migration requirements
4. Respect module boundaries
5. Separate platform logic from business logic
