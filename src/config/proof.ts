/**
 * Références et témoignages non corroborés.
 *
 * Recherche du 10 décembre 2026 : aucun justificatif retrouvé pour les quatre
 * cabinets cités sur l'accueil (Studio Performance 120+, Cabinet NutriSanté 85+,
 * Mental Performance 60+, Méthode Équilibre 45+) ni pour les citations associées
 * (Thomas Bertrand, Sophie Martin, Julie Moreau, et leurs résultats « 4x », « 3x »).
 * Le dossier de pilotage le dit lui-même : « aucun justificatif disponible ».
 * Les avatars fournis sont nommés `avatar-placeholder-*.svg`.
 *
 * Absence de preuve ne veut pas dire fausseté. Mais publier ces blocs comme des
 * faits établis, c'est prendre un risque commercial et juridique.
 *
 * Tant que ce drapeau vaut false, les blocs concernés ne sont pas rendus :
 *   - accueil : bandeau « Ils utilisent Optibilan » et section témoignages,
 *   - pages solutions : encadrés « Témoignage ».
 *
 * Pour les republier, deux chemins, tous les deux réversibles :
 *   1. documenter la preuve (nom, contact, email ou capture d'autorisation) puis
 *      passer ce drapeau à true ;
 *   2. remplacer les données par des références réellement vérifiées, une par une,
 *      et garder le drapeau à false en attendant.
 */
export const PROOF_VERIFIED = false;
