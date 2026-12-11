# effect-reel — exemple de reel monté par Claude

**FR** · [English below](#english)

Le code d'un reel de 53 secondes monté **par Claude** : sans CapCut ni Premiere. L'avatar et la voix viennent de HeyGen ; tout le reste (sous-titres mot par mot, barre de message tapée, avant/après, mur de reels, couverture de magazine, storyboard, bouton Suivre) est écrit en code avec [Remotion](https://www.remotion.dev/).

Le guide pas à pas, avec les images du reel : **[monter un reel avec Claude](https://www.cloudtechinnovation.com/montage/)** (Cloud Tech Innovation).

## Ce qu'il y a dans ce dépôt

| Fichier | Rôle |
|---|---|
| `src/EffectReel.tsx` | La composition complète : chaque effet, accroché à un mot précis |
| `src/words.json` | Les mots du script avec leurs heures de début et de fin (Whisper aligné sur le script) |
| `src/Root.tsx`, `src/index.ts` | Entrée Remotion (1080×1920, 30 images par seconde) |
| `docs/Script-et-prompt-HeyGen.md` | Les 8 scènes du reel et le prompt envoyé à HeyGen |
| `docs/Effect-Style.md` | La fiche de style : couleurs, polices, sous-titres, règles |
| `tools/transcribe_words.py` | Heure de chaque mot avec faster-whisper (CPU) |
| `tools/align_words.py` | Aligne ces heures sur le texte du script |
| `tools/stills.cjs` | Rend des images fixes pour vérifier avant le rendu complet |
| `public/reel/LISEZ-MOI.md` | La liste des fichiers à fournir (vidéo, images, sons, polices) |

## Ce qui n'est pas dans ce dépôt (et pourquoi)

- **La vidéo, l'avatar et la voix** : ils appartiennent à leur auteur. Fais les tiens avec HeyGen.
- **Les logos CapCut et Premiere** : ce sont des marques. Utilise-les avec prudence, ou remplace-les par du texte.
- **Les polices** : libres, à télécharger sur Google Fonts (liste dans `public/reel/LISEZ-MOI.md`).
- **Les sons** : générés avec le générateur de sons du skill [claude-video-styles](https://github.com/msraoudh/claude-video-styles) (`sfx_synth.py`). Ce skill et [claude-video-effects](https://github.com/Vibha-Ramprakash/claude-video-effects) n'ont **pas** servi à monter ce reel : seuls les polices et le générateur de sons ont été empruntés.

## Utiliser ce code

```bash
npm install
# copie tes fichiers dans public/reel/ (voir public/reel/LISEZ-MOI.md)
npm run studio          # aperçu dans le navigateur
npm run still           # une image fixe pour vérifier
npm run render          # rendu complet (environ 4 minutes pour 53 s sur notre PC)
```

Prérequis : Node.js 20+, FFmpeg. Pour la transcription : Python et `faster-whisper`.

Ordre conseillé : script → clips HeyGen → assemblage du brut (FFmpeg) → heures des mots (`tools/`) → montage avec Claude → images fixes → rendu → son à −14 LUFS → musique.

## Règles gardées pendant le montage

- Aucun texte derrière la tête ou le corps, jamais sur le visage.
- Le décor d'origine est conservé (on peut seulement l'assombrir).
- Rien n'est copié d'un autre créateur : on reprend une structure, jamais ses phrases, images ou logos.
- Aucun chiffre non testé.

## Licence

Code sous licence MIT (voir `LICENSE`). Les marques citées appartiennent à leurs propriétaires.

---

## English

The code of a 53-second reel edited **by Claude**: no CapCut, no Premiere. The avatar and the voice come from HeyGen; everything else (word-by-word captions, typed message bar, before/after, reel wall, magazine cover, storyboard, Follow button) is written as code with [Remotion](https://www.remotion.dev/).

The step-by-step guide, with the reel's images: **[edit a reel with Claude](https://www.cloudtechinnovation.com/en/ai-tips/monter-reel-avec-claude/)** (Cloud Tech Innovation).

### What is in this repository

| File | Role |
|---|---|
| `src/EffectReel.tsx` | The full composition: each effect, attached to a precise word |
| `src/words.json` | The script words with start and end times (Whisper aligned on the script) |
| `src/Root.tsx`, `src/index.ts` | Remotion entry (1080×1920, 30 frames per second) |
| `docs/Script-et-prompt-HeyGen.md` | The reel's 8 scenes and the prompt sent to HeyGen (French) |
| `docs/Effect-Style.md` | The style sheet: colours, fonts, captions, rules (French) |
| `tools/transcribe_words.py` | Time of every word with faster-whisper (CPU) |
| `tools/align_words.py` | Aligns those times with the script text |
| `tools/stills.cjs` | Renders still frames to check before the full render |
| `public/reel/LISEZ-MOI.md` | The list of files to provide (video, images, sounds, fonts) |

### What is not in this repository (and why)

- **The video, the avatar and the voice**: they belong to their author. Make yours with HeyGen.
- **The CapCut and Premiere logos**: they are trademarks. Use them with care, or replace them with text.
- **Fonts**: free, download them from Google Fonts (list in `public/reel/LISEZ-MOI.md`).
- **Sounds**: generated with the sound generator of the [claude-video-styles](https://github.com/msraoudh/claude-video-styles) skill (`sfx_synth.py`). That skill and [claude-video-effects](https://github.com/Vibha-Ramprakash/claude-video-effects) were **not** used to edit this reel: only the fonts and the sound generator were borrowed.

### Use this code

```bash
npm install
# copy your files into public/reel/ (see public/reel/LISEZ-MOI.md)
npm run studio          # preview in the browser
npm run still           # one still frame to check
npm run render          # full render (about 4 minutes for 53 s on our PC)
```

Requirements: Node.js 20+, FFmpeg. For transcription: Python and `faster-whisper`.

Suggested order: script → HeyGen clips → assemble the raw cut (FFmpeg) → word times (`tools/`) → edit with Claude → still frames → render → sound at −14 LUFS → music.

### Rules kept while editing

- No text behind the head or body, never over the face.
- The original background is kept (it may only be darkened).
- Nothing is copied from another creator: reuse a structure, never their sentences, images or logos.
- No untested figure.

### Licence

Code under the MIT licence (see `LICENSE`). Trademarks mentioned belong to their owners.
