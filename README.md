# Business Dashboard

A generic, configurable business management dashboard. Built with React, TypeScript, and Node.js.

## Features

- 📊 **Dashboard** — Real-time stats, sales charts, KPIs
- 👥 **Client Management** — CRUD, balances, sub-accounts, account statements
- 📦 **Inventory** — Products, batches, categories, barcode scanning, multi-warehouse
- 🧾 **Invoices** — Sales invoices with line items, cash/credit/deferred payment
- 💳 **Payments** — Record & allocate payments against client debt
- 🚛 **Suppliers** — Manage suppliers, purchases, and supplier payments
- 💰 **Safe/Cash Register** — Track cash flow
- 📈 **Reports** — Sales, profit, top products, by category
- 🔄 **Transfers** — Inter-warehouse inventory transfers
- 🏷️ **Barcode** — USB scanner support, label printing
- 👤 **User Management** — Roles (super_admin, admin, staff) with granular permissions
- 🌙 **Dark Mode** — Full dark/light theme support
- 📱 **Responsive** — Works on desktop, tablet, and mobile
- 🖨️ **PDF/Print** — Invoice receipts, account statements, product labels

## Configuration

All business-specific settings are in [`src/config/business.ts`](src/config/business.ts):

- Business name, logo, currency
- Feature toggles (enable/disable modules)
- Entity labels (customize "Client", "Sub-Account", etc.)
- Receipt/printer settings

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, TailwindCSS, Zustand, React Router
- **Backend:** Node.js, PostgreSQL
- **Auth:** JWT (bcrypt passwords)
- **UI:** Arabic RTL, IBM Plex Sans Arabic, glassmorphism, dark mode

## Getting Started

```bash
# Install dependencies
npm install

# Copy environment config
cp .env.example .env
# Edit .env with your database credentials

# Start development (frontend + backend)
npm run dev:local

# Or start separately:
npm run server   # Backend on port 3001
npm run dev      # Frontend on port 5173
```

## Project Structure

```
src/
├── api/          # API client functions
├── components/   # Reusable UI components
├── config/       # Business configuration
├── hooks/        # Custom React hooks
├── layouts/      # Page layouts (Auth, Dashboard)
├── lib/          # Utilities, PDF generation, barcode
├── pages/        # Route pages
├── stores/       # Zustand state stores
└── types/        # TypeScript type definitions

server/
├── index.js      # HTTP server & API routes
├── pgdb.js       # PostgreSQL data layer
├── auth.js       # JWT authentication
└── migrations/   # Database schema migrations
```
