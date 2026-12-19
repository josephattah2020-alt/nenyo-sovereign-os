// NENYO V6.0 — Service RAG Territorial (Propriété d'HorizonXpert)
// Ne renvoie jamais de réponse IA simulée lorsque le moteur vectoriel/LLM n'est pas configuré.

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'METHOD_NOT_ALLOWED' }), { status: 405 });
  }

  return new Response(
    JSON.stringify({
      status: 'NOT_CONFIGURED',
      message:
        "Le moteur RAG territorial (index documentaire + clé LLM souveraine) n'est pas encore activé sur cet environnement.",
      sources: [],
    }),
    { status: 503, headers: { 'Content-Type': 'application/json' } }
  );
}
