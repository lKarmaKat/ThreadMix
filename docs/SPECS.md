# Spécifications

Complète `CLAUDE.md`. Statuts : **[validé]**, **[proposé]** (à confirmer), **[à vérifier]**.

## Conversations

- Une conversation regroupe les messages qui ont la même racine de fil (`threadParentMsgId`), racine comprise. [proposé]
- Dans le graphe, chaque réponse se rattache à son parent direct (`parentMsgId`). [validé]
- Elle existe dès la première réponse. [validé]
- Elle s'éteint après 5 min sans message, et seulement quand plus aucun de ses messages n'est dans le chat : un message coloré a toujours son point (ou compte dans le total). Son point quitte alors le compteur et sa couleur redevient libre. Une nouvelle réponse la rallume. [proposé]

## Mentions

- Un `@pseudo` tapé à la main rejoint la conversation où la personne citée a écrit depuis moins de 5 min, la plus récente s'il y en a plusieurs. [validé]
- Une mention ne crée jamais de conversation. [validé]
- La vue d'une conversation l'indique « Mention de @… », pour la distinguer d'une réponse. [proposé]
- Une réponse Twitch faite à une mention reste dans la même conversation. [proposé]

## Popup et aide [validé]

- Un clic sur l'icône de l'extension ouvre un popup : « ? » (page d'aide dans un nouvel onglet), « Signaler un problème » (GitHub Issues) et le Ko-fi.
- La page d'aide explique le fonctionnement et comment ouvrir un problème.
- Elle a un sommaire latéral, des schémas et un choix de langue (français ou anglais), initialisé sur celle du navigateur et non conservé. [proposé]

## Langue

- L'interface suit la langue du navigateur : français s'il est en français, anglais sinon. [validé]

## Compteur

- En haut du chat : des points et le nombre de conversations actives, rien d'autre. Pas de cartes. [validé]
- Clic sur un point : la conversation remplace le chat. Un bouton ramène au direct. [validé]
- 8 points au maximum, les plus intéressantes d'abord (participants, activité récente, longueur). Le nombre compte toutes les conversations. [proposé]
- Survoler un point plus de 0,2 s met sa conversation en avant dans le chat (barre élargie, fond coloré) et passe les autres en gris, texte atténué. D’un point à l’autre le changement est immédiat, la sortie rétablit tout. Le graphe ne change pas. [validé]

## Sélection

- Un clic sur un point ou une ligne du graphe sélectionne la conversation ; un second clic sur la même la désélectionne et montre de nouveau tous les messages. [validé]

## Vue d'une conversation

- Elle empile des copies des lignes du chat : badges, emotes et boutons sont ceux de Twitch et de ses extensions. [validé]
- Un clic dans une copie est transmis à la ligne d'origine : « Répondre » ouvre l'encart de réponse de Twitch. [validé]
- Un message sorti du chat garde sa copie, atténuée et sans bouton « Répondre ». Une seule séparation, « Sortis du chat : réponse impossible », les distingue. [proposé]
- Sans copie (message antérieur ou masqué par le chat), le message est affiché en texte simple. [proposé]

## Volet graphe

- Ouvert et fermé par un bouton, fermé par défaut. [validé]
- Ne recouvre pas la vidéo : la colonne du chat s'élargit, la vidéo rétrécit. La fermeture rétablit la largeur d'origine. [validé]
- La largeur suit le nombre de colonnes du graphe, de 72 à 240 px, au plus juste. Elle ne diminue pas tant que le volet est ouvert. Pas de barre de défilement visible : la molette suffit. [proposé]
- Une croix en haut du volet le ferme, sans texte (« Fermer le graphe », « Close graph » en anglais, en infobulle). [validé]
- Le volet se déploie sans déplacer ni comprimer les messages. [validé]
- Fonctionne avec le chat à droite (Twitch) comme à gauche (BetterTTV). La position est détectée à l'écran : si le centre de la colonne du chat dépasse la moitié de la largeur de la fenêtre, le chat est à droite, sinon à gauche. Elle est revérifiée au redimensionnement et à la réouverture du chat. [validé]
- Fenêtre trop étroite pour garder une vidéo d'au moins 640 px : le graphe remplace temporairement la liste des messages. [proposé]

- Une ligne par message, du plus ancien en haut au plus récent en bas ; l'heure est notée à chaque nouvelle minute. [proposé]
- La première réponse à un message prolonge sa ligne, chaque réponse suivante ouvre une branche, comme dans les maquettes. [validé]
- Une conversation éteinte depuis 30 min est oubliée. [proposé]

## Messages supprimés

Principe : **l'extension ne montre jamais plus que le chat.** [proposé]

| Situation | Dans la conversation | Dans le graphe |
|---|---|---|
| Le chat garde le texte (BetterTTV) | Texte atténué, marqué « supprimé » | Point atténué |
| Le chat masque le texte | « Message supprimé » | Point atténué |
| Le parent est supprimé | Les réponses restent, rattachées à lui | Liens conservés |
| Exclusion ou bannissement | Même traitement pour chaque message concerné | Idem |
| Chat vidé (`/clear`), sans BetterTTV | Conversations effacées | Graphe vidé |

Détection [à vérifier sur une vraie suppression] :
- Avec BetterTTV : classe `bttv-chat-line-deleted` sur la ligne. BetterTTV bloque le traitement de Twitch, qui ne marque donc pas forcément le message.
- Sans BetterTTV : champs `deleted`, `banned` et `reply.parentDeleted` des données React.

## Cas limites [proposé]

- **Parent jamais vu** (envoyé avant l'arrivée) : la réponse fournit son auteur et son texte. Pour une racine plus ancienne, seul l'auteur est connu : afficher « message antérieur ».
- **Messages sortis du chat** (Twitch n'en garde qu'environ 150) : l'extension les conserve en mémoire tant que la conversation est active.
- **Changement de chaîne :** tout est effacé.
- **Chat rétracté :** la collecte continue. À la réouverture, les traits sont reposés.
- **Défilement vers le haut** (chat en pause) : [à vérifier].

## Résultats de l'essai du 30/12/2026

Chrome, avec BetterTTV, chat placé à gauche, chaînes `summit1g` et `stableronaldo`.

**Constaté**
- Le DOM n'expose pas l'identifiant des messages dans ses attributs.
- Les données React de chaque ligne (`__reactFiber$…`, propriété `message`) donnent l'identifiant, l'auteur et le lien de réponse (parent et racine).
- Twitch précharge un historique (`isHistorical`), 50 messages sur la première chaîne.
- La connexion IRC anonyme fonctionne. Tous les messages IRC reçus ont été retrouvés dans le chat sur `stableronaldo` (34 sur 34), 15 sur 16 sur `summit1g`. Elle n'est pas documentée par Twitch.
- Chat élargi de 340 à 600 px en CSS : la vidéo rétrécit d'autant.
- Chat rétracté : nouveaux messages toujours présents, lignes recréées à la réouverture.

**Extension réelle, Chromium de Playwright, sans compte ni BetterTTV, chat à droite, thème clair**
- Sur `stableronaldo` et `caedrel`, toutes les réponses présentes avaient leur trait (7 sur 7 et 1 sur 1).

**Vérifié par l'utilisateur**
- Une réponse à son propre message colore bien les deux.

**Compteur et vue d'une conversation** (vrai stream, Chromium de Playwright, thème sombre) : affichage et ouverture corrects.

**Volet graphe** (mêmes conditions, chat à droite) : vidéo de 1020 à 780 px, rétablie à la fermeture, repli et réouverture du chat corrects.

**Limites actuelles**
- Un message supprimé après être sorti du chat reste lisible dans la vue d'une conversation.
- Les clics transmis sont à essayer avec 7TV et FrankerFaceZ.
- Sans BetterTTV, un `/clear` ne vide pas encore les conversations.

**Non testé**
- Aucune suppression de message observée (aucun `CLEARMSG` pendant l'écoute).
- Firefox, 7TV, FrankerFaceZ, mode théâtre.

## Conséquence technique [proposé]

Lire les données React plutôt que de passer par IRC : identifiants, réponses et historique sans connexion supplémentaire.

- Le script doit tourner dans le contexte de la page (`world: 'MAIN'`).
- Risque : une mise à jour de Twitch peut casser cette lecture. Isoler ce code dans un seul module, avec IRC comme solution de repli.
