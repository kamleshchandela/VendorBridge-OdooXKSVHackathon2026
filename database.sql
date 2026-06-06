-- Database Schema for VendorBridge

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL UNIQUE,
  phone text,
  role text NOT NULL CHECK (role = ANY (ARRAY['admin'::text, 'procurement_officer'::text, 'vendor'::text, 'manager'::text])),
  country text,
  avatar_url text,
  additional_info text,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  PRIMARY KEY (id)
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.vendors (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  profile_id uuid,
  company_name text NOT NULL,
  gst_number text UNIQUE,
  business_address text,
  category text NOT NULL CHECK (category = ANY (ARRAY['IT'::text, 'Furniture'::text, 'Logistics'::text, 'Software'::text, 'Stationery'::text, 'Other'::text])),
  status text DEFAULT 'pending'::text CHECK (status = ANY (ARRAY['pending'::text, 'active'::text, 'blocked'::text, 'suspended'::text])),
  rating numeric DEFAULT 0,
  total_pos integer DEFAULT 0,
  total_spend numeric DEFAULT 0,
  created_by uuid,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  PRIMARY KEY (id)
);

ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.rfqs (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  rfq_number text NOT NULL UNIQUE DEFAULT generate_rfq_number(),
  title text NOT NULL,
  category text NOT NULL,
  description text,
  deadline date NOT NULL,
  status text DEFAULT 'draft'::text CHECK (status = ANY (ARRAY['draft'::text, 'published'::text, 'responses_open'::text, 'quotation_closed'::text, 'vendor_selected'::text, 'approval_pending'::text, 'approved'::text, 'rejected'::text, 'po_generated'::text, 'completed'::text])),
  created_by uuid,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  PRIMARY KEY (id)
);

ALTER TABLE public.rfqs ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.rfq_line_items (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  rfq_id uuid,
  item_name text NOT NULL,
  quantity numeric NOT NULL,
  unit text NOT NULL,
  description text,
  sort_order integer DEFAULT 0,
  PRIMARY KEY (id)
);

ALTER TABLE public.rfq_line_items ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.rfq_attachments (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  rfq_id uuid,
  file_name text NOT NULL,
  file_url text NOT NULL,
  file_size integer,
  file_type text,
  uploaded_by uuid,
  uploaded_at timestamp with time zone DEFAULT now(),
  PRIMARY KEY (id)
);

ALTER TABLE public.rfq_attachments ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.rfq_vendor_assignments (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  rfq_id uuid,
  vendor_id uuid,
  status text DEFAULT 'invited'::text CHECK (status = ANY (ARRAY['invited'::text, 'viewed'::text, 'submitted'::text, 'declined'::text])),
  invited_at timestamp with time zone DEFAULT now(),
  viewed_at timestamp with time zone,
  submitted_at timestamp with time zone,
  PRIMARY KEY (id)
);

ALTER TABLE public.rfq_vendor_assignments ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.quotations (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  quotation_number text NOT NULL UNIQUE DEFAULT generate_qt_number(),
  rfq_id uuid,
  vendor_id uuid,
  status text DEFAULT 'draft'::text CHECK (status = ANY (ARRAY['draft'::text, 'submitted'::text, 'modified'::text, 'expired'::text, 'accepted'::text, 'rejected'::text])),
  gst_percentage numeric DEFAULT 18,
  subtotal numeric DEFAULT 0,
  gst_amount numeric DEFAULT 0,
  grand_total numeric DEFAULT 0,
  delivery_days integer,
  notes text,
  payment_terms text,
  warranty_terms text,
  is_selected boolean DEFAULT false,
  submitted_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  PRIMARY KEY (id)
);

ALTER TABLE public.quotations ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.quotation_line_items (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  quotation_id uuid,
  rfq_line_item_id uuid,
  item_name text NOT NULL,
  quantity numeric NOT NULL,
  unit text NOT NULL,
  unit_price numeric NOT NULL,
  total_price numeric DEFAULT (quantity * unit_price),
  PRIMARY KEY (id)
);

ALTER TABLE public.quotation_line_items ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.approvals (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  rfq_id uuid,
  quotation_id uuid,
  vendor_id uuid,
  requested_by uuid,
  status text DEFAULT 'pending'::text CHECK (status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text, 'escalated'::text])),
  level integer DEFAULT 1,
  remarks text,
  decided_by uuid,
  decided_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  PRIMARY KEY (id)
);

ALTER TABLE public.approvals ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.purchase_orders (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  po_number text NOT NULL UNIQUE DEFAULT generate_po_number(),
  rfq_id uuid,
  quotation_id uuid,
  vendor_id uuid,
  approval_id uuid,
  status text DEFAULT 'generated'::text CHECK (status = ANY (ARRAY['generated'::text, 'sent'::text, 'accepted'::text, 'delivered'::text, 'closed'::text])),
  subtotal numeric,
  cgst numeric,
  sgst numeric,
  grand_total numeric,
  delivery_address text,
  expected_delivery date,
  pdf_url text,
  generated_by uuid,
  generated_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  PRIMARY KEY (id)
);

ALTER TABLE public.purchase_orders ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.invoices (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  invoice_number text NOT NULL UNIQUE DEFAULT generate_inv_number(),
  po_id uuid,
  vendor_id uuid,
  status text DEFAULT 'generated'::text CHECK (status = ANY (ARRAY['generated'::text, 'sent'::text, 'pending_payment'::text, 'paid'::text, 'overdue'::text, 'cancelled'::text])),
  subtotal numeric,
  cgst numeric,
  sgst numeric,
  grand_total numeric,
  due_date date,
  paid_at timestamp with time zone,
  pdf_url text,
  email_sent_at timestamp with time zone,
  generated_by uuid,
  generated_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  PRIMARY KEY (id)
);

ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.activity_logs (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  actor_id uuid,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  title text NOT NULL,
  description text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone DEFAULT now(),
  PRIMARY KEY (id)
);

ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid,
  type text NOT NULL,
  title text NOT NULL,
  message text,
  entity_type text,
  entity_id uuid,
  is_read boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now(),
  PRIMARY KEY (id)
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Foreign Keys
ALTER TABLE public.approvals ADD CONSTRAINT approvals_requested_by_fkey FOREIGN KEY (requested_by) REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.approvals ADD CONSTRAINT approvals_decided_by_fkey FOREIGN KEY (decided_by) REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.purchase_orders ADD CONSTRAINT purchase_orders_generated_by_fkey FOREIGN KEY (generated_by) REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.notifications ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.vendors ADD CONSTRAINT vendors_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.vendors ADD CONSTRAINT vendors_profile_id_fkey FOREIGN KEY (profile_id) REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public.invoices ADD CONSTRAINT invoices_generated_by_fkey FOREIGN KEY (generated_by) REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.rfq_attachments ADD CONSTRAINT rfq_attachments_uploaded_by_fkey FOREIGN KEY (uploaded_by) REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.rfqs ADD CONSTRAINT rfqs_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.activity_logs ADD CONSTRAINT activity_logs_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.invoices ADD CONSTRAINT invoices_vendor_id_fkey FOREIGN KEY (vendor_id) REFERENCES public.vendors(id) ON DELETE SET NULL;
ALTER TABLE public.purchase_orders ADD CONSTRAINT purchase_orders_vendor_id_fkey FOREIGN KEY (vendor_id) REFERENCES public.vendors(id) ON DELETE SET NULL;
ALTER TABLE public.rfq_vendor_assignments ADD CONSTRAINT rfq_vendor_assignments_vendor_id_fkey FOREIGN KEY (vendor_id) REFERENCES public.vendors(id) ON DELETE SET NULL;
ALTER TABLE public.approvals ADD CONSTRAINT approvals_vendor_id_fkey FOREIGN KEY (vendor_id) REFERENCES public.vendors(id) ON DELETE SET NULL;
ALTER TABLE public.quotations ADD CONSTRAINT quotations_vendor_id_fkey FOREIGN KEY (vendor_id) REFERENCES public.vendors(id) ON DELETE SET NULL;
ALTER TABLE public.rfq_attachments ADD CONSTRAINT rfq_attachments_rfq_id_fkey FOREIGN KEY (rfq_id) REFERENCES public.rfqs(id) ON DELETE SET NULL;
ALTER TABLE public.rfq_line_items ADD CONSTRAINT rfq_line_items_rfq_id_fkey FOREIGN KEY (rfq_id) REFERENCES public.rfqs(id) ON DELETE SET NULL;
ALTER TABLE public.rfq_vendor_assignments ADD CONSTRAINT rfq_vendor_assignments_rfq_id_fkey FOREIGN KEY (rfq_id) REFERENCES public.rfqs(id) ON DELETE SET NULL;
ALTER TABLE public.quotations ADD CONSTRAINT quotations_rfq_id_fkey FOREIGN KEY (rfq_id) REFERENCES public.rfqs(id) ON DELETE SET NULL;
ALTER TABLE public.approvals ADD CONSTRAINT approvals_rfq_id_fkey FOREIGN KEY (rfq_id) REFERENCES public.rfqs(id) ON DELETE SET NULL;
ALTER TABLE public.purchase_orders ADD CONSTRAINT purchase_orders_rfq_id_fkey FOREIGN KEY (rfq_id) REFERENCES public.rfqs(id) ON DELETE SET NULL;
ALTER TABLE public.quotation_line_items ADD CONSTRAINT quotation_line_items_rfq_line_item_id_fkey FOREIGN KEY (rfq_line_item_id) REFERENCES public.rfq_line_items(id) ON DELETE SET NULL;
ALTER TABLE public.approvals ADD CONSTRAINT approvals_quotation_id_fkey FOREIGN KEY (quotation_id) REFERENCES public.quotations(id) ON DELETE SET NULL;
ALTER TABLE public.quotation_line_items ADD CONSTRAINT quotation_line_items_quotation_id_fkey FOREIGN KEY (quotation_id) REFERENCES public.quotations(id) ON DELETE SET NULL;
ALTER TABLE public.purchase_orders ADD CONSTRAINT purchase_orders_quotation_id_fkey FOREIGN KEY (quotation_id) REFERENCES public.quotations(id) ON DELETE SET NULL;
ALTER TABLE public.purchase_orders ADD CONSTRAINT purchase_orders_approval_id_fkey FOREIGN KEY (approval_id) REFERENCES public.approvals(id) ON DELETE SET NULL;
ALTER TABLE public.invoices ADD CONSTRAINT invoices_po_id_fkey FOREIGN KEY (po_id) REFERENCES public.purchase_orders(id) ON DELETE SET NULL;
