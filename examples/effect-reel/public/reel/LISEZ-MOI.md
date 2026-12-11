# Fichiers à fournir dans `public/reel/`

Ces fichiers ne sont pas dans le dépôt. Ajoute les tiens avec exactement ces noms.

| Fichier | Contenu |
|---|---|
| `brut.mp4` | Les 8 clips HeyGen assemblés, 1080×1920, 30 images par seconde |
| `t1.jpg` à `t8.jpg` | Une image de chaque scène (540 px de large suffit) |
| `m2.jpg`, `m3.jpg`, `m4.jpg`, `m5.jpg`, `m6.jpg`, `m11.jpg`, `m12.jpg`, `m13.jpg` | Les miniatures de **tes propres** reels (9:16), pour le mur de reels |
| `capcut.png`, `premiere.png` | Les logos des applis barrées (marques : usage prudent) ou ton propre visuel |
| `montage.png` | Une capture d'un logiciel de montage (à toi, ou une image libre de droits) |
| `fonts/` | `PlayfairDisplay.ttf`, `PlayfairDisplay-Italic.ttf`, `InstrumentSerif-Italic.ttf`, `Inter.ttf`, `SpaceMono-Bold.ttf` |
| `*.wav` | `whoosh`, `whoosh_short`, `boom`, `thump`, `pop`, `ping`, `tick`, `blip`, `click`, `sparkle`, `typing`, `stamp`, `roll`, `riser` |

## Polices (libres, licence OFL)

- [Playfair Display](https://fonts.google.com/specimen/Playfair+Display)
- [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif)
- [Inter](https://fonts.google.com/specimen/Inter)
- [Space Mono](https://fonts.google.com/specimen/Space+Mono)

## Sons

Génère-les avec `scripts/sfx_synth.py` du skill [claude-video-styles](https://github.com/msraoudh/claude-video-styles) (par exemple `sfx_synth.py whoosh whoosh.wav`), ou prends des sons libres de droits.

## Les mots

`src/words.json` correspond au script du reel d'origine. Pour ton propre reel, refais-le avec `tools/transcribe_words.py` puis `tools/align_words.py`, puis adapte les mots-clés dans `src/EffectReel.tsx`.
