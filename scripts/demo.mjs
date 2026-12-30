// Ouvre Chromium avec l'extension sur une fausse page Twitch aux conversations entrelacées.
// Les pseudos et les messages sont fictifs.
// `--en` : page et extension en anglais. `--screenshots dossier` : captures 1280×800
// pour le Chrome Web Store, puis quitte.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const extension = fileURLToPath(new URL('../.output/chrome-mv3', import.meta.url));
const folder = process.argv[process.argv.indexOf('--screenshots') + 1];
const headless = process.argv.includes('--screenshots');
const en = process.argv.includes('--en');

const texts = en
  ? {
      lang: 'en',
      title: 'ThreadMix demo',
      chat: 'Stream Chat',
      collapse: 'Collapse or expand chat',
      stream: 'Late night boss rush, chat picks the weapon',
      channel: 'PixelMarmot · Adventure game',
      replying: 'Replying to',
      lines: [['this boss is impossible', 'you have to parry, not roll', 'switch weapons', 'phase 2 is even worse'],
        ['the spear, no contest', 'no way, the bow', 'the sword is still strong'],
        ["what's this music?", "it's the game soundtrack", 'thanks!'],
        ['pineapple on pizza, yes or no?', 'no.', 'yes!'],
        ['level up dexterity', 'strength is better', 'depends on the weapon'],
        ['stream tomorrow?', 'Thursday I think', 'awesome']],
      solo: ['GG', 'first!', 'LOL', 'hi chat', 'clip that', 'haha'],
      users: [['PixelFan', '#1e90ff'], ['CocoNut', '#ff7f50'], ['Zephyr_', '#00c46a'], ['LunaTik', '#ff69b4'],
        ['Grumpy33', '#daa520'], ['peanutz', '#9acd32'], ['Ryzotto', '#ff4500'], ['mitten_', '#5f9ea0']],
    }
  : {
      lang: 'fr',
      title: 'Démo ThreadMix',
      chat: 'Chat du stream',
      collapse: 'Replier ou rouvrir le chat',
      stream: 'Boss de fin de soirée, le chat choisit l’arme',
      channel: 'PixelMarmotte · Jeu d’aventure',
      replying: 'En réponse à',
      lines: [['ce boss est impossible', 'faut parer, pas rouler', "change d'arme", 'sa phase 2 est pire'],
        ['la lance, sans débat', "jamais, l'arc", "l'épée reste forte"],
        ["c'est quoi la musique ?", 'la BO du jeu', 'merci !'],
        ['ananas, oui ou non ?', 'non.', 'oui !'],
        ['monte la dextérité', 'plutôt la force', "ça dépend de l'arme"],
        ['stream demain ?', 'jeudi je crois', 'trop bien']],
      solo: ['GG', 'premier !', 'LUL', 'bonsoir le chat', 'clip ça', 'ahah'],
      users: [['PixelMarmotte', '#1e90ff'], ['NoixDeCoco', '#ff7f50'], ['Zeph_', '#00ff7f'], ['LunaTik', '#ff69b4'],
        ['Grominet33', '#daa520'], ['kaoutchou', '#9acd32'], ['Ryzotto', '#ff4500'], ['miette_', '#5f9ea0']],
    };

const page_html = `<!doctype html><html lang="${texts.lang}" class="tw-root--theme-dark"><head><meta charset="utf-8">
<title>${texts.title}</title><style>
  :root { --color-background-base: #18181b; --color-text-base: #efeff1; --color-text-alt-2: #adadb8; --color-border-base: #35353b; }
  body { margin: 0; display: flex; height: 100vh; overflow: hidden; background: #0e0e10; color: #efeff1; font: 13px/1.5 system-ui, sans-serif; }
  main { flex: 1; min-width: 0; }
  video { display: block; width: calc(100% - 340px); height: 68vh;
    background: radial-gradient(circle at 72% 30%, #ffb45c 0 7%, transparent 7.5%),
      linear-gradient(165deg, transparent 0 62%, #17132b 62.3%), linear-gradient(195deg, transparent 0 70%, #241b45 70.3%),
      linear-gradient(#3b2a6b, #c0567a); }
  .info { margin: 16px 20px; }
  .info h1 { margin: 0 0 4px; font-size: 18px; }
  .info span { color: #adadb8; }
  .time { color: #adadb8; font-size: 11px; margin-right: 6px; }
  .right-column { position: relative; width: 0; flex: none; }
  .channel-root__right-column { position: absolute; top: 0; bottom: 0; width: 340px; transform: translateX(-340px); transition: transform .5s; }
  .chat-shell, .stream-chat { height: 100%; }
  /* La flèche de repli, placée comme celle de Twitch. */
  .right-column__toggle-visibility { position: absolute; top: 6px; left: 8px; z-index: 2; transform: translateX(-340px); }
  .right-column__toggle-visibility button { display: grid; place-items: center; width: 30px; height: 30px; padding: 0;
    border: 0; border-radius: 6px; background: none; color: #efeff1; cursor: pointer; }
  .right-column__toggle-visibility button:hover { background: #35353b; }
  .right-column:not(:has(.channel-root__right-column--expanded)) .channel-root__right-column { transform: none; visibility: hidden; }
  .right-column:not(:has(.channel-root__right-column--expanded)) .right-column__toggle-visibility { transform: translateX(-42px); }
  .right-column:not(:has(.channel-root__right-column--expanded)) svg { transform: scaleX(-1); }
  body:not(:has(.channel-root__right-column--expanded)) video { width: 100%; }
  .stream-chat { display: flex; flex-direction: column; background: #18181b; }
  header { padding: 10px; text-align: center; font-weight: 600; border-bottom: 1px solid #35353b; }
  .chat-room__content { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; }
  .chat-list--default { position: relative; flex: 1; min-height: 0; }
  #chat { position: absolute; inset: 0; overflow-y: auto; }
  .chat-line__message { padding: 3px 12px; }
  .chat-line__message p { margin: 0; color: #adadb8; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style></head><body>
<main><video></video><div class="info"><h1>${texts.stream}</h1><span>${texts.channel}</span></div></main>
<div class="right-column"><div class="channel-root__right-column channel-root__right-column--expanded">
  <div class="chat-shell"><div class="stream-chat"><header>${texts.chat}</header>
    <div class="chat-room__content"><div class="chat-list--default"><div id="chat"></div></div></div>
  </div></div>
</div>
<div class="right-column__toggle-visibility toggle-visibility__right-column">
  <button type="button" data-a-target="right-column__toggle-collapse-btn" aria-label="${texts.collapse}" title="${texts.collapse}">
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8">
      <path d="M3.5 3v14M7 10h10M13 6l4 4-4 4" />
    </svg>
  </button>
</div></div>
<script>
  const { lines, solo, users, replying } = ${JSON.stringify(texts)};
  const order = [0,1,0,-1,2,1,0,3,-1,1,0,4,2,3,-1,0,1,4,3,0,-1,4,3,1,5,4,0,-1,3,0,4,5,1,0,-1,4,3,0,5,-1,4,1,0,-1];
  let seed = 11;
  const random = (n) => (seed = (seed * 16807) % 2147483647) % n;
  const threads = lines.map(() => []);
  const now = Date.now();
  order.forEach((c, i) => {
    const [name, color] = users[random(users.length)];
    const thread = threads[c];
    let parent;
    if (thread?.length) {
      parent = thread.at(-1);
      if (thread.length > 1 && random(100) < 40) parent = thread[thread.length - 2 - random(Math.min(3, thread.length - 1))];
    }
    const text = c < 0 ? solo[random(solo.length)] : lines[c][thread.length % lines[c].length];
    const message = { id: 'm' + i, timestamp: now - (order.length - i) * 20000, messageBody: text,
      user: { userDisplayName: name, color },
      reply: parent && { parentMsgId: parent.id, threadParentMsgId: thread[0].id, parentDisplayName: parent.user.userDisplayName,
        parentMessageBody: parent.messageBody, threadParentDisplayName: thread[0].user.userDisplayName } };
    thread?.push(message);

    const line = document.createElement('div');
    line.className = 'chat-line__message';
    if (parent) line.append(Object.assign(document.createElement('p'), { textContent: replying + ' @' + parent.user.userDisplayName + ': ' + parent.messageBody }));
    const author = Object.assign(document.createElement('b'), { textContent: name });
    author.style.color = color;
    const time = new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    line.append(Object.assign(document.createElement('span'), { className: 'time', textContent: time }), author, ': ' + text);
    line.__reactFiber$demo = { memoizedProps: { message } };
    document.getElementById('chat').append(line);
  });
  document.getElementById('chat').scrollTop = 1e6;
  document.querySelector('[data-a-target="right-column__toggle-collapse-btn"]').onclick = () => {
    document.querySelector('.channel-root__right-column').classList.toggle('channel-root__right-column--expanded');
  };
</script></body></html>`;

const context = await chromium.launchPersistentContext('', {
  channel: 'chromium',
  headless,
  locale: en ? 'en-GB' : 'fr-FR',
  viewport: headless ? { width: 1280, height: 800 } : null,
  args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`, '--window-size=1400,900'],
});
await context.route('https://www.twitch.tv/**', (route) =>
  route.fulfill({ contentType: 'text/html; charset=utf-8', body: page_html }),
);
const page = context.pages()[0] ?? (await context.newPage());
await page.goto('https://www.twitch.tv/demo');
const graphButton = page.getByRole('button', { name: en ? 'Graph' : 'Graphe', exact: true });
await graphButton.waitFor();

if (headless) {
  mkdirSync(folder, { recursive: true });
  const shoot = async (name) => {
    await page.waitForTimeout(800);
    await page.screenshot({ path: join(folder, name) });
  };
  await shoot('1-chat.png');
  await graphButton.click();
  await shoot('2-graph.png');
  // La conversation la plus intéressante, celle du premier point.
  await page.locator('[data-threadmix-ui="counter"] .dot').first().click();
  await shoot('3-conversation.png');
  await context.close();
} else {
  await graphButton.click();
  console.log('Démo ouverte. Fermer la fenêtre pour terminer.');
  await new Promise((resolve) => context.on('close', resolve));
}
