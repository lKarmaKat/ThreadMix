const fr = {
  graph: 'Graphe',
  closeGraph: 'Fermer le graphe',
  openConversation: 'Ouvrir la conversation',
  noConversation: 'Aucune conversation',
  back: '← Retour au direct',
  deleted: 'Message supprimé',
  deletedSuffix: '(supprimé)',
  earlier: 'Message antérieur',
  gone: '↑ Sortis du chat : réponse impossible',
  replyingTo: (name: string) => `En réponse à @${name}`,
  mentionOf: (name: string) => `Mention de @${name}`,
  dot: (messages: number, people: number) => `Conversation : ${messages} messages, ${people} personnes`,
};

const en: typeof fr = {
  graph: 'Graph',
  closeGraph: 'Close graph',
  openConversation: 'Open conversation',
  noConversation: 'No conversation',
  back: '← Back to live chat',
  deleted: 'Message deleted',
  deletedSuffix: '(deleted)',
  earlier: 'Earlier message',
  gone: '↑ Gone from chat: cannot reply',
  replyingTo: (name) => `Replying to @${name}`,
  mentionOf: (name) => `Mentioning @${name}`,
  dot: (messages, people) => `Conversation: ${messages} messages, ${people} people`,
};

/** La langue suit celle du navigateur : français, sinon anglais. */
export const isFrench = () => navigator.language.toLowerCase().startsWith('fr');
export const strings = () => (isFrench() ? fr : en);
