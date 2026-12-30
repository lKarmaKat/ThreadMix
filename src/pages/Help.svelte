<script lang="ts">
  import { isFrench } from '../ui/strings';
  import { ISSUES_URL, KOFI_URL } from './links';

  const french = {
    title: 'Comment fonctionne ThreadMix',
    intro: "ThreadMix aide à suivre qui répond à qui dans le chat Twitch. Il est en lecture seule : il n'écrit rien dans le chat, ne conserve aucune donnée et n'en envoie aucune.",
    sections: [
      ['Les traits de couleur', [
        'Chaque conversation a sa couleur, affichée à côté de ses messages.',
        'Une conversation commence à la première réponse Twitch. Le message de départ se colore alors aussi.',
        'Un « @pseudo » tapé à la main la rejoint si la personne citée y a écrit depuis moins de 5 minutes.',
      ]],
      ['Le compteur', [
        'En haut du chat : un point par conversation et leur nombre.',
        'Un clic sur un point, ou sur un message coloré, affiche la conversation entière.',
        'Un second clic sur le même point, ou « Retour au direct », ramène au chat.',
        "Une conversation quitte le compteur après 5 minutes sans message, une fois ses messages sortis du chat.",
      ]],
      ['Le graphe', [
        'Le bouton « Graphe » ouvre un volet à côté du chat. La vidéo rétrécit, elle n’est pas recouverte.',
        'Une ligne de couleur par conversation, un point par message, le plus récent en bas.',
        'Un clic sur une ligne affiche sa conversation, un second clic la referme.',
      ]],
      ['Limites', [
        'Dans la vue d’une conversation, les emotes apparaissent sous leur nom.',
        'Un message envoyé avant votre arrivée peut s’afficher « Message antérieur ».',
        'Un message supprimé après être sorti du chat peut rester lisible dans sa conversation.',
      ]],
    ],
    reportTitle: 'Signaler un problème',
    reportIntro: 'Il faut un compte GitHub, gratuit.',
    reportSteps: [
      'Ouvrez la page des problèmes et cherchez si le vôtre y est déjà.',
      'Sinon, cliquez sur « New issue » et donnez un titre court.',
      'Indiquez votre navigateur, vos autres extensions Twitch (BetterTTV, 7TV, FrankerFaceZ) et la chaîne.',
      'Décrivez ce que vous avez fait, ce que vous attendiez et ce qui s’est passé. Une capture d’écran aide beaucoup.',
      'Les problèmes sont publics : masquez ce que vous ne voulez pas montrer.',
    ],
    issues: 'Ouvrir la page des problèmes',
    kofi: 'Me soutenir sur Ko-fi',
    notice: 'ThreadMix n’est pas affilié à Twitch.',
  };

  const english: typeof french = {
    title: 'How ThreadMix works',
    intro: 'ThreadMix helps you follow who is replying to whom in Twitch chat. It is read-only: it posts nothing in chat, stores no data and sends none.',
    sections: [
      ['Color bars', [
        'Each conversation has its own color, shown next to its messages.',
        'A conversation starts with the first Twitch reply. The original message gets colored too.',
        'A hand-typed “@name” joins it if that person wrote in it less than 5 minutes ago.',
      ]],
      ['The counter', [
        'At the top of the chat: one dot per conversation, and how many there are.',
        'Click a dot, or a colored message, to read the whole conversation.',
        'Click the same dot again, or “Back to live chat”, to return.',
        'A conversation leaves the counter after 5 minutes without a message, once its messages have left the chat.',
      ]],
      ['The graph', [
        'The “Graph” button opens a panel next to the chat. The video shrinks, nothing covers it.',
        'One colored line per conversation, one dot per message, newest at the bottom.',
        'Click a line to read its conversation, click again to close it.',
      ]],
      ['Limitations', [
        'In the conversation view, emotes appear as their names.',
        'A message sent before you arrived may show as “Earlier message”.',
        'A message deleted after it left the chat may still be readable in its conversation.',
      ]],
    ],
    reportTitle: 'Report an issue',
    reportIntro: 'You need a free GitHub account.',
    reportSteps: [
      'Open the issues page and check whether yours is already there.',
      'If not, click “New issue” and give it a short title.',
      'Mention your browser, your other Twitch extensions (BetterTTV, 7TV, FrankerFaceZ) and the channel.',
      'Describe what you did, what you expected and what happened. A screenshot helps a lot.',
      'Issues are public: blur anything you do not want to show.',
    ],
    issues: 'Open the issues page',
    kofi: 'Support me on Ko-fi',
    notice: 'ThreadMix is not affiliated with Twitch.',
  };

  const t = isFrench() ? french : english;
  document.documentElement.lang = isFrench() ? 'fr' : 'en';
</script>

<main>
  <h1><img src="/icon/48.png" alt="" width="36" height="36" /> {t.title}</h1>
  <p>{t.intro}</p>
  {#each t.sections as [heading, items] (heading)}
    <h2>{heading}</h2>
    <ul>
      {#each items as item (item)}<li>{item}</li>{/each}
    </ul>
  {/each}
  <h2>{t.reportTitle}</h2>
  <p>{t.reportIntro}</p>
  <ol>
    {#each t.reportSteps as step (step)}<li>{step}</li>{/each}
  </ol>
  <div class="actions">
    <a class="button" href={ISSUES_URL} target="_blank" rel="noreferrer">🐞 {t.issues}</a>
    <a class="button" href={KOFI_URL} target="_blank" rel="noreferrer">☕ {t.kofi}</a>
  </div>
  <p class="notice">{t.notice}</p>
</main>

<style>
  main {
    max-width: 640px;
    margin: 0 auto;
    padding: 32px 20px;
  }
  h1 {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 24px;
  }
  h2 {
    margin-top: 28px;
    font-size: 17px;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 20px;
  }
  .notice {
    color: #adadb8;
    font-size: 12px;
  }
</style>
