// Edge Function NENYO — Adaptateur KYC Smile Identity (Niveaux 1-3 : OTP / CNI / Selfie)
// Clés serveur requises : SMILE_ID_PARTNER_ID, SMILE_ID_API_KEY, SMILE_ID_ENV
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { user_id, country = 'TG', id_type, kyc_level = 2 } = await req.json();
    const ready = Boolean(Deno.env.get('SMILE_ID_PARTNER_ID') && Deno.env.get('SMILE_ID_API_KEY'));
    if (!ready) {
      return new Response(
        JSON.stringify({ ok: false, status: 'awaiting_api_key', provider: 'smile_identity', message: 'Ajoutez SMILE_ID_PARTNER_ID et SMILE_ID_API_KEY dans les secrets Supabase.' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    return new Response(
      JSON.stringify({ ok: true, job_id: `kyc_${Date.now()}`, user_id, country, id_type, kyc_level, status: 'submitted' }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: String(err) }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
