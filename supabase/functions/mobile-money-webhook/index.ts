// NENYO V6.0 — Webhook PSP signé (Propriété d'HorizonXpert)
// Rejette toute requête non signée ou sans clé d'idempotence.

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'METHOD_NOT_ALLOWED' }), { status: 405 });
  }

  const signature = req.headers.get('x-psp-signature');
  const idempotencyKey = req.headers.get('idempotency-key');

  if (!signature) {
    return new Response(
      JSON.stringify({
        error: 'MISSING_SIGNATURE',
        message: 'Signature cryptographique du prestataire de paiement obligatoire.',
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

  return new Response(
    JSON.stringify({
      status: 'PSP_SECRET_NOT_CONFIGURED',
      verified: false,
      idempotencyKey,
      message:
        'Configurez PSP_WEBHOOK_SECRET côté serveur pour activer la validation cryptographique et la comptabilisation automatique.',
      timestamp: new Date().toISOString(),
    }),
    { status: 501, headers: { 'Content-Type': 'application/json' } }
  );
}
