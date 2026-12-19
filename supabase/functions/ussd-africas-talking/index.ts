// NENYO V6.2 — Passerelle USSD Hors-Connexion (Togo / UEMOA)
// Propriété : HorizonXpert
// Conforme au modèle non-dépositaire : aucun solde Wallet, aucun crédit simulé.

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

serve(async (req: Request) => {
  const form = await req.formData();
  const text = String(form.get('text') || '').trim();
  const phoneNumber = String(form.get('phoneNumber') || '');
  const parts = text.split('*').filter(Boolean);

  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

  let response =
    'CON NENYO Territoire (HorizonXpert)\n1. Signaler un incident terrain\n2. Soutenir un projet (via PSP agree)\n3. Consulter un code Passeport QR';

  if (parts[0] === '1' && parts.length === 1) {
    response = 'CON Categorie incident:\n1. Eau / Forage\n2. Route / Piste\n3. Ecole / Sante';
  } else if (parts[0] === '1' && parts.length >= 2) {
    const catMap: Record<string, string> = {
      '1': 'Eau / Forage',
      '2': 'Route / Piste rurale',
      '3': 'Ecole / Sante',
    };
    const category = catMap[parts[1]] || 'Incident terrain';
    if (supabaseUrl && serviceRoleKey) {
      await fetch(`${supabaseUrl}/rest/v1/civic_reports`, {
        method: 'POST',
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          idempotency_key: `ussd_${Date.now()}_${phoneNumber.slice(-4)}`,
          unit_id: 'tg-danyi',
          locality: 'Signalement USSD',
          category,
          description: `Signalement USSD (${category}) depuis ${phoneNumber.slice(0, 6)}****`,
          provenance_status: 'declared',
        }),
      });
    }
    response =
      'END Signalement enregistre en statut Declare. Il sera verifie par le point focal local de votre commune.';
  } else if (parts[0] === '2' && parts.length === 1) {
    response = 'CON Montant indicatif (FCFA via PSP agree):\n1. 1 000 FCFA\n2. 5 000 FCFA\n3. 10 000 FCFA';
  } else if (parts[0] === '2' && parts.length >= 2) {
    response =
      'END Demande d intention enregistree. La confirmation de paiement s effectue uniquement via votre operateur Mobile Money agree.';
  } else if (parts[0] === '3') {
    response =
      'END Rendez-vous sur votre espace NENYO ou envoyez le code NENYO-INF-TG-DNY-xxx par SMS pour consulter la fiche d infrastructure.';
  }

  return new Response(response, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
});
