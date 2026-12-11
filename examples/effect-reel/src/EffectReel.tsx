import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import wordsJson from "./words.json";

// Reel « montage par Claude » : avatar HeyGen (8 scènes) + effets (fiche de style docs/Effect-Style.md)
// Règle : aucun texte derrière la tête ou le corps. Tout reste dans les zones libres, jamais sur le visage.
export const REEL_DURATION_S = 53.45;
const FPS = 30;
const G = "#163227", CREAM = "#F0EBDD", GOLD = "#C9AE62", RED = "#C73A45", INK = "#1B2A22";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const asset = (p: string) => staticFile(`reel/${p}`);

// ---------- Polices locales ----------
let fontsLoaded = false;
const loadFonts = () => {
  if (fontsLoaded) return;
  fontsLoaded = true;
  const h = delayRender("polices");
  const defs: [string, string, string, string][] = [
    ["Playfair", "fonts/PlayfairDisplay.ttf", "400 900", "normal"],
    ["Playfair", "fonts/PlayfairDisplay-Italic.ttf", "400 900", "italic"],
    ["InstrSerif", "fonts/InstrumentSerif-Italic.ttf", "400", "italic"],
    ["InterV", "fonts/Inter.ttf", "100 900", "normal"],
    ["SpaceMono", "fonts/SpaceMono-Bold.ttf", "700", "normal"],
  ];
  Promise.all(defs.map(([fam, file, weight, style]) => new FontFace(fam, `url(${asset(file)})`, { weight, style }).load().then((l) => document.fonts.add(l))))
    .then(() => continueRender(h))
    .catch(() => continueRender(h));
};
loadFonts();

// ---------- Temps et mots (voix de Sami, horodatage Whisper aligné sur le script) ----------
const useT = () => useCurrentFrame() / FPS;
const nm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
type Wd = { w: string; sc: number; s: number; e: number };
const WORDS = wordsJson as Wd[];
const wt = (w: string, n = 0): Wd => {
  const k = WORDS.filter((x) => nm(x.w) === nm(w));
  if (!k[n]) throw new Error(`mot introuvable : ${w} #${n}`);
  return k[n];
};
const wts = (w: string, sc: number, n = 0): Wd => {
  const k = WORDS.filter((x) => x.sc === sc && nm(x.w) === nm(w));
  if (!k[n]) throw new Error(`mot introuvable : ${w} scène ${sc} #${n}`);
  return k[n];
};
// Coupes entre les 8 scènes (détectées sur la vidéo brute)
const CUTS = [0, 5.77, 17.8, 24.57, 30.03, 40.1, 44.33, 49.77];
const END = REEL_DURATION_S;

// ---------- Primitives ----------
const sans = (size: number): React.CSSProperties => ({ fontFamily: "InterV", fontWeight: 900, fontSize: size, textTransform: "uppercase", letterSpacing: -size * 0.02, color: CREAM, lineHeight: 0.98 });
const serif = (size: number): React.CSSProperties => ({ fontFamily: "Playfair", fontWeight: 800, fontSize: size, textTransform: "uppercase", letterSpacing: -size * 0.025, color: CREAM, lineHeight: 0.95 });
const ital = (size: number, color = CREAM): React.CSSProperties => ({ fontFamily: "InstrSerif", fontStyle: "italic", fontSize: size, color, lineHeight: 1 });
const mono = (size: number, color = CREAM): React.CSSProperties => ({ fontFamily: "SpaceMono", fontWeight: 700, fontSize: size, color, letterSpacing: size * 0.12, textTransform: "uppercase" });
const shadow = "0 6px 36px rgba(0,0,0,0.55)";

type Enter = "pop" | "rise" | "slam" | "tilt" | "none";
const Show: React.FC<{ from: number; to: number; enter?: Enter; style?: React.CSSProperties; children: React.ReactNode }> = ({ from, to, enter = "rise", style, children }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (t < from || t >= to) return null;
  const p = spring({ frame: frame - Math.round(from * FPS), fps: FPS, config: { damping: 15, stiffness: 190 } });
  const out = interpolate(t, [to - 0.1, to], [1, 0], clamp);
  let tr = "";
  if (enter === "rise") tr = `translateY(${(1 - p) * 70}px)`;
  if (enter === "pop") tr = `scale(${0.6 + 0.4 * p})`;
  if (enter === "slam") tr = `scale(${1 + (1 - p) * 1.3})`;
  if (enter === "tilt") tr = `perspective(1600px) rotateX(${(1 - p) * 24}deg) scale(${0.88 + 0.12 * p})`;
  const op = enter === "none" ? out : Math.min(1, p * 1.5) * out;
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, opacity: op, transform: tr, ...style }}>{children}</div>;
};

const Giant: React.FC<{ from: number; to: number; y: number; enter?: Enter; children: React.ReactNode }> = ({ from, to, y, enter = "slam", children }) => (
  <Show from={from} to={to} enter={enter} style={{ top: y, textAlign: "center", textShadow: shadow, zIndex: 5 }}>
    {children}
  </Show>
);

const Glass: React.FC<{ w: number; h: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ w, h, style, children }) => (
  <div style={{ width: w, height: h, borderRadius: 28, background: "rgba(15,34,25,0.94)", border: "2px solid rgba(240,235,221,0.2)", boxShadow: "0 30px 70px rgba(0,0,0,0.55)", overflow: "hidden", ...style }}>{children}</div>
);

const Spinner: React.FC<{ size: number; color: string }> = ({ size, color }) => {
  const f = useCurrentFrame();
  return <div style={{ width: size, height: size, borderRadius: size, border: `${size / 9}px solid ${color}44`, borderTopColor: color, transform: `rotate(${f * 14}deg)` }} />;
};

// Barre « message à Claude » : texte tapé lettre par lettre, envoi, rotation
const PromptBar: React.FC<{ from: number; to: number; typeFrom: number; typeTo: number; sendAt: number; text: string; y?: number; label?: string }> = ({ from, to, typeFrom, typeTo, sendAt, text, y = 150, label = "À CLAUDE" }) => {
  const t = useT();
  const n = Math.floor(interpolate(t, [typeFrom, typeTo], [0, text.length], clamp));
  const sent = t >= sendAt;
  const caret = Math.floor(t * 2.6) % 2 === 0;
  return (
    <Show from={from} to={to} enter="rise" style={{ top: y, zIndex: 6 }}>
      <div style={{ margin: "0 auto", width: 960, height: 118, borderRadius: 30, background: CREAM, boxShadow: "0 24px 60px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", padding: "0 26px", gap: 20 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ ...mono(16, "#6B7A70"), marginBottom: 6 }}>{sent ? "ENVOYÉ" : label}</div>
          <div style={{ fontFamily: "InterV", fontWeight: 500, fontSize: 42, color: INK, opacity: sent ? 0.5 : 1, whiteSpace: "nowrap", overflow: "hidden" }}>
            {text.slice(0, n)}
            {!sent && <span style={{ opacity: caret ? 1 : 0 }}>|</span>}
          </div>
        </div>
        <div style={{ width: 70, height: 70, borderRadius: 70, background: G, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {sent ? <Spinner size={34} color={CREAM} /> : <div style={{ color: CREAM, fontSize: 38, fontFamily: "InterV", fontWeight: 800 }}>↑</div>}
        </div>
      </div>
    </Show>
  );
};

// Vignette « app » barrée d'un trait rouge (sans logo officiel : le nom seulement)
const AppTile: React.FC<{ from: number; strikeAt: number; to: number; x: number; y: number; img: string; round?: boolean }> = ({ from, strikeAt, to, x, y, img, round }) => {
  const t = useT();
  const k = interpolate(t - strikeAt, [0, 0.16], [0, 1], clamp);
  return (
    <Show from={from} to={to} enter="pop" style={{ left: x, top: y, width: 200, zIndex: 6 }}>
      <div style={{ position: "relative", width: 200, height: 200 }}>
        <div style={{ width: 200, height: 200, borderRadius: round ? 200 : 44, overflow: "hidden", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", background: "#fff" }}>
          <Img src={asset(img)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: round ? "scale(1.12)" : "none" }} />
        </div>
        <div style={{ position: "absolute", left: -14, top: 92, width: 228 * k, height: 14, borderRadius: 7, background: RED, transform: "rotate(-24deg)", transformOrigin: "left center", boxShadow: "0 0 18px #C73A45aa" }} />
      </div>
    </Show>
  );
};
// ---------- Sous-titres mot par mot ----------
const EMPH = new Set(["claude", "capcut", "premiere", "rien", "phrase", "elegant", "reels", "magazine", "sombre", "enormes", "plan", "jamais", "montage", "gros", "serrees", "brute", "ratés", "rates", "abonnetoi"]);
const GROUPS = (() => {
  const g: Wd[][] = [];
  let cur: Wd[] = [];
  WORDS.forEach((w) => {
    const prev = cur[cur.length - 1];
    const len = cur.reduce((a, x) => a + x.w.length + 1, 0) + w.w.length;
    const brk = prev && (prev.sc !== w.sc || len > 24 || cur.length >= 4 || /[.!?]$/.test(prev.w) || (/[,:;]$/.test(prev.w) && cur.length >= 2) || w.s - prev.e > 0.45);
    if (cur.length && brk) {
      g.push(cur);
      cur = [];
    }
    cur.push(w);
  });
  if (cur.length) g.push(cur);
  return g;
})();
const BIG: [number, number][] = [[28.0, 29.95]]; // « les sous-titres deviennent énormes »

const Captions: React.FC = () => {
  const t = useT();
  const i = GROUPS.findIndex((g, k) => t >= g[0].s - 0.03 && t < Math.min((GROUPS[k + 1]?.[0].s ?? END) - 0.01, g[g.length - 1].e + 0.18));
  if (i < 0) return null;
  const g = GROUPS[i];
  const chars = g.reduce((a, x) => a + x.w.length + 1, 0);
  const big = BIG.some(([a, b]) => g[0].s >= a && g[0].s < b);
  const fs = Math.min(big ? 118 : 54, 940 / (chars * 0.46));
  const pop = interpolate(t - g[0].s, [0, 0.1], [0.92, 1], clamp);
  return (
    <div style={{ position: "absolute", top: 1360, left: 0, right: 0, display: "flex", justifyContent: "center", transform: "translateY(-50%)", zIndex: 8 }}>
      <div style={{ background: G, borderRadius: 14, padding: "10px 24px", fontFamily: "Playfair", fontWeight: 600, fontSize: fs, lineHeight: 1.12, whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,0.5)", transform: `scale(${pop})` }}>
        {g.map((w, k) => {
          const said = t >= w.s - 0.02;
          const gold = EMPH.has(nm(w.w));
          return (
            <span key={k} style={{ color: gold ? GOLD : CREAM, opacity: said ? 1 : 0.38, marginLeft: k ? fs * 0.28 : 0, fontStyle: gold ? "italic" : "normal" }}>
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------- Secousses, coups de zoom, flashs ----------
const HITS: [number, number][] = [
  ...CUTS.map((c) => [c, 1.15] as [number, number]),
  [wt("Claude", 0).s, 0.8], [wt("CapCut").s, 0.7], [wt("Premiere").s, 0.7], [wt("rien").s, 0.9],
  [wt("phrase", 0).s, 0.6], [wt("réchauffe").s, 0.6], [wt("couverture").s, 0.8], [wt("ratés").s, 0.6],
  [wt("énormes").s, 1.0], [wt("déjà").s, 0.8], [wt("jamais").s, 1.2], [wt("serrées").s, 0.9], [wt("gros").s, 0.9], [wt("phrase", 1).s, 1.0],
  [wt("MONTAGE", 1).s, 0.7], [wt("abonne-toi").s, 1.0],
];
const FLASH = [CUTS[1], CUTS[2], CUTS[3], CUTS[4], CUTS[5], CUTS[6], CUTS[7], wt("déjà").s, wt("couverture").s - 0.05];

const useShake = () => {
  const f = useCurrentFrame();
  let x = 0, y = 0, r = 0, z = 1;
  for (const [t, k] of HITS) {
    const d = f - Math.round(t * FPS);
    if (d < 0 || d > 11) continue;
    const a = (1 - d / 12) ** 2 * k;
    x += (random(`x${f}`) - 0.5) * 40 * a;
    y += (random(`y${f}`) - 0.5) * 40 * a;
    r += (random(`r${f}`) - 0.5) * 1.6 * a;
    z += 0.06 * a;
  }
  return { x, y, r, z };
};

const Flash: React.FC = () => {
  const f = useCurrentFrame();
  let a = 0;
  for (const t of FLASH) {
    const d = f - Math.round(t * FPS);
    if (d >= 0 && d < 5) a = Math.max(a, (1 - d / 5) * 0.8);
  }
  return a > 0 ? <AbsoluteFill style={{ background: "white", opacity: a, zIndex: 9 }} /> : null;
};

// ---------- Vidéo : scène par scène (HeyGen) avec coup de zoom à chaque coupe, étalonnage chaud / sombre ----------
const VideoLayer: React.FC = () => {
  const t = useT();
  const sh = useShake();
  const lastCut = [...CUTS].reverse().find((c) => t >= c) ?? 0;
  const since = t - lastCut;
  const punch = 1 + 0.1 * Math.max(0, 1 - since / 0.32) ** 2 + Math.min(0.035, since * 0.01);
  // ambiance sombre (scène 4)
  const dark = interpolate(t, [wt("couleurs").s, wt("couleurs").s + 1.1], [0, 1], clamp) * (t < CUTS[4] ? 1 : 0);
  const filter = `brightness(${1 - 0.42 * dark}) saturate(${1 - 0.22 * dark}) contrast(${1 + 0.06 * dark})`;
  // avant / après (scène 2) : le curseur balaie l'image, la partie à gauche devient chaude
  const swipeFrom = wt("réchauffe").s - 0.35, swipeTo = wt("réchauffe").s + 0.8;
  // le curseur penché part de la gauche vers la droite : la zone déjà balayée (à gauche) change d'éclairage, les étiquettes suivent le curseur
  const SL = 6;
  const pos = interpolate(t, [swipeFrom, swipeTo], [-SL, 100 + SL], clamp);
  const warmOn = t >= swipeFrom && t < CUTS[2];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sh.x}px, ${sh.y}px) rotate(${sh.r}deg) scale(${punch * sh.z})`, transformOrigin: "50% 40%", filter }}>
        <OffthreadVideo src={asset("brut.mp4")} style={{ width: 1080, height: 1920 }} />
        {warmOn && (
          <div style={{ position: "absolute", inset: 0, clipPath: `polygon(0 0, ${pos + SL}% 0, ${pos - SL}% 100%, 0 100%)`, filter: "sepia(0.38) saturate(1.3) brightness(1.07) contrast(1.05) hue-rotate(-6deg)" }}>
            <OffthreadVideo muted src={asset("brut.mp4")} style={{ width: 1080, height: 1920 }} />
          </div>
        )}
      </div>
      {warmOn && pos > -SL + 1 && pos < 100 + SL - 1 && (
        <div style={{ position: "absolute", left: `${pos}%`, top: -60, width: 4, height: 2040, background: CREAM, boxShadow: "0 0 24px rgba(255,255,255,0.8)", zIndex: 4, transform: "rotate(3.6deg)" }}>
          <div style={{ position: "absolute", top: 940, left: -30, width: 64, height: 64, borderRadius: 64, background: CREAM, display: "flex", alignItems: "center", justifyContent: "center", color: G, fontFamily: "InterV", fontWeight: 900, fontSize: 28 }}>‹›</div>
        </div>
      )}
      {warmOn && pos > -SL + 1 && pos < 100 + SL - 1 && (
        <>
          <div style={{ position: "absolute", left: `${pos + SL * 0.9}%`, top: 150, transform: "translateX(-100%) translateX(-22px)", ...mono(22), background: G, padding: "6px 14px", borderRadius: 8, zIndex: 4 }}>APRÈS</div>
          <div style={{ position: "absolute", left: `${pos + SL * 0.9}%`, top: 150, transform: "translateX(22px)", ...mono(22), background: G, padding: "6px 14px", borderRadius: 8, zIndex: 4 }}>AVANT</div>
        </>
      )}
      {/* voile sombre + vignette de l'ambiance */}
      {dark > 0 && <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 35%, rgba(0,0,0,${0.62 * dark}) 100%)`, zIndex: 1 }} />}
      {/* voile haut : garde les titres lisibles sur les plafonds clairs, sans toucher au visage */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 700, background: "linear-gradient(180deg, rgba(10,22,16,0.62) 0%, rgba(10,22,16,0.32) 55%, rgba(10,22,16,0) 100%)", zIndex: 2 }} />
    </AbsoluteFill>
  );
};

// ---------- Scène 1 : accroche ----------
const S1: React.FC = () => {
  const cc = wt("CapCut"), pr = wt("Premiere"), cl = wt("Claude", 0), ri = wt("rien");
  return (
    <>
      <Giant from={0} to={0.92} y={60}><div style={serif(142)}>Je n'ai pas<br />monté</div></Giant>
      <Giant from={0.92} to={1.84} y={60}><div style={sans(138)}>une seule<br />seconde</div></Giant>
      <Giant from={1.84} to={cl.s - 0.02} y={60}><div style={sans(138)}>de cette<br />vidéo</div></Giant>
      <Giant from={cl.s - 0.02} to={cc.s - 0.1} y={120} enter="pop">
        <div style={{ ...ital(150), whiteSpace: "nowrap" }}>Claude<span style={{ color: GOLD }}> a tout fait.</span></div>
      </Giant>
      <AppTile from={cc.s - 0.05} strikeAt={cc.s + 0.35} to={ri.s - 0.05} x={190} y={140} img="capcut.png" round />
      <AppTile from={pr.s - 0.05} strikeAt={pr.s + 0.3} to={ri.s - 0.05} x={690} y={140} img="premiere.png" />
      <Giant from={ri.s - 0.05} to={CUTS[1]} y={110} enter="slam"><div style={ital(230)}>rien<span style={{ color: GOLD }}>.</span></div></Giant>
    </>
  );
};

// ---------- Scène 2 : une phrase, avant/après, reels qui flottent, couverture ----------
const FloatCard: React.FC<{ from: number; to: number; x: number; rot: number; img: string; title: string }> = ({ from, to, x, rot, img, title }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (t < from || t >= to) return null;
  const p = spring({ frame: frame - Math.round(from * FPS), fps: FPS, config: { damping: 11, stiffness: 120 } });
  const out = interpolate(t, [to - 0.18, to], [0, 1], clamp);
  const bob = Math.sin((t - from) * 5 + x) * 6;
  return (
    <div style={{ position: "absolute", left: x, top: 120 + (1 - p) * -700 - out * 700 + bob, width: 252, height: 448, borderRadius: 22, overflow: "hidden", transform: `rotate(${rot + (1 - p) * 14}deg)`, boxShadow: "0 24px 50px rgba(0,0,0,0.55)", border: "2px solid rgba(240,235,221,0.5)", zIndex: 6 }}>
      <Img src={asset(img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", left: 10, top: 6, color: CREAM, fontFamily: "InterV", fontWeight: 700, fontSize: 30, opacity: 0.9 }}>‹</div>
      <div style={{ position: "absolute", right: 10, bottom: 70, display: "flex", flexDirection: "column", gap: 14 }}>
        {["♥", "◔", "➤"].map((s, i) => <div key={i} style={{ width: 30, height: 30, borderRadius: 30, background: "rgba(10,22,16,0.55)", color: CREAM, fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>{s}</div>)}
      </div>
    </div>
  );
};

const Cover: React.FC<{ from: number; to: number }> = ({ from, to }) => (
  <Show from={from} to={to} enter="none" style={{ height: 1920, zIndex: 5 }}>
    <div style={{ position: "absolute", left: 38, top: 70, right: 38, bottom: 90, border: "2px solid rgba(240,235,221,0.65)" }} />
    <div style={{ position: "absolute", left: 66, top: 92, ...mono(18) }}>N° 01 · DÉC. 2026 · MONTÉ PAR CLAUDE</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 190, textAlign: "center", whiteSpace: "nowrap", ...serif(236), letterSpacing: -7, textShadow: shadow }}>CLAUDE</div>
    <div style={{ position: "absolute", left: 66, top: 470, ...ital(54), lineHeight: 1.05 }}>La vidéo<br />entière,<br /><span style={{ color: GOLD }}>montée.</span></div>
    <div style={{ position: "absolute", left: 66, top: 1560, width: 120, height: 76, background: CREAM, display: "flex", gap: 3, padding: 8 }}>
      {[5, 2, 6, 3, 7, 2, 4, 6, 3, 5, 2, 7].map((w, i) => <div key={i} style={{ width: w * 0.9, height: "100%", background: i % 2 ? CREAM : INK }} />)}
    </div>
  </Show>
);

const S2: React.FC = () => {
  const el = wt("élégant"), re = wt("rends"), di = wt("dis"), ph = wt("phrase", 0), mo = wt("montée"), ar = wt("arrivent"), co = wt("couverture");
  return (
    <>
      <Giant from={ph.s - 0.05} to={ph.e + 0.85} y={175}><div style={serif(168)}>Une phrase</div></Giant>
      <Giant from={wt("toute").s - 0.05} to={wt("Regarde").s - 0.05} y={165}>
        <div style={serif(122)}>Toute la vidéo<br /><span style={{ ...ital(150, GOLD), textTransform: "none", letterSpacing: 0 }}>est montée</span></div>
      </Giant>
      <PromptBar from={di.s - 0.1} to={wt("L'image").s} typeFrom={re.s} typeTo={el.e - 0.05} sendAt={el.e + 0.15} text="rends ça plus élégant" y={170} />
      <FloatCard from={ar.s - 0.45} to={co.s - 0.2} x={50} rot={-7} img="m13.jpg" title="" />
      <FloatCard from={ar.s - 0.3} to={co.s - 0.2} x={414} rot={3} img="m12.jpg" title="" />
      <FloatCard from={ar.s - 0.15} to={co.s - 0.2} x={778} rot={8} img="m11.jpg" title="" />
      <Cover from={co.s - 0.15} to={CUTS[2]} />
    </>
  );
};

// ---------- Scène 3 : « je ne suis pas monteur » ----------
const Timeline: React.FC<{ progress: number }> = ({ progress }) => {
  const imgs = ["t1.jpg", "t2.jpg", "t3.jpg", "t4.jpg", "t5.jpg", "t6.jpg", "t7.jpg", "t8.jpg"];
  return (
    <Glass w={940} h={400}>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "20px 28px", ...mono(17) }}><span>Timeline</span><span style={{ color: GOLD }}>00:00:{String(Math.floor(progress * 60)).padStart(2, "0")}</span></div>
      <div style={{ position: "relative", margin: "0 28px" }}>
        <div style={{ height: 64, display: "flex", gap: 2, marginBottom: 12 }}>
          {imgs.map((s, i) => <Img key={i} src={asset(s)} style={{ flex: 1, height: 64, objectFit: "cover", borderRadius: 6 }} />)}
        </div>
        <div style={{ height: 50, display: "flex", alignItems: "center", gap: 3, marginBottom: 12 }}>
          {Array.from({ length: 70 }).map((_, i) => <div key={i} style={{ flex: 1, height: 8 + random(`w${i}`) * 42, background: GOLD, opacity: 0.8, borderRadius: 2 }} />)}
        </div>
        <div style={{ height: 34, display: "flex", gap: 10, marginBottom: 12 }}>
          {[0.2, 0.12, 0.25, 0.1, 0.18].map((w, i) => <div key={i} style={{ width: `${w * 100}%`, background: "rgba(240,235,221,0.85)", borderRadius: 6 }} />)}
        </div>
        <div style={{ height: 34, display: "flex", gap: 8 }}>
          {[0.1, 0.15, 0.08, 0.2, 0.12, 0.1].map((w, i) => <div key={i} style={{ width: `${w * 100}%`, background: RED, opacity: 0.7, borderRadius: 6 }} />)}
        </div>
        <div style={{ position: "absolute", top: -6, bottom: -6, left: `${progress * 100}%`, width: 3, background: RED, boxShadow: "0 0 12px #C73A45" }} />
      </div>
    </Glass>
  );
};

const S3: React.FC = () => {
  const t = useT();
  const mo = wt("monteur"), dep = wt("dépose"), mm = wt("même"), ra = wt("ratés"), qq = wt("quelques"), pl = wts("plus", 3), re = wt("regardes");
  const bar = interpolate(t, [qq.s, pl.e + 0.5], [0, 1], clamp);
  const done = t >= pl.e + 0.55;
  return (
    <>
      <Show from={CUTS[2] + 0.2} to={dep.s - 0.05} enter="tilt" style={{ top: 125, left: 90, zIndex: 6 }}>
        <Glass w={900} h={519} style={{ border: `3px solid ${CREAM}` }}>
          <Img src={asset("montage.png")} style={{ width: 900, height: 519, objectFit: "cover" }} />
        </Glass>
      </Show>      <Show from={dep.s - 0.05} to={mm.s - 0.05} enter="tilt" style={{ top: 170, left: 110, zIndex: 6 }}>
        <div style={{ width: 860, height: 380, borderRadius: 34, border: `4px dashed ${CREAM}aa`, background: "rgba(15,34,25,0.92)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>
          <div style={{ ...ital(64), opacity: 0.9 }}>Dépose ta vidéo brute</div>
          <div style={{ width: 460, padding: "16px 22px", borderRadius: 18, background: "rgba(240,235,221,0.1)", border: "2px solid rgba(240,235,221,0.35)", display: "flex", alignItems: "center", gap: 18, transform: `translateY(${interpolate(t, [dep.s + 0.2, dep.s + 0.6], [-160, 0], clamp)}px)`, opacity: interpolate(t, [dep.s + 0.1, dep.s + 0.3], [0, 1], clamp) }}>
            <Img src={asset("t3.jpg")} style={{ width: 52, height: 92, objectFit: "cover", borderRadius: 8 }} />
            <div><div style={{ fontFamily: "InterV", fontWeight: 700, fontSize: 36, color: CREAM }}>BRUT.mp4</div><div style={mono(15, GOLD)}>vidéo brute</div></div>
          </div>
        </div>
      </Show>
      <Show from={mm.s - 0.05} to={qq.s - 0.05} enter="pop" style={{ top: 130, zIndex: 6 }}>
        <div style={{ position: "relative", margin: "0 auto", width: 300, height: 533, borderRadius: 26, overflow: "hidden", border: `4px solid ${CREAM}` }}>
          <Img src={asset("t3.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <div style={{ position: "absolute", left: 14, top: 14, ...mono(14), background: G, padding: "5px 10px", borderRadius: 6 }}>brut</div>
        </div>
      </Show>
      {[0, 1].map((i) => (
        <Show key={i} from={ra.s - 0.05 + i * 0.28} to={qq.s - 0.05} enter="slam" style={{ top: 250 + i * 150, left: 0, zIndex: 7 }}>
          <div style={{ marginLeft: i ? 560 : 150, display: "inline-block", border: `7px solid ${RED}`, color: RED, borderRadius: 10, padding: "4px 24px", fontFamily: "InterV", fontWeight: 900, fontSize: 70, background: "rgba(240,235,221,0.9)", transform: `rotate(${i ? 8 : -9}deg)` }}>RATÉ</div>
        </Show>
      ))}
      <Show from={qq.s - 0.05} to={re.s - 0.1} enter="tilt" style={{ top: 160, left: 120, zIndex: 6 }}>
        <Glass w={840} h={220} style={{ padding: "30px 38px" }}>
          <div style={{ ...mono(18, done ? GOLD : CREAM), marginBottom: 18 }}>{done ? "Terminé ✓" : "Claude monte…"}</div>
          <div style={{ height: 30, borderRadius: 15, background: "rgba(240,235,221,0.15)", overflow: "hidden" }}><div style={{ width: `${bar * 100}%`, height: "100%", background: done ? GOLD : CREAM, borderRadius: 15 }} /></div>
          <div style={{ ...ital(46), marginTop: 22 }}>quelques minutes</div>
        </Glass>
      </Show>
      <Show from={re.s - 0.35} to={CUTS[3] - 0.05} enter="pop" style={{ top: 100, zIndex: 6 }}>
        <div style={{ position: "relative", margin: "0 auto", width: 300, height: 533 }}>
          <div style={{ position: "absolute", left: -34, top: -34, width: 368, height: 600, borderRadius: 32, border: "3px solid rgba(240,235,221,0.35)" }} />
          <div style={{ position: "absolute", left: -68, top: -68, width: 436, height: 667, borderRadius: 38, border: "2px solid rgba(240,235,221,0.18)" }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: 26, overflow: "hidden", border: `4px solid ${CREAM}`, background: "#000" }}>
            <OffthreadVideo muted src={asset("brut.mp4")} style={{ width: 300, height: 533 }} />
          </div>
        </div>
      </Show>
    </>
  );
};

// ---------- Scène 4 : ambiance sombre + sous-titres énormes ----------
const S4: React.FC = () => {
  const di = wt("dire"), am = wt("ambiance"), so = wt("sombre");
  return (
    <>
      <PromptBar from={di.s - 0.1} to={wt("couleurs").s + 0.6} typeFrom={am.s} typeTo={so.e - 0.05} sendAt={so.e + 0.12} text="ambiance sombre" y={150} />
    </>
  );
};

// ---------- Mur de reels (images de Sami uniquement) ----------
const WALL: { img?: string; title: string; sub?: string }[] = [
  { img: "m13.jpg", title: "" },
  { img: "m12.jpg", title: "" },
  { img: "m11.jpg", title: "" },
  { img: "m6.jpg", title: "" },
  { title: "" },
  { img: "m5.jpg", title: "" },
  { img: "m4.jpg", title: "" },
  { img: "m3.jpg", title: "" },
  { img: "m2.jpg", title: "" },
];
const ORDER = [4, 1, 3, 7, 0, 2, 8, 5, 6];
const Wall: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (t < from || t >= to) return null;
  const out = interpolate(t, [to - 0.16, to], [1, 0], clamp);
  const drift = 1 + (t - from) * 0.018;
  return (
    <div style={{ position: "absolute", inset: 0, background: G, opacity: out, transform: `scale(${drift + (1 - out) * 0.12})`, zIndex: 5 }}>
      {WALL.map((c, i) => {
        const col = i % 3, row = Math.floor(i / 3);
        const p = spring({ frame: frame - Math.round((from + ORDER.indexOf(i) * 0.045) * FPS), fps: FPS, config: { damping: 13, stiffness: 210 } });
        return (
          <div key={i} style={{ position: "absolute", left: 16 + col * 352, top: 30 + row * 620, width: 344, height: 612, borderRadius: 18, overflow: "hidden", transform: `scale(${0.55 + 0.45 * p}) rotate(${(1 - p) * (i % 2 ? 6 : -6)}deg)`, opacity: Math.min(1, p * 1.6), background: "#0F2219" }}>
            {c.img ? <Img src={asset(c.img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <OffthreadVideo muted src={asset("brut.mp4")} style={{ width: 344, height: 612, objectFit: "cover" }} />}
            
            <div style={{ position: "absolute", left: 14, top: 10, color: CREAM, fontFamily: "InterV", fontWeight: 700, fontSize: 36, opacity: 0.85 }}>‹</div>
            {c.title && <div style={{ position: "absolute", left: 16, right: 16, bottom: 22, ...serif(46), lineHeight: 1 }}>{c.title}</div>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- Scène 5 : le plan avant le rendu ----------
const Storyboard: React.FC<{ scroll: number }> = ({ scroll }) => {
  const rows = [
    { img: "t1.jpg", n: "01", tc: "0:00 → 0:06", kind: "Plan serré", q: "« Je n'ai pas monté une seule seconde. »", tag: "mot en or : Claude · barré : CapCut" },
    { img: "t2.jpg", n: "02", tc: "0:06 → 0:18", kind: "Plan large", q: "« Une phrase, et toute la vidéo est montée. »", tag: "avant / après · couverture" },
    { img: "t4.jpg", n: "03", tc: "0:25 → 0:30", kind: "Table", q: "« Ambiance sombre. »", tag: "couleurs : −40 % · sous-titres : énormes" },
    { img: "t5.jpg", n: "04", tc: "0:30 → 0:40", kind: "Gros plan", q: "« Le plan avant le rendu. »", tag: "mur de reels · plan de montage" },
  ];
  return (
    <Glass w={960} h={410} style={{ background: "rgba(15,34,25,0.96)" }}>
      <div style={{ padding: "16px 28px 10px", display: "flex", justifyContent: "space-between", ...mono(14, "rgba(240,235,221,0.6)") }}><span>claude-editing / storyboard</span><span>4 plans</span></div>
      <div style={{ padding: "0 28px 8px", fontFamily: "Playfair", fontWeight: 700, fontSize: 46, color: CREAM }}>Plan de montage</div>
      <div style={{ position: "relative", height: 270, overflow: "hidden" }}>
        <div style={{ transform: `translateY(${-scroll}px)` }}>
          {rows.map((r) => (
            <div key={r.n} style={{ display: "flex", gap: 22, padding: "10px 28px", alignItems: "center" }}>
              <Img src={asset(r.img)} style={{ width: 66, height: 117, objectFit: "cover", borderRadius: 8, border: "1px solid rgba(240,235,221,0.3)" }} />
              <div style={{ flex: 1 }}>
                <div style={mono(14, GOLD)}>{r.n} · {r.tc} · {r.kind}</div>
                <div style={{ ...ital(36), margin: "6px 0 4px" }}>{r.q}</div>
                <div style={{ fontFamily: "InterV", fontSize: 21, color: "rgba(240,235,221,0.7)" }}>{r.tag}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Glass>
  );
};

const Bubble: React.FC<{ who: string; text: string; accent?: boolean; w?: number }> = ({ who, text, accent, w = 860 }) => (
  <div style={{ width: w, borderRadius: 26, background: CREAM, padding: "20px 28px", display: "flex", gap: 20, alignItems: "flex-start", boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }}>
    <div style={{ width: 54, height: 54, borderRadius: 54, background: accent ? "#D97757" : G, color: CREAM, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "InterV", fontWeight: 900, fontSize: 28, flexShrink: 0 }}>{accent ? "✻" : "S"}</div>
    <div><div style={{ fontFamily: "InterV", fontWeight: 800, fontSize: 24, color: INK }}>{who}</div><div style={{ fontFamily: "InterV", fontWeight: 500, fontSize: 33, color: INK, marginTop: 4 }}>{text}</div></div>
  </div>
);

const S5: React.FC = () => {
  const t = useT();
  const de = wt("déjà"), et = wt("étape"), av = wt("avant"), pl = wt("plan"), si = wt("Si"), ec = wt("l'écris"), ja = wt("jamais"), lo = wt("logiciel");
  const msg = "mets la scène 4 en plan serré";
  const n = Math.floor(interpolate(t, [si.s + 0.35, ec.s + 0.05], [0, msg.length], clamp));
  const sent = t >= ec.s + 0.1;
  return (
    <>
      <Wall from={wt("Beaucoup").s - 0.05} to={de.e + 0.45} />
      <Giant from={et.s - 0.55} to={av.s - 0.05} y={150}>
        <div style={serif(190)}>une <span style={{ ...ital(220, GOLD), textTransform: "none", letterSpacing: 0 }}>étape</span></div>
      </Giant>
      <Show from={av.s - 0.05} to={si.s - 0.1} enter="tilt" style={{ top: 95, left: 60, zIndex: 6 }}>
        <Storyboard scroll={interpolate(t, [pl.s - 0.6, pl.e], [0, 110], clamp)} />
      </Show>
      <Show from={si.s - 0.05} to={ja.s - 0.05} enter="rise" style={{ top: 130, left: 110, zIndex: 6 }}>
        <Bubble who="Sami" text={msg.slice(0, n) + (sent ? "" : "|")} />
      </Show>
      <Show from={ec.s + 0.3} to={ja.s - 0.05} enter="rise" style={{ top: 330, left: 110, zIndex: 6 }}>
        <Bubble who="Claude" accent text="C'est fait, je change la scène 4." w={760} />
      </Show>
      <Show from={lo.s - 0.1} to={CUTS[5]} enter="none" style={{ top: 110, zIndex: 6, textAlign: "center", ...mono(30) }}>ouvrir un logiciel de montage</Show>
      <Giant from={ja.s - 0.02} to={CUTS[5]} y={165}><div style={serif(300)}>jamais</div></Giant>
    </>
  );
};

// ---------- Scène 6 : rafale ----------
const Band: React.FC<{ from: number; to: number; y: number; rot?: number; children: React.ReactNode }> = ({ from, to, y, rot = 0, children }) => (
  <Show from={from} to={to} enter="slam" style={{ top: y, textAlign: "center", zIndex: 6 }}>
    <div style={{ display: "inline-block", background: G, padding: "12px 34px", borderRadius: 16, transform: `rotate(${rot}deg)`, boxShadow: "0 18px 40px rgba(0,0,0,0.5)", border: "2px solid rgba(240,235,221,0.18)" }}>{children}</div>
  </Show>
);
const S6: React.FC = () => {
  const co = wt("coupes"), so = wt("sous-titres", 1), ce = wts("C'est", 6), ph = wt("phrase", 1);
  return (
    <>
      <Band from={co.s - 0.05} to={so.s - 0.05} y={150}><div style={sans(76)}>Coupes plus <span style={{ ...ital(96, GOLD), textTransform: "none", letterSpacing: 0 }}>serrées</span></div></Band>
      <Band from={so.s - 0.05} to={ce.s - 0.05} y={150} rot={-2}><div style={sans(70)}>Sous-titres plus <span style={{ ...ital(104, GOLD), textTransform: "none", letterSpacing: 0 }}>gros</span></div></Band>
      <Band from={ce.s - 0.05} to={CUTS[6]} y={150}><div style={sans(64)}>C'est juste <span style={{ opacity: 0.9 }}>une</span></div></Band>
      <Show from={ph.s - 0.1} to={CUTS[6]} enter="slam" style={{ top: 290, textAlign: "center", zIndex: 6 }}>
        <div style={{ display: "inline-block", background: CREAM, padding: "8px 36px", transform: "rotate(-3deg)", boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }}>
          <div style={{ ...ital(92, INK), whiteSpace: "nowrap" }}>phrase de plus.</div>
        </div>
      </Show>
    </>
  );
};

// ---------- Scène 7 : vidéo complète + commentaire (colonnes libres : la tête reste dégagée) ----------
const S7: React.FC = () => {
  const t = useT();
  const fa = wt("fait"), ec = wt("Écris"), mo = wt("MONTAGE", 1), co = wt("commentaire"), en = wt("l'envoie");
  const chap = ["01 · La vidéo brute", "02 · Le plan", "03 · Le résultat"][Math.min(2, Math.floor(Math.max(0, t - wts("montre", 7).s) / 0.7))];
  const typed = "MONTAGE".slice(0, Math.floor(interpolate(t, [mo.s, mo.e], [0, 7], clamp)));
  const posted = t >= co.s;
  return (
    <>
      <Show from={wt("vidéo", 3).s - 0.1} to={CUTS[7]} enter="tilt" style={{ top: 120, left: 630, width: 430, zIndex: 6 }}>
        <Glass w={430} h={330}>
          <div style={{ position: "relative", height: 200 }}>
            <Img src={asset("t2.jpg")} style={{ width: "100%", height: 200, objectFit: "cover" }} />
            <div style={{ position: "absolute", left: 175, top: 70, width: 80, height: 80, borderRadius: 80, background: "rgba(240,235,221,0.92)", display: "flex", alignItems: "center", justifyContent: "center", color: G, fontSize: 36, paddingLeft: 6 }}>▶</div>
          </div>
          <div style={{ padding: "14px 20px" }}>
            <div style={{ fontFamily: "Playfair", fontWeight: 600, fontSize: 32, color: CREAM }}>Comment je monte avec Claude</div>
            <div style={{ ...mono(14, GOLD), marginTop: 10 }}>pas à pas · {chap}</div>
          </div>
        </Glass>
      </Show>
      <Show from={ec.s - 0.1} to={CUTS[7]} enter="slam" style={{ top: 55, textAlign: "center", zIndex: 6 }}>
        <div style={{ display: "inline-block", background: CREAM, borderRadius: 18, padding: "10px 30px" }}>
          <div style={{ fontFamily: "InterV", fontWeight: 800, fontSize: 44, color: INK }}>Commente « MONTAGE »</div>
        </div>
      </Show>
      <Show from={ec.s + 0.1} to={CUTS[7]} enter="rise" style={{ top: 280, left: 24, width: 400, zIndex: 6 }}>
        <div style={{ width: 400, borderRadius: 28, background: CREAM, padding: "14px 18px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
          <div style={{ width: 48, height: 48, borderRadius: 48, background: G, color: CREAM, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "InterV", fontWeight: 900, fontSize: 24 }}>S</div>
          <div style={{ flex: 1, fontFamily: "InterV", fontWeight: 700, fontSize: 36, color: typed ? INK : "#9AA39C", letterSpacing: typed ? 2 : 0 }}>{typed || "Commenter…"}</div>
          <div style={{ width: 46, height: 46, borderRadius: 46, background: posted ? "#E84B6A" : G, color: CREAM, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26 }}>{posted ? "♥" : "↑"}</div>
        </div>
      </Show>
      <Show from={wts("et", 7).s - 0.05} to={CUTS[7]} enter="rise" style={{ top: 420, left: 560, width: 480, zIndex: 6 }}>
        <Bubble who="Sami · à l'instant" text="Je te l'envoie." w={480} />
      </Show>
    </>
  );
};

// ---------- Scène 8 : abonne-toi ----------
const S8: React.FC = () => {
  const t = useT();
  const ab = wt("abonne-toi");
  const following = t >= ab.e - 0.05;
  return (
    <Show from={ab.s - 0.05} to={END} enter="pop" style={{ top: 235, zIndex: 6 }}>
      <div style={{ margin: "0 auto", width: 900, height: 130, borderRadius: 65, background: CREAM, display: "flex", alignItems: "center", padding: "0 30px", gap: 24, boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }}>
        <div style={{ width: 84, height: 84, borderRadius: 84, background: G, color: CREAM, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "InterV", fontWeight: 900, fontSize: 40 }}>S</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "InterV", fontWeight: 800, fontSize: 38, color: INK }}>TonCompte</div>
          <div style={{ fontFamily: "InterV", fontWeight: 500, fontSize: 25, color: "#6B7A70" }}>Tests d'IA, chaque semaine</div>
        </div>
        <div style={{ padding: "16px 34px", borderRadius: 40, background: following ? "#E3DFD2" : G, color: following ? INK : CREAM, fontFamily: "InterV", fontWeight: 800, fontSize: 32, transform: `scale(${following ? 1 + 0.12 * Math.max(0, 1 - (t - ab.e) * 6) : 1})` }}>{following ? "✓ Suivi" : "Suivre"}</div>
      </div>
    </Show>
  );
};

// ---------- Sons (synthèse locale, voix toujours devant) ----------
const Sfx: React.FC<{ at: number; file: string; vol?: number; dur?: number }> = ({ at, file, vol = 0.3, dur }) => (
  <Sequence from={Math.max(0, Math.round(at * FPS))} durationInFrames={dur ? Math.round(dur * FPS) : undefined} layout="none">
    <Audio src={asset(file)} volume={vol} />
  </Sequence>
);

const Sounds: React.FC = () => {
  const el = wt("élégant"), so = wt("sombre"), si = wt("Si"), ec = wt("l'écris"), mo = wt("MONTAGE", 1), de = wt("déjà");
  return (
    <>
      {CUTS.slice(1).map((c, i) => <Sfx key={`c${i}`} at={c - 0.12} file="whoosh.wav" vol={0.34} />)}
      <Sfx at={0} file="boom.wav" vol={0.35} />
      <Sfx at={0.92} file="whoosh_short.wav" vol={0.25} /><Sfx at={1.84} file="whoosh_short.wav" vol={0.25} />
      <Sfx at={wt("Claude", 0).s} file="boom.wav" vol={0.3} />
      <Sfx at={wt("CapCut").s - 0.05} file="pop.wav" vol={0.4} /><Sfx at={wt("CapCut").s + 0.35} file="thump.wav" vol={0.4} />
      <Sfx at={wt("Premiere").s - 0.05} file="pop.wav" vol={0.4} /><Sfx at={wt("Premiere").s + 0.3} file="thump.wav" vol={0.4} />
      <Sfx at={wt("rien").s - 0.05} file="boom.wav" vol={0.32} />
      <Sfx at={wt("phrase", 0).s - 0.1} file="whoosh_short.wav" vol={0.25} /><Sfx at={wt("toute").s - 0.1} file="whoosh_short.wav" vol={0.25} />
      <Sfx at={wt("rends").s} file="typing.wav" vol={0.3} dur={el.e - wt("rends").s} /><Sfx at={el.e + 0.15} file="click.wav" vol={0.4} />
      <Sfx at={wt("réchauffe").s - 0.3} file="riser.wav" vol={0.22} /><Sfx at={wt("réchauffe").s + 0.1} file="sparkle.wav" vol={0.22} />
      {[0, 1, 2].map((i) => <Sfx key={`f${i}`} at={wt("arrivent").s - 0.45 + i * 0.15} file="pop.wav" vol={0.35} />)}
      <Sfx at={wt("couverture").s - 0.15} file="boom.wav" vol={0.35} />
      <Sfx at={CUTS[2] + 0.2} file="ping.wav" vol={0.35} />
      <Sfx at={wt("dépose").s + 0.55} file="ping.wav" vol={0.35} />
      <Sfx at={wt("ratés").s} file="stamp.wav" vol={0.4} /><Sfx at={wt("ratés").s + 0.28} file="stamp.wav" vol={0.4} />
      <Sfx at={wt("quelques").s} file="roll.wav" vol={0.3} /><Sfx at={wts("plus", 3).e + 0.55} file="ping.wav" vol={0.4} />
      <Sfx at={wt("ambiance").s} file="typing.wav" vol={0.3} dur={so.e - wt("ambiance").s} /><Sfx at={so.e + 0.12} file="click.wav" vol={0.4} />
      <Sfx at={wt("couleurs").s} file="boom.wav" vol={0.28} />
      <Sfx at={wt("sous-titres").s} file="whoosh_short.wav" vol={0.25} />
      <Sfx at={wt("Beaucoup").s - 0.45} file="riser.wav" vol={0.24} /><Sfx at={wt("Beaucoup").s - 0.05} file="boom.wav" vol={0.35} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <Sfx key={`w${i}`} at={wt("Beaucoup").s - 0.05 + i * 0.045} file="tick.wav" vol={0.3} />)}
      <Sfx at={wt("étape").s - 0.55} file="whoosh_short.wav" vol={0.25} />
      <Sfx at={wt("avant").s - 0.05} file="ping.wav" vol={0.35} />
      <Sfx at={si.s + 0.35} file="typing.wav" vol={0.3} dur={ec.s - si.s - 0.3} /><Sfx at={ec.s + 0.1} file="click.wav" vol={0.4} /><Sfx at={ec.s + 0.3} file="ping.wav" vol={0.35} />
      <Sfx at={wt("jamais").s - 0.02} file="boom.wav" vol={0.4} />
      <Sfx at={wt("coupes").s - 0.05} file="thump.wav" vol={0.35} /><Sfx at={wt("sous-titres", 1).s - 0.05} file="thump.wav" vol={0.35} /><Sfx at={wts("C'est", 6).s - 0.05} file="thump.wav" vol={0.35} />
      <Sfx at={wt("phrase", 1).s - 0.1} file="stamp.wav" vol={0.4} />
      <Sfx at={wt("vidéo", 3).s - 0.1} file="ping.wav" vol={0.35} />
      <Sfx at={wt("Écris").s - 0.1} file="thump.wav" vol={0.38} />
      <Sfx at={mo.s} file="typing.wav" vol={0.3} dur={mo.e - mo.s} /><Sfx at={wt("commentaire").s} file="click.wav" vol={0.4} /><Sfx at={wts("et", 7).s} file="ping.wav" vol={0.35} />
      <Sfx at={wt("abonne-toi").s - 0.05} file="pop.wav" vol={0.4} /><Sfx at={wt("abonne-toi").e - 0.05} file="blip.wav" vol={0.4} />
    </>
  );
};

export const EffectReel: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <VideoLayer />
    <S1 />
    <S2 />
    <S3 />
    <S4 />
    <S5 />
    <S6 />
    <S7 />
    <S8 />
    <Captions />
    <Flash />
    <Sounds />
  </AbsoluteFill>
);







