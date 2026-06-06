-- VendorBridge Mock Data Seed Script
-- Use this script to insert demo data for a full workflow demonstration.

-- 1. Create Mock Vendors (Assuming some Profiles exist or will be linked later)
-- Note: Replace 'profile_id' with valid UUIDs if you have pre-existing users.
-- For a YouTube demo, you can run this to populate the Vendor table instantly.

INSERT INTO public.vendors (company_name, gst_number, business_address, category, status, rating, total_pos, total_spend)
VALUES 
  ('Apex Office Supplies', '27AAPCA8934L1Z1', '123 Business Hub, Mumbai', 'Stationery', 'active', 4.8, 12, 450000),
  ('Nexus IT Solutions', '29BBPCN9234K1Z2', 'Tech Park, Bangalore', 'IT', 'active', 4.5, 8, 850000),
  ('Global Furniture Works', '07CCPCN8234M1Z3', 'Industrial Area, Delhi', 'Furniture', 'active', 3.9, 4, 320000),
  ('Swift Logistics Co.', '33DDPCN7234N1Z4', 'Transport Nagar, Chennai', 'Logistics', 'active', 4.2, 22, 1200000),
  ('CloudSoft Technologies', '09EEPCN6234O1Z5', 'IT Corridor, Hyderabad', 'Software', 'active', 4.9, 15, 2500000),
  ('Urban Decor Providers', '19FFPCN5234P1Z6', 'Sector 5, Kolkata', 'Furniture', 'pending', 0.0, 0, 0),
  ('NextGen Electronics', '24GGPCN4234Q1Z7', 'GIDC, Ahmedabad', 'IT', 'active', 3.5, 2, 85000);

-- 2. Mock Ratings Update for any existing vendors with 0 rating
UPDATE public.vendors 
SET 
  rating = ROUND((RANDOM() * 1.5 + 3.5)::numeric, 1), -- Random rating between 3.5 and 5.0
  total_pos = FLOOR(RANDOM() * 20 + 1), -- Random POs between 1 and 20
  total_spend = FLOOR(RANDOM() * 500000 + 50000) -- Random spend between 50k and 550k
WHERE rating = 0 AND status = 'active';

-- Note: The RFQ, Quotations, and Invoices tables can be driven organically 
-- through the UI during the demo, which makes for a much better video presentation.
