# Fiche de style — effets pour reels montés par Claude

Fiche écrite une fois, donnée à Claude avant chaque montage. Elle fixe l'identité du reel : couleurs, polices, sous-titres, mise en page et éléments autorisés.

Principe : on s'inspire de la **structure et du rythme** d'un reel qu'on aime, jamais de ses phrases, de ses images ni de ses logos.

## 1. Format
- 1080×1920, 30 i/s, son à **−14 LUFS** .
- Durée : 45 à 58 s (parlé), 25 à 30 s (démo d'effets).
- Débit très rapide : **240 à 260 mots/min** en anglais, sans pause. En français, viser 190 à 210 et couper tous les blancs.

## 2. Couleurs (valeurs relevées sur les images, approchées)
| Rôle | Couleur |
|---|---|
| Fond vert forêt, cartes, bandeaux | `#163227` |
| Crème (titres, cartes claires) | `#F0EBDD` |
| Or (mot mis en valeur, en italique) | `#C9AE62` |
| Rouge (barrer, « bad take ») | `#C73A45` |
| Démo téléphone : fond / accent | `#F7F5F2` / `#D97757` |

Aux couleurs CloudTech seulement si je le demande.

## 3. Polices (libres : Google Fonts, licence OFL)
- **Titres géants :** Instrument Serif ou Playfair, capitales, crème.
- **Mot en valeur :** Instrument Serif italique, or.
- **Gros bandeaux :** Inter très gras, capitales.
- **Petites étiquettes et chronos :** Space Mono, espacé.

## 4. Sous-titres
- Petite boîte vert forêt, texte serif crème d'environ 52 px.
- Centrés vers **y = 1360 px**, sur la poitrine, jamais sur le visage.
- 3 à 5 mots ; le mot pas encore dit est grisé et s'allume quand il est prononcé.

## 5. Mise en page
- **Zone haute (y 150 à 750) :** titres, cartes, barre de saisie, storyboard, mur de reels.
- **Visage au centre**, mains visibles en bas.
- **Règle prioritaire :** aucune écriture ne doit être cachée derrière la tête ou le corps. Tout texte (titre, mot géant, sous-titre, étiquette) reste entièrement lisible du début à la fin, placé dans une zone libre, sans couvrir le visage. Certains reels placent des mots derrière la tête : on ne reprend pas cet effet.

**Fond (règle) :** toujours garder le **décor d'origine**, jamais de fond uni à la place (le détourage laisse des défauts). Le décor peut seulement être un peu assombri.

## 6. Plans et gestes (avatar ou tournage)
Changer de plan toutes les 5 à 10 s : debout sur fond uni, assis en plan large, accroupi, à table penché en avant, très gros plan avec micro, en pied appuyé à une échelle, puis avancée vers la caméra à la fin. Mains très expressives, lunettes ou micro tenus à la main, sourire.

## 7. Éléments graphiques
- Barre « message à Claude » : le texte se tape lettre par lettre, puis s'envoie.
- Avant / après avec un curseur qui balaie l'image.
- Logos d'applis barrés d'un trait rouge.
- Table de montage, fichier déposé, tampon « mauvaise prise », compteur à volets.
- Mur de reels, miniatures qui flottent, vidéo dans la vidéo.
- Storyboard qui défile, puis commentaire et réponse de Claude.
- Mot géant (« JAMAIS », « ÉNORME »), titre façon couverture de magazine.
- Fin : faux champ de commentaire avec le mot-clé, réponse envoyée, bouton Suivre.

## 8. Effets (une idée à l'écran à la fois)
| Effet vu | Avec le skill `effects` | Sinon |
|---|---|---|
| Mot géant (jamais caché derrière la tête ou le corps) | | Remotion ; ne pas utiliser `backdrop-word` ni `huge-strike` s'ils masquent des lettres |
| Ambiance sombre | `moody`, `spotlight` | |
| Avant / après | `swipe` | |
| Mur / anneau de reels | `headline-wall`, `profile-wall`, `orbit` | |
| Couverture de magazine | `cover-star` | |
| Champ de commentaire, Suivre | `comment-box`, `tap` | |
| Zoom sec, poussée lente | `lean-in`, `slow-push` | |
| Barré, tampon | `reject-stamp` | |
| Curseur de sélection, clones, cadran, clavier, corps en code, calques éclatés, croquis, billet de banque, note vocale, image « impact » BD, travelling compensé, journal déchiré, dispersion | | à coder dans Remotion |

Parlé : un nouvel élément toutes les 1 à 3 s. Démo d'effets : un effet toutes les 1,3 s, avec une liste numérotée à droite qui avance (« 07 / 20 »).

Licence et conditions du skill `effects` : voir `style.md`, section 9.

## 9. Structures

### A. Reel parlé (54 s)
| Temps | Rôle |
|---|---|
| 0–5 s | Accroche : « je n'ai rien fait, c'est Claude » + mots géants |
| 5–15 s | Preuve : une phrase tapée change le style |
| 15–22 s | « Pas besoin de savoir monter » |
| 22–28 s | Deuxième démo |
| 28–40 s | Ce qui me différencie : le plan validé avant le rendu |
| 40–43 s | Rafale de demandes |
| 43–50 s | Commente MOT |
| 50–54 s | Abonne-toi |

### B. Démo téléphone (28 s)
Écran Claude sur téléphone → je joins mon clip et je tape `/effects nom` → grille de points « montage en cours » → résultat plein écran 2 s → effet suivant (6 à 8 fois) → grille de tous les effets + « Commente MOT ».

### C. Vente (58 s)
Preuve en images dès la première seconde → ce que c'est → pour qui → comment ça marche → plan avant rendu → Commente MOT → date limite → contenu et bonus. **Seulement avec des chiffres, des ventes et des dates réels.**

## 10. Interdits
Pas de chiffre, de témoignage, de « personne a rejoint » ou d'urgence inventés. Pas de capture d'une vraie personne sans son accord.

