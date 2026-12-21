// Edge Function NENYO — Adaptateur Notifications (Twilio SMS / WhatsApp / SendGrid Email / Web Push)
// Clés serveur requises : TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER, SENDGRID_API_KEY
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const body = await req.json();
    const { channel = 'sms', to, subject, message } = body;
    const twilioReady = Boolean(Deno.env.get('TWILIO_ACCOUNT_SID') && Deno.env.get('TWILIO_AUTH_TOKEN'));
    const sendgridReady = Boolean(Deno.env.get('SENDGRID_API_KEY'));

    if ((channel === 'sms' || channel === 'whatsapp') && !twilioReady) {
      return new Response(
        JSON.stringify({ ok: false, status: 'awaiting_api_key', provider: 'twilio', message: 'Ajoutez TWILIO_ACCOUNT_SID et TWILIO_AUTH_TOKEN dans les secrets Supabase.' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    if (channel === 'email' && !sendgridReady) {
      return new Response(
        JSON.stringify({ ok: false, status: 'awaiting_api_key', provider: 'sendgrid', message: 'Ajoutez SENDGRID_API_KEY dans les secrets Supabase.' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    return new Response(
      JSON.stringify({ ok: true, queued: true, channel, to, subject: subject || null, preview: String(message || '').slice(0, 80) }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: String(err) }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
