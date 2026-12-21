// Edge Function NENYO — Adaptateur Tarifs Logistique (Local moto/bus + DHL / FedEx international)
// Clés serveur requises : DHL_API_KEY, FEDEX_CLIENT_ID, FEDEX_CLIENT_SECRET
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { origin = 'Danyi', destination = 'Lomé', weight_kg = 1, international = false } = await req.json();
    const w = Math.max(0.5, Number(weight_kg) || 1);
    const localEstimates = [
      { carrier: 'Moto locale / Relais NENYO', mode: 'local', eta: '24–48h', price_xof: Math.round(1500 + w * 350), live_api: false },
      { carrier: 'Bus / Fret interurbain', mode: 'regional', eta: '2–3 jours', price_xof: Math.round(2500 + w * 500), live_api: false },
    ];
    const dhlReady = Boolean(Deno.env.get('DHL_API_KEY'));
    const fedexReady = Boolean(Deno.env.get('FEDEX_CLIENT_ID') && Deno.env.get('FEDEX_CLIENT_SECRET'));
    return new Response(
      JSON.stringify({
        ok: true,
        origin,
        destination,
        weight_kg: w,
        quotes: international
          ? [
              ...localEstimates,
              { carrier: 'DHL Express', mode: 'international', eta: '3–5 jours', price_xof: null, status: dhlReady ? 'ready' : 'awaiting_api_key', live_api: dhlReady },
              { carrier: 'FedEx International', mode: 'international', eta: '4–6 jours', price_xof: null, status: fedexReady ? 'ready' : 'awaiting_api_key', live_api: fedexReady },
            ]
          : localEstimates,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: String(err) }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
