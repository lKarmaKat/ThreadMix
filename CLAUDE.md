# ThreadMix

Extension navigateur pour suivre les conversations d'un chat Twitch.
Échanger en français, de façon directe et concise.

Statuts utilisés ci-dessous : **[validé]** demandé ou approuvé par l'utilisateur, **[proposé]** suggestion non confirmée, **[à vérifier]** hypothèse technique.

## Besoin [validé]

Hors plein écran, suivre qui répond à qui dans le chat, et donner envie d'ouvrir les conversations.

## Fonctionnalités

1. **Chat augmenté (vue par défaut)** [validé]
   - On garde le chat Twitch natif, dans l'ordre chronologique.
   - Un trait de couleur à côté de chaque message d'une conversation, une couleur par conversation. Pas de graphe dans cette vue.
2. **Compteur de conversations** [validé]
   - En haut du chat : des points et le nombre de conversations, rien d'autre.
   - Un clic sur un point affiche sa conversation.
3. **Volet graphe** [validé]
   - Ouvert et fermé par un bouton.
   - Ne recouvre pas la vidéo : la colonne du chat s'élargit et la vidéo rétrécit.
   - Graphe façon client Git : une couleur par conversation, un point par message, lignes entremêlées, repères temporels.
   - Aucun texte de message dans le graphe.
4. **Conversation complète** [validé]
   - Un clic sur une ligne du graphe (ou un message coloré) affiche la conversation entière.

## Règles [validé]

- Lecture seule : l'extension n'envoie rien. Dans la vue d'une conversation, elle peut déclencher les boutons de Twitch (répondre, fiche d'un pseudo) ; l'utilisateur écrit et envoie lui-même.
- Dans le graphe, le temps va de haut en bas, comme dans le chat (les maquettes le montrent ainsi).
- Liens : les réponses natives Twitch, plus les `@pseudo` tapés à la main quand la personne citée participe à une conversation en cours. Une mention ne crée pas de conversation.
- Une conversation commence à la première réponse. Le message d'origine se colore donc après coup.
- « Intéressante » : nombre de participants, puis activité récente, puis longueur.
- Au-delà de 15 couleurs, réattribuer celles des conversations éteintes. Réutiliser aussi les colonnes du graphe.
- Le graphe bifurque (plusieurs réponses au même message) mais ne fusionne jamais : une réponse n'a qu'un parent.

## Contraintes [validé]

- Compatible Chrome **et** Firefox.
- Le chat peut être rétracté : aucun problème d'affichage, ni replié ni rouvert.
- Fonctionnement visé hors plein écran.

À couvrir aussi [validé] : redimensionnement, mode théâtre, changement de chaîne sans rechargement de page, thèmes clair et sombre, cohabitation avec 7TV, BetterTTV et FrankerFaceZ.

## Stack

- Svelte 5, TypeScript et Vite [validé].
- WXT, construit sur Vite, pour produire les builds Chrome et Firefox [validé].
- Content script seul, greffé sur le chat existant, sans service worker [à vérifier]. Tests de bout en bout avec Playwright sur Chromium seul, unitaires avec Vitest [validé]. Pour Firefox, renseigner `browser_specific_settings.gecko.id`.
- Graphe en SVG, sans bibliothèque [validé].
- Aucune donnée stockée durablement ni envoyée à un tiers [validé].

## Source des messages [proposé]

Données React des lignes du chat natif, lues par un script en contexte page (essai du 30/12/2026). IRC anonyme en repli. Détails et points non testés : `docs/SPECS.md`.

## Points ouverts

- Seuil d'apparition d'une conversation dans les gros chats : à décider sur de vraies données.

## Références

- `docs/SPECS.md` : comportements détaillés et résultats des essais.
- `docs/maquettes/01-chat-et-graphe.html` : **cible principale**.
- `docs/maquettes/02-graphe-entremele.html` : allure voulue du graphe.
- `docs/maquettes/03-bandeau.html` : non retenue (pas de cartes).

Les maquettes montrent l'intention, pas le design final. Leurs données et pseudos sont fictifs.
