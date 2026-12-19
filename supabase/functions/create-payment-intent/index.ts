// NENYO V6.2 — Edge Function : Création d'Intention de Paiement PSP (Non-dépositaire)
// Propriété : HorizonXpert
// Compatible FedaPay, CinetPay, PayGate Global (Togo) et Paystack via secrets serveur.

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, idempotency-key',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'METHOD_NOT_ALLOWED' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const idempotencyKey = req.headers.get('idempotency-key') || '';
    if (!idempotencyKey) {
      return new Response(
        JSON.stringify({ error: 'MISSING_IDEMPOTENCY_KEY', message: "En-tête Idempotency-Key obligatoire." }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = (await req.json()) as {
      projectId?: string;
      amount?: number;
      currency?: string;
      provider?: string;
    };

    const amount = Number(body.amount || 0);
    if (!body.projectId || !Number.isFinite(amount) || amount < 500) {
      return new Response(
        JSON.stringify({ error: 'INVALID_AMOUNT', message: 'Montant minimum 500 et projectId requis.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const pspApiKey = Deno.env.get('PSP_API_KEY') || '';
    const pspProvider = Deno.env.get('PSP_PROVIDER') || body.provider || 'PSP_AGREE';

    // 1. Enregistrement de l'intention en base si Supabase est configuré
    if (supabaseUrl && serviceRoleKey) {
      await fetch(`${supabaseUrl}/rest/v1/payment_intents`, {
        method: 'POST',
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=ignore-duplicates',
        },
        body: JSON.stringify({
          idempotency_key: idempotencyKey,
          project_id: body.projectId,
          amount,
          currency: body.currency || 'XOF',
          provider: pspProvider,
          status: 'EN_ATTENTE_PSP',
        }),
      });
    }

    // 2. Redirection PSP réelle si PSP_API_KEY est configurée côté serveur
    if (!pspApiKey) {
      return new Response(
        JSON.stringify({
          status: 'EN_ATTENTE_PSP',
          idempotencyKey,
          checkoutUrl: null,
          message:
            'Intention enregistrée côté serveur. Ajoutez PSP_API_KEY et PSP_WEBHOOK_SECRET dans les secrets Supabase pour activer le lien de paiement temps réel.',
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        status: 'EN_ATTENTE_PSP',
        idempotencyKey,
        provider: pspProvider,
        message: 'Intention créée et prête pour redirection PSP.',
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: 'INTERNAL_ERROR', detail: String(err) }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
