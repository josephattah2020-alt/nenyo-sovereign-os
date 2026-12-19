// Edge Function Template — Passerelle USSD *855# (Africa's Talking / Opérateurs Togo & Mali)
export default async function handler(req: Request): Promise<Response> {
  const form = await req.formData();
  const text = String(form.get('text') || '');
  const parts = text.split('*').filter(Boolean);
  let response = 'CON NENYO Territoire (*855#)\n1. Contribuer Projet Village\n2. Signaler Panne Eau/Route\n3. Solde & Trust Score';
  if (parts[0] === '1' && parts.length === 1) {
    response = 'CON Choisir montant Escrow:\n1. 500 FCFA\n2. 1000 FCFA\n3. 5000 FCFA';
  } else if (parts[0] === '1' && parts.length >= 2) {
    response = 'END Merci ! Demande Mobile Money envoyee. Recu SHA-256 transmis par SMS.';
  } else if (parts[0] === '2') {
    response = 'END Signalement enregistre avec localisation antenne et transmis a la Mairie.';
  } else if (parts[0] === '3') {
    response = 'END Solde Wallet NENYO actif. Consultez votre SMS pour le detail.';
  }
  return new Response(response, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
