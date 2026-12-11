# CloudeCode-VideoEffectsSkills

**FR** · [English below](#english)

Sources et skill pour monter des reels **avec Claude Code**, sans CapCut ni Premiere : un avatar HeyGen, une voix, et un montage avec effets écrit en code ([Remotion](https://www.remotion.dev/)).

Guide pas à pas (avec les images du reel) : **[Monte un reel avec Claude](https://www.cloudtechinnovation.com/montage/)** · Cloud Tech Innovation.

## Contenu

| Dossier | Rôle |
|---|---|
| `skills/cloudtechinnovation-reels/` | Le skill Claude Code de Cloud Tech Innovation : règles, fiche de style, chaîne de fabrication d'un reel (script → clips HeyGen → mots chronométrés → montage → images fixes → rendu → son → musique → miniature et légende) |
| `examples/effect-reel/` | Le reel d'exemple de 53 secondes : code Remotion, mots chronométrés, script et prompt HeyGen, fiche de style, outils (transcription, alignement, images fixes) |
| `effects/` | Le catalogue des 13 effets du reel, avec aperçu, composant et réglages de chacun ([voir la galerie](effects/README.md)) |

## Installer (le plus simple)

Dans Claude Code, tape ces deux commandes :

```
/plugin marketplace add Riahi77/CloudeCode-VideoEffectsSkills
/plugin install cloudtechinnovation-reels@cloudtechinnovation
```

Ou dis simplement à Claude : « Télécharge et installe le skill de ce dépôt : https://github.com/Riahi77/CloudeCode-VideoEffectsSkills ».

Puis demande par exemple : « monte-moi un reel Effect Style avec mon avatar ».

**Le pack créateur** (skills libres de tiers, sous licence MIT : accroches, YouTube, animation) s'installe à part :

```
/plugin install cloudtechinnovation-creator-pack@cloudtechinnovation
```

Il contient 22 skills : `viral-hooks` (100 formules d'accroche), `yt-script`, `yt-package`, `yt-seo`, `yt-shorts`, `yt-viral`… (11 skills YouTube), et 10 skills d'animation (`remotion-video`, `explainer-video`, `lower-thirds`, `chart-animation`…). Ils sont copiés sans modification avec leurs licences et leurs auteurs : voir [`creator-pack/THIRD_PARTY.md`](creator-pack/THIRD_PARTY.md). Pour transformer une vidéo longue en shorts, installe aussi [claude-shorts](https://github.com/AgriciDaniel/claude-shorts) depuis son dépôt (MIT).

## Installer à la main

Copie le dossier `skills/cloudtechinnovation-reels` dans `~/.claude/skills/` (sous Windows : `%USERPROFILE%\.claude\skills\`). Dans Claude Code, demande ensuite par exemple : « monte-moi un reel Effect Style avec mon avatar ». Le skill reprend les chemins et les règles de Sami (Cloud Tech Innovation) : adapte la section « Fichiers et dossiers » à ton installation.

## Essayer l'exemple

```bash
cd examples/effect-reel
npm install
# ajoute tes fichiers dans public/reel/ (voir public/reel/LISEZ-MOI.md)
npm run studio
```

## Ce qui n'est pas dans ce dépôt

La vidéo, l'avatar et la voix (ils appartiennent à leur auteur), les logos d'applications (marques), les polices (libres, sur Google Fonts) et les sons (à générer ou à choisir libres de droits).

## Skills et ressources liés

- [claude-video-styles](https://github.com/msraoudh/claude-video-styles) : 15 styles de vidéo, bibliothèque de sons.
- [claude-video-effects](https://github.com/Vibha-Ramprakash/claude-video-effects) : effets vidéo pour Claude Code.

Ces deux skills appartiennent à leurs auteurs et ont leur propre licence : on ne les copie pas ici, on les installe depuis leur dépôt d'origine. Colle cette phrase dans Claude Code :

```
Télécharge et installe tous les skills de https://github.com/msraoudh/claude-video-styles et de https://github.com/Vibha-Ramprakash/claude-video-effects
```

Attention : `claude-video-effects` est réservé à un usage non commercial. Lis sa licence avant de l'utiliser pour du travail payant.

Ces deux skills n'ont pas servi à monter le reel d'exemple : seuls leurs polices et le générateur de sons ont été empruntés.

## Licence

MIT (voir `LICENSE`). Les marques citées appartiennent à leurs propriétaires.

---

## English

Sources and a skill to edit reels **with Claude Code**, without CapCut or Premiere: a HeyGen avatar, a voice, and an edit with effects written as code ([Remotion](https://www.remotion.dev/)).

Step-by-step guide (with the reel's images): **[Edit a reel with Claude](https://www.cloudtechinnovation.com/en/ai-tips/monter-reel-avec-claude/)** · Cloud Tech Innovation.

### Contents

| Folder | Role |
|---|---|
| `skills/cloudtechinnovation-reels/` | The Cloud Tech Innovation Claude Code skill (in French): rules, style sheet, the production chain of a reel (script → HeyGen clips → word timings → edit → still frames → render → sound → music → thumbnail and caption) |
| `examples/effect-reel/` | The 53-second example reel: Remotion code, word timings, script and HeyGen prompt, style sheet, tools (transcription, alignment, still frames) |
| `effects/` | The catalogue of the reel's 13 effects, with preview, component and settings for each ([see the gallery](effects/README.md)) |

### Install (the easy way)

In Claude Code, type these two commands:

```
/plugin marketplace add Riahi77/CloudeCode-VideoEffectsSkills
/plugin install cloudtechinnovation-reels@cloudtechinnovation
```

Or simply tell Claude: "Download and install the skill in this repository: https://github.com/Riahi77/CloudeCode-VideoEffectsSkills".

Then ask, for example: "edit me an Effect Style reel with my avatar".

**The creator pack** (free third-party skills under the MIT licence: hooks, YouTube, animation) installs separately:

```
/plugin install cloudtechinnovation-creator-pack@cloudtechinnovation
```

It holds 22 skills: `viral-hooks` (100 hook formulas), `yt-script`, `yt-package`, `yt-seo`, `yt-shorts`, `yt-viral`… (11 YouTube skills), and 10 animation skills (`remotion-video`, `explainer-video`, `lower-thirds`, `chart-animation`…). They are copied unmodified with their licences and authors: see [`creator-pack/THIRD_PARTY.md`](creator-pack/THIRD_PARTY.md). To turn a long video into shorts, also install [claude-shorts](https://github.com/AgriciDaniel/claude-shorts) from its own repository (MIT).

### Install by hand

Copy the `skills/cloudtechinnovation-reels` folder into `~/.claude/skills/` (on Windows: `%USERPROFILE%\.claude\skills\`). Then ask Claude Code, for example: "edit me an Effect Style reel with my avatar". The skill uses Sami's paths and rules (Cloud Tech Innovation): adapt the "Fichiers et dossiers" section to your own setup.

### Try the example

```bash
cd examples/effect-reel
npm install
# add your files to public/reel/ (see public/reel/LISEZ-MOI.md)
npm run studio
```

### Not in this repository

The video, the avatar and the voice (they belong to their author), app logos (trademarks), fonts (free, on Google Fonts) and sounds (to generate or pick royalty-free).

### Related skills and resources

- [claude-video-styles](https://github.com/msraoudh/claude-video-styles): 15 video styles, sound library.
- [claude-video-effects](https://github.com/Vibha-Ramprakash/claude-video-effects): video effects for Claude Code.

These two skills belong to their authors and have their own licence: we do not copy them here, you install them from their original repository. Paste this sentence into Claude Code:

```
Download and install all the skills from https://github.com/msraoudh/claude-video-styles and https://github.com/Vibha-Ramprakash/claude-video-effects
```

Note: `claude-video-effects` is for non-commercial use only. Read its licence before using it for paid work.

These two skills were not used to edit the example reel: only their fonts and the sound generator were borrowed.

### Licence

MIT (see `LICENSE`). Trademarks mentioned belong to their owners.
