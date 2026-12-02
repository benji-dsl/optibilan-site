const EN: Record<string, string> = {
  'Périodicité invalide': 'Invalid billing frequency.',
  'Plan invalide': 'Invalid plan.',
  'Email invalide': 'Invalid email address.',
  'Prénom et nom requis': 'First and last name are required.',
  'Pays de facturation invalide': 'Invalid billing country.',
  'Carte bancaire invalide': 'Invalid payment card.',
  'Code promotionnel invalide.': 'Invalid promotion code.',
  'Code promotionnel inconnu.': 'Unknown promotion code.',
  'BETA3MOIS est réservé aux abonnements mensuels.': 'BETA3MOIS is only available on monthly subscriptions.',
  'Cette offre bêta est indisponible ou complète.': 'This beta offer is unavailable or fully booked.',
  'Identifiant de tentative manquant. Rechargez la page.': 'The checkout attempt identifier is missing. Reload the page.',
  'Cette offre est momentanément indisponible.': 'This plan is temporarily unavailable.',
  'Un abonnement existe déjà pour cette adresse. Connectez-vous ou contactez contact@optibilan.com.': 'A subscription already exists for this email. Sign in or contact contact@optibilan.com.',
  'La vérification du compte est indisponible. Réessayez plus tard.': 'Account verification is unavailable. Please try again later.',
  'Un espace existe déjà avec cette adresse. Connectez-vous pour gérer votre abonnement.': 'A workspace already exists for this email. Sign in to manage your subscription.',
  'La confirmation de votre inscription a échoué. Contactez contact@optibilan.com avant de réessayer.': 'We could not confirm your signup. Contact contact@optibilan.com before trying again.',
};

export function checkoutError(message: string, locale: 'fr' | 'en'): string {
  return locale === 'en' ? EN[message] || 'We could not complete your request. Contact contact@optibilan.com before trying again.' : message;
}
