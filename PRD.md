================================================================================
VENDORBRIDGE — FULL PRODUCT REQUIREMENTS DOCUMENT (PRD)
Procurement & Vendor Management ERP
Tech Stack: Next.js 15 (App Router) + Supabase
Version: 1.0 | Hackathon Edition
================================================================================

TABLE OF CONTENTS
─────────────────
1.  Product Overview
2.  Business Problem
3.  Tech Stack Specification
4.  Database Schema (Supabase / PostgreSQL)
5.  Supabase Row Level Security (RLS) Policies
6.  Authentication & Session Management
7.  User Roles & Permission Matrix
8.  ERP Module Definitions
9.  API / Server Actions Specification
10. Screen-by-Screen UI Specification (11 Screens)
11. Realtime Events Architecture
12. Notification System
13. Audit Trail System
14. File Storage Architecture
15. Email Service Integration
16. PDF Generation
17. State Machines (All Entities)
18. Validation Rules (All Forms)
19. Navigation & Routing
20. Error Handling
21. Edge Cases & Business Rules
22. Deployment Notes

================================================================================
1. PRODUCT OVERVIEW
================================================================================

Product Name    : VendorBridge
Type            : Procurement & Vendor Management ERP
Frontend        : Next.js 15 (App Router, Server Components, Server Actions, TypeScript, Tailwind, Shadcn UI)
Backend/DB      : Supabase (PostgreSQL, Auth, Realtime, Storage, Edge Functions, RLS)
Email           : Resend
PDF             : react-pdf / pdf-lib
State Mgmt      : Zustand (client state) + Supabase Realtime (server state)

Product Vision:
VendorBridge is a centralized procurement ERP that digitizes the complete vendor
procurement lifecycle — from vendor registration to invoice payment — eliminating
manual processes (Excel, email, WhatsApp, paper approvals) and replacing them
with structured, auditable, role-based workflows.

Core Capabilities:
  - Register and manage vendors
  - Create and publish RFQs (Request for Quotations)
  - Receive and compare vendor quotations
  - Multi-level approval workflows
  - Generate Purchase Orders
  - Generate, print, and email invoices
  - Immutable activity/audit logs
  - Procurement analytics and reports

================================================================================
2. BUSINESS PROBLEM
================================================================================

Organizations currently manage procurement via:
  - Excel sheets → No version control, no audit trail
  - Email → No centralized communication
  - WhatsApp → Insecure, no records
  - Paper approvals → Slow, losable

Pain Points:
  - Lost quotations
  - Delayed approvals
  - Vendor confusion
  - Missing invoices
  - No audit trail
  - No spending visibility

VendorBridge Solution:
  Single procurement operating system with structured workflows, role-based
  access, centralized communication, and real-time tracking.

================================================================================
3. TECH STACK SPECIFICATION
================================================================================

FRONTEND
────────
Framework       : Next.js 15
Router          : App Router
Rendering       : Server Components (default) + Client Components (interactions)
Language        : TypeScript (strict mode)
Styling         : Tailwind CSS v4
UI Library      : Shadcn UI
Icons           : Lucide React
Charts          : Recharts
PDF Viewer      : react-pdf
Forms           : React Hook Form + Zod
State           : Zustand (for client UI state)
Realtime        : Supabase Realtime (subscriptions)
Date Handling   : date-fns
Table           : TanStack Table v8
Notifications   : Sonner (toast)
Email Preview   : React Email

BACKEND / INFRASTRUCTURE
────────────────────────
Database        : Supabase PostgreSQL
Auth            : Supabase Auth (email/password, magic link)
Realtime        : Supabase Realtime (Postgres Changes)
Storage         : Supabase Storage
Edge Functions  : Supabase Edge Functions (Deno)
RLS             : Supabase Row Level Security
Email           : Resend API
PDF Engine      : pdf-lib (server-side generation)
                  react-pdf (client-side rendering)

ENVIRONMENT VARIABLES REQUIRED
───────────────────────────────
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
RESEND_API_KEY
NEXT_PUBLIC_APP_URL

================================================================================
4. DATABASE SCHEMA (SUPABASE / POSTGRESQL)
================================================================================

────────────────────────────────────────
TABLE: profiles
────────────────────────────────────────
id                  UUID PRIMARY KEY REFERENCES auth.users(id)
first_name          TEXT NOT NULL
last_name           TEXT NOT NULL
email               TEXT NOT NULL UNIQUE
phone               TEXT
role                TEXT NOT NULL CHECK (role IN ('admin', 'procurement_officer', 'vendor', 'manager'))
country             TEXT
avatar_url          TEXT
additional_info     TEXT
is_active           BOOLEAN DEFAULT true
created_at          TIMESTAMPTZ DEFAULT NOW()
updated_at          TIMESTAMPTZ DEFAULT NOW()

────────────────────────────────────────
TABLE: vendors
────────────────────────────────────────
id                  UUID PRIMARY KEY DEFAULT gen_random_uuid()
profile_id          UUID REFERENCES profiles(id)
company_name        TEXT NOT NULL
gst_number          TEXT UNIQUE
business_address    TEXT
category            TEXT NOT NULL CHECK (category IN ('IT', 'Furniture', 'Logistics', 'Software', 'Stationery', 'Other'))
status              TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'blocked', 'suspended'))
rating              NUMERIC(3,2) DEFAULT 0
total_pos           INTEGER DEFAULT 0
total_spend         NUMERIC(15,2) DEFAULT 0
created_by          UUID REFERENCES profiles(id)
created_at          TIMESTAMPTZ DEFAULT NOW()
updated_at          TIMESTAMPTZ DEFAULT NOW()

────────────────────────────────────────
TABLE: rfqs (Request For Quotations)
────────────────────────────────────────
id                  UUID PRIMARY KEY DEFAULT gen_random_uuid()
rfq_number          TEXT UNIQUE NOT NULL  -- Auto: RFQ-2024-0001
title               TEXT NOT NULL
category            TEXT NOT NULL
description         TEXT
deadline            DATE NOT NULL
status              TEXT DEFAULT 'draft' CHECK (status IN (
                      'draft', 'published', 'responses_open', 'quotation_closed',
                      'vendor_selected', 'approval_pending', 'approved', 'rejected',
                      'po_generated', 'completed'
                    ))
created_by          UUID REFERENCES profiles(id)
created_at          TIMESTAMPTZ DEFAULT NOW()
updated_at          TIMESTAMPTZ DEFAULT NOW()

────────────────────────────────────────
TABLE: rfq_line_items
────────────────────────────────────────
id                  UUID PRIMARY KEY DEFAULT gen_random_uuid()
rfq_id              UUID REFERENCES rfqs(id) ON DELETE CASCADE
item_name           TEXT NOT NULL
quantity            NUMERIC(10,2) NOT NULL
unit                TEXT NOT NULL  -- Nos, Kg, Ltr, etc.
description         TEXT
sort_order          INTEGER DEFAULT 0

────────────────────────────────────────
TABLE: rfq_attachments
────────────────────────────────────────
id                  UUID PRIMARY KEY DEFAULT gen_random_uuid()
rfq_id              UUID REFERENCES rfqs(id) ON DELETE CASCADE
file_name           TEXT NOT NULL
file_url            TEXT NOT NULL
file_size           INTEGER
file_type           TEXT
uploaded_by         UUID REFERENCES profiles(id)
uploaded_at         TIMESTAMPTZ DEFAULT NOW()

────────────────────────────────────────
TABLE: rfq_vendor_assignments
────────────────────────────────────────
id                  UUID PRIMARY KEY DEFAULT gen_random_uuid()
rfq_id              UUID REFERENCES rfqs(id) ON DELETE CASCADE
vendor_id           UUID REFERENCES vendors(id)
status              TEXT DEFAULT 'invited' CHECK (status IN ('invited', 'viewed', 'submitted', 'declined'))
invited_at          TIMESTAMPTZ DEFAULT NOW()
viewed_at           TIMESTAMPTZ
submitted_at        TIMESTAMPTZ
UNIQUE(rfq_id, vendor_id)

────────────────────────────────────────
TABLE: quotations
────────────────────────────────────────
id                  UUID PRIMARY KEY DEFAULT gen_random_uuid()
quotation_number    TEXT UNIQUE NOT NULL  -- Auto: QT-2024-0001
rfq_id              UUID REFERENCES rfqs(id)
vendor_id           UUID REFERENCES vendors(id)
status              TEXT DEFAULT 'draft' CHECK (status IN (
                      'draft', 'submitted', 'modified', 'expired', 'accepted', 'rejected'
                    ))
gst_percentage      NUMERIC(5,2) DEFAULT 18
subtotal            NUMERIC(15,2) DEFAULT 0
gst_amount          NUMERIC(15,2) DEFAULT 0
grand_total         NUMERIC(15,2) DEFAULT 0
delivery_days       INTEGER
notes               TEXT
payment_terms       TEXT
warranty_terms      TEXT
is_selected         BOOLEAN DEFAULT false
submitted_at        TIMESTAMPTZ
created_at          TIMESTAMPTZ DEFAULT NOW()
updated_at          TIMESTAMPTZ DEFAULT NOW()

────────────────────────────────────────
TABLE: quotation_line_items
────────────────────────────────────────
id                  UUID PRIMARY KEY DEFAULT gen_random_uuid()
quotation_id        UUID REFERENCES quotations(id) ON DELETE CASCADE
rfq_line_item_id    UUID REFERENCES rfq_line_items(id)
item_name           TEXT NOT NULL
quantity            NUMERIC(10,2) NOT NULL
unit                TEXT NOT NULL
unit_price          NUMERIC(15,2) NOT NULL
total_price         NUMERIC(15,2) GENERATED ALWAYS AS (quantity * unit_price) STORED

────────────────────────────────────────
TABLE: approvals
────────────────────────────────────────
id                  UUID PRIMARY KEY DEFAULT gen_random_uuid()
rfq_id              UUID REFERENCES rfqs(id)
quotation_id        UUID REFERENCES quotations(id)
vendor_id           UUID REFERENCES vendors(id)
requested_by        UUID REFERENCES profiles(id)
status              TEXT DEFAULT 'pending' CHECK (status IN (
                      'pending', 'approved', 'rejected', 'escalated'
                    ))
level               INTEGER DEFAULT 1  -- L1, L2 etc.
remarks             TEXT
decided_by          UUID REFERENCES profiles(id)
decided_at          TIMESTAMPTZ
created_at          TIMESTAMPTZ DEFAULT NOW()
updated_at          TIMESTAMPTZ DEFAULT NOW()

────────────────────────────────────────
TABLE: purchase_orders
────────────────────────────────────────
id                  UUID PRIMARY KEY DEFAULT gen_random_uuid()
po_number           TEXT UNIQUE NOT NULL  -- Auto: PO-2024-0001
rfq_id              UUID REFERENCES rfqs(id)
quotation_id        UUID REFERENCES quotations(id)
vendor_id           UUID REFERENCES vendors(id)
approval_id         UUID REFERENCES approvals(id)
status              TEXT DEFAULT 'generated' CHECK (status IN (
                      'generated', 'sent', 'accepted', 'delivered', 'closed'
                    ))
subtotal            NUMERIC(15,2)
cgst                NUMERIC(15,2)
sgst                NUMERIC(15,2)
grand_total         NUMERIC(15,2)
delivery_address    TEXT
expected_delivery   DATE
pdf_url             TEXT
generated_by        UUID REFERENCES profiles(id)
generated_at        TIMESTAMPTZ DEFAULT NOW()
updated_at          TIMESTAMPTZ DEFAULT NOW()

────────────────────────────────────────
TABLE: invoices
────────────────────────────────────────
id                  UUID PRIMARY KEY DEFAULT gen_random_uuid()
invoice_number      TEXT UNIQUE NOT NULL  -- Auto: INV-2024-0001
po_id               UUID REFERENCES purchase_orders(id)
vendor_id           UUID REFERENCES vendors(id)
status              TEXT DEFAULT 'generated' CHECK (status IN (
                      'generated', 'sent', 'pending_payment', 'paid', 'overdue', 'cancelled'
                    ))
subtotal            NUMERIC(15,2)
cgst                NUMERIC(15,2)
sgst                NUMERIC(15,2)
grand_total         NUMERIC(15,2)
due_date            DATE
paid_at             TIMESTAMPTZ
pdf_url             TEXT
email_sent_at       TIMESTAMPTZ
generated_by        UUID REFERENCES profiles(id)
generated_at        TIMESTAMPTZ DEFAULT NOW()
updated_at          TIMESTAMPTZ DEFAULT NOW()

────────────────────────────────────────
TABLE: activity_logs
────────────────────────────────────────
id                  UUID PRIMARY KEY DEFAULT gen_random_uuid()
actor_id            UUID REFERENCES profiles(id)
action              TEXT NOT NULL  -- 'rfq_created', 'quotation_submitted', etc.
entity_type         TEXT NOT NULL  -- 'rfq', 'quotation', 'approval', 'po', 'invoice', 'vendor'
entity_id           UUID NOT NULL
title               TEXT NOT NULL
description         TEXT
metadata            JSONB DEFAULT '{}'
created_at          TIMESTAMPTZ DEFAULT NOW()
-- NOTE: NO UPDATE OR DELETE allowed via RLS

────────────────────────────────────────
TABLE: notifications
────────────────────────────────────────
id                  UUID PRIMARY KEY DEFAULT gen_random_uuid()
user_id             UUID REFERENCES profiles(id)
type                TEXT NOT NULL
title               TEXT NOT NULL
message             TEXT
entity_type         TEXT
entity_id           UUID
is_read             BOOLEAN DEFAULT false
created_at          TIMESTAMPTZ DEFAULT NOW()

────────────────────────────────────────
AUTO-INCREMENT SEQUENCES (via PostgreSQL functions)
────────────────────────────────────────
Function: generate_rfq_number()   → RFQ-YYYY-NNNN
Function: generate_qt_number()    → QT-YYYY-NNNN
Function: generate_po_number()    → PO-YYYY-NNNN
Function: generate_inv_number()   → INV-YYYY-NNNN

Example SQL:
  CREATE SEQUENCE rfq_seq START 1;
  CREATE OR REPLACE FUNCTION generate_rfq_number()
  RETURNS TEXT AS $$
    SELECT 'RFQ-' || EXTRACT(YEAR FROM NOW())::TEXT || '-' || LPAD(nextval('rfq_seq')::TEXT, 4, '0');
  $$ LANGUAGE SQL;

================================================================================
5. SUPABASE ROW LEVEL SECURITY (RLS) POLICIES
================================================================================

PROFILES TABLE
──────────────
- SELECT: authenticated users can view all profiles (for assignment dropdowns)
- UPDATE: users can only update their own profile
- INSERT: only via auth trigger (after signup)

VENDORS TABLE
─────────────
- SELECT (admin, procurement): all vendors
- SELECT (vendor): only own vendor record
- SELECT (manager): all vendors (read-only for approvals)
- INSERT: admin, procurement_officer
- UPDATE: admin only (status changes)

RFQS TABLE
──────────
- SELECT (admin, procurement, manager): all RFQs
- SELECT (vendor): only RFQs they are assigned to (via rfq_vendor_assignments)
- INSERT: procurement_officer only
- UPDATE: procurement_officer (own RFQs), admin

QUOTATIONS TABLE
────────────────
- SELECT (admin, procurement): all quotations
- SELECT (vendor): only own quotations
- SELECT (manager): all (for approvals)
- INSERT: vendor only
- UPDATE: vendor (own, before deadline and status = 'draft'/'submitted')

APPROVALS TABLE
───────────────
- SELECT: admin, procurement, manager
- INSERT: procurement_officer
- UPDATE: manager (status, remarks, decided_by, decided_at)

PURCHASE_ORDERS TABLE
─────────────────────
- SELECT: all authenticated users (limited fields for vendor)
- INSERT: procurement_officer (after approval)
- UPDATE: procurement_officer (status updates)

INVOICES TABLE
──────────────
- SELECT: all authenticated users (limited fields for vendor)
- INSERT: procurement_officer
- UPDATE: procurement_officer (status, paid_at)

ACTIVITY_LOGS TABLE
───────────────────
- SELECT (admin): all logs
- SELECT (procurement, manager): all logs
- SELECT (vendor): only own activity (actor_id = auth.uid())
- INSERT: authenticated users
- UPDATE: DENIED for all
- DELETE: DENIED for all

NOTIFICATIONS TABLE
───────────────────
- SELECT: users can only see own notifications (user_id = auth.uid())
- UPDATE: users can mark own notifications as read
- INSERT: via service role only (server-side)

================================================================================
6. AUTHENTICATION & SESSION MANAGEMENT
================================================================================

Auth Provider: Supabase Auth (email + password)

Sign Up Flow:
  1. User fills registration form
  2. Supabase Auth creates user in auth.users
  3. Database trigger fires: create_profile_on_signup()
  4. Profile row inserted into profiles table
  5. If role = 'vendor', insert into vendors table
  6. Redirect to /dashboard (role-based)

Sign In Flow:
  1. User submits email + password
  2. Supabase Auth validates
  3. JWT + refresh token stored in cookie (httpOnly, Secure)
  4. Fetch profile to determine role
  5. Redirect based on role:
     - admin            → /dashboard
     - procurement      → /dashboard
     - vendor           → /vendor/dashboard
     - manager          → /approvals

Session Handling:
  - Use @supabase/ssr for Next.js App Router
  - createServerClient() in server components and server actions
  - createBrowserClient() in client components
  - Middleware: refresh session on every request
  - Session stored in cookies (not localStorage)

Middleware (middleware.ts):
  - Protect all routes under /dashboard, /vendors, /rfqs, /quotations,
    /approvals, /purchase-orders, /invoices, /reports, /activity
  - Public routes: /, /login, /register, /forgot-password, /reset-password
  - On unauthenticated: redirect to /login
  - On authenticated + wrong role: redirect to appropriate page

Password Reset Flow:
  1. User clicks "Forgot Password"
  2. Enters email
  3. Supabase sends reset link (via Resend template)
  4. User clicks link → /reset-password?token=...
  5. User sets new password
  6. Redirect to /login

================================================================================
7. USER ROLES & PERMISSION MATRIX
================================================================================

ROLES
─────
admin               → Full system access
procurement_officer → Operational procurement tasks
vendor              → External supplier, limited access
manager             → Approval authority only

FEATURE ACCESS MATRIX
──────────────────────────────────────────────────────────────────────
Feature                 Admin   Procurement   Vendor      Manager
──────────────────────────────────────────────────────────────────────
Login/Register          ✅      ✅            ✅          ✅
Dashboard               ✅      ✅            Limited     Limited
User Management         ✅      ❌            ❌          ❌
Vendor List             ✅      View          Own Only    View
Vendor Create/Edit      ✅      Create        ❌          ❌
RFQ Create              ❌      ✅            ❌          ❌
RFQ View                ✅      ✅            Assigned    Review
RFQ Edit                ✅      Own           ❌          ❌
Quotation Submit        ❌      ❌            ✅          ❌
Quotation View          ✅      ✅            Own Only    All
Quotation Compare       ✅      ✅            ❌          View
Vendor Select           ❌      ✅            ❌          ❌
Approval Create         ❌      ✅            ❌          ❌
Approval Decide         ❌      ❌            ❌          ✅
PO Generate             ❌      ✅            ❌          ❌
PO View                 ✅      ✅            Own         ✅
Invoice Generate        ❌      ✅            ❌          ❌
Invoice View            ✅      ✅            Own         ✅
Invoice Mark Paid       ❌      ✅            ❌          ❌
Reports                 ✅      View          ❌          View
Activity Logs           All     All           Own         All
Notifications           ✅      ✅            ✅          ✅
──────────────────────────────────────────────────────────────────────

================================================================================
8. ERP MODULE DEFINITIONS
================================================================================

MODULE 1: Authentication
  - Login, Register, Forgot Password, Reset Password
  - Role-based routing post-login

MODULE 2: Dashboard
  - KPI Cards
  - Recent POs
  - Spending Trend Chart
  - Quick Actions
  - Realtime updates

MODULE 3: Vendor Management
  - Vendor list with filters
  - Vendor registration
  - Vendor status management
  - Vendor detail view

MODULE 4: RFQ Management
  - RFQ creation with line items
  - Vendor assignment
  - Attachment upload
  - RFQ status tracking

MODULE 5: Quotation Management
  - Vendor quotation submission
  - Draft save / submit
  - Auto price calculations
  - Deadline enforcement

MODULE 6: Quotation Comparison
  - Side-by-side vendor comparison
  - Lowest price highlight (green)
  - Sort by price / delivery / rating
  - Vendor selection

MODULE 7: Approval Workflow
  - Multi-level approval chain
  - Approve / Reject with remarks
  - Approval timeline visualization
  - Auto-trigger PO on approval

MODULE 8: Purchase Orders & Invoices
  - Auto-generated PO from approval
  - Tax calculation (CGST + SGST)
  - PDF generation
  - Print support
  - Email invoice
  - Mark as Paid

MODULE 9: Activity Logs & Notifications
  - Immutable audit log
  - Tabbed timeline view
  - In-app notifications
  - Email notifications

MODULE 10: Reports & Analytics
  - KPI cards
  - Spend by category (chart)
  - Top vendors table
  - Monthly trend chart
  - Export: PDF, CSV, Excel

================================================================================
9. API / SERVER ACTIONS SPECIFICATION
================================================================================

All mutations use Next.js Server Actions (app/actions/).
All queries use Server Components or Route Handlers.

────────────────────────────────────────
AUTH ACTIONS (actions/auth.ts)
────────────────────────────────────────
signIn(email, password)
  → supabase.auth.signInWithPassword()
  → fetch profile for role
  → redirect based on role

signUp(formData)
  → supabase.auth.signUp()
  → Insert profile
  → Insert vendor (if role=vendor)
  → Send welcome email via Resend
  → redirect to /login

signOut()
  → supabase.auth.signOut()
  → redirect to /login

forgotPassword(email)
  → supabase.auth.resetPasswordForEmail()
  → redirect to confirm page

resetPassword(password)
  → supabase.auth.updateUser({ password })
  → redirect to /login

────────────────────────────────────────
VENDOR ACTIONS (actions/vendors.ts)
────────────────────────────────────────
createVendor(data)
  → INSERT into vendors
  → INSERT activity_log
  → Send email to vendor

updateVendorStatus(vendorId, status)
  → UPDATE vendors SET status
  → INSERT activity_log

getVendors(filters)
  → SELECT with search, filter by status/category

getVendorById(id)
  → SELECT vendor + profile JOIN

────────────────────────────────────────
RFQ ACTIONS (actions/rfqs.ts)
────────────────────────────────────────
createRFQ(data)
  → INSERT rfqs (status='draft')
  → INSERT rfq_line_items
  → Upload attachments to Supabase Storage
  → INSERT rfq_attachments
  → INSERT rfq_vendor_assignments
  → If action='publish': UPDATE rfqs SET status='published'
  → INSERT activity_log
  → Send email to assigned vendors via Resend
  → Create notifications for vendors

publishRFQ(rfqId)
  → UPDATE rfqs SET status='published'
  → Send emails/notifications to assigned vendors

updateRFQ(rfqId, data)
  → UPDATE rfqs + line_items (only if status='draft')

closeRFQQuotations(rfqId)
  → UPDATE rfqs SET status='quotation_closed'

────────────────────────────────────────
QUOTATION ACTIONS (actions/quotations.ts)
────────────────────────────────────────
saveQuotationDraft(data)
  → UPSERT quotations + line_items (status='draft')

submitQuotation(quotationId)
  → Validate deadline not passed
  → UPDATE quotations SET status='submitted', submitted_at=NOW()
  → UPDATE rfq_vendor_assignments SET status='submitted'
  → INSERT activity_log
  → Notify procurement officer

getQuotationsForRFQ(rfqId)
  → SELECT all quotations for RFQ (procurement/admin)
  → SELECT own quotation only (vendor)

────────────────────────────────────────
COMPARISON ACTIONS (actions/comparison.ts)
────────────────────────────────────────
getQuotationComparison(rfqId)
  → SELECT all submitted quotations with vendor details
  → Include: grand_total, delivery_days, vendor rating, payment_terms, gst

selectVendor(rfqId, quotationId)
  → UPDATE rfqs SET status='vendor_selected'
  → UPDATE quotations SET is_selected=true (selected one)
  → UPDATE quotations SET status='rejected' (others)
  → INSERT activity_log

selectVendorAndApprove(rfqId, quotationId)
  → selectVendor()
  → createApproval()

────────────────────────────────────────
APPROVAL ACTIONS (actions/approvals.ts)
────────────────────────────────────────
createApproval(rfqId, quotationId)
  → INSERT approvals (status='pending')
  → UPDATE rfqs SET status='approval_pending'
  → INSERT activity_log
  → Notify all managers

approveRequest(approvalId, remarks)
  → UPDATE approvals SET status='approved', decided_at, decided_by, remarks
  → UPDATE rfqs SET status='approved'
  → Auto call: generatePurchaseOrder()
  → INSERT activity_log
  → Notify procurement officer

rejectRequest(approvalId, remarks)
  → remarks is REQUIRED (validate)
  → UPDATE approvals SET status='rejected', decided_at, decided_by, remarks
  → UPDATE rfqs SET status='rejected'
  → INSERT activity_log
  → Notify procurement officer

────────────────────────────────────────
PURCHASE ORDER ACTIONS (actions/purchase-orders.ts)
────────────────────────────────────────
generatePurchaseOrder(approvalId)
  → SELECT quotation + vendor + rfq data
  → Calculate CGST = subtotal * 0.09, SGST = subtotal * 0.09
  → INSERT purchase_orders
  → Generate PDF via pdf-lib
  → Upload PDF to Supabase Storage (generated-pos/)
  → UPDATE purchase_orders SET pdf_url
  → UPDATE rfqs SET status='po_generated'
  → INSERT activity_log
  → Notify vendor

sendPOEmail(poId)
  → Fetch PO + vendor email
  → Send via Resend with PDF attachment
  → UPDATE purchase_orders SET status='sent'

────────────────────────────────────────
INVOICE ACTIONS (actions/invoices.ts)
────────────────────────────────────────
generateInvoice(poId)
  → SELECT PO data
  → INSERT invoices
  → Generate PDF via pdf-lib
  → Upload to Supabase Storage (generated-invoices/)
  → UPDATE invoices SET pdf_url
  → INSERT activity_log

sendInvoiceEmail(invoiceId)
  → Fetch invoice + vendor email
  → Send via Resend with PDF attachment
  → UPDATE invoices SET email_sent_at=NOW(), status='sent'

markInvoicePaid(invoiceId)
  → UPDATE invoices SET status='paid', paid_at=NOW()
  → UPDATE vendors SET total_spend += grand_total
  → INSERT activity_log

────────────────────────────────────────
ACTIVITY ACTIONS (actions/activity.ts)
────────────────────────────────────────
getLogs(filters)
  → SELECT from activity_logs
  → Filter by entity_type, date range, actor

NOTE: No createLog() exposed to client. Logs created server-side only.

────────────────────────────────────────
REPORTS ACTIONS (actions/reports.ts)
────────────────────────────────────────
getReportData(month, year)
  → Aggregate: total_spend, active_vendors, po_fulfillment, overdue_invoices
  → Spend by category
  → Top vendors by spend
  → Monthly trend (last 12 months)

exportReport(format, data)
  → 'pdf': generate via pdf-lib
  → 'csv': generate CSV string
  → 'excel': generate XLSX via xlsx library

================================================================================
10. SCREEN-BY-SCREEN UI SPECIFICATION
================================================================================

─────────────────────────────────────────────────────────
SCREEN 1: LOGIN
Route: /login
─────────────────────────────────────────────────────────

Layout: Centered card (max-w-md) on full-height background
Theme:  Light with subtle gradient background

Components:
  - Logo + "VendorBridge" heading
  - Subtitle: "Procurement & Vendor Management ERP"
  - [Avatar/Illustration placeholder - circular]

Form Fields:
  ┌─────────────────────────────────────┐
  │ Username / Email *                  │
  │ [email input]                       │
  ├─────────────────────────────────────┤
  │ Password *                          │
  │ [password input] [show/hide toggle] │
  └─────────────────────────────────────┘

  [Login Button - full width, green]

  [Forgot Password? - link, right aligned]
  [Don't have an account? Register - link]

Validations:
  - Email: required, valid email format
  - Password: required, min 8 characters
  - Show inline error messages below each field
  - Show form-level error for invalid credentials

On Success:
  - Determine role from profile
  - admin/procurement → /dashboard
  - vendor → /vendor/dashboard
  - manager → /approvals

Loading State: Button shows spinner + "Logging in..."

─────────────────────────────────────────────────────────
SCREEN 2: REGISTER
Route: /register
─────────────────────────────────────────────────────────

Layout: Centered card (max-w-lg), scrollable

Form Fields:
  ┌──────────────────┬──────────────────┐
  │ First Name *     │ Last Name *      │
  └──────────────────┴──────────────────┘
  ┌──────────────────┬──────────────────┐
  │ Email *          │ Phone Number *   │
  └──────────────────┴──────────────────┘
  ┌──────────────────┬──────────────────┐
  │ Password *       │ Confirm Password*│
  └──────────────────┴──────────────────┘
  ┌──────────────────┬──────────────────┐
  │ Role * [dropdown]│ Country [dropdown]│
  └──────────────────┴──────────────────┘
  ┌─────────────────────────────────────┐
  │ Additional Information [textarea]   │
  └─────────────────────────────────────┘
  ┌─────────────────────────────────────┐
  │ Profile Photo [upload, optional]    │
  │ Accepts: jpg, png, webp | Max: 5MB  │
  └─────────────────────────────────────┘

CONDITIONAL SECTION (shown only if Role = 'Vendor'):
  ┌─────────────────────────────────────┐
  │ Company Name *                      │
  │ GST Number *                        │
  │ Business Address *                  │
  │ Vendor Category * [dropdown]        │
  └─────────────────────────────────────┘

  [Register Button - full width]
  [Already have an account? Login - link]

Role Dropdown Options:
  - Admin
  - Procurement Officer
  - Vendor
  - Manager

Category Dropdown Options:
  - IT
  - Furniture
  - Logistics
  - Software
  - Stationery
  - Other

Validations:
  - All * fields required
  - Email: unique (check via API)
  - Password: min 8 chars, must match confirm
  - GST: valid format if provided (15-char alphanumeric)
  - Phone: valid format
  - Profile photo: max 5MB, correct type

─────────────────────────────────────────────────────────
SCREEN 3: DASHBOARD
Route: /dashboard
─────────────────────────────────────────────────────────

Layout: Full authenticated layout (sidebar + topnav + main content)

HEADER SECTION:
  - Heading: "Dashboard"
  - Subheading: "Welcome back, [First Name] [Role]"
  - Subtext: "Today's Overview | [Current Date]"

KPI CARDS (row of 4):
  ┌────────────────┬────────────────┬────────────────┬────────────────┐
  │ Active RFQs    │ Pending        │ PO Value       │ Overdue        │
  │ [dynamic #]    │ Approvals      │ This Month     │ Invoices       │
  │                │ [dynamic #]    │ ₹[amount]      │ [dynamic #]    │
  └────────────────┴────────────────┴────────────────┴────────────────┘
  Each card: icon, label, value, trend indicator (% vs last month)

RECENT PURCHASE ORDERS TABLE:
  Heading: "Recent Purchase Orders"
  Columns:
    PO# | Vendor | Amount | Status | Date | Actions
  
  Status badges:
    - Draft     → gray
    - Pending   → yellow
    - Approved  → blue
    - Completed → green
  
  Rows: Last 5 POs
  Link: "View All →" → /purchase-orders

SPENDING TRENDS (two charts side by side):
  Left:  "Monthly Spend" - Line/Bar chart (last 6 months)
  Right: "Spend by Vendor" - Pie/Donut chart (top 5 vendors)

QUICK ACTIONS:
  ┌───────────────────────┬───────────────────────┬──────────────────────┐
  │ [+] New RFQ           │ [+] Add Vendor        │ [📄] View Invoices   │
  └───────────────────────┴───────────────────────┴──────────────────────┘
  (Visible only to procurement_officer and admin)

REALTIME:
  - KPI cards auto-update via Supabase Realtime subscriptions
  - No manual refresh needed

VENDOR DASHBOARD (Route: /vendor/dashboard):
  - "My Assigned RFQs" table
  - "My Submitted Quotations" table
  - "My Purchase Orders" table
  - "My Invoices" table

MANAGER DASHBOARD:
  - Redirect directly to /approvals on login
  - Show pending approval count in sidebar badge

─────────────────────────────────────────────────────────
SCREEN 4: VENDOR MANAGEMENT
Route: /vendors
─────────────────────────────────────────────────────────

HEADER:
  - Heading: "Vendor Management"
  - Button: [+ Add Vendor] (opens modal, procurement + admin only)

SEARCH & FILTER BAR:
  ┌────────────────────────────────┬─────────────────┐
  │ 🔍 Search vendors...           │ [Category Filter]│
  └────────────────────────────────┴─────────────────┘

FILTER TABS:
  [All] [Active] [Pending] [Blocked] [Suspended]

VENDOR TABLE:
  Columns:
    # | Vendor Name | Category | GST Number | Contact | Email | Status | Actions

  Status badges:
    - Pending Verification → yellow
    - Active               → green
    - Blocked              → red
    - Suspended            → gray

  Actions column:
    - [View] button → opens Vendor Detail slide-over/modal

VENDOR DETAIL (slide-over panel or modal):
  Fields displayed:
    - Vendor Name
    - Company Name
    - GST Number
    - Business Address
    - Phone Number
    - Email
    - Category
    - Status (with edit dropdown for admin)
    - Vendor Rating (star display)
    - Total POs
    - Total Spend
    - Created Date

  Admin Actions:
    - Change Status (Active / Blocked / Suspended)
    - View Vendor's Quotation History

ADD VENDOR MODAL (from [+ Add Vendor]):
  - Opens a sheet/dialog
  - Fields: same as vendor section of Register screen
  - On submit: createVendor() action
  - Success: table refreshes, toast notification

SEARCH BEHAVIOR:
  - Realtime search as user types (debounced 300ms)
  - Searches: vendor name, company name, GST, email, phone

─────────────────────────────────────────────────────────
SCREEN 5: RFQ CREATION
Route: /rfqs/new (create), /rfqs (list), /rfqs/[id] (view)
─────────────────────────────────────────────────────────

RFQ LIST PAGE (/rfqs):
  HEADER:
    - Heading: "RFQ Management"
    - Button: [+ Create RFQ] (procurement_officer only)
  
  FILTER TABS:
    [All] [Draft] [Published] [Active] [Closed] [Completed]
  
  TABLE:
    Columns: RFQ# | Title | Category | Deadline | Vendors | Quotations | Status | Actions
  
  Actions:
    - [View] → /rfqs/[id]
    - [Edit] → /rfqs/[id]/edit (only for drafts)

RFQ CREATION FORM (/rfqs/new):
  SECTION 1 - Basic Info:
    ┌─────────────────────────────────────┐
    │ RFQ Title *                         │
    │ [text input]                        │
    ├─────────────────────────────────────┤
    │ Category * [dropdown]               │
    │ IT | Furniture | Logistics | ...    │
    ├─────────────────────────────────────┤
    │ Deadline * [date picker]            │
    │ (must be future date)               │
    ├─────────────────────────────────────┤
    │ Description [textarea]              │
    └─────────────────────────────────────┘

  SECTION 2 - Line Items:
    Heading: "Items Required"
    Table:
      ┌──────────────────┬──────────┬────────┬────────┐
      │ Item Name *      │ Quantity*│ Unit * │ Delete │
      ├──────────────────┼──────────┼────────┼────────┤
      │ [input]          │ [number] │[select]│  [🗑] │
      └──────────────────┴──────────┴────────┴────────┘
    [+ Add Line Item] button below table
    
    Unit options: Nos, Kg, Ltr, Box, Set, Piece, Meter, Pack

  SECTION 3 - Vendor Assignment:
    Heading: "Assign Vendors"
    - Multi-select dropdown (searchable)
    - Shows vendor name + category
    - Min 1 vendor required for publish

  SECTION 4 - Attachments:
    - Drag & drop file upload zone
    - Supported: pdf, docx, xlsx, png, jpg
    - Multiple files allowed
    - Shows uploaded file list with remove option
    - Files stored in: rfq-attachments/[rfq_id]/

  ACTION BUTTONS (bottom):
    [Save Draft]       → status='draft', no email
    [Save & Send Vendors] → status='published', send emails

RFQ DETAIL PAGE (/rfqs/[id]):
  - Shows all RFQ info (read-only)
  - Shows list of assigned vendors + their quotation status
  - Shows current RFQ status with timeline
  - [Close Quotations] button (after deadline)
  - [Compare Quotations] button (if quotations received)
  - Attachments download list

─────────────────────────────────────────────────────────
SCREEN 6: VENDOR QUOTATION SUBMISSION
Route: /vendor/rfqs (list), /vendor/rfqs/[rfqId]/quote (submit)
─────────────────────────────────────────────────────────

VENDOR RFQ LIST (/vendor/rfqs):
  TABLE:
    Columns: RFQ# | Title | Category | Deadline | Status | Actions
  
  Status values (for this vendor):
    - Invited (no action taken)
    - Viewed
    - Quotation Draft
    - Quotation Submitted
  
  Actions:
    - [View & Quote] → /vendor/rfqs/[rfqId]/quote

QUOTATION SUBMISSION FORM (/vendor/rfqs/[rfqId]/quote):
  RFQ SUMMARY BOX (top, read-only):
    - Title, Category, Deadline, Description
    - Line items table (Item, Qty, Unit)

  QUOTATION TABLE:
    ┌──────────────┬──────┬──────┬───────────┬───────────┐
    │ Item         │ Qty  │ Unit │ Unit Price*│   Total   │
    ├──────────────┼──────┼──────┼───────────┼───────────┤
    │ [readonly]   │[ro]  │ [ro] │ [number]  │[auto-calc]│
    └──────────────┴──────┴──────┴───────────┴───────────┘
    (Total = Qty × Unit Price, auto-calculated)

  DELIVERY & TERMS:
    ┌─────────────────────────────────────┐
    │ Delivery Days * [number input]      │
    ├─────────────────────────────────────┤
    │ GST % * [number input, default: 18] │
    ├─────────────────────────────────────┤
    │ Payment Terms [textarea]            │
    │ e.g. "30% advance, 70% on delivery" │
    ├─────────────────────────────────────┤
    │ Warranty Terms [textarea]           │
    ├─────────────────────────────────────┤
    │ Additional Notes [textarea]         │
    └─────────────────────────────────────┘

  CALCULATION PANEL (right side, sticky):
    ┌─────────────────────────────────────┐
    │ Quotation Summary                   │
    ├─────────────────────────────────────┤
    │ Subtotal:        ₹ [auto]           │
    │ GST ([%]):       ₹ [auto]           │
    │ Grand Total:     ₹ [auto]           │
    ├─────────────────────────────────────┤
    │ Delivery in:     [n] days           │
    └─────────────────────────────────────┘
    Auto-updates as user types.

  ACTION BUTTONS:
    [Save Draft]        → status='draft'
    [Submit Quotation]  → status='submitted', triggers notification

  DEADLINE ENFORCEMENT:
    - If current date > RFQ deadline:
      → Show banner: "RFQ deadline has passed. Quotation submission is closed."
      → Disable all input fields
      → Show submitted quotation read-only if exists

  EDIT BEHAVIOR:
    - Vendor can edit and resubmit until deadline
    - After deadline: locked
    - On resubmit: status='modified', updated_at updated

─────────────────────────────────────────────────────────
SCREEN 7: QUOTATION COMPARISON
Route: /rfqs/[rfqId]/compare
─────────────────────────────────────────────────────────

HEADER:
  - Heading: "Quotation Comparison"
  - Subtitle: "[RFQ Title] — [RFQ#]"
  - [Sort By] dropdown: Lowest Price | Fastest Delivery | Highest Rating

COMPARISON TABLE:
  ┌────────────────────┬─────────────┬──────────────┬──────────────┐
  │ Criteria           │ Vendor A    │ Vendor B     │ Vendor C     │
  ├────────────────────┼─────────────┼──────────────┼──────────────┤
  │ Company Name       │ [name]      │ [name]       │ [name]       │
  │ Grand Total        │ ₹[amount]   │ ₹[amount]    │ ₹[amount]    │  ← lowest = green bg
  │ GST %              │ [%]         │ [%]          │ [%]          │
  │ Delivery Days      │ [n] days    │ [n] days     │ [n] days     │  ← fastest = green bg
  │ Vendor Rating      │ ⭐[n]/5    │ ⭐[n]/5     │ ⭐[n]/5     │
  │ Payment Terms      │ [text]      │ [text]       │ [text]       │
  │ Warranty           │ [text]      │ [text]       │ [text]       │
  ├────────────────────┼─────────────┼──────────────┼──────────────┤
  │ ACTIONS            │[Select]     │[Select]      │[Select]      │
  │                    │[Sel+Approve]│[Sel+Approve] │[Sel+Approve] │
  └────────────────────┴─────────────┴──────────────┴──────────────┘

  Highlighting Rules:
    - Lowest Grand Total: green background on that cell
    - Fastest Delivery: green background on that cell
    - Highest Rating: green background on that cell

LINE ITEMS BREAKDOWN (expandable section per vendor):
  - Shows each item with unit price breakdown

ACTION BUTTONS (per vendor column):
  [Select Vendor]
    → Marks vendor as selected
    → Updates rfq status to 'vendor_selected'
    → Rejects other quotations
    → Does NOT create approval (manual step)

  [Select & Request Approval]
    → Marks vendor as selected
    → Creates approval record
    → Notifies managers
    → Updates rfq status to 'approval_pending'

  Confirmation dialog before either action.

SORTING BEHAVIOR:
  - "Lowest Price": reorder vendor columns by grand_total ASC
  - "Fastest Delivery": reorder by delivery_days ASC
  - "Highest Rating": reorder by vendor rating DESC

EMPTY STATE:
  - If no submitted quotations: show "No quotations received yet"

─────────────────────────────────────────────────────────
SCREEN 8: APPROVAL WORKFLOW
Route: /approvals (list), /approvals/[id] (detail)
─────────────────────────────────────────────────────────

APPROVALS LIST (/approvals):
  HEADER:
    - Heading: "Approval Requests"
    - Badge: [n Pending] if any

  FILTER TABS:
    [All] [Pending] [Approved] [Rejected] [Escalated]

  TABLE:
    Columns: Approval# | RFQ Title | Vendor | Amount | Requested By | Date | Status | Actions
    
    Status badges:
      Pending   → yellow + pulsing dot
      Approved  → green
      Rejected  → red
      Escalated → orange
    
    Actions:
      [Review] → /approvals/[id]

APPROVAL DETAIL (/approvals/[id]):
  APPROVAL TIMELINE (visual, top of page):
    ┌──────────┬───────────┬───────────┬────────────┐
    │ Submitted│ L1 Review │ L2 Approve│ Generate PO│
    │ ✅ Done  │ 🔄 Active │ ⏳ Pending│ ⏳ Pending  │
    └──────────┴───────────┴───────────┴────────────┘
    (Each step shows: name, role, status, timestamp)

  APPROVAL CHAIN:
    For each approver in chain:
    ┌─────────────────────────────────────────┐
    │ [Avatar] Name   Role    Status   Date   │
    │           L1 Manager   Pending          │
    └─────────────────────────────────────────┘

  QUOTATION SUMMARY (right panel):
    ┌─────────────────────────────────────────┐
    │ Vendor Name                             │
    │ Grand Total: ₹[amount]                  │
    │ Delivery: [n] days                      │
    │ Rating: ⭐[n]/5                         │
    │ Payment Terms: [text]                   │
    │                                         │
    │ [View Full Quotation] link              │
    └─────────────────────────────────────────┘

  RFQ INFO:
    - RFQ Title, RFQ#, Category, Deadline
    - Requested by: [name] on [date]

  REMARKS BOX (for manager):
    ┌─────────────────────────────────────────┐
    │ Remarks / Comments                      │
    │ [textarea]                              │
    │ (Required if rejecting)                 │
    └─────────────────────────────────────────┘

  ACTION BUTTONS (visible only to manager when status=pending):
    [✅ Approve]   → approveRequest(id, remarks)
    [❌ Reject]    → rejectRequest(id, remarks) [remarks required]

  APPROVAL HISTORY (bottom):
    - List of all decisions with remarks, timestamps

  POST-APPROVAL:
    On Approval:
      → Show "Approved ✅" banner
      → Show "Purchase Order Generated: PO-XXXX" with link
    
    On Rejection:
      → Show "Rejected ❌" banner with rejection reason

─────────────────────────────────────────────────────────
SCREEN 9: PURCHASE ORDERS & INVOICES
Route: /purchase-orders (list), /purchase-orders/[id] (detail)
        /invoices (list), /invoices/[id] (detail)
─────────────────────────────────────────────────────────

PURCHASE ORDER LIST (/purchase-orders):
  TABLE:
    Columns: PO# | RFQ | Vendor | Amount | Status | Date | Actions

  Actions: [View] → /purchase-orders/[id]

PURCHASE ORDER DETAIL (/purchase-orders/[id]):
  TOP ACTION BAR:
    [📥 Download PDF]  [🖨 Print]  [📧 Email to Vendor]

  PO DOCUMENT (styled like actual document):
    ┌────────────────────────────────────────────────────┐
    │ VendorBridge Procurement                           │
    │                              PURCHASE ORDER        │
    │ PO Number: PO-2024-0001     Date: DD/MM/YYYY      │
    ├────────────────────────────────────────────────────┤
    │ Bill To:                    Vendor:                │
    │ [Organization Name]         [Vendor Company Name]  │
    │ [Address]                   [GST Number]           │
    │ [GST Number]                [Address]              │
    │                             [Phone/Email]          │
    ├────────────────────────────────────────────────────┤
    │ Item | Qty | Unit | Unit Price | Total             │
    │ ─────┼─────┼──────┼────────────┼──────            │
    │ ...  │ ... │ ...  │ ...        │ ...               │
    ├────────────────────────────────────────────────────┤
    │                    Subtotal:      ₹[amount]        │
    │                    CGST (9%):     ₹[amount]        │
    │                    SGST (9%):     ₹[amount]        │
    │                    Grand Total:   ₹[amount]        │
    ├────────────────────────────────────────────────────┤
    │ Status: [badge]  Expected Delivery: [date]        │
    └────────────────────────────────────────────────────┘

  [Generate Invoice] button (if no invoice yet)
  [View Invoice] button (if invoice exists)

INVOICE DETAIL (/invoices/[id]):
  TOP ACTION BAR:
    [📥 Download PDF]  [🖨 Print]  [📧 Send Invoice Email]  [✅ Mark as Paid]

  INVOICE DOCUMENT (similar to PO layout):
    - Invoice Number: INV-2024-0001
    - References PO Number
    - Due Date
    - All line items
    - CGST + SGST breakdown
    - Grand Total

  STATUS BADGE:
    Generated      → blue
    Sent           → cyan
    Pending Payment → yellow
    Paid           → green ✅
    Overdue        → red ⚠️
    Cancelled      → gray

  [Mark as Paid] button:
    - Visible only if status ≠ 'paid' and ≠ 'cancelled'
    - On click: confirm dialog → markInvoicePaid()
    - After: status badge updates to "Paid ✅"

  EMAIL INVOICE behavior:
    - Trigger: sendInvoiceEmail()
    - Shows loading state
    - On success: toast "Invoice sent to [vendor email]"
    - Updates email_sent_at timestamp

  PRINT behavior:
    - window.print() with print-only CSS
    - Hides sidebar, topnav, action buttons for print

─────────────────────────────────────────────────────────
SCREEN 10: ACTIVITY LOGS
Route: /activity
─────────────────────────────────────────────────────────

HEADER:
  - Heading: "Activity & Audit Logs"
  - Subtitle: "Immutable procurement audit trail"

FILTER TABS:
  [All] [RFQ] [Quotations] [Approvals] [Invoices] [Vendors] [Users]

DATE FILTER:
  [From Date] [To Date] [Apply]

SEARCH:
  Search by keyword in title/description

TIMELINE LIST:
  Each entry:
  ┌─────────────────────────────────────────────────────┐
  │ [Icon]  [Title - bold]                    [Time]    │
  │         [Description - subtext]                     │
  │         [Entity badge: RFQ-001 / PO-002 etc.]      │
  │         [Actor: done by First Name Last Name]       │
  └─────────────────────────────────────────────────────┘

  Icons by type:
    RFQ created     → 📋 blue
    Quotation       → 💬 purple
    Approval        → ✅/❌ green/red
    PO Generated    → 📦 orange
    Invoice         → 🧾 yellow
    Vendor Added    → 👤 teal
    Invoice Paid    → 💰 green

  Sample Entries:
    "RFQ Created"
    "Procurement Officer created RFQ-2024-0012 for IT Equipment"
    → 2 hours ago

    "Quotation Submitted"
    "Techcore Supplies submitted quotation QT-2024-0034 for RFQ-0012"
    → 1 hour ago

    "Approval Approved"
    "Manager John approved procurement request for ₹45,200"
    → 30 minutes ago

    "Invoice Generated"
    "Invoice INV-2024-0008 generated and sent to vendor"
    → 10 minutes ago

AUDIT RULES (enforced via RLS):
  ⚠️  NO EDIT on any log entry
  ⚠️  NO DELETE on any log entry
  → Logs are append-only, immutable
  → Display "(Immutable)" note in UI

PAGINATION:
  - 20 entries per page
  - Load more / infinite scroll option

REALTIME:
  - New logs appear at top of list automatically (Supabase Realtime)
  - No page refresh needed

─────────────────────────────────────────────────────────
SCREEN 11: REPORTS & ANALYTICS
Route: /reports
─────────────────────────────────────────────────────────

HEADER:
  - Heading: "Reports & Analytics"
  
FILTER BAR:
  ┌──────────────────┬─────────────┬───────────────────┐
  │ Month [dropdown] │ Year [input]│ [Apply] [Export ▼] │
  └──────────────────┴─────────────┴───────────────────┘

  Export dropdown: [Export as PDF] [Export as CSV] [Export as Excel]

KPI CARDS (row of 4):
  ┌──────────────┬──────────────┬──────────────┬──────────────┐
  │ Total Spend  │ Active       │ PO           │ Overdue      │
  │ ₹12.4L      │ Vendors: 28  │ Fulfillment  │ Invoices: 3  │
  │              │              │ 94%          │              │
  └──────────────┴──────────────┴──────────────┴──────────────┘

CHARTS ROW:
  Left (60%): "Spend by Category" - Bar chart or Pie chart
    Categories: IT | Furniture | Stationery | Logistics | Other
    Colors: distinct per category

  Right (40%): "Approval Rate"
    Approved vs Rejected donut chart

MONTHLY TREND CHART (full width):
  "Monthly Procurement Spend (Last 12 Months)"
  Line chart with area fill
  X: Month | Y: Amount in ₹
  Tooltip on hover showing exact values

TOP VENDORS TABLE:
  Heading: "Top Vendors by Spend"
  Columns: Rank | Vendor | Category | Total Spend | PO Count | Avg Delivery | Rating
  Rows: Top 10 vendors
  Sortable columns

PROCUREMENT STATS TABLE:
  Columns: Metric | This Month | Last Month | Change
  Rows:
    Total RFQs Created
    Quotations Received
    Approvals Approved
    Approvals Rejected
    POs Generated
    Invoices Generated
    Invoices Paid

EXPORT BEHAVIOR:
  - PDF: generate report as PDF via pdf-lib, download
  - CSV: generate CSV with all table data, download
  - Excel: generate XLSX, download

================================================================================
11. REALTIME EVENTS ARCHITECTURE
================================================================================

Use Supabase Realtime (Postgres Changes) for live updates.

CLIENT SUBSCRIPTION SETUP (for each relevant page):

  // In client component:
  useEffect(() => {
    const channel = supabase
      .channel('rfq-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'rfqs'
      }, (payload) => {
        // Update local state
      })
      .subscribe()
    
    return () => supabase.removeChannel(channel)
  }, [])

REALTIME EVENTS TABLE:
──────────────────────────────────────────────────────────────────────────────
Event                    | Trigger               | Who Sees It
──────────────────────────────────────────────────────────────────────────────
RFQ Created              | INSERT rfqs            | Assigned vendors (notification)
RFQ Published            | UPDATE rfqs.status     | Assigned vendors
Quotation Submitted      | INSERT quotations       | Procurement officer
Quotation Updated        | UPDATE quotations       | Procurement officer
Vendor Selected          | UPDATE rfqs.status     | Selected vendor
Approval Created         | INSERT approvals        | All managers
Approval Decided         | UPDATE approvals.status | Procurement officer
PO Generated             | INSERT purchase_orders  | Vendor
Invoice Generated        | INSERT invoices         | Vendor, Finance
Invoice Paid             | UPDATE invoices.status  | Vendor
New Notification         | INSERT notifications    | notification.user_id user
──────────────────────────────────────────────────────────────────────────────

DASHBOARD REALTIME (updates without refresh):
  - KPI card values update automatically
  - New POs appear in recent table
  - Notification bell badge count updates

================================================================================
12. NOTIFICATION SYSTEM
================================================================================

IN-APP NOTIFICATIONS:
  - Bell icon in top navbar
  - Badge count showing unread count
  - Dropdown showing last 10 notifications
  - Click → navigates to relevant entity
  - "Mark all as read" button

NOTIFICATION TYPES & TRIGGERS:
──────────────────────────────────────────────────────────────────────────────
Type                     | Trigger                  | Recipient
──────────────────────────────────────────────────────────────────────────────
rfq_created              | RFQ published             | Assigned vendors
quotation_received       | Vendor submits quotation  | Procurement officer
approval_pending         | Approval created          | All managers
approval_approved        | Manager approves          | Procurement officer
approval_rejected        | Manager rejects           | Procurement officer
po_generated             | After approval            | Vendor
invoice_generated        | Invoice created           | Vendor, Finance team
invoice_paid             | Invoice marked paid       | Vendor
vendor_added             | New vendor created        | Admin
deadline_approaching     | 24h before RFQ deadline   | Assigned vendors (cron)
──────────────────────────────────────────────────────────────────────────────

EMAIL NOTIFICATIONS (via Resend):
  Templates (React Email):
  
  1. RFQ Invitation Email (to vendor)
     - Subject: "New RFQ: [Title] - VendorBridge"
     - Body: RFQ title, deadline, items overview, [Submit Quotation] CTA button
  
  2. Quotation Received (to procurement officer)
     - Subject: "[Vendor] submitted quotation for [RFQ Title]"
     - Body: Quotation summary, [View Comparison] CTA
  
  3. Approval Request (to managers)
     - Subject: "Approval Required: [RFQ Title] - ₹[Amount]"
     - Body: Vendor, amount, deadline, [Review Now] CTA
  
  4. Approval Result (to procurement officer)
     - Subject: "Approved/Rejected: [RFQ Title]"
     - Body: Decision, remarks if rejected, [View PO] CTA if approved
  
  5. PO Issued (to vendor)
     - Subject: "Purchase Order [PO#] - VendorBridge"
     - Body: PO summary, PDF attachment
  
  6. Invoice (to vendor/finance)
     - Subject: "Invoice [INV#] for [PO#] - VendorBridge"
     - Body: Invoice summary, due date, PDF attachment, [Pay Now] CTA

SUPABASE EDGE FUNCTION for emails:
  Function: send-email
  Triggered via: supabase.functions.invoke('send-email', { body: payload })
  Uses Resend SDK internally

================================================================================
13. AUDIT TRAIL SYSTEM
================================================================================

DESIGN PRINCIPLES:
  - Immutable: no UPDATE or DELETE via RLS
  - Write-once: only INSERT allowed
  - Server-side only: no client-side log creation
  - Comprehensive: every significant action logged

ACTIONS LOGGED:
  auth.*           : user_signed_in, user_signed_out, password_changed
  vendor.*         : vendor_created, vendor_status_changed, vendor_updated
  rfq.*            : rfq_created, rfq_published, rfq_closed, rfq_completed
  quotation.*      : quotation_draft_saved, quotation_submitted, quotation_modified
  comparison.*     : vendor_selected
  approval.*       : approval_created, approval_approved, approval_rejected
  po.*             : po_generated, po_sent, po_delivered
  invoice.*        : invoice_generated, invoice_sent, invoice_paid, invoice_cancelled
  user.*           : user_created, user_suspended, role_changed

LOG ENTRY FORMAT:
  {
    actor_id: UUID,
    action: 'quotation_submitted',
    entity_type: 'quotation',
    entity_id: UUID,
    title: 'Quotation Submitted',
    description: 'Techcore Supplies submitted quotation QT-2024-0034 for RFQ-2024-0012',
    metadata: {
      rfq_id: UUID,
      vendor_id: UUID,
      grand_total: 45200,
      quotation_number: 'QT-2024-0034'
    },
    created_at: TIMESTAMPTZ
  }

RLS ENFORCEMENT:
  CREATE POLICY "logs_no_update" ON activity_logs
    FOR UPDATE USING (false);
  
  CREATE POLICY "logs_no_delete" ON activity_logs
    FOR DELETE USING (false);

================================================================================
14. FILE STORAGE ARCHITECTURE
================================================================================

SUPABASE STORAGE BUCKETS:
──────────────────────────────────────────────────────
Bucket                | Contents              | Public?
──────────────────────────────────────────────────────
rfq-attachments       | RFQ files             | No (signed URL)
quotation-files       | Vendor attachments    | No (signed URL)
vendor-documents      | GST certs, etc.       | No (signed URL)
generated-invoices    | Invoice PDFs          | No (signed URL)
generated-pos         | PO PDFs               | No (signed URL)
profile-images        | User avatars          | Yes
──────────────────────────────────────────────────────

FILE NAMING CONVENTION:
  rfq-attachments: rfq-attachments/[rfq_id]/[timestamp]_[filename]
  generated-pos:   generated-pos/[po_number].pdf
  generated-invoices: generated-invoices/[inv_number].pdf
  profile-images:  profile-images/[user_id]/avatar.[ext]

UPLOAD IMPLEMENTATION:
  - Use Supabase Storage JS SDK
  - Validate file type and size client-side before upload
  - Use signed URLs for private bucket access (1 hour expiry)
  - For PDFs: generate server-side via Edge Function, upload directly

FILE SIZE LIMITS:
  Profile photos:    5 MB
  RFQ attachments:   10 MB per file, max 5 files
  Vendor documents:  10 MB
  Generated PDFs:    No limit (internal)

================================================================================
15. EMAIL SERVICE INTEGRATION
================================================================================

PROVIDER: Resend (resend.com)
SDK: resend npm package
Templates: React Email components

SETUP:
  npm install resend @react-email/components

EDGE FUNCTION: supabase/functions/send-email/index.ts
  - Receives: { to, subject, template, data }
  - Renders React Email template to HTML
  - Sends via Resend API
  - Returns success/error

EMAIL SENDING IN SERVER ACTIONS:
  import { Resend } from 'resend'
  const resend = new Resend(process.env.RESEND_API_KEY)
  
  await resend.emails.send({
    from: 'VendorBridge <noreply@vendorbridge.com>',
    to: vendorEmail,
    subject: `New RFQ: ${rfqTitle}`,
    react: RFQInvitationEmail({ rfq, vendor })
  })

REACT EMAIL TEMPLATES NEEDED:
  - WelcomeEmail
  - RFQInvitationEmail
  - QuotationReceivedEmail
  - ApprovalRequestEmail
  - ApprovalDecisionEmail
  - PurchaseOrderEmail
  - InvoiceEmail
  - PasswordResetEmail

================================================================================
16. PDF GENERATION
================================================================================

LIBRARY: pdf-lib (server-side, in Supabase Edge Functions)
         react-pdf (client-side viewing)

PDF TYPES:
  1. Purchase Order PDF
  2. Invoice PDF

GENERATION FLOW (server-side):
  1. Call generatePO(poId) server action
  2. Fetch all data (PO + line items + vendor + company info)
  3. Call Supabase Edge Function: generate-pdf
  4. Edge Function uses pdf-lib to create PDF
  5. Upload to Supabase Storage
  6. Return storage URL
  7. Update purchase_orders.pdf_url

PDF LAYOUT (Purchase Order):
  - Header: Company logo + "PURCHASE ORDER" heading
  - PO Number + Date (top right)
  - Bill To section (company info)
  - Vendor section
  - Line items table with borders
  - Calculations: Subtotal, CGST, SGST, Grand Total
  - Terms & Conditions (standard text)
  - Authorized Signature line

PDF LAYOUT (Invoice):
  - Same as PO but headed "TAX INVOICE"
  - Invoice Number + Invoice Date + Due Date
  - Payment instructions
  - Bank details (if configured)
  - GST breakdown (CGST + SGST)

CLIENT-SIDE VIEWING:
  Use react-pdf to render PDFs in browser:
  import { Document, Page } from 'react-pdf'
  → Renders in embedded viewer within page

PRINT:
  - window.print() with @media print CSS
  - Hide all UI elements except the document

================================================================================
17. STATE MACHINES (ALL ENTITIES)
================================================================================

RFQ STATE MACHINE:
  draft
    → [publish] → published
  published
    → [auto after deadline] → quotation_closed
    → [manual close] → quotation_closed
  quotation_closed
    → [select vendor] → vendor_selected
  vendor_selected
    → [request approval] → approval_pending
  approval_pending
    → [manager approves] → approved
    → [manager rejects] → rejected
  approved
    → [auto after PO creation] → po_generated
  po_generated
    → [all delivery complete] → completed
  rejected
    → [restart] → draft (new RFQ)

QUOTATION STATE MACHINE:
  draft
    → [vendor submits] → submitted
  submitted
    → [vendor edits before deadline] → modified → submitted
    → [deadline passes] → expired (if not submitted)
    → [vendor selected] → accepted
    → [other vendor selected] → rejected

APPROVAL STATE MACHINE:
  pending
    → [manager approves] → approved
    → [manager rejects] → rejected
    → [escalate] → escalated
  escalated
    → [senior manager approves] → approved
    → [senior manager rejects] → rejected

PURCHASE ORDER STATE MACHINE:
  generated
    → [send to vendor] → sent
  sent
    → [vendor acknowledges] → accepted
  accepted
    → [items delivered] → delivered
  delivered
    → [invoice paid] → closed

INVOICE STATE MACHINE:
  generated
    → [send email] → sent
  sent
    → [awaiting payment] → pending_payment
  pending_payment
    → [mark paid] → paid
    → [due date passes without payment] → overdue (cron job)
  overdue
    → [mark paid] → paid
    → [cancel] → cancelled
  paid → (terminal state)
  cancelled → (terminal state)

================================================================================
18. VALIDATION RULES (ALL FORMS)
================================================================================

GLOBAL RULES:
  - All validations use Zod schemas
  - Validated in both client (useForm) and server (server action)
  - Never trust client-only validation

LOGIN:
  email:    required, valid email
  password: required, min 8 chars

REGISTER:
  first_name: required, min 2 chars, max 50
  last_name:  required, min 2 chars, max 50
  email:      required, valid email, unique (async check)
  phone:      required, valid phone (10 digits, Indian format)
  password:   required, min 8, max 100, at least 1 number
  confirm:    must match password
  role:       required, one of enum values
  avatar:     optional, max 5MB, jpg/png/webp only
  
  VENDOR EXTRAS:
  company_name:     required if role=vendor
  gst_number:       required if role=vendor, regex: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/
  business_address: required if role=vendor

RFQ CREATION:
  title:        required, min 5, max 200
  category:     required, one of enum
  deadline:     required, must be >= tomorrow (future only)
  description:  optional, max 2000
  line_items:   min 1 item required
    item_name:  required, min 2, max 100
    quantity:   required, > 0, max 99999
    unit:       required, one of enum
  vendors:      min 1 vendor required for publish (not for draft)
  attachments:  optional, max 5 files, max 10MB each

QUOTATION SUBMISSION:
  line_items:     all unit_prices must be > 0
  delivery_days:  required, > 0, integer, max 365
  gst_percentage: required, 0-28 (valid GST rates)
  payment_terms:  optional, max 500
  notes:          optional, max 1000
  BUSINESS RULE:  Cannot submit after RFQ deadline

APPROVAL:
  remarks on rejection: REQUIRED
  remarks on approval:  optional

INVOICE MARK PAID:
  requires confirmation dialog click

================================================================================
19. NAVIGATION & ROUTING
================================================================================

PUBLIC ROUTES:
  /                   → redirect to /login if not authed
  /login              → Login screen
  /register           → Register screen
  /forgot-password    → Forgot password
  /reset-password     → Reset password

AUTHENTICATED ROUTES (all protected by middleware):

  Admin / Procurement:
    /dashboard                      → Dashboard
    /vendors                        → Vendor list
    /vendors/[id]                   → Vendor detail
    /rfqs                           → RFQ list
    /rfqs/new                       → Create RFQ
    /rfqs/[id]                      → RFQ detail
    /rfqs/[id]/edit                 → Edit RFQ (draft only)
    /rfqs/[id]/compare              → Quotation comparison
    /quotations                     → All quotations
    /quotations/[id]                → Quotation detail
    /approvals                      → Approval list
    /approvals/[id]                 → Approval detail
    /purchase-orders                → PO list
    /purchase-orders/[id]           → PO detail
    /invoices                       → Invoice list
    /invoices/[id]                  → Invoice detail
    /reports                        → Reports & Analytics
    /activity                       → Activity logs
    /settings                       → User settings

  Vendor:
    /vendor/dashboard               → Vendor dashboard
    /vendor/rfqs                    → Assigned RFQs
    /vendor/rfqs/[rfqId]/quote      → Submit quotation
    /vendor/quotations              → My quotations
    /vendor/purchase-orders         → My POs
    /vendor/invoices                → My invoices
    /vendor/activity                → My activity

  Manager:
    /approvals                      → Approval queue (default landing)
    /approvals/[id]                 → Approval detail
    /purchase-orders                → View POs
    /invoices                       → View invoices
    /activity                       → Activity logs
    /reports                        → Reports (view only)

SIDEBAR NAVIGATION (all authenticated screens):
  Dashboard
  Vendors
  RFQ's
  Quotations
  Approvals           [badge: pending count]
  Purchase Orders
  Invoices
  Reports
  Activity

  Active page: highlighted in green

BREADCRUMBS:
  All nested pages show breadcrumbs:
  Dashboard > RFQs > RFQ-2024-0012 > Compare Quotations

================================================================================
20. ERROR HANDLING
================================================================================

CLIENT-SIDE ERRORS:
  - Form validation: inline errors below field using Zod
  - API errors: toast notifications (Sonner)
  - Network errors: "Something went wrong. Try again." toast
  - 404: custom /not-found page
  - 403: custom /unauthorized page

SERVER-SIDE ERRORS:
  - Server actions return { success, data, error } objects
  - Never expose raw database errors to client
  - Log errors to console.error (or logging service)

LOADING STATES:
  - Buttons show spinner + disabled during mutations
  - Tables show skeleton loaders during initial fetch
  - Charts show skeleton during data load
  - Forms disabled during submission

EMPTY STATES:
  - Each list/table has a designed empty state
  - With icon, message, and CTA button where relevant
  Examples:
    "No RFQs found. Create your first RFQ →"
    "No quotations received yet. Waiting for vendors."
    "No pending approvals."

DEADLINE EXPIRY:
  - If user tries to submit quotation after deadline:
    Server action returns { error: 'Deadline has passed' }
    Client shows: "Submission closed. RFQ deadline has passed."

CONCURRENT MODIFICATION:
  - If two managers try to approve same request:
    Second approve fails with: "This approval has already been decided."

================================================================================
21. EDGE CASES & BUSINESS RULES
================================================================================

RFQ RULES:
  - A draft RFQ cannot be published without at least 1 vendor assigned
  - A draft RFQ cannot be published without at least 1 line item
  - An RFQ deadline must be in the future (server-side validation)
  - After deadline: no new quotations accepted (enforced server-side)
  - An RFQ can be cancelled only by admin (new status: cancelled)
  - Only one vendor can be selected per RFQ

QUOTATION RULES:
  - Vendor can only submit one quotation per RFQ
  - Vendor can edit and resubmit until deadline
  - After deadline: no edits allowed (read-only UI + server-side block)
  - If vendor not assigned to RFQ: cannot access quotation form
  - Quotation numbers auto-incremented (no manual input)

APPROVAL RULES:
  - Rejection requires mandatory remarks
  - An approved approval auto-triggers PO generation
  - A rejected approval returns RFQ to 'vendor_selected' state
    (procurement can select a different vendor or restart)
  - Only managers can approve/reject (RLS enforced)

PURCHASE ORDER RULES:
  - PO is auto-generated after approval (no manual trigger needed)
  - PO number is sequential and immutable
  - PO cannot be edited after generation
  - Invoice can only be generated from an existing PO

INVOICE RULES:
  - One invoice per PO
  - If invoice is overdue (due_date < today AND status != 'paid'):
    → Cron job (Supabase Edge Function, runs daily) marks as 'overdue'
    → Notification sent to relevant users
  - Invoice cannot be regenerated if one exists for PO

VENDOR RULES:
  - Blocked vendors cannot receive new RFQ assignments
  - Blocked vendors cannot submit new quotations
  - Blocked vendor's existing quotations remain for audit purposes
  - Vendor cannot see other vendors' quotations (RLS enforced)
  - Vendor cannot see competitor's pricing in comparison screen

GENERAL:
  - Audit logs are immutable (RLS: UPDATE/DELETE = false for all)
  - All monetary values stored in NUMERIC(15,2) — no floating point issues
  - Tax = CGST (9%) + SGST (9%) = 18% total by default
    (configurable: GST can be 5%, 12%, 18%, 28%)
  - All timestamps stored as TIMESTAMPTZ (timezone-aware)
  - Soft deletes where needed: use is_active = false, never DELETE

================================================================================
22. DEPLOYMENT NOTES
================================================================================

ENVIRONMENT SETUP:
  1. Create Supabase project
  2. Run migrations (SQL files in /supabase/migrations/)
  3. Enable Realtime on tables:
     rfqs, quotations, approvals, purchase_orders, invoices, notifications
  4. Create storage buckets (public/private as specified)
  5. Deploy Edge Functions:
     supabase functions deploy send-email
     supabase functions deploy generate-pdf
     supabase functions deploy check-overdue-invoices (cron)
  6. Set environment variables in Vercel/hosting

VERCEL DEPLOYMENT:
  - Platform: Vercel (recommended for Next.js)
  - Set all env vars in Vercel dashboard
  - Enable Edge Runtime for middleware

CRON JOBS (Supabase Edge Functions + pg_cron):
  - check-overdue-invoices: runs daily at midnight
    → UPDATE invoices SET status='overdue' WHERE due_date < NOW() AND status NOT IN ('paid', 'cancelled')
    → Send overdue notifications

DATABASE MIGRATIONS ORDER:
  01_enable_extensions.sql       (uuid-ossp, pg_cron)
  02_create_sequences.sql        (rfq_seq, qt_seq, po_seq, inv_seq)
  03_create_profiles.sql
  04_create_vendors.sql
  05_create_rfqs.sql
  06_create_rfq_line_items.sql
  07_create_rfq_attachments.sql
  08_create_rfq_vendor_assignments.sql
  09_create_quotations.sql
  10_create_quotation_line_items.sql
  11_create_approvals.sql
  12_create_purchase_orders.sql
  13_create_invoices.sql
  14_create_activity_logs.sql
  15_create_notifications.sql
  16_rls_policies.sql
  17_triggers.sql                (auto-create profile on signup, auto-update timestamps)
  18_functions.sql               (generate_rfq_number etc.)
  19_indexes.sql                 (performance indexes)

KEY INDEXES FOR PERFORMANCE:
  CREATE INDEX idx_rfqs_status ON rfqs(status);
  CREATE INDEX idx_rfqs_created_by ON rfqs(created_by);
  CREATE INDEX idx_quotations_rfq_id ON quotations(rfq_id);
  CREATE INDEX idx_quotations_vendor_id ON quotations(vendor_id);
  CREATE INDEX idx_approvals_status ON approvals(status);
  CREATE INDEX idx_activity_logs_entity ON activity_logs(entity_type, entity_id);
  CREATE INDEX idx_activity_logs_actor ON activity_logs(actor_id);
  CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);

================================================================================
END OF VENDORBRIDGE PRD v1.0
================================================================================
Total Modules: 10
Total Screens: 11
Total DB Tables: 15
User Roles: 4
Workflow States: 30+
================================================================================