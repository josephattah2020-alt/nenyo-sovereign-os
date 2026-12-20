// Supabase Edge Function: seal-document
// Déploiement : supabase functions deploy seal-document --no-verify-jwt
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await req.json();
    const territoryId = String(body.territory_id || 'africa').trim().slice(0, 80);
    const sellerName = String(body.seller_name || '').trim().slice(0, 160);
    const buyerName = String(body.buyer_name || '').trim().slice(0, 160);
    const totalAmount = Number(body.total_amount);

    if (!sellerName || !buyerName || !Number.isFinite(totalAmount) || totalAmount < 0) {
      return new Response(JSON.stringify({ error: 'Invalid document fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const issuedAt = new Date().toISOString();
    const payload = {
      territory_id: territoryId,
      seller_name: sellerName,
      buyer_name: buyerName,
      item_desc: String(body.item_desc || '').trim().slice(0, 300),
      qty: Number(body.qty) || 1,
      unit_price: Number(body.unit_price) || 0,
      total_amount: totalAmount,
      currency: String(body.currency || 'XOF').slice(0, 8),
      nif_rccm: String(body.nif_rccm || '').trim().slice(0, 80),
      issued_at: issuedAt,
    };

    const hash = await sha256Hex(JSON.stringify(payload));

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const { data, error } = await supabase
      .from('document_seals')
      .insert({
        territory_id: territoryId,
        document_type: 'proforma_invoice',
        seller_name: sellerName,
        buyer_name: buyerName,
        total_amount: totalAmount,
        currency: payload.currency,
        payload_json: payload,
        sha256_hash: hash,
        issued_at: issuedAt,
      })
      .select('id, sha256_hash, issued_at')
      .single();

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ ok: true, id: data.id, sha256_hash: data.sha256_hash, issued_at: data.issued_at }), {
      status: 201,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
