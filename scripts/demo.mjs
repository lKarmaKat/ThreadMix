// Ouvre Chromium avec l'extension sur une fausse page Twitch aux conversations entrelacées.
// Les pseudos et les messages sont fictifs, repris des maquettes.
// `node scripts/demo.mjs --capture image.png` prend une capture puis quitte.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const extension = fileURLToPath(new URL('../.output/chrome-mv3', import.meta.url));
const capture = process.argv[process.argv.indexOf('--capture') + 1];
const headless = process.argv.includes('--capture');

const page_html = `<!doctype html><html lang="fr" class="tw-root--theme-dark"><head><meta charset="utf-8">
<title>Démo Threadline</title><style>
  :root { --color-background-base: #18181b; --color-text-base: #efeff1; --color-text-alt-2: #adadb8; --color-border-base: #35353b; }
  body { margin: 0; display: flex; height: 100vh; overflow: hidden; background: #0e0e10; color: #efeff1; font: 13px/1.5 system-ui, sans-serif; }
  main { flex: 1; min-width: 0; }
  video { display: block; width: calc(100% - 340px); height: 60vh; background: #000; }
  main p { margin: 16px; color: #adadb8; }
  .right-column { position: relative; width: 0; flex: none; }
  .channel-root__right-column { position: absolute; top: 0; bottom: 0; width: 340px; transform: translateX(-340px); transition: transform .5s; }
  .chat-shell, .stream-chat { height: 100%; }
  .stream-chat { display: flex; flex-direction: column; background: #18181b; }
  header { padding: 10px; text-align: center; font-weight: 600; border-bottom: 1px solid #35353b; }
  .chat-room__content { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; }
  .chat-list--default { position: relative; flex: 1; min-height: 0; }
  #chat { position: absolute; inset: 0; overflow-y: auto; }
  .chat-line__message { padding: 3px 12px; }
  .chat-line__message p { margin: 0; color: #adadb8; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style></head><body>
<main><video></video><p>Fausse page de démonstration. Ouvrir le graphe avec le bouton en haut du chat.</p></main>
<div class="right-column"><div class="channel-root__right-column channel-root__right-column--expanded">
  <div class="chat-shell"><div class="stream-chat"><header>Chat du stream</header>
    <div class="chat-room__content"><div class="chat-list--default"><div id="chat"></div></div></div>
  </div></div>
</div></div>
<script>
  const lines = [['ce boss est impossible','faut parer, pas rouler',"change d'arme",'sa phase 2 est pire'],
    ["la lance, sans débat","jamais, l'arc","l'épée reste forte"],["c'est quoi la musique ?",'la BO du jeu','merci !'],
    ['ananas, oui ou non ?','non.','oui !'],['monte la dextérité','plutôt la force',"ça dépend de l'arme"],
    ['stream demain ?','jeudi je crois','trop bien']];
  const solo = ['GG','premier !','LUL','bonsoir le chat','clip ça','ahah'];
  const users = [['PixelMarmotte','#1e90ff'],['NoixDeCoco','#ff7f50'],['Zeph_','#00ff7f'],['LunaTik','#ff69b4'],
    ['Grominet33','#daa520'],['kaoutchou','#9acd32'],['Ryzotto','#ff4500'],['miette_','#5f9ea0']];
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
    if (parent) line.append(Object.assign(document.createElement('p'), { textContent: 'En réponse à @' + parent.user.userDisplayName + ' : ' + parent.messageBody }));
    const author = Object.assign(document.createElement('b'), { textContent: name });
    author.style.color = color;
    line.append(author, ': ' + text);
    line.__reactFiber$demo = { memoizedProps: { message } };
    document.getElementById('chat').append(line);
  });
  document.getElementById('chat').scrollTop = 1e6;
</script></body></html>`;

const context = await chromium.launchPersistentContext('', {
  channel: 'chromium',
  headless,
  viewport: headless ? { width: 1400, height: 760 } : null,
  args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`, '--window-size=1400,900'],
});
await context.route('https://www.twitch.tv/**', (route) =>
  route.fulfill({ contentType: 'text/html; charset=utf-8', body: page_html }),
);
const page = context.pages()[0] ?? (await context.newPage());
await page.goto('https://www.twitch.tv/demo');
await page.getByRole('button', { name: 'Graphe' }).click();

if (headless) {
  await page.waitForTimeout(800);
  await page.screenshot({ path: capture });
  await context.close();
} else {
  console.log('Démo ouverte. Fermer la fenêtre pour terminer.');
  await new Promise((resolve) => context.on('close', resolve));
}
