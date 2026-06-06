<p align="center">
  <img src="https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js 16"/>
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS"/>
  <img src="https://img.shields.io/badge/shadcn%2Fui-000000?style=for-the-badge&logo=shadcnui&logoColor=white" alt="shadcn/ui"/>
  <img src="https://img.shields.io/badge/React_Query-FF4154?style=for-the-badge&logo=reactquery&logoColor=white" alt="React Query"/>
  <img src="https://img.shields.io/badge/Recharts-22B5BF?style=for-the-badge&logo=recharts&logoColor=white" alt="Recharts"/>
  <img src="https://img.shields.io/badge/Resend-000000?style=for-the-badge&logo=resend&logoColor=white" alt="Resend"/>
  <img src="https://img.shields.io/badge/Zod-3068B7?style=for-the-badge&logo=zod&logoColor=white" alt="Zod"/>
</p>

<br/>

<div align="center">
  <h1>VendorBridge</h1>
  <h3>Smart Procurement & Vendor Management ERP</h3>
  <p><em>Enterprise-grade procurement ecosystem built with Next.js 16, Supabase, TypeScript & modern SaaS architecture</em></p>
  <br/>
  <p>
    <a href="#-product-overview"><strong>Overview</strong></a> ·
    <a href="#-core-features"><strong>Features</strong></a> ·
    <a href="#-architecture"><strong>Architecture</strong></a> ·
    <a href="#-installation"><strong>Setup</strong></a> ·
    <a href="#-api-overview"><strong>API</strong></a> ·
    <a href="#-roadmap"><strong>Roadmap</strong></a>
  </p>
  <br/>
  <p>
    <img src="https://img.shields.io/badge/Status-Active-22c55e?style=flat-square&labelColor=1e293b" alt="Status"/>
    <img src="https://img.shields.io/badge/Version-0.1.0-6366f1?style=flat-square&labelColor=1e293b" alt="Version"/>
    <img src="https://img.shields.io/badge/License-MIT-f59e0b?style=flat-square&labelColor=1e293b" alt="License"/>
    <img src="https://img.shields.io/badge/Build-Passing-22c55e?style=flat-square&labelColor=1e293b" alt="Build"/>
    <img src="https://img.shields.io/badge/PRs-Welcome-8b5cf6?style=flat-square&labelColor=1e293b" alt="PRs"/>
  </p>
</div>

<br/>

---

## Product Overview

**VendorBridge** is a complete procurement ecosystem that transforms how organizations manage their vendor relationships, sourcing workflows, and purchasing operations. Built from the ground up with modern web technologies, it provides a unified platform for end-to-end procurement lifecycle management.

From vendor onboarding to invoice settlement, VendorBridge automates every stage of the procurement process with role-based access, real-time analytics, and an intuitive interface designed for enterprise-scale operations.

<br/>

<table>
  <tr>
    <td align="center" width="25%"><b>Vendor Lifecycle<br/>Management</b></td>
    <td align="center" width="25%"><b>RFQ<br/>Automation</b></td>
    <td align="center" width="25%"><b>Quotation<br/>Comparison Engine</b></td>
    <td align="center" width="25%"><b>Approval<br/>Workflows</b></td>
  </tr>
  <tr>
    <td align="center" width="25%"><b>Purchase Order<br/>Management</b></td>
    <td align="center" width="25%"><b>Invoice<br/>Automation</b></td>
    <td align="center" width="25%"><b>Procurement<br/>Analytics</b></td>
    <td align="center" width="25%"><b>Audit Trails &<br/>Access Control</b></td>
  </tr>
</table>

<br/>


---

## Core Features

### Authentication & Security

| Feature | Description |
|---------|-------------|
| **Supabase Auth** | Email/password authentication with session management |
| **Row Level Security** | PostgreSQL RLS policies enforced at database level |
| **Role-Based Access** | Admin, Procurement Officer, Manager, Vendor roles |
| **Protected Routes** | Next.js middleware for route-level authorization |
| **Input Validation** | Zod schemas — type-safe validation on client & server |

### Vendor Management

| Feature | Description |
|---------|-------------|
| **Vendor Directory** | Centralized vendor database with search & filter |
| **Status Tracking** | Active / Inactive / Pending / Blocked states |
| **Vendor Ratings** | Performance rating system (0.0–5.0) |
| **Supplier Profiles** | Contact info, GST, address, category & contact person |
| **Compliance Data** | GST numbers, country tracking & documents |

### RFQ Management

| Feature | Description |
|---------|-------------|
| **Multi-Step Creation** | Stepper-based RFQ builder with itemized line items |
| **Vendor Assignment** | Assign multiple vendors to a single RFQ |
| **Auto Numbering** | Unique auto-generated RFQ numbers |
| **Attachments** | Upload & attach supporting documents |
| **Draft & Publish** | Save drafts, publish when ready, close or cancel |

### Quotation Management

| Feature | Description |
|---------|-------------|
| **Dynamic Quotations** | Itemized quotes with auto-calculated totals |
| **Tax Calculations** | Configurable GST percent with auto GST amount |
| **Delivery Tracking** | Track delivery days & payment terms |
| **Status Workflow** | Draft → Submitted → Accepted / Rejected |
| **Comparison View** | Side-by-side quotation comparison engine |

### Approval Engine

| Feature | Description |
|---------|-------------|
| **Multi-Level Workflow** | L1 → L2 → Approved chain with configurable steps |
| **Approval Chain** | Sequential step-based approval routing |
| **Comments & Remarks** | Approver remarks & decision notes |
| **Escalation Ready** | Framework for auto-escalation on timeout |
| **Full Audit Trail** | Every approval action timestamped & logged |

### Purchase Orders

| Feature | Description |
|---------|-------------|
| **Auto PO Generation** | Generate POs from approved quotations |
| **PO Tracking** | Draft → Approved → Pending → Completed → Cancelled |
| **Vendor Linking** | Every PO linked to vendor, RFQ & quotation |
| **Approval Integration** | POs created only from approved workflows |

### Invoice Automation

| Feature | Description |
|---------|-------------|
| **Invoice Creation** | Generate invoices from purchase orders |
| **PDF Generation** | Server-side PDF rendering via React-PDF |
| **Email Delivery** | Automated invoice emailing via Resend |
| **Payment Tracking** | Draft → Sent → Paid → Overdue lifecycle |

### Analytics & Reporting

| Feature | Description |
|---------|-------------|
| **Spend Analysis** | Monthly spending trends with Recharts |
| **Vendor Analytics** | Vendor-wise procurement distribution |
| **Category Reports** | Procurement by category & department |
| **Activity Dashboard** | Key metrics: active RFQs, pending approvals, POs |
| **Export Ready** | Data export infrastructure for reporting |

<br/>

---

## Architecture

```mermaid
graph TB
    User["👤 User<br/>Browser"] --> Next["⚡ Next.js 16<br/>App Router"]
    Next --> Supabase["🔷 Supabase API<br/>Client SDK"]
    Supabase --> PG[("🗄️ PostgreSQL<br/>Database")]
    Supabase --> Auth["🔐 Authentication<br/>Row Level Security"]
    
    Next --> Storage["📦 Supabase<br/>Storage"]
    Next --> Email["📧 Resend<br/>Email Service"]
    Next --> PDF["📄 React PDF<br/>PDF Engine"]
    
    style User fill:#1e293b,stroke:#6366f1,color:#fff
    style Next fill:#000000,stroke:#fff,color:#fff
    style Supabase fill:#3ECF8E,stroke:#000,color:#000
    style PG fill:#336791,stroke:#fff,color:#fff
    style Auth fill:#f59e0b,stroke:#000,color:#000
    style Storage fill:#8b5cf6,stroke:#fff,color:#fff
    style Email fill:#000000,stroke:#fff,color:#fff
    style PDF fill:#ef4444,stroke:#fff,color:#fff
```

<br/>

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | [Next.js 16](https://nextjs.org) — App Router, Server Components, Edge Middleware |
| **Language** | [TypeScript](https://typescriptlang.org) — Strict mode, full type safety |
| **Database** | [PostgreSQL](https://postgresql.org) — With UUID extension & generated columns |
| **Backend** | [Supabase](https://supabase.com) — Auth, RLS, Realtime, Storage |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com) — Utility-first, zero-runtime CSS |
| **Components** | [shadcn/ui](https://ui.shadcn.com) — Accessible, composable UI primitives |
| **Forms** | [React Hook Form](https://react-hook-form.com) — Performant forms with resolvers |
| **Validation** | [Zod](https://zod.dev) — Schema-based validation (client + server) |
| **State** | [TanStack React Query](https://tanstack.com/query) — Server state, caching, mutations |
| **Charts** | [Recharts](https://recharts.org) — Composable charting library |
| **PDF** | [React-PDF](https://react-pdf.org) — Server-side PDF generation |
| **Email** | [Resend](https://resend.com) — Transactional email API |
| **Icons** | [Lucide React](https://lucide.dev) — Consistent icon set |
| **Date** | [date-fns](https://date-fns.org) — Modern date utility library |

<br/>

---

## Database Design

VendorBridge uses a normalized PostgreSQL schema with 12 tables, enforced foreign keys, cascade deletes, and Row Level Security.

### Entity Relationship Diagram

```mermaid
erDiagram
    profiles ||--o{ vendors : "creates"
    profiles ||--o{ rfqs : "creates"
    profiles ||--o{ purchase_orders : "creates"
    profiles ||--o{ invoices : "creates"
    profiles ||--o{ activity_logs : "logs"
    profiles ||--o{ approval_steps : "approves"

    vendors ||--o{ rfq_vendors : "assigned"
    vendors ||--o{ quotations : "submits"
    vendors ||--o{ purchase_orders : "receives"
    vendors ||--o{ invoices : "receives"
    vendors ||--o{ approvals : "evaluated"

    rfqs ||--o{ rfq_items : "contains"
    rfqs ||--o{ rfq_vendors : "invites"
    rfqs ||--o{ rfq_attachments : "has"
    rfqs ||--o{ quotations : "receives"
    rfqs ||--o{ approvals : "triggers"
    rfqs ||--o{ purchase_orders : "generates"

    quotations ||--o{ quotation_items : "contains"
    quotations ||--o{ approvals : "initiates"
    quotations ||--o{ purchase_orders : "converts"

    approvals ||--o{ approval_steps : "has"
    approvals ||--o{ purchase_orders : "approves"

    purchase_orders ||--o{ invoices : "bills"
```

### Tables

| Table | Purpose | Key Fields |
|-------|---------|------------|
| `profiles` | User profiles synced from auth | id, full_name, email, role, country |
| `vendors` | Supplier directory | name, category, gst_number, status, rating |
| `rfqs` | Request for Quotations | rfq_number, title, deadline, status |
| `rfq_items` | RFQ line items | product_name, quantity, unit, description |
| `rfq_vendors` | Vendor-RFQ assignments | rfq_id, vendor_id (unique pair) |
| `rfq_attachments` | RFQ file attachments | file_name, file_url |
| `quotations` | Vendor quotations | subtotal, gst, grand_total, status |
| `quotation_items` | Quotation line items | item_name, quantity, unit_price, total (generated) |
| `approvals` | Approval workflows | status (pending→l1→l2→approved), current_step |
| `approval_steps` | Sequential approval chain | step_number, approver_id, status, remarks |
| `purchase_orders` | Purchase Orders | po_number, grand_total, status |
| `invoices` | Invoices with PDF tracking | invoice_number, grand_total, status, pdf_url |
| `activity_logs` | Complete audit trail | action, entity_type, entity_id, description |

<br/>

---

## Folder Structure

```
vendorbridge/
├── app/                          # Next.js 16 App Router
│   ├── (auth)/                   # Authentication pages
│   │   ├── login/                #   Login page
│   │   ├── register/             #   Registration page
│   │   └── layout.tsx            #   Auth layout wrapper
│   ├── (dashboard)/              # Protected dashboard routes
│   │   ├── dashboard/            #   Analytics home
│   │   ├── vendors/              #   Vendor management
│   │   │   └── [id]/             #   Vendor detail page
│   │   ├── rfqs/                 #   RFQ management
│   │   │   ├── [id]/             #   RFQ detail
│   │   │   └── create/           #   Multi-step RFQ creation
│   │   ├── quotations/           #   Quotation management
│   │   │   ├── [id]/             #   Quotation detail
│   │   │   └── create/           #   New quotation
│   │   ├── quotation-comparison/ #   Side-by-side comparison
│   │   │   └── [rfqId]/          #   Compare by RFQ
│   │   ├── approvals/            #   Approval workflows
│   │   │   └── [id]/             #   Approval detail
│   │   ├── purchase-orders/      #   PO management
│   │   │   └── [id]/             #   PO detail
│   │   ├── invoices/             #   Invoice management
│   │   │   └── [id]/             #   Invoice detail
│   │   ├── reports/              #   Analytics & reports
│   │   ├── activity/             #   Audit trail
│   │   └── layout.tsx            #   Dashboard shell
│   ├── api/                      # Route handlers
│   │   ├── vendors/              #   CRUD + status updates
│   │   ├── rfqs/                 #   CRUD + publish/close
│   │   ├── quotations/           #   CRUD + submit
│   │   ├── approvals/            #   Workflow actions
│   │   ├── purchase-orders/      #   CRUD + status
│   │   ├── invoices/             #   CRUD + status
│   │   ├── send-invoice/         #   Email PDF invoice
│   │   ├── send-quotation-submission/  # Email notifications
│   │   └── send-rfq-notification/     # Email notifications
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Landing page
│   └── globals.css               # Global styles
├── components/                   # Shared components
│   ├── ui/                       #   shadcn/ui primitives (18)
│   ├── layout/                   #   Navigation, sidebar, header
│   ├── dashboard/                #   StatsCard, SpendingChart, RecentPOs
│   ├── vendors/                  #   VendorForm, VendorTable, StatusBadge
│   ├── rfqs/                     #   RFQForm, RFQStepper, RFQTable
│   ├── quotations/               #   Quotation components
│   ├── approvals/                #   Approval workflow components
│   ├── invoices/                 #   Invoice components
│   ├── shared/                   #   Shared utilities
│   └── providers.tsx             #   React Query provider
├── lib/                          # Core libraries
│   ├── supabase/                 #   Client, server & middleware SDK
│   ├── validations/              #   Zod schemas (vendor, rfq, quotation)
│   ├── pdf/                      #   React-PDF invoice template
│   └── utils.ts                  #   Utility functions
├── types/                        # TypeScript definitions
│   └── index.ts                  #   All types & interfaces
├── supabase/
│   └── migrations/               #   SQL migrations
│       └── 001_initial_schema.sql
├── public/                       # Static assets
├── middleware.ts                 # Auth middleware
├── next.config.ts               # Next.js configuration
└── package.json                  # Dependencies & scripts
```

<br/>

---

## Installation

### Prerequisites

- **Node.js** 20.x or later
- **npm** 10.x or later
- A **Supabase** project (free tier works)
- A **Resend** API key (for email features)

### Step-by-Step

<details>
<summary><b>1. Clone the repository</b></summary>

<br/>

```bash
git clone https://github.com/your-org/vendorbridge.git
cd vendorbridge
```

</details>

<details>
<summary><b>2. Install dependencies</b></summary>

<br/>

```bash
npm install
```

</details>

<details>
<summary><b>3. Configure environment</b></summary>

<br/>

Copy the environment template and fill in your values:

```bash
cp .env.example .env.local
```

Refer to the [Environment Variables](#-environment-variables) section for details.

</details>

<details>
<summary><b>4. Setup Supabase</b></summary>

<br/>

Run the initial migration against your Supabase project:

```bash
# Using Supabase CLI
supabase link --project-ref your-project-ref
supabase db push

# Or execute the SQL manually in Supabase SQL Editor
# File: supabase/migrations/001_initial_schema.sql
```

This creates all 12 tables, RLS policies, triggers, and the auto-profile function.

</details>

<details>
<summary><b>5. Start development</b></summary>

<br/>

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

</details>

<br/>

---

## Environment Variables

```env
# ──────────────────────────────────────────────
# Supabase Configuration
# ──────────────────────────────────────────────

# Your Supabase project URL (from Project Settings → API)
# Example: https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_URL=

# Your Supabase anon/public key (safe for client-side)
# Example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# Your Supabase service role key (server-side only — keep secret!)
# Used for admin operations. NEVER expose this to the client.
SUPABASE_SERVICE_ROLE_KEY=

# ──────────────────────────────────────────────
# Email Configuration (Resend)
# ──────────────────────────────────────────────

# Resend API key for transactional emails
# Example: re_xxxxxxxxxx
RESEND_API_KEY=

# From address for outgoing emails
# Must be a verified domain or sender in Resend
RESEND_FROM_EMAIL=

# ──────────────────────────────────────────────
# Application
# ──────────────────────────────────────────────

# Base URL of your application
# Development: http://localhost:3000
# Production: https://your-domain.com
NEXT_PUBLIC_APP_URL=
```

<br/>

---

## Procurement Workflow

```mermaid
graph LR
    A["📋 Vendor<br/>Registration"] --> B["📝 RFQ<br/>Creation"]
    B --> C["📨 Vendor<br/>Invitation"]
    C --> D["💬 Quotation<br/>Submission"]
    D --> E["⚖️ Comparison<br/>& Evaluation"]
    E --> F["✅ Approval<br/>Workflow"]
    F --> G["📄 Purchase<br/>Order"]
    G --> H["🧾 Invoice<br/>Generation"]
    H --> I["💰 Payment<br/>Tracking"]
    
    style A fill:#1e293b,stroke:#6366f1,color:#fff
    style B fill:#1e293b,stroke:#6366f1,color:#fff
    style C fill:#1e293b,stroke:#6366f1,color:#fff
    style D fill:#1e293b,stroke:#6366f1,color:#fff
    style E fill:#f59e0b,stroke:#000,color:#000
    style F fill:#f59e0b,stroke:#000,color:#000
    style G fill:#22c55e,stroke:#000,color:#000
    style H fill:#22c55e,stroke:#000,color:#000
    style I fill:#22c55e,stroke:#000,color:#000
```

| Step | Description |
|------|-------------|
| **Vendor Registration** | Onboard vendors with profile, compliance & contact data |
| **RFQ Creation** | Create itemized requests with categories & deadlines |
| **Vendor Invitation** | Assign relevant vendors to respond to RFQs |
| **Quotation Submission** | Vendors submit itemized quotes with pricing & terms |
| **Comparison & Evaluation** | Side-by-side comparison engine for informed decisions |
| **Approval Workflow** | Multi-level approval chain (L1 → L2 → Approved) |
| **Purchase Order** | Auto-generate POs from approved quotations |
| **Invoice Generation** | Create invoices with PDF generation & email delivery |
| **Payment Tracking** | Monitor invoice status: Sent → Paid → Overdue |

<br/>

---

## Security Features

| Layer | Implementation |
|-------|---------------|
| **Row Level Security** | PostgreSQL RLS on all 12 data tables — data access enforced at database level |
| **Protected Routes** | Next.js middleware validates session before rendering any dashboard page |
| **Session Validation** | Supabase SSR client with cookie-based session management |
| **Input Validation** | Zod schemas validate every form submission on client & API route |
| **Secure APIs** | All `/api/*` routes verify authentication before processing requests |
| **Role Enforcement** | Four roles (admin, procurement_officer, manager, vendor) with route-level guards |
| **Auto Profile Sync** | Database trigger creates user profile on signup — no data leaks |

<br/>

---

## API Overview

All API routes are protected by Supabase session validation.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/vendors` | `GET`, `POST` | List all vendors / Create vendor |
| `/api/vendors/[id]` | `GET`, `PATCH`, `DELETE` | Single vendor CRUD |
| `/api/rfqs` | `GET`, `POST` | List RFQs / Create RFQ |
| `/api/rfqs/[id]` | `GET`, `PATCH`, `DELETE` | Single RFQ CRUD |
| `/api/quotations` | `GET`, `POST` | List quotations / Create quotation |
| `/api/quotations/[id]` | `GET`, `PATCH` | Single quotation CRUD |
| `/api/approvals` | `GET`, `POST` | List approvals / Initiate workflow |
| `/api/approvals/[id]` | `GET`, `PATCH` | Process approval steps |
| `/api/purchase-orders` | `GET`, `POST` | List POs / Generate PO |
| `/api/purchase-orders/[id]` | `GET`, `PATCH` | Single PO CRUD |
| `/api/invoices` | `GET`, `POST` | List invoices / Create invoice |
| `/api/invoices/[id]` | `GET`, `PATCH` | Single invoice CRUD |
| `/api/send-invoice` | `POST` | Generate PDF & email invoice |
| `/api/send-quotation-submission` | `POST` | Notify on quotation submission |
| `/api/send-rfq-notification` | `POST` | Notify vendors on new RFQ |

<br/>

---

## Roadmap

| Quarter | Feature | Status |
|---------|---------|--------|
| **Q3 2026** | Vendor Self-Service Portal | 🚧 In Progress |
| **Q3 2026** | AI Procurement Assistant | 📋 Planned |
| **Q4 2026** | OCR Invoice Processing | 📋 Planned |
| **Q4 2026** | WhatsApp Notifications | 📋 Planned |
| **Q1 2027** | Multi-Currency Support | 🔮 Future |
| **Q1 2027** | SAP Integration | 🔮 Future |
| **Q2 2027** | Oracle ERP Integration | 🔮 Future |
| **Q2 2027** | Native Mobile App (React Native) | 🔮 Future |

<br/>

---

## Performance Highlights

| Optimization | Implementation |
|-------------|----------------|
| **Server Components** | Next.js 16 App Router — minimal client-side JavaScript |
| **React Query Caching** | Automatic cache invalidation, stale-while-revalidate, optimistic updates |
| **Supabase Optimizations** | Selective column queries, connection pooling, prepared statements |
| **Lazy Loading** | Dynamic imports for charts, PDF generation & heavy components |
| **Edge Middleware** | Session validation at the edge — no cold starts for auth checks |
| **Generated Columns** | `quotation_items.total` computed in PostgreSQL — zero computation overhead |

<br/>

---

## Why VendorBridge?

**Because procurement software shouldn't feel like enterprise bloatware.**

VendorBridge was built for teams that need powerful procurement capabilities without the complexity, licensing costs, and vendor lock-in of traditional ERP systems.

| Traditional ERP | VendorBridge |
|----------------|--------------|
| 💰 $50,000+/year licensing | 🆓 Open source — MIT license |
| 🐌 6-month implementation | ⚡ Deploy in hours with Supabase |
| 🏗️ Monolithic, hard to extend | 🧩 Modular, API-first architecture |
| 🔒 Closed ecosystem | 🌐 Full data ownership & portability |
| 📱 Outdated interfaces | 🎨 Modern UI — dark mode, responsive |

**Who is it for?**
- **Startups** scaling their procurement operations
- **SMBs** replacing spreadsheets with real systems
- **Enterprises** needing custom procurement workflows
- **Developers** building procurement features into existing platforms

<br/>

---

## Team & Contributors

### Core Development Team

---

#### 👨‍💼 Kamlesh Chandela

**Project Lead • Full Stack Developer • Product Architect**

Responsibilities:

* Project Architecture Design
* ERP Workflow Planning
* Next.js Development
* Supabase Integration
* UI/UX Direction
* Procurement System Logic

---

#### 👨‍💻 Atul Kumar

**Frontend Lead • UI/UX Engineer**

Responsibilities:

* Frontend Architecture
* Dashboard Development
* Design System Implementation
* Responsive UI Development
* Tailwind CSS & shadcn/ui Integration
* User Experience Optimization
* Component Library Management
* Accessibility & Performance Improvements

---

#### 👨‍🔧 Rishikesh Singh

**Backend Lead • DevOps & Database Engineer**

Responsibilities:

* Backend Architecture
* Database Design & Optimization
* Supabase Management
* API Development & Integration
* Authentication & Authorization
* Security & RLS Policy Management
* Deployment & Infrastructure
* Performance Monitoring & Scalability

---

### Collaboration

VendorBridge is a collaborative ERP platform developed by a dedicated engineering team focused on building modern procurement and vendor management solutions for enterprises.

| Team Member      | Role                                    | Responsibility                                    |
| ---------------- | --------------------------------------- | ------------------------------------------------ |
| Kamlesh Chandela | Project Lead & Full Stack Developer     | Architecture, Product Design, Development        |
| Atul Kumar       | Frontend Lead & UI/UX Engineer          | Frontend, Design System, User Experience         |
| Rishikesh Singh  | Backend Lead, DevOps & Database Engineer| Backend, APIs, Security, Infrastructure          |

---

### Acknowledgements

Special thanks to all contributors, testers, and stakeholders who helped shape VendorBridge into a modern procurement management platform.

<br/>

<a href="https://github.com/your-org/vendorbridge/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=your-org/vendorbridge" alt="Contributors" />
</a>

<br/>
<br/>

Contributions are what make the open-source community such an amazing place. Any contributions you make are **greatly appreciated**.

- 🐛 Report bugs via [GitHub Issues](https://github.com/your-org/vendorbridge/issues)
- 💡 Suggest features via [Discussions](https://github.com/your-org/vendorbridge/discussions)
- 🚀 Submit PRs — check out our contribution guidelines

<br/>

---

## License

```
MIT License

Copyright (c) 2026 VendorBridge

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

<div align="center">
  <br/>
  <p>
    <strong>Built with ❤️ for the Odoo X KSV Hackathon 2026</strong>
  </p>
  <p>
    <sub>VendorBridge — Smart Procurement, Simplified.</sub>
  </p>
  <br/>
  <p>
    <a href="#">⬆ Back to Top</a>
  </p>
</div>

