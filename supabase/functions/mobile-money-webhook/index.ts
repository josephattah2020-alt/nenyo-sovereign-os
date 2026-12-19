// Edge Function Template (Deno / Supabase / Cloudflare Workers)
// Adaptateur unifié Mobile Money : Tmoney/Mixx, Flooz/Moov, Orange Money, MTN MoMo, Wave, FedaPay, CinetPay
export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }
  const body = await req.json();
  const gross = Number(body.amount || 0);
  const feeRate = body.tx_type === 'contribution' ? 0.03 : 0.01;
  const fee = Math.round(gross * feeRate);
  return new Response(
    JSON.stringify({
      status: 'escrow_queued',
      provider: body.rail || 'Tmoney / Mixx',
      gross_amount: gross,
      platform_fee: fee,
      net_amount: gross - fee,
      timestamp: new Date().toISOString(),
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );
}
