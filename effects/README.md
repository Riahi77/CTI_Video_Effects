# Catalogue des effets (Effect Style)

Les effets utilisés dans le reel d'exemple, avec leur composant dans [`examples/effect-reel/src/EffectReel.tsx`](../examples/effect-reel/src/EffectReel.tsx). Chacun est un composant Remotion que tu peux copier et régler. Les couleurs, polices et règles communes sont dans [`docs/Effect-Style.md`](../examples/effect-reel/docs/Effect-Style.md).

![Galerie des 13 effets](galerie.jpg)

Règle commune : jamais de texte derrière la tête ni sur le visage, et le texte reste entièrement lisible.

## 1. Titre-accroche sur fond uni

<img width="220" alt="Titre-accroche sur fond uni" src="previews/hook.jpg">

Un titre en serif italique sur fond vert plein, avant que l'image apparaisse. Il pose la promesse en une phrase.

- **Dans le code :** `S1`, `Giant`
- **Réglages :** Texte, couleurs, entrée (`pop`, `slam`)

## 2. Barre de commande tapée

<img width="220" alt="Barre de commande tapée" src="previews/barre.jpg">

Une barre de saisie où une consigne se tape lettre par lettre, puis un cercle de chargement après l'envoi. Montre ce que tu demandes à Claude.

- **Dans le code :** `PromptBar`, `Spinner`
- **Réglages :** Texte, début et fin de frappe, moment d'envoi

## 3. Curseur avant / après penché

<img width="220" alt="Curseur avant / après penché" src="previews/avantapres.jpg">

Un curseur incliné qui balaie l'image de gauche à droite. Les étiquettes APRÈS et AVANT suivent le curseur.

- **Dans le code :** `VideoLayer` (clipPath)
- **Réglages :** Inclinaison, vitesse, étiquettes

## 4. Cartes de reels qui arrivent

<img width="220" alt="Cartes de reels qui arrivent" src="previews/reels.jpg">

Trois couvertures de reels, inclinées différemment, qui entrent en haut de l'écran sans cacher le visage.

- **Dans le code :** `FloatCard`
- **Réglages :** Image, position x, rotation, moments d'entrée et de sortie

## 5. Couverture de magazine

<img width="220" alt="Couverture de magazine" src="previews/couverture.jpg">

Un grand titre en serif, un cadre fin et un code-barres posés sur la vidéo. Donne un côté « édition ».

- **Dans le code :** `Cover`
- **Réglages :** Titre, sous-titre, durée

## 6. Zone de dépôt de fichier

<img width="220" alt="Zone de dépôt de fichier" src="previews/depot.jpg">

Un cadre en pointillé « Dépose ta vidéo brute » avec une vignette de fichier. Montre le point de départ du travail.

- **Dans le code :** `S3`
- **Réglages :** Texte, nom du fichier

## 7. Ambiance sombre et sous-titres énormes

<img width="220" alt="Ambiance sombre et sous-titres énormes" src="previews/sombre.jpg">

La pièce s'assombrit et les couleurs baissent, pendant que les sous-titres grossissent sur la phrase clé.

- **Dans le code :** `VideoLayer`, `BIG`, `Captions`
- **Réglages :** Intensité du voile, vignette, plage des gros sous-titres

## 8. Mur de reels

<img width="220" alt="Mur de reels" src="previews/mur.jpg">

Un mur de neuf couvertures de reels, le speaker au centre. Prouve que tu publies régulièrement.

- **Dans le code :** `Wall`
- **Réglages :** Images, ordre d'apparition

## 9. Plan de montage qui défile

<img width="220" alt="Plan de montage qui défile" src="previews/plan.jpg">

Une carte avec la liste des scènes qui défile : plan, durée, texte.

- **Dans le code :** `Storyboard`
- **Réglages :** Contenu des scènes, vitesse de défilement

## 10. Bulles de conversation

<img width="220" alt="Bulles de conversation" src="previews/chat.jpg">

Un message qui se tape, puis la réponse de Claude. Montre la demande et son résultat.

- **Dans le code :** `Bubble`
- **Réglages :** Qui parle, texte, accent

## 11. Bandes penchées

<img width="220" alt="Bandes penchées" src="previews/bandes.jpg">

Des bandes de texte inclinées avec un mot en italique, pour énumérer des idées courtes.

- **Dans le code :** `Band`, `S6`
- **Réglages :** Texte, inclinaison, durée

## 12. Appel à commenter

<img width="220" alt="Appel à commenter" src="previews/commentaire.jpg">

Une fenêtre « Commente MONTAGE » avec un champ qui se remplit et un message d'envoi.

- **Dans le code :** `S7`, `Bubble`
- **Réglages :** Mot-clé, texte du message

## 13. Bouton Suivre

<img width="220" alt="Bouton Suivre" src="previews/suivre.jpg">

Une carte de profil avec un bouton qui passe de « Suivre » à « Suivi ». Termine le reel sur l'action attendue.

- **Dans le code :** `S8`
- **Réglages :** Nom du compte, texte, moment du clic

---

# Effects catalogue (Effect Style)

The effects used in the example reel, with their component in `examples/effect-reel/src/EffectReel.tsx`. Each one is a Remotion component you can copy and tune. Colours, fonts and shared rules are in `examples/effect-reel/docs/Effect-Style.md`.

Shared rule: never put text behind the head or over the face, and keep every text fully readable.

| # | Effect | In the code |
|---|---|---|
| 1 | Headline hook on a plain background | `S1`, `Giant` |
| 2 | Typed command bar | `PromptBar`, `Spinner` |
| 3 | Tilted before / after slider | `VideoLayer` (clipPath) |
| 4 | Reel cards dropping in | `FloatCard` |
| 5 | Magazine cover | `Cover` |
| 6 | File drop zone | `S3` |
| 7 | Dark mood and huge captions | `VideoLayer`, `BIG`, `Captions` |
| 8 | Reel wall | `Wall` |
| 9 | Scrolling edit plan | `Storyboard` |
| 10 | Chat bubbles | `Bubble` |
| 11 | Tilted bands | `Band`, `S6` |
| 12 | Comment call-to-action | `S7`, `Bubble` |
| 13 | Follow button | `S8` |
