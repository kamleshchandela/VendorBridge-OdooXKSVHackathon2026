import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const DEFAULT_PASSWORD = 'Password123!';

async function ensureUser(email, firstName, lastName, role, category = null, companyName = null) {
  // First check if user exists in profiles
  const { data: existingProfile } = await supabase.from('profiles').select('id').eq('email', email).single();
  
  let userId;
  
  if (existingProfile) {
    console.log(`User ${email} already exists.`);
    userId = existingProfile.id;
  } else {
    // Sign up
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password: DEFAULT_PASSWORD,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
          role: role,
          ...(role === 'vendor' && {
            company_name: companyName,
            vendor_category: category,
            business_address: '123 Business St',
            gst_number: `27AAB${Math.floor(1000 + Math.random() * 9000)}R1Z${Math.floor(Math.random() * 9)}`
          })
        }
      }
    });

    if (authError || !authData.user) {
      console.error(`Failed to create ${email}:`, authError?.message);
      return null;
    }
    console.log(`Created user ${email} (${role})`);
    userId = authData.user.id;
  }

  if (role === 'vendor') {
    const { data: vendorData } = await supabase.from('vendors').select('id').eq('profile_id', userId).single();
    if (vendorData) {
      await supabase.from('vendors').update({
        status: 'active',
        rating: (Math.random() * 1.5 + 3.5).toFixed(1),
        total_pos: Math.floor(Math.random() * 20) + 5,
        total_spend: Math.floor(Math.random() * 500000) + 100000
      }).eq('id', vendorData.id);
      return { profileId: userId, vendorId: vendorData.id };
    }
  }

  return { profileId: userId, vendorId: null };
}

async function runMockData() {
  console.log('Generating realistic mock data...');

  // Sign in as PO
  const { data: poAuth, error: poAuthErr } = await supabase.auth.signInWithPassword({
    email: 'demo_po@vendorbridge.com',
    password: DEFAULT_PASSWORD,
  });

  if (poAuthErr || !poAuth.user) {
    console.error('Failed to log in as PO:', poAuthErr?.message);
    return;
  }
  
  const poId = poAuth.user.id;
  console.log('Logged in as PO.');

  // Get other IDs
  const { data: v1Profile } = await supabase.from('profiles').select('id').eq('email', 'demo_vendor1@vendorbridge.com').single();
  const { data: v2Profile } = await supabase.from('profiles').select('id').eq('email', 'demo_vendor2@vendorbridge.com').single();
  const { data: mProfile } = await supabase.from('profiles').select('id').eq('email', 'demo_manager@vendorbridge.com').single();

  const { data: v1 } = await supabase.from('vendors').select('id').eq('profile_id', v1Profile?.id).single();
  const { data: v2 } = await supabase.from('vendors').select('id').eq('profile_id', v2Profile?.id).single();

  if (!v1 || !v2 || !mProfile) {
    console.log('Vendors or Manager not found in database. Please clear auth users and try again.');
    return;
  }

  const vendor1 = { profileId: v1Profile.id, vendorId: v1.id };
  const vendor2 = { profileId: v2Profile.id, vendorId: v2.id };
  const managerId = mProfile.id;

  // Create an RFQ
  console.log('Creating Mock RFQ...');
  const { data: rfq, error: rfqError } = await supabase.from('rfqs').insert({
    title: 'Q3 Office Supplies and Tech Equipment',
    category: 'IT',
    description: 'We need a batch of new laptops and office supplies for the incoming hires.',
    deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'responses_open',
    created_by: poId
  }).select().single();

  if (rfqError || !rfq) {
    console.error('Failed to create RFQ:', rfqError);
    return;
  }

  // Create line items
  await supabase.from('rfq_line_items').insert([
    { rfq_id: rfq.id, item_name: 'Dell XPS 15 Laptops', quantity: 10, unit: 'Pieces' },
    { rfq_id: rfq.id, item_name: 'Wireless Mouse', quantity: 20, unit: 'Pieces' },
  ]);

  // Assign Vendors
  await supabase.from('rfq_vendor_assignments').insert([
    { rfq_id: rfq.id, vendor_id: vendor1.vendorId, status: 'submitted' },
    { rfq_id: rfq.id, vendor_id: vendor2.vendorId, status: 'submitted' }
  ]);

  // Sign in as Vendor 1 to submit quotation
  await supabase.auth.signInWithPassword({ email: 'demo_vendor1@vendorbridge.com', password: DEFAULT_PASSWORD });

  // Create Quotations
  console.log('Creating Mock Quotations...');
  const { data: q1, error: q1Error } = await supabase.from('quotations').insert({
    rfq_id: rfq.id,
    vendor_id: vendor1.vendorId,
    status: 'submitted',
    delivery_days: 7,

    subtotal: 1500000,
    gst_percentage: 18,
    gst_amount: 270000,
    grand_total: 1770000
  }).select().single();

  if (q1Error) console.error('Error creating q1:', q1Error);

  if (q1) {
    await supabase.from('quotation_line_items').insert([
      { quotation_id: q1.id, item_name: 'Dell XPS 15 Laptops', quantity: 10, unit_price: 145000, total_price: 1450000 },
      { quotation_id: q1.id, item_name: 'Wireless Mouse', quantity: 20, unit_price: 2500, total_price: 50000 }
    ]);
  }

  // Sign in as Vendor 2 to submit quotation
  await supabase.auth.signInWithPassword({ email: 'demo_vendor2@vendorbridge.com', password: DEFAULT_PASSWORD });

  const { data: q2 } = await supabase.from('quotations').insert({
    rfq_id: rfq.id,
    vendor_id: vendor2.vendorId,
    status: 'submitted',
    delivery_days: 10,

    subtotal: 1450000,
    gst_percentage: 18,
    gst_amount: 261000,
    grand_total: 1711000
  }).select().single();

  // Sign back in as PO
  await supabase.auth.signInWithPassword({ email: 'demo_po@vendorbridge.com', password: DEFAULT_PASSWORD });

  // Create a second completed flow (Approved PO and Invoice)
  console.log('Creating Completed Procurement Flow for demo...');
  const { data: rfqCompleted } = await supabase.from('rfqs').insert({
    title: 'Server Rack Expansion',
    category: 'IT',
    deadline: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'po_generated',
    created_by: poId
  }).select().single();

  // Sign in as Vendor 1 to create the accepted quotation
  await supabase.auth.signInWithPassword({ email: 'demo_vendor1@vendorbridge.com', password: DEFAULT_PASSWORD });

  if (rfqCompleted) {
    const { data: qCompleted, error: qCompletedErr } = await supabase.from('quotations').insert({
      rfq_id: rfqCompleted.id,
      vendor_id: vendor1.vendorId,
      status: 'accepted',
      is_selected: true,
      subtotal: 400000,
      gst_amount: 72000,
      grand_total: 472000
    }).select().single();

    if (qCompletedErr) {
      console.error('qCompletedErr:', qCompletedErr);
    }

    // Sign back in as PO to create approval and PO
    await supabase.auth.signInWithPassword({ email: 'demo_po@vendorbridge.com', password: DEFAULT_PASSWORD });

    const { data: approval } = await supabase.from('approvals').insert({
      rfq_id: rfqCompleted.id,
      quotation_id: qCompleted.id,
      vendor_id: vendor1.vendorId,
      requested_by: poId,
      status: 'approved',
      decided_by: managerId,
      decided_at: new Date().toISOString()
    }).select().single();

    const { data: poDoc } = await supabase.from('purchase_orders').insert({
      rfq_id: rfqCompleted.id,
      quotation_id: qCompleted.id,
      vendor_id: vendor1.vendorId,
      approval_id: approval.id,
      generated_by: poId,
      status: 'accepted',
      subtotal: 400000,
      cgst: 36000,
      sgst: 36000,
      grand_total: 472000
    }).select().single();

    // Sign in as Vendor 1 to create the invoice
    await supabase.auth.signInWithPassword({ email: 'demo_vendor1@vendorbridge.com', password: DEFAULT_PASSWORD });

    await supabase.from('invoices').insert({
      po_id: poDoc.id,
      vendor_id: vendor1.vendorId,
      generated_by: vendor1.profileId,
      status: 'pending_payment',
      due_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
      subtotal: 400000,
      cgst: 36000,
      sgst: 36000,
      grand_total: 472000
    });
  }

  console.log('\n✅ DUMMY DATA SEED COMPLETE ✅');
  console.log('Login Credentials:');
  console.log('------------------');
  console.log('Admin:       demo_admin@vendorbridge.com');
  console.log('Manager:     demo_manager@vendorbridge.com');
  console.log('Procurement: demo_po@vendorbridge.com');
  console.log('Vendor 1:    demo_vendor1@vendorbridge.com');
  console.log('Vendor 2:    demo_vendor2@vendorbridge.com');
  console.log('Password for all: Password123!');
  console.log('------------------\n');
}

runMockData();
