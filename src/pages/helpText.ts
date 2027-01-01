export type Figure = 'strips' | 'counter' | 'graph' | 'colors';

export interface Topic {
  id: string;
  title: string;
  figure?: Figure;
  paragraphs?: string[];
  items?: string[];
  steps?: string[];
}

export interface Section extends Topic {
  topics?: Topic[];
}

export interface HelpText {
  title: string;
  contents: string;
  language: string;
  intro: string;
  sections: Section[];
  issues: string;
  kofi: string;
  notice: string;
  /** Textes des schémas. */
  chat: { author: string; text: string; color?: number }[];
  counter: string;
  graph: string;
  captions: Record<Figure, string>;
}

const fr: HelpText = {
  title: 'Comment fonctionne ThreadMix',
  contents: 'Sommaire',
  language: 'Langue',
  intro: "ThreadMix aide à suivre qui répond à qui dans le chat Twitch. Le chat reste le même, dans le même ordre : l'extension y ajoute des couleurs, un compteur et un graphe.",
  sections: [
    {
      id: 'about',
      title: 'À quoi sert l’extension',
      paragraphs: [
        'Dans un chat rapide, les réponses se perdent au milieu des autres messages. ThreadMix regroupe en conversations les messages qui se répondent, pour les repérer et les lire d’un bloc.',
        'Elle est en lecture seule : elle n’écrit rien dans le chat, ne conserve aucune donnée et n’en envoie aucune. Tout est effacé au changement de chaîne.',
      ],
    },
    {
      id: 'conversations',
      title: 'Qu’est-ce qu’une conversation',
      topics: [
        {
          id: 'start',
          title: 'Elle commence à la première réponse',
          paragraphs: [
            'Il faut utiliser le bouton « Répondre » de Twitch. Le message de départ se colore alors aussi, après coup.',
            'Toutes les réponses suivantes, et les réponses aux réponses, rejoignent la même conversation.',
          ],
        },
        {
          id: 'mentions',
          title: 'Les « @pseudo » tapés à la main',
          paragraphs: [
            'Un message qui cite quelqu’un rejoint sa conversation si cette personne y a écrit depuis moins de 5 minutes. S’il y en a plusieurs, la plus récente l’emporte.',
            'Une mention ne crée jamais de conversation à elle seule.',
          ],
        },
        {
          id: 'end',
          title: 'Quand elle s’éteint',
          paragraphs: [
            'Après 5 minutes sans message, et une fois tous ses messages sortis du chat, elle quitte le compteur. Une nouvelle réponse la rallume.',
            'Elle reste dans le graphe jusqu’à 30 minutes après son dernier message.',
          ],
        },
      ],
    },
    {
      id: 'strips',
      title: 'Les traits de couleur',
      figure: 'strips',
      paragraphs: [
        'Chaque message d’une conversation porte un trait de sa couleur. Les autres messages ne changent pas.',
        'Un clic sur un message coloré affiche sa conversation. Les clics sur un pseudo, un lien ou une emote gardent leur effet habituel.',
      ],
    },
    {
      id: 'counter',
      title: 'Le compteur',
      figure: 'counter',
      paragraphs: [
        'La barre apparaît en haut du chat dès qu’il y a une conversation. Elle donne leur nombre et le bouton « Graphe ».',
      ],
      items: [
        'Un point par conversation, 8 au maximum. Le nombre, lui, les compte toutes.',
        'Les premiers points sont les conversations avec le plus de participants, puis les plus récentes, puis les plus longues.',
        'Survoler un point indique le nombre de messages et de personnes.',
        'En restant sur un point, sa conversation ressort dans le chat et le reste passe en gris.',
        'Un clic sur un point affiche sa conversation.',
      ],
    },
    {
      id: 'view',
      title: 'Lire une conversation',
      paragraphs: [
        'La conversation prend la place du chat : les messages y sont les mêmes, avec leurs badges, et « Mention de @… » quand il s’agit d’une mention. Les nouveaux messages s’y ajoutent ; remonter arrête le défilement automatique.',
        'Vous pouvez répondre avec le bouton de Twitch. Les messages déjà sortis du chat sont placés au-dessus d’une séparation : on peut les lire, mais plus y répondre.',
        '« Retour au direct » la referme, tout comme un second clic sur son point ou sa ligne.',
      ],
    },
    {
      id: 'graph',
      title: 'Le graphe',
      figure: 'graph',
      topics: [
        {
          id: 'panel',
          title: 'Ouvrir et fermer le volet',
          paragraphs: [
            'Le bouton « Graphe » ouvre un volet à côté du chat ; la croix, ou le même bouton, le ferme.',
            'La vidéo rétrécit, elle n’est pas recouverte. Si la fenêtre est trop étroite pour garder une vidéo d’au moins 640 pixels, le graphe prend la place des messages.',
          ],
        },
        {
          id: 'reading',
          title: 'Lire le graphe',
          items: [
            'Un point par message, une couleur par conversation.',
            'Le temps va de haut en bas, comme dans le chat. L’heure est notée à chaque nouvelle minute.',
            'Une ligne se divise quand un message reçoit plusieurs réponses.',
            'Un point pâle signale un message supprimé ou antérieur à ce que l’extension a vu.',
            'Un clic sur une ligne affiche sa conversation et estompe les autres. La molette fait défiler.',
          ],
        },
      ],
    },
    {
      id: 'colors',
      title: 'Les couleurs',
      figure: 'colors',
      paragraphs: [
        'Il y a 15 couleurs. Elles distinguent les conversations et n’ont pas d’autre signification.',
        'Quand toutes sont prises, la couleur d’une conversation éteinte est réutilisée. Si les 15 sont actives, deux conversations peuvent partager la même.',
      ],
    },
    {
      id: 'limits',
      title: 'Limites',
      items: [
        'Un message envoyé avant votre arrivée peut s’afficher « Message antérieur ».',
        'Un message supprimé après être sorti du chat peut rester lisible dans sa conversation.',
        'Sans BetterTTV, vider le chat (/clear) n’efface pas encore les conversations.',
        'L’extension est prévue pour un usage hors plein écran.',
      ],
    },
    {
      id: 'report',
      title: 'Signaler un problème',
      paragraphs: ['Il faut un compte GitHub, gratuit.'],
      steps: [
        'Ouvrez la page des problèmes et cherchez si le vôtre y est déjà.',
        'Sinon, cliquez sur « New issue » et donnez un titre court.',
        'Indiquez votre navigateur, vos autres extensions Twitch (BetterTTV, 7TV, FrankerFaceZ) et la chaîne.',
        'Décrivez ce que vous avez fait, ce que vous attendiez et ce qui s’est passé. Une capture d’écran aide beaucoup.',
        'Les problèmes sont publics : masquez ce que vous ne voulez pas montrer.',
      ],
    },
  ],
  issues: 'Ouvrir la page des problèmes',
  kofi: 'Me soutenir sur Ko-fi',
  notice: 'ThreadMix n’est pas affilié à Twitch.',
  chat: [
    { author: 'Nina', text: 'quelqu’un a vu le dernier combat ?', color: 0 },
    { author: 'Marco', text: 'ce boss est trop dur', color: 1 },
    { author: 'Zoé', text: 'salut tout le monde' },
    { author: 'Sam', text: '@Nina oui, incroyable', color: 0 },
    { author: 'Lou', text: '@Marco prends le bouclier', color: 1 },
  ],
  counter: '3 conversations',
  graph: 'Graphe',
  captions: {
    strips: 'Deux conversations entremêlées ; le message de Zoé n’appartient à aucune.',
    counter: 'La barre en haut du chat.',
    graph: 'Deux conversations ; la violette se divise en deux branches.',
    colors: 'Les 15 couleurs.',
  },
};

const en: HelpText = {
  title: 'How ThreadMix works',
  contents: 'Contents',
  language: 'Language',
  intro: 'ThreadMix helps you follow who is replying to whom in Twitch chat. Chat stays the same, in the same order: the extension adds colors, a counter and a graph.',
  sections: [
    {
      id: 'about',
      title: 'What is this extension for?',
      paragraphs: [
        'In a fast chat, replies get lost among other messages. ThreadMix groups messages that answer each other into conversations, so you can spot them and read them in one place.',
        'It is read-only: it posts nothing in chat, stores no data and sends none. Everything is cleared when you change channel.',
      ],
    },
    {
      id: 'conversations',
      title: 'What is a conversation?',
      topics: [
        {
          id: 'start',
          title: 'It starts with the first reply',
          paragraphs: [
            'It takes Twitch’s “Reply” button. The original message then gets colored too.',
            'Every later reply, including replies to replies, joins the same conversation.',
          ],
        },
        {
          id: 'mentions',
          title: 'Hand-typed “@name” mentions',
          paragraphs: [
            'A message naming someone joins their conversation if that person wrote in it less than 5 minutes ago. If there are several, the most recent one wins.',
            'A mention never creates a conversation on its own.',
          ],
        },
        {
          id: 'end',
          title: 'When it goes quiet',
          paragraphs: [
            'After 5 minutes without a message, and once all its messages have left the chat, it leaves the counter. A new reply brings it back.',
            'It stays in the graph until 30 minutes after its last message.',
          ],
        },
      ],
    },
    {
      id: 'strips',
      title: 'Color bars',
      figure: 'strips',
      paragraphs: [
        'Each message of a conversation carries a bar of its color. Other messages are unchanged.',
        'Click a colored message to read its conversation. Clicks on a name, a link or an emote work as usual.',
      ],
    },
    {
      id: 'counter',
      title: 'The counter',
      figure: 'counter',
      paragraphs: [
        'The bar appears at the top of the chat as soon as there is a conversation. It shows how many there are, and the “Graph” button.',
      ],
      items: [
        'One dot per conversation, 8 at most. The number counts them all.',
        'The first dots are the conversations with the most participants, then the most recent, then the longest.',
        'Hover over a dot to see how many messages and people it has.',
        'Rest on a dot to make its conversation stand out in chat while the rest turns gray.',
        'Click a dot to read its conversation.',
      ],
    },
    {
      id: 'view',
      title: 'Reading a conversation',
      paragraphs: [
        'The conversation takes the place of the chat: messages look the same, badges included, with “Mentioning @…” on mentions. New messages are added to it; scrolling up stops the auto-scroll.',
        'You can reply with Twitch’s button. Messages that already left the chat sit above a divider: you can read them, but no longer reply to them.',
        '“Back to live chat” closes it, and so does a second click on its dot or line.',
      ],
    },
    {
      id: 'graph',
      title: 'The graph',
      figure: 'graph',
      topics: [
        {
          id: 'panel',
          title: 'Opening and closing the panel',
          paragraphs: [
            'The “Graph” button opens a panel next to the chat; the cross, or the same button, closes it.',
            'The video shrinks, nothing covers it. If the window is too narrow to keep a video at least 640 pixels wide, the graph takes the place of the messages.',
          ],
        },
        {
          id: 'reading',
          title: 'Reading the graph',
          items: [
            'One dot per message, one color per conversation.',
            'Time runs from top to bottom, as in chat. The time is written at each new minute.',
            'A line splits when a message gets several replies.',
            'A pale dot marks a message that was deleted or sent before the extension saw it.',
            'Click a line to read its conversation and dim the others. Scroll with the mouse wheel.',
          ],
        },
      ],
    },
    {
      id: 'colors',
      title: 'Colors',
      figure: 'colors',
      paragraphs: [
        'There are 15 colors. They tell conversations apart and have no other meaning.',
        'When all are taken, the color of a quiet conversation is reused. If all 15 are active, two conversations may share one.',
      ],
    },
    {
      id: 'limits',
      title: 'Limitations',
      items: [
        'A message sent before you arrived may show as “Earlier message”.',
        'A message deleted after it left the chat may still be readable in its conversation.',
        'Without BetterTTV, clearing chat (/clear) does not clear conversations yet.',
        'The extension is meant for use outside full screen.',
      ],
    },
    {
      id: 'report',
      title: 'Report an issue',
      paragraphs: ['You need a free GitHub account.'],
      steps: [
        'Open the issues page and check whether yours is already there.',
        'If not, click “New issue” and give it a short title.',
        'Mention your browser, your other Twitch extensions (BetterTTV, 7TV, FrankerFaceZ) and the channel.',
        'Describe what you did, what you expected and what happened. A screenshot helps a lot.',
        'Issues are public: blur anything you do not want to show.',
      ],
    },
  ],
  issues: 'Open the issues page',
  kofi: 'Support me on Ko-fi',
  notice: 'ThreadMix is not affiliated with Twitch.',
  chat: [
    { author: 'Nina', text: 'did anyone see the last fight?', color: 0 },
    { author: 'Marco', text: 'this boss is too hard', color: 1 },
    { author: 'Zoe', text: 'hi everyone' },
    { author: 'Sam', text: '@Nina yes, unbelievable', color: 0 },
    { author: 'Lou', text: '@Marco use the shield', color: 1 },
  ],
  counter: '3 conversations',
  graph: 'Graph',
  captions: {
    strips: 'Two interleaved conversations; Zoe’s message belongs to none.',
    counter: 'The bar at the top of the chat.',
    graph: 'Two conversations; the purple one splits into two branches.',
    colors: 'The 15 colors.',
  },
};

export const HELP = { fr, en };
