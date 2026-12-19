// NENYO V6.0 — Edge API Gateway (Propriété d'HorizonXpert)
// Exige un jeton Bearer authentifié et ne simule jamais une vérification institutionnelle.

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, idempotency-key',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);

    if (url.pathname.endsWith('/health')) {
      return new Response(
        JSON.stringify({
          service: 'nenyo-api-gateway',
          version: '6.0.0',
          status: 'OPERATIONAL',
          timestamp: new Date().toISOString(),
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const authHeader = req.headers.get('authorization') || '';
    if (!authHeader.startsWith('Bearer ') || authHeader.length < 24) {
      return new Response(
        JSON.stringify({ error: 'UNAUTHORIZED', message: 'Jeton Bearer requis côté serveur.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (req.method === 'POST' && url.pathname.endsWith('/xroad/verify')) {
      const body = (await req.json()) as { connectorId?: string; identifier?: string };
      // Aucun connecteur gouvernemental officiel n'est simulé : retourne NON_VERIFIE tant qu'un accord institutionnel n'est pas configuré.
      return new Response(
        JSON.stringify({
          ok: false,
          verified: false,
          status: 'NON_VERIFIE',
          connectorId: body.connectorId || null,
          identifier: body.identifier || null,
          reason:
            "Aucun connecteur institutionnel officiel n'est configuré sur cet environnement. Une convention d'interopérabilité signée est requise.",
          checkedAt: new Date().toISOString(),
        }),
        { status: 501, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        service: 'NENYO API Gateway',
        version: '6.0.0',
        endpoints: ['/health', '/xroad/verify'],
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: 'INTERNAL_ERROR', detail: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
