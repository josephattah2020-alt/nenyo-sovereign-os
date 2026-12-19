// NENYO V6.2 — Webhook PSP avec vérification cryptographique HMAC-SHA256
// Propriété : HorizonXpert
// Rejette toute requête non signée, vérifie HMAC-SHA256 et réconcilie atomiquement via RPC.

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

async function verifyHmacSha256(secret: string, rawBody: string, providedSig: string): Promise<boolean> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(rawBody));
  const expectedHex = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  const cleanProvided = providedSig.replace(/^sha256=/i, '').trim().toLowerCase();
  if (cleanProvided.length !== expectedHex.length) return false;
  let diff = 0;
  for (let i = 0; i < expectedHex.length; i += 1) {
    diff |= expectedHex.charCodeAt(i) ^ cleanProvided.charCodeAt(i);
  }
  return diff === 0;
}

serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'METHOD_NOT_ALLOWED' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const signature = req.headers.get('x-psp-signature') || '';
  const idempotencyKey = req.headers.get('idempotency-key') || '';

  if (!signature) {
    return new Response(
      JSON.stringify({
        error: 'MISSING_SIGNATURE',
        message: 'Signature cryptographique HMAC-SHA256 du prestataire obligatoire.',
      }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  if (!idempotencyKey) {
    return new Response(
      JSON.stringify({
        error: 'MISSING_IDEMPOTENCY_KEY',
        message: "Clé d'idempotence obligatoire pour toute écriture comptable.",
      }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const secret = Deno.env.get('PSP_WEBHOOK_SECRET') || '';
  if (!secret) {
    return new Response(
      JSON.stringify({
        status: 'PSP_SECRET_NOT_CONFIGURED',
        verified: false,
        idempotencyKey,
        message: 'Configurez PSP_WEBHOOK_SECRET dans les secrets Supabase pour activer la validation HMAC-SHA256.',
      }),
      { status: 501, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const rawBody = await req.text();
  const valid = await verifyHmacSha256(secret, rawBody, signature);
  if (!valid) {
    return new Response(
      JSON.stringify({ error: 'INVALID_SIGNATURE', message: 'Signature HMAC-SHA256 invalide.' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const payload = JSON.parse(rawBody) as {
    provider?: string;
    provider_ref?: string;
    project_id?: string;
    amount?: number;
    currency?: string;
  };

  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(
      JSON.stringify({ error: 'SUPABASE_NOT_CONFIGURED' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const rpcRes = await fetch(`${supabaseUrl}/rest/v1/rpc/reconcile_psp_payment_event`, {
    method: 'POST',
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      p_idempotency_key: idempotencyKey,
      p_provider: payload.provider || 'PSP_AGREE',
      p_provider_ref: payload.provider_ref || idempotencyKey,
      p_project_id: payload.project_id || null,
      p_amount: Math.round(Number(payload.amount || 0)),
      p_currency: payload.currency || 'XOF',
      p_raw_payload: payload,
    }),
  });

  const rpcData = await rpcRes.json();
  return new Response(JSON.stringify({ verified: true, result: rpcData }), {
    status: rpcRes.ok ? 200 : 500,
    headers: { 'Content-Type': 'application/json' },
  });
});
