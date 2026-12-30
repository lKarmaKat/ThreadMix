/** Nom de la chaîne d'après l'adresse, y compris pour le chat détaché et la vue modérateur. */
export function channelFromPath(path: string): string {
  const [first = '', second = ''] = path.split('/').filter(Boolean);
  return (first === 'popout' || first === 'moderator' ? second : first).toLowerCase();
}
