---
name: cloudtechinnovation-reels
description: "Monte un reel Cloud Tech Innovation avec effets (« Effect Style ») à partir d'un script, de clips d'avatar HeyGen et de la voix de Sami, en code avec Remotion : sous-titres mot par mot, barre de message tapée, avant/après, mur de reels, storyboard, appel en commentaire, puis rendu, son à −14 LUFS, musique, miniature et fichier légende. À utiliser quand Sami demande un reel « Effect Style », « monte-moi un reel avec effets », « reel Cloud Tech Innovation avec avatar », ou veut refaire le reel « Claude a tout monté ». Ne sert pas aux vidéos longues ni aux montages d'un tournage réel (voir tunisian-clean-cut)."
---

# Reels Cloud Tech Innovation — Effect Style

Skill de Sami RIAHI (Cloud Tech Innovation). Il fixe la manière de fabriquer un reel avec avatar HeyGen, monté en code par Claude avec Remotion. Le reel d'origine (53 s) et son code sont dans le dépôt `Riahi77/CloudeCode-VideoEffectsSkills`, dossier `examples/effect-reel/`.

Installé en plugin, le dépôt (exemple de reel, outils, fiche de style) est dans `${CLAUDE_PLUGIN_ROOT}` : les chemins `examples/effect-reel/…` ci-dessous s'y trouvent.

## Règles absolues (toujours)

1. **Aucun rendu complet sans l'accord de Sami.** On montre d'abord des images fixes, puis il dit « rends-le ».
2. **Aucun texte derrière la tête ou le corps, jamais sur le visage.** Titres au-dessus ou sur les côtés, toujours lisibles.
3. **Décor d'origine conservé** (on peut seulement l'assombrir). Pas de fond uni à la place.
4. **Rien n'est publié ni envoyé.** Sami publie lui-même.
5. **Aucun chiffre, témoignage ou résultat inventé.** Un chiffre doit avoir été mesuré (et daté).
6. **On reprend la structure d'un reel de référence, jamais ses phrases, images ou logos.**
7. **Ne jamais citer les projets privés** de la liste de `voice.md` (`~/.claude/instagram/voice.md`) ni afficher dossiers personnels, identifiants ou autres conversations à l'écran.
8. **Les crédits HeyGen/ElevenLabs ne se dépensent qu'avec l'accord de Sami** (il a dit « go » pour un script précis, pas pour tous).
9. **Téléchargements :** annoncer fichier, source et taille, et attendre son accord (sauf ses propres clips HeyGen et les reels qu'il a liés).
10. Langue : français, tutoiement. Peu de questions, pas de longs avertissements.

## Fiche de style (Effect Style)

Lire `examples/effect-reel/docs/Effect-Style.md` du dépôt (ou le fichier `Effect Style.md` du dossier Reels de Sami) avant de monter. En résumé :

- 1080×1920, 30 i/s, son **−14 LUFS** (pic ≤ −1 dBTP), 45 à 58 s.
- Couleurs : vert forêt `#163227`, crème `#F0EBDD`, or `#C9AE62`, rouge `#C73A45`.
- Polices libres : Playfair Display, Instrument Serif (italique pour le mot en valeur), Inter, Space Mono.
- Sous-titres : petite boîte vert forêt, serif crème ~52 px, y ≈ 1360, 3 à 5 mots, mot pas encore dit grisé.
- Éléments : barre de message tapée, avant/après (curseur penché, de gauche à droite, la zone balayée change d'éclairage), logos barrés de rouge, table de montage, tampons « RATÉ », mur de reels (neuf miniatures de **ses propres** reels), storyboard, bulles Sami/Claude, mot géant, couverture de magazine, faux commentaire avec mot-clé, bouton Suivre.

## Chaîne de fabrication

1. **Script en 8 scènes** (une scène = un plan : debout, assis, accroupi, table, gros plan, en pied). Phrases courtes, tutoiement, une idée par scène, une accroche mystère, un mot-clé en commentaire à la fin. Écrire aussi le plan et le geste de chaque scène. Garder le tout dans `input/<nom du reel>/Script.md`.
2. **Clips HeyGen** (connecteur HeyGen) : voix « Ma voix », vitesse 1,1, 9:16, 1080p, un look par plan, « aucun sous-titre, texte, logo ni musique ». Un clip par scène, `Scene1.mp4`…`Scene8.mp4`. Demander l'accord pour les crédits. Contrôler chaque clip (visage, mains, accent, mots mal prononcés).
3. **Brut :** assembler avec FFmpeg en 1080×1920, 30 i/s, 48 kHz stéréo (`Brut.mp4`), noter la durée de chaque scène et les coupes.
4. **Mots chronométrés :** `examples/effect-reel/tools/transcribe_words.py` (faster-whisper, modèle medium, CPU int8, audio wav 16 kHz passé en tableau numpy) puis `examples/effect-reel/tools/align_words.py` pour aligner sur le script. Le **script est la référence**, Whisper ne donne que les heures.
5. **Montage Remotion :** partir de `examples/effect-reel/src/EffectReel.tsx`. Chaque effet est accroché à un mot (`wt("mot")`). Ajouter un bruiteur de transitions (whoosh à chaque coupe) et les sons du reel.
6. **Images fixes d'abord** (`examples/effect-reel/tools/stills.cjs`) : une image par moment fort, échelle 0,5. Vérifier : rien sur le visage, mots lisibles, rien coupé sur les bords, texte à l'écran = texte dit. Corriger puis montrer à Sami.
7. **Après son OK :** `npx remotion render src/index.ts <Composition> out.mp4 --codec=h264 --crf=16 --pixel-format=yuv420p`.
8. **Son :** `ffmpeg … -af loudnorm=I=-14:TP=-1.5:LRA=11`, copie de la vidéo sans ré-encodage. Mesurer (ebur128) et annoncer le pic.
9. **Musique de fond :** très basse sous la voix (≈ −24 LUFS), montée d'une seconde au début, descente de deux secondes à la fin. Sources : bibliothèque de sons locale (`sfx/library`, `sfx/packs`), morceaux de `Reels/input/musique/`, ou libres de droits. Jamais de son « verre ».
10. **Livrables** dans `output/<nom du reel>/` : `<Titre>.mp4`, `Miniature <Titre>.png` (titre en haut, jamais sur le visage), `Titre, legende et hashtags.txt` (Instagram : accroche, un seul appel, 5 hashtags max ; YouTube Short : titre avec #Shorts + description ; mot-clé ; lien à envoyer en message privé s'il existe).
11. **Suivi :** mettre à jour `output/Suivi des videos.md` (liens par réseau) quand Sami donne l'accord.
12. **Guide :** les guides Astuces IA du site se préparent dans une copie séparée du dépôt du site (branche dédiée, statut « brouillon »), en FR et EN, avec images tirées du reel. Ne pousser que sur son « push ».

## Pièges connus

- Whisper entend parfois autre chose (« je l'écris » → « j'ai l'écrit ») : aligner sur le script.
- `ffmpeg-static` n'a pas `drawtext` ; ici le texte est fait en Remotion.
- En PowerShell, `\n` dans une chaîne simple n'est pas un saut de ligne : écrire les fichiers avec un outil d'écriture.
- Chaque rendu d'image fixe par `remotion still` re-compile : utiliser `examples/effect-reel/tools/stills.cjs` (un seul bundle).
- Chemins Windows trop longs lors de l'extraction de gros zip : préfixer `\\?\`.
- Les logos CapCut/Premiere sont des marques : usage prudent, jamais modifiés.
- Une capture d'un logiciel tiers modifiée ne se publie pas telle quelle dans un guide : prendre des images du reel.

## Fichiers et dossiers de Sami (par défaut)

- Dossier de travail : `E:\Travail\04_Reels_et_Videos\Reels` (`input/`, `output/`, `references/`, `remotion/`).
- Dépôt de ce skill et du reel d'exemple : `E:\Travail\04_Reels_et_Videos\Outils\CloudeCode-VideoEffectsSkills`.
- Voix, ton, interdits : `~/.claude/instagram/voice.md`.
- Skills voisins : `global-video-styles` (15 styles, bibliothèque de sons), `effects`, `ig-reel`, `ig-caption`, `ig-human`.

