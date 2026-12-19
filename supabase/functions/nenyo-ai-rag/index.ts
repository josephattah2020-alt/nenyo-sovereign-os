// Edge Function Template — NENYO Intelligence Layer (RAG Territorial connecté à PostgreSQL)
export default async function handler(req: Request): Promise<Response> {
  const { question, territory, metrics } = await req.json();
  // Brancher ici votre clé GEMINI_API_KEY ou LLM souverain auto-hébergé (Ollama / vLLM)
  return new Response(
    JSON.stringify({
      territory,
      question,
      answer: `Synthèse IA Souveraine (${territory}) : données analysées (${JSON.stringify(metrics || {})}). Connectez GEMINI_API_KEY dans les secrets Edge pour l'inférence générative complète.`,
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );
}
