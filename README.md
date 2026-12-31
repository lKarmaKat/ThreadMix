# ThreadMix

Extension Chrome et Firefox pour suivre les conversations (fils de réponses) d'un chat Twitch, hors plein écran.

## Ce qu'elle fera

- Un trait de couleur par conversation dans le chat Twitch habituel, resté chronologique.
- Un compteur de conversations actives : des points et leur nombre.
- Un volet graphe, façon client Git, qui montre comment les conversations s'entremêlent.
- Un clic sur une ligne ou un message affiche la conversation entière.

## État

Codés : les traits de couleur, le compteur, la vue d'une conversation et le volet graphe.

## Aide et soutien

- Un problème : [ouvrir une issue](https://github.com/lKarmaKat/ThreadMix/issues).
- Soutenir le projet : [Ko-fi](https://ko-fi.com/karmakat__).

## Publication

- **Tests** : lancés à chaque push sur `master` et sur chaque pull request.
- **Release** : à la main, onglet Actions, « Release », en choisissant `patch`, `minor` ou `major`. Les archives Chrome et Firefox sont jointes à la release GitHub.
- **Chrome Web Store** : à la main aussi, onglet Actions, « Publish Chrome ». Envoie et soumet le zip Chrome de la dernière release.
  - Première fois : créer la fiche et déposer le premier zip à la main dans le [tableau de bord développeur](https://chrome.google.com/webstore/devconsole).
  - Secrets du dépôt : `CWS_CLIENT_ID`, `CWS_CLIENT_SECRET`, `CWS_REFRESH_TOKEN` ([guide](https://github.com/fregante/chrome-webstore-upload-keys)), `CWS_PUBLISHER_ID` (tableau de bord, paramètres de l'éditeur), `CWS_EXTENSION_ID` (ID de la fiche).

## Développement

| Commande | Effet |
|---|---|
| `npm install` | Installe les dépendances |
| `npm run build` | Construit l'extension Chrome dans `.output/chrome-mv3` |
| `npm run build:firefox` | Construit l'extension Firefox dans `.output/firefox-mv3` |
| `npm run check` | Vérifie les types |
| `npm test` | Tests unitaires |
| `npm run demo` | Ouvre une fausse page Twitch avec des conversations entrelacées |
| `npm run demo:en` | La même en anglais |
| `npm run screenshots` | Captures 1280×800 en anglais dans `store/screenshots` |
| `npm run test:e2e` | Tests de bout en bout (`npx playwright install chromium` au préalable) |

Essayer dans le navigateur :
- **Chrome :** `chrome://extensions`, activer le mode développeur, « Charger l'extension non empaquetée », choisir `.output/chrome-mv3`.
- **Firefox :** `about:debugging`, « Ce Firefox », « Charger un module complémentaire temporaire », choisir `.output/firefox-mv3/manifest.json`.

## Contenu

| Fichier | Rôle |
|---|---|
| `CLAUDE.md` | Exigences, stack et points ouverts |
| `docs/SPECS.md` | Comportements détaillés et résultats des essais |
| `docs/maquettes/` | Maquettes HTML autonomes (à ouvrir dans un navigateur) |
| `docs/maquettes/captures/` | Captures des maquettes |
