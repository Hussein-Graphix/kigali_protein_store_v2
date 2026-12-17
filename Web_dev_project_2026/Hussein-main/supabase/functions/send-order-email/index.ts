import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface EmailRequest {
  action: 'order_received' | 'order_approved';
  orderId: string;
}

interface OrderItem {
  product_snapshot: { name?: string };
  quantity: number;
  selection: Record<string, unknown> | null;
}

const response = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

const formatPrice = (price: number | string) =>
  `${new Intl.NumberFormat('en-RW').format(Math.round(Number(price)))} RWF`;

const getItemLines = (items: OrderItem[]) => items.map((item) => {
  const options = ['size', 'flavor']
    .map((key) => item.selection?.[key])
    .filter((value): value is string => typeof value === 'string' && value.length > 0);
  const productName = item.product_snapshot?.name || 'Store item';
  return `- ${productName}${options.length ? ` (${options.join(', ')})` : ''} × ${item.quantity}`;
});

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return response(405, { error: 'Method not allowed.' });

  const authorization = request.headers.get('Authorization');
  if (!authorization) return response(401, { error: 'Sign in is required.' });

  let payload: EmailRequest;
  try {
    payload = await request.json() as EmailRequest;
  } catch {
    return response(400, { error: 'A valid JSON request is required.' });
  }
  if (
    !payload
    || !['order_received', 'order_approved'].includes(payload.action)
    || typeof payload.orderId !== 'string'
    || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(payload.orderId)
  ) {
    return response(400, { error: 'Invalid email request.' });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const resendApiKey = Deno.env.get('RESEND_API_KEY');
  const sender = Deno.env.get('EMAIL_FROM');
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return response(503, { error: 'Supabase function credentials are not configured on the server.' });
  }

  try {
    const userClient = createClient(supabaseUrl, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
      global: { headers: { Authorization: authorization } },
    });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) return response(401, { error: 'Your session is invalid or expired.' });

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: profile, error: profileError } = await adminClient
      .from('profiles')
      .select('id, role')
      .eq('id', user.id)
      .single();
    if (profileError || !profile) return response(403, { error: 'Your account profile could not be verified.' });

    const { data: order, error: orderError } = await adminClient
      .from('orders')
      .select('id, user_id, status, customer_name, customer_phone, delivery_address, total, created_at, order_items(product_snapshot, quantity, selection)')
      .eq('id', payload.orderId)
      .single();
    if (orderError || !order) return response(404, { error: 'Order not found.' });

    let recipients: string[] = [];
    let subject = '';
    let text = '';

    if (payload.action === 'order_received') {
      if (order.user_id !== user.id) return response(403, { error: 'You cannot send email for this order.' });

      const { data: admins, error: adminsError } = await adminClient
        .from('profiles')
        .select('email')
        .eq('role', 'admin');
      if (adminsError) return response(500, { error: 'Administrator email addresses could not be loaded.' });
      recipients = (admins || []).map((admin) => admin.email).filter((email): email is string => Boolean(email));
      if (recipients.length === 0) return response(503, { error: 'No administrator email recipients are configured.' });

      subject = `New store order ${order.id}`;
      text = [
        `A new order is awaiting approval: ${order.id}`,
        `Customer: ${order.customer_name}`,
        `Phone: ${order.customer_phone}`,
        `Delivery address: ${order.delivery_address}`,
        `Order total: ${formatPrice(order.total)}`,
        '',
        'Items:',
        ...getItemLines(order.order_items || []),
        '',
        'Sign in to the store admin panel to review and confirm the order.',
      ].join('\n');
    } else {
      if (profile.role !== 'admin') return response(403, { error: 'Administrator access is required.' });
      if (order.status !== 'Approved' || !order.user_id) {
        return response(409, { error: 'Only an approved customer order can send an approval email.' });
      }

      const { data: customer, error: customerError } = await adminClient
        .from('profiles')
        .select('email, email_notifications')
        .eq('id', order.user_id)
        .single();
      if (customerError || !customer) return response(404, { error: 'Customer profile not found.' });
      if (!customer.email_notifications) return response(200, { sent: false, reason: 'customer_opted_out' });
      recipients = [customer.email];
      subject = `Your order ${order.id} is approved`;
      text = [
        `Hello ${order.customer_name},`,
        '',
        `Your order ${order.id} has been approved by Kigali Protein Store.`,
        `Order total: ${formatPrice(order.total)}`,
        '',
        'You can sign in to your account to view the approval and order details.',
      ].join('\n');
    }

    if (!resendApiKey || !sender) {
      return response(503, { error: 'Order email delivery is not configured on the server.' });
    }

    const { data: dispatchClaimed, error: claimError } = await adminClient.rpc('claim_order_email_dispatch', {
      p_order_id: order.id,
      p_kind: payload.action,
    });
    if (claimError) return response(500, { error: 'Email delivery could not be scheduled.' });
    if (!dispatchClaimed) return response(200, { sent: true, alreadySent: true });

    let mailResponse: Response;
    try {
      mailResponse = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ from: sender, to: recipients, subject, text }),
      });
    } catch (error) {
      const { error: updateError } = await adminClient
        .from('order_email_dispatches')
        .update({ status: 'failed' })
        .eq('order_id', order.id)
        .eq('kind', payload.action);
      if (updateError) console.error('Could not record a failed email dispatch.', updateError.message);
      console.error('Resend request failed.', error);
      return response(502, { error: 'The email provider could not be reached.' });
    }
    if (!mailResponse.ok) {
      console.error('Resend rejected an order email.', mailResponse.status);
      const { error: updateError } = await adminClient
        .from('order_email_dispatches')
        .update({ status: 'failed' })
        .eq('order_id', order.id)
        .eq('kind', payload.action);
      if (updateError) console.error('Could not record a failed email dispatch.', updateError.message);
      return response(502, { error: 'The email provider could not deliver this notification.' });
    }

    const { error: updateError } = await adminClient
      .from('order_email_dispatches')
      .update({ status: 'sent' })
      .eq('order_id', order.id)
      .eq('kind', payload.action);
    if (updateError) console.error('Could not record a completed email dispatch.', updateError.message);

    return response(200, { sent: true });
  } catch (error) {
    console.error('Order email dispatch failed.', error);
    return response(500, { error: 'Order email dispatch failed.' });
  }
});
