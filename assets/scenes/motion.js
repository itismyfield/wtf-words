import {
  c,
  bind,
  ink,
  paper,
  orange,
  light,
  muted,
  panel,
  grey,
  tau,
  clamp,
  ease,
  box,
  oval,
  path,
  text,
  shade,
  local,
  ring,
  pill,
  meter,
  arrow,
  star,
  grid,
  burst
} from "../illustrations.js";

export const P = {};
import { landscape, ledge, bot } from "./game.js";

function impact(t, on, kind, p) {
  const f = Math.floor((t - 2.24) * 9 + 0.0001);
  const hold = kind === "hold" ? p.hitstop : kind === "sync" && on ? 3 : 0;
  const motion = f < 0 ? f : Math.max(0, f - hold);
  const freeze = hold > 0 && f >= 0 && f < hold;
  const invert = kind === "flash" && on && f >= 0 && f < p.flash;
  const wind = kind === "wind" && on ? ease(t, 0.84, 1.93) * (1 - ease(t, 1.93, 2.24)) : 0;
  const fx = kind === "sync" && !on ? -3 : 0,
    sfx = kind === "sync" && !on ? 4 : 0;
  const advance = ease(motion, -3, 0),
    follow = ease(motion, 0, 10);
  const x = 127 + 69 * advance - 49 * wind + 51 * follow;
  const target = 267 + 156 * ease(motion, 0, 12);
  if (invert) box(0, 0, 480, 300, paper);
  else landscape();
  ledge(0, 200, 480);
  if (kind === "wind" && wind > 0.1) {
    arrow(167, 68, 167 - 81 * wind, 68, orange, 5);
    oval(127, 189, 30, 3, muted);
  }
  if (!invert) bot(x, 200, advance - wind, advance * 0.22 - wind * 0.31, 1.68);
  else {
    oval(x + 15, 122, 37, 27, ink);
    box(x - 13, 140, 45, 60, ink, 8);
  }
  path([x + 12, 153, x + 26, 151, x + 43, 148], ink, 21);
  oval(x + 43, 148, 15, 15, invert ? ink : orange);
  oval(target, 148, 28, 28, ink);
  ring(target, 148, 18, invert ? paper : orange, 4);
  if (f >= fx && f < fx + 5) {
    const a = (f - fx) / 5;
    if (invert) star(239, 148, 107, ink, 10);
    burst(239, 148, 102, a, invert ? paper : light);
    star(239, 148, 35 * (1 - a), invert ? orange : paper, 7);
  }
  box(0, 205, 480, 95, ink);
  if (kind === "sync") {
    const labels = ["판정", "효과", "소리"];
    for (const [i, at] of [0, fx, sfx].entries()) {
      const y = 223 + i * 29;
      text(labels[i], 58, y, 19, paper);
      box(112, y - 2, 329, 4, panel);
      box(251 + at * 21, y - 11, 16, 22, f >= at ? orange : muted, 3);
    }
    box(258 + Math.min(8, Math.max(-7, f)) * 21, 209, 3, 82, paper);
    return f < sfx ? "타이밍 비교" : "효과음";
  }
  if (kind === "wind") {
    text(on ? "뒤로 당기기   →   전진" : "제자리   →   전진", 240, 252, 24, paper);
    return wind > 0.25 ? "준비 동작" : f >= 0 ? "접촉" : "준비";
  }
  for (let i = -4; i <= 8; i++) {
    const lit = i >= 0 && i < (kind === "flash" ? p.flash || 0 : hold);
    const a = 29 + (i + 4) * 33;
    box(a, 223, 27, 33, lit ? orange : grey, 4);
    if (f === i) path([a, 215, a + 13, 223, a + 26, 215], paper);
    text(i < 0 ? i : Math.max(0, i - hold), a + 14, 240, 16, lit ? ink : paper);
  }
  text(kind === "flash" ? (on ? "반전 3 F" : "일반 프레임") : "정지 " + hold + " F", 240, 277, 20, paper);
  return freeze ? "정지" : invert ? "반전" : f === 0 ? "접촉" : "느린 재생";
}
P.impact = [2.31, (t, on, p) => impact(t, on, "sync", p)];
P.anticipate = [1.88, (t, on, p) => impact(t, on, "wind", p)];
P.flash = [2.4, (t, on, p) => impact(t, on, "flash", p)];
const gdirInk = "#0d0c22",
  gdirRim = "#a5f9ff",
  gdirFire = "#ff691e",
  gdirGold = "#ffcf5f";
const gdirPaths = new Map();
function gdirShape(d, color, width = 0) {
  if (!gdirPaths.has(d)) gdirPaths.set(d, new Path2D(d));
  const shape = gdirPaths.get(d);
  c.fillStyle = color;
  c.fill(shape);
  if (width) {
    c.strokeStyle = gdirInk;
    c.lineWidth = width;
    c.lineJoin = "round";
    c.stroke(shape);
  }
}
let gdirBackdrop;
function gdirStage() {
  if (!gdirBackdrop) {
    const target = c;
    gdirBackdrop = document.createElement("canvas");
    gdirBackdrop.width = 1360;
    gdirBackdrop.height = 960;
    bind(gdirBackdrop.getContext("2d"));
    try {
      c.scale(2, 2);
      c.translate(100, 100);
      gdirPaintStage();
    } finally {
      bind(target);
    }
  }
  c.drawImage(gdirBackdrop, -100, -100, 680, 480);
}
function gdirPaintStage() {
  box(-100, -100, 680, 440, shade(-15, 216, "#101333", "#67549a"));
  const glow = c.createRadialGradient(321, 79, 34, 321, 79, 160);
  glow.addColorStop(0, "#92eaff77");
  glow.addColorStop(1, "#75badf00");
  box(156, -90, 330, 330, glow);
  oval(321, 79, 50, 50, shade(30, 130, "#baffff", "#74a4e3"));
  for (let i = 0; i < 42; i++) oval((i * 137) % 511, (i * i * 31) % 121, 0.8, 0.8, "#e1faffaa");
  for (let i = -3; i < 18; i++) {
    const x = i * 34,
      y = 101 + 33 * Math.sin(i * 3.8);
    box(x, y, 33, 150, "#37386c");
    box(x + 13, y - 9, 14, 10, "#37386c");
    for (let j = 0; j < 6; j++) box(x + 4, y + 6 + j * 10, j % 3 ? 6 : 21, 3, "#807ec0");
  }
  for (let i = -2; i < 11; i++) {
    const x = i * 57,
      y = 142 + 24 * Math.sin(i * 2.5);
    box(x, y, 56, 100, "#201f48");
    box(x + 7, y - 38, 2, 40, "#201f48");
    oval(x + 8, y - 38, 1.8, 1.8, "#fe8563");
    for (let j = 0; j < 4; j++) box(x + 12 + j * 9, y + 6, 5, 18, j === 2 ? "#e18a96" : "#454581");
  }
  for (const y of [183, 205]) {
    box(-100, y, 680, 6, gdirInk);
    box(-100, y, 680, 1, "#99b3ea");
  }
  for (let x = -72; x < 580; x += 93) box(x, 179, 6, 49, gdirInk);
  box(-100, 224, 680, 200, shade(224, 282, "#464575", gdirInk));
  box(-100, 224, 680, 2, "#878ac4");
  for (let i = -6; i <= 6; i++) path([240 + i * 62, 224, 240 + i * 204, 310], "#141436", 2);
  for (const y of [236, 262]) box(-100, y, 680, 2, "#13142e");
  for (let i = 0; i < 22; i++) {
    const x = (i * 133) % 480,
      y = 127 + ((i * 31) % 116);
    path([x, y, x + 8, y - 4, x + 3, y], i % 3 ? gdirFire : gdirGold);
  }
}
const gdirVolt = {
  cloth: "#ffe82c",
  fold: "#f59410",
  dark: "#202543",
  skin: "#ffba89",
  shadow: "#c36a50",
  hair: "#104378",
  shine: "#18c6dc",
  accent: "#20edfc"
};
function gdirFace(suit) {
  const { skin, shadow, hair, shine } = suit;
  gdirShape("M-11-5L-14 15L-2 24L8 11L8 2Z", shadow, 3);
  gdirShape("M-13-6Q-14-21 4-19Q18-19 18-6L17-2L21 4L18 5L16 13Q14 17 10 16L-1 11L-10 2Z", skin, 2.5);
  gdirShape("M-10-6L17-10L17-5L9-6L3 3L1 8L9 15L-1 11L-11 1Z", shadow);
  gdirShape(
    "M-14 11L-24 14L-20 6L-29 8L-26-2L-37-3L-27-10L-39-16L-22-18Q-15-30-1-28L-4-34L11-29Q24-28 29-16L23-18L25-10L16-14L6-3L7-13L-4-2Z",
    hair,
    3
  );
  gdirShape("M-35-15L-20-17Q-6-32 13-24L-3-21L-13-14L-7-20L-22-11Z", shine);
  gdirShape("M-34-15L-21-17Q-13-29 1-26L-13-21L-19-15Z", gdirRim);
  gdirShape("M-3-32L12-28Q23-26 27-17L15-21L12-17L7-9L8-18L16-23L8-24Z", shine);
  gdirShape("M-7-26Q-23-22-19 0L-11-1Q-15-16 1-25Z", gdirInk, 2);
  path([-16, -10, -14, -18, -7, -24], suit.cloth, 2.8);
  oval(-10, -1, 11, 13, gdirInk);
  oval(-11, -2, 8, 10, suit.cloth);
  oval(-12, -2, 5.5, 7, suit.dark);
  path([-15, -4, -15, 0, -12, -6, -12, 2, -9, -3, -9, 0], suit.accent, 1.45);
  path([-20, -1, -20, -6, -15, -12], gdirRim, 2);
  gdirShape("M7-3L16-2L14 1L10 1Z", "#fff9df");
  oval(14, -1, 1.5, 2.1, gdirInk);
  path([6, -6, 15, -3], gdirInk, 2.2);
  path([11, 8, 17, 7], gdirInk, 1.65);
}
function gdirLimb(x, y, endX, endY, width, base, lightSide, edge) {
  local(
    x,
    y,
    () => {
      c.scale(Math.hypot(endX - x, endY - y) / 40, width / 20);
      gdirShape("M-7-6Q-4-13 11-10L24-9L30-10L42-7L43 7L32 9L28 8Q9 14-5 8Q-10 4-7-6Z", base, 3);
      gdirShape("M-5-5Q3-12 19-7L12-3L30-8L40-5L37-2L19-1L15 3L-4 1Z", lightSide);
      if (edge) gdirShape("M-6-4Q-3-12 15-8L6-7L0-5Z", edge);
    },
    Math.atan2(endY - y, endX - x)
  );
}
function gdirLeg(suit, kneeX, kneeY, footX, footY, front) {
  const base = front ? "#191a32" : "#14142b",
    hi = "#394063";
  gdirLimb(0, 0, kneeX, kneeY, 33, base, hi, gdirRim);
  gdirLimb(kneeX, kneeY, footX, footY - 11, 23, base, hi, gdirRim);
  local(
    kneeX * 0.73,
    kneeY * 0.73,
    () => {
      gdirShape("M-14-11L11-12L14 9L-13 10Z", hi, 2.5);
      gdirShape("M-13-11L11-12L11-6L-11-4Z", suit.dark, 1.6);
      path([-10, -8, 1, -9], suit.accent, 2);
      if (front) path([7, -7, 8, 5], suit.cloth, 3.5);
    },
    front ? -0.28 : 0.31
  );
  local(footX, footY, () => {
    gdirShape("M-14-19L5-21L12-11Q26-10 25-1L19 2H-14L-16-6Z", suit.dark, 3);
    gdirShape("M-13-15L-2-19L9-10L19-8L19-4L5-4L-6-10L-12-7Z", suit.cloth);
    gdirShape("M-14-6L-1-3L24-5L23 0L-13 0Z", "#f7f7e5");
    path([-12, -17, -7, -18, -9, -9], suit.accent, 3);
    path([2, -12, 8, -15, 5, -10, 12, -11], gdirInk, 2);
  });
}
function gdirArm(suit, sx, sy, ex, ey, fx, fy) {
  local(
    sx,
    sy,
    () => {
      c.scale(Math.hypot(ex - sx, ey - sy) / 40, 1);
      gdirShape("M-12-9Q-4-20 12-16L28-14L33-16L44-11L45 10L33 15L24 13Q-3 19-12 9Z", suit.fold, 3.4);
      gdirShape("M-10-7Q-5-17 13-14L28-12L20-5L33-11L40-9L39-3L22 3L24 8L9 3L-9 7Z", suit.cloth);
      gdirShape("M-9-8Q-4-18 16-14L-1-11L-9-2Z", gdirRim);
      gdirShape("M4-14L11-14L16 12L9 13Z", suit.dark);
      path([9, -10, 11, -3], suit.accent, 2.3);
      gdirShape("M34-12L44-10L44 10L33 12Z", suit.dark, 2.4);
    },
    Math.atan2(ey - sy, ex - sx)
  );
  gdirLimb(ex, ey, fx, fy, 16, suit.shadow, suit.skin, null);
  local(
    fx,
    fy,
    () => {
      gdirShape("M-19-9L-5-11L3 9L-18 10Z", suit.dark, 2.5);
      path([-14, -8, -13, 8], suit.accent, 3.5);
      gdirShape("M-6-8L1-13L12-12L17-5L15 5L9 10L-4 8L-8 0Z", suit.dark, 3);
      gdirShape("M-5-7L2-11L11-10L15-5L12-2L3-4L-3 0Z", "#505d85");
      path([0, -10, 9, -10, 14, -5], suit.cloth, 3);
      path([4, 2, 12, 3], suit.skin, 3.3);
      path([6, 1, 6, 5, 10, 1, 10, 5], gdirInk, 1.4);
    },
    Math.atan2(fy - ey, fx - ex)
  );
}
function gdirJacket(suit) {
  gdirShape("M-19-58L14-63L25-50L22 5L-24 6L-28-42Z", suit.dark, 3);
  gdirShape("M-12-60L12-61L7-45Z", suit.skin);
  gdirShape("M-21-62L-34-78L-43-66L-36-54L-40-33L-34-30L-44-12L-30-2L-6-4L5-49Z", suit.fold, 3.5);
  gdirShape("M-32-73L-39-65L-30-52L-36-33L-23-37L-35-27L-37-14L-10-14L0-49Z", suit.cloth);
  gdirShape("M-41-65L-34-75L-26-63L-33-68L-38-60Z", gdirRim);
  gdirShape("M-39-15L-8-16L-9-4L-34-4Z", suit.dark, 2);
  path([-36, -12, -19, -12], suit.accent, 3.5);
  gdirShape("M12-63L21-65L32-46L27-26L31-11L17-4L11-19L16-38Z", suit.fold, 3);
  gdirShape("M15-60L20-62L29-46L25-30L21-43Z", suit.cloth);
  path([5, -42, -4, -9], "#d7edff", 1.7);
  path([-7, -1, 14, -3], gdirInk, 8);
  path([4, -3, 10, -3], "#e2e4ee", 3);
  gdirShape("M-33-9L-23-5L-45 19L-55 16Z", suit.dark, 2.5);
  path([-34, -3, -45, 11], suit.accent, 3);
  path([-34, -4, -31, -2, -26, -8], suit.cloth, 3);
  gdirShape("M-29-28L-6-34L-10-18L-31-15Z", gdirInk, 2);
  path([-26, -24, -14, -27], suit.accent, 2.6);
}
function gdirFighter(crouch, stretch, airborne) {
  const suit = gdirVolt;
  const hip = 88 - 38 * crouch - 8 * airborne;
  const lean = 0.12 + 0.49 * crouch;
  local(0, 0, () => {
    c.scale(1 / Math.sqrt(stretch), stretch);
    c.translate(0, -hip);
    gdirLeg(suit, -26 - 20 * crouch, 35 - 11 * crouch, -45 - 18 * crouch, hip - 18 * airborne, false);
    gdirLeg(suit, 32 + 20 * crouch, 32 - 18 * crouch - 20 * airborne, 31 + 12 * crouch, hip - 7 * airborne, true);
    const sx = 54 * Math.sin(lean),
      sy = -54 * Math.cos(lean);
    gdirArm(suit, sx + 4, sy + 4, sx + 19, sy + 30, sx + 39, sy + 1);
    local(
      0,
      0,
      () => {
        gdirJacket(suit);
        local(6, -80, () => gdirFace(suit), -lean * 0.62);
      },
      lean
    );
    gdirArm(suit, sx - 7, sy, sx - 22, sy + 31, sx + 9, sy + 9);
  });
}
const gdirPalette = {
  k: "#1b1535",
  d: "#373465",
  b: "#5264a0",
  s: "#859dd0",
  i: "#c2e4fc",
  w: "#ffffdb",
  a: "#50ffeb",
  t: "#21b9ca",
  u: "#246790",
  y: "#ffdf54",
  g: "#f69335",
  r: "#d64439",
  m: "#8c2947",
  p: "#733582",
  v: "#a34fb0",
  l: "#eb82cf",
  f: "#f94573"
};
const gdirKnight = [
  "      kkkkkkk",
  "    kkaaaaaaakk",
  "  kkaatttttaattk",
  " kattttuukkkaattk",
  "katuukkk   kkutuk",
  "ktukk       kyyyk",
  "kuk       kkkkkkkkk",
  "kk      kkiiiwwiiiikk",
  "       kiisiiwwisssiik",
  "      kisbsiiwwissssbik",
  "     kisbbsiwiwissssbbik",
  "     ksbbbsiiwissssssbbk",
  "    kbsbbsiwwwwwwwwwwwiik",
  "    kbsbkiiiiisssssssiiik",
  "    kbbskbbbkkkkkkkkkkkk",
  "    kbbbkbbskkkkkkkkkkkk",
  "    kbbbkbbskkkkaakkkakk",
  "    kdbbkbiskkkkaakkkakk",
  "     kdbkbiiskkktakkktkk",
  "     kddkbsiskkkkkkkkkk",
  "      kddkbbssbbbssbbsk",
  "       kkkkbbbbbbbbbkk",
  "     kkrrrkkkkkkkkkk",
  "   kkrgggrrrrmmmmrrrk",
  "  krgrrmmkrrrrrrrmmk",
  " krmkkkbbskmmmmmmkkbk",
  "kmk  kbsisikbbsiibksk",
  "kk  kbbsiiskssiwisksk",
  "    kdbbbbkbbssssbbbk",
  "     kgggkkkbbbbbkkk",
  "    kryyygkkkkyykkbk",
  "    krgyygkddkggkddbk",
  "     kmrrkbbbkkkkbbbk",
  "      kkkbbbbk  kbbbk",
  "       kbbssk   kbsssk",
  "      kdbbbbk   kbbbbbk",
  "      kddbbsk   kdbbbiik",
  "      kkkkkkk   kkkkkkkk"
];
const gdirMaw = [
  "    kk                 kk",
  "   kwk                 kwk",
  "  kiwk     kkkkkkk     kwik",
  "  kiwk  kkklllllllkkk  kwik",
  "  kswikklllvvvvvvvlllkkiwsk",
  "  kbsiwklvvvvvvvvvvvvlkwisbk",
  "  kdbsikvvppvvvvppvvvvkisbdk",
  "   kdbkvppppvvvvvvppppvvkbdk",
  "    kkvvvvllvvvvvvvvllvvvkk",
  "   klvvlllvvvvvvvvvvvlllvvlk",
  "  klvvppppvvvvvvvvvvppppvvvlk",
  "  kvvppkkkppvvvvvvppkkkppvvvk",
  " klvppkyyykkppvvppkkyyykppvvk",
  " kvvpkkywwyykkkkkkyywwykkpvvpk",
  " kvppkkggyygkkkkkkgyyggkkppvpk",
  " kvppmkkkkkkkppppkkkkkkkmppppk",
  " kvppmmppppppppppppppppmmppppk",
  " kvppppkkkkkkkkkkkkkkkkkpppppk",
  " kpppppkiwwkkkkkkkkkiwwkppppdk",
  "  kpppppkiwkkkffkkkkwikppppdk",
  "  kdpppppkkkfffffffkkkpppppdk",
  "   kdpppppppmmmmmmmpppppppdk",
  "    kddpppppppppppppppppddk",
  "   kpvkkddddppppppppdddkvppk",
  "  klvvvpkddddddddddddkvvvlvpk",
  "  kvvpppkkppppppppppkkpppvvpk",
  "  kpiiipkppvvvvvvvvppkpiiipdk",
  "   kkkkddpppppppppppddkkkkkk",
  "      kddddkkkkkkkkddddk",
  "     kpvppdk      kdpvvpk",
  "     kwwwidk      kdiwwwk",
  "     kkkkkkk      kkkkkkk"
];
const gdirFist = [
  "  kkkkkkk",
  " kywwwyygk",
  "kyyyggggygk",
  "kyggggggggk",
  "kggkyyygrrk",
  "krgrgggrrmk",
  " kmrrrmmmk",
  "  kkkkkkk"
];
const gdirTiles = new Map();
function gdirSprite(rows) {
  if (!gdirTiles.has(rows)) {
    const sprite = document.createElement("canvas");
    sprite.width = Math.max(...rows.map((row) => row.length));
    sprite.height = rows.length;
    const ctx = sprite.getContext("2d");
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++)
        if (row[x] !== " ") {
          ctx.fillStyle = gdirPalette[row[x]];
          ctx.fillRect(x, y, 1, 1);
        }
    });
    gdirTiles.set(rows, sprite);
  }
  return gdirTiles.get(rows);
}
let gdirForest, gdirPixels;
function gdirRuins() {
  const tile = document.createElement("canvas");
  tile.width = 160;
  tile.height = 110;
  const g = tile.getContext("2d");
  const fill = (x, y, w, h, color) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  fill(0, 0, 160, 110, "#20547a");
  for (const [y, color] of [
    [26, "#31769a"],
    [36, "#4798ae"],
    [47, "#72c9bc"],
    [59, "#bbdfab"]
  ])
    fill(0, y, 160, 40, color);
  for (let x = 0; x < 160; x += 3) {
    const y = 33 + Math.round(7 * Math.sin(x * 0.19) + 3 * Math.sin(x * 0.37));
    fill(x, y, 3, 40, "#387e94");
    fill(x, y + 14, 3, 28, "#2a6579");
  }
  for (const x of [32, 57, 97, 119]) {
    const y = x === 57 ? 40 : 30;
    fill(x, y, 7, 52, "#285976");
    fill(x, y, 2, 52, "#438798");
    fill(x - 1, y, 9, 3, "#438798");
    for (let i = 0; i < 4; i++) fill(x + 1, y + 6 + i * 6, 3, 1, "#37758e");
  }
  for (let i = 0; i < 100; i++) {
    const x = (i * 89) % 160,
      y = 51 + ((i * 73) % 19);
    fill(x, y, 9, 15, i % 3 ? "#20556b" : "#2f7379");
  }
  for (const x of [14, 131]) {
    fill(x, 0, 13, 82, "#182d4c");
    fill(x + 4, 0, 3, 74, "#203e5d");
    fill(x + 11, 0, 2, 74, "#2e666e");
    for (let j = 0; j < 6; j++) fill(x - 7 + j * 2, 73 - j * 2, 26 - j * 3, 2, "#182d4c");
  }
  for (let i = 0; i < 170; i++) {
    const x = (i * 53) % 160,
      y = ((i * 31) % 14) + Math.floor(Math.abs(x - 80) / 5);
    fill(x, y, 11, 5, "#154b60");
    fill(x + 3, y + 4, 4, 2, "#287373");
    if (i % 7 === 0) fill(x, y, 1, 9, "#17465a");
  }
  for (let i = 0; i < 80; i++) fill((i * 37) % 160, ((i * 67) % 15) + 4, 13, 5, "#14304d");
  for (const x of [21, 132]) {
    fill(x, 30, 7, 41, "#162c4a");
    fill(x + 1, 31, 4, 38, "#34576f");
    fill(x + 4, 31, 2, 38, "#57889a");
    for (let j = 0; j < 5; j++) {
      fill(x, 37 + j * 7, 7, 1, "#18334e");
      fill(x + 3, 38 + j * 7, 3, 1, "#649398");
    }
    fill(x - 2, 28, 11, 5, "#172e50");
    fill(x - 1, 29, 9, 2, "#60949a");
    fill(x - 2, 27, 11, 2, "#449978");
    fill(x - 1, 27, 6, 1, "#92bd76");
    fill(x, 28, 2, 7, "#31785e");
    fill(x + 1, 34, 2, 3, "#52a669");
    fill(x + 4, 45, 2, 5, "#5cdcca");
    fill(x + 3, 46, 4, 3, "#5cdcca");
    fill(x + 4, 46, 1, 3, "#ebffc7");
  }
  for (let i = 0; i < 86; i++) {
    const x = (53 * i) % 160,
      y = 65 + ((i * 17) % 10);
    fill(x, y, 6, 15, "#153951");
    fill(x, y, 3, 1, "#2c7771");
  }
  for (let i = 0; i < 32; i++) {
    const x = (i * 37) % 157,
      y = 22 + ((i * 71) % 45);
    fill(x, y, 1, 1, i % 2 ? "#faff97" : "#70edde");
  }
  fill(0, 75, 160, 35, "#27314b");
  for (let i = 0; i < 160; i += 12) {
    fill(i, 75, 11, 8, "#6b7191");
    fill(i, 76, 11, 3, "#93a1ae");
    fill(i, 82, 11, 2, "#48486a");
    fill(i + 2, 80, 4, 1, "#8489a1");
    fill(i + 6, 84, 11, 5, "#454865");
    fill(i, 74, 12, 3, "#4e9c66");
    fill(i, 74, 9, 1, "#adcf6f");
    for (let j = 0; j < 3; j++) fill(i + 2 + j * 3, 72 - ((i * j) % 5), 1, 4, "#83c766");
    fill(i + 1, 85, 3, 1, "#6e6683");
  }
  return tile;
}
function gdirStrike(advance, retreat, flight, sparks, size, dx = 0, dy = 0) {
  if (!gdirPixels) {
    gdirPixels = document.createElement("canvas");
    gdirPixels.width = 120;
    gdirPixels.height = 75;
    gdirForest = gdirRuins();
  }
  const g = gdirPixels.getContext("2d");
  g.imageSmoothingEnabled = false;
  g.save();
  g.translate(Math.round(dx), Math.round(dy));
  g.drawImage(gdirForest, -20, -18);
  const x = Math.round(15 + 19 * advance + 3 * retreat),
    m = Math.round(65 + 21 * flight),
    lift = Math.round(18 * flight);
  g.fillStyle = gdirPalette.d;
  g.fillRect(x + 2, 60, 25, 2);
  g.fillRect(m + 1, 60, 28, 2);
  g.fillStyle = gdirPalette.k;
  g.drawImage(gdirSprite(gdirKnight), x, 23);
  const fist = x + 17 + Math.round(7 * advance * (1 - retreat));
  g.fillRect(x + 17, 46, fist - x - 10, 7);
  g.fillStyle = gdirPalette.s;
  g.fillRect(x + 18, 47, fist - x - 13, 4);
  g.drawImage(gdirSprite(gdirFist), fist, 45 - Math.round(2 * advance));
  if (flight > 0.1) {
    for (let i = 0; i < 3; i++) {
      g.fillStyle = i === 1 ? gdirPalette.y : gdirPalette.i;
      const xx = m - 5 - i * 2,
        yy = 37 + i * 8 - lift;
      for (let j = 0; j < 3; j++) g.fillRect(xx + 3 * j, yy - j, 3, 1);
    }
  }
  const maw = gdirSprite(gdirMaw);
  for (let row = 0; row < maw.height; row++) {
    const offset = Math.round((16 - row) * flight * 0.35);
    g.drawImage(maw, 0, row, maw.width, 1, m + offset, 29 + row - lift, maw.width, 1);
  }
  if (sparks >= 0 && sparks < 1) {
    for (let i = 0; i < 15; i++) {
      const length = (9 + ((i * 7) % 13)) * size,
        a = i * 2.4;
      for (let j = Math.round(sparks * length); j < length; j++) {
        const radius = Math.floor((1 - j / length) * 2.5);
        const px = 67 + Math.round(j * Math.cos(a)),
          py = 46 + Math.round(j * Math.sin(a));
        g.fillStyle = j < length * 0.55 ? gdirPalette.y : gdirPalette.g;
        g.fillRect(px - radius, py - radius, radius * 2 + 1, radius * 2 + 1);
        if (j < length * 0.7) {
          g.fillStyle = gdirPalette.w;
          g.fillRect(px, py, 1, 1);
        }
      }
    }
    const r = Math.round(5 * size * (1 - sparks));
    g.fillStyle = gdirPalette.w;
    for (let i = -r; i <= r; i++) g.fillRect(67 - r + Math.abs(i), 46 + i, 2 * (r - Math.abs(i)) + 1, 1);
  }
  g.restore();
  c.imageSmoothingEnabled = false;
  c.drawImage(gdirPixels, 0, 0, 480, 300);
}
P.hitstop = [
  2.69,
  (t, on, p) => {
    const f = Math.floor((t - 2.24) * 9 + 0.0001);
    const frame = f < 0 ? f : Math.max(0, f - p.hitstop);
    gdirStrike(ease(frame, -5, 0), ease(frame, 0, 9), ease(frame, 0, 7) * (1 - ease(frame, 8, 16)), frame / 4, 1.1);
    box(0, 257, 480, 43, gdirInk);
    for (let i = -3; i <= 8; i++) {
      const paused = i >= 0 && i < p.hitstop,
        x = 52 + 32 * (i + 3);
      box(x, 266, 25, 23, paused ? gdirFire : "#403e64", 3);
      text(i < 0 ? i : Math.max(0, i - p.hitstop), x + 12, 278, 15, paused ? gdirInk : "#ffffff");
      if (f === i) path([x + 4, 256, x + 21, 256, x + 12, 264], gdirGold);
    }
    return f >= 0 && f < p.hitstop ? "정지 · " + (f + 1) + " / " + p.hitstop + " F" : f < 0 ? "접근" : "느린 재생";
  }
];
P.trauma = [
  3.43,
  (t, on, p) => {
    const hits = [0.7, 1.58, 2.46, 3.36];
    let power = 0,
      index = -1;
    for (const [i, at] of hits.entries()) {
      if (at > t) break;
      power = Math.max(0, power + p.power[i] - 0.15 * (Math.min(t, hits[i + 1] ?? 5) - at));
      index = i;
    }
    const age = index < 0 ? 5 : t - hits[index],
      strong = index === 3;
    const shake = on ? power ** 2 : Math.max(0, 0.14 - age * 0.24);
    const next = hits[index + 1] ?? 6;
    const jab = 1 - ease(age, 0.07, 0.51) + ease(t, next - 0.31, next);
    gdirStrike(
      jab,
      0,
      (strong ? 0.65 : 0.21) * Math.sin(Math.PI * clamp(age / 0.64)),
      age / 0.46,
      strong ? 1.2 : 0.52,
      shake * 19 * Math.sin(64 * age),
      shake * 13 * Math.sin(54 * age)
    );
    for (const x of [20, 460])
      for (const y of [20, 248])
        path([x, y + (y === 20 ? 16 : -16), x, y, x + (x === 20 ? 16 : -16), y], "#e5f8ffb3", 2);
    box(0, 261, 480, 39, gdirInk);
    text("진폭", 58, 281, 17, "#c5d9fa");
    for (let i = 0; i < 30; i++) box(97 + i * 9, 275, 6, 12, i < Math.round(shake * 50) ? gdirFire : "#393659");
    text(shake.toFixed(2), 415, 281, 18, gdirGold);
    return index < 0 ? "대기" : strong ? "강한 충격" : "약한 충격";
  }
];
P.smear = [
  2.38,
  (t, on) => {
    grid();
    const n = t < 2 ? 0 : t < 2.63 ? 1 : 2;
    function swing(i) {
      const a = -2.55 + 1.97 * i;
      oval(0, 0, 24, 24, panel);
      if (i === 1 && on) {
        c.beginPath();
        c.arc(0, 0, 126, -2.55, a);
        c.arc(0, 0, 56, a, -2.55, true);
        c.closePath();
        c.fillStyle = shade(-123, -40, light, "#ff884330");
        c.fill();
        c.beginPath();
        c.arc(0, 0, 136, -2.55, a);
        c.strokeStyle = orange;
        c.lineWidth = 4;
        c.stroke();
      }
      local(
        0,
        0,
        () => {
          box(0, -7, 111, 14, paper, 6);
          oval(114, 0, 18, 18, orange);
          star(114, 0, 12, light);
        },
        a
      );
    }
    local(189, 156, () => swing(n));
    for (let i = 0; i < 3; i++) {
      box(353, 15 + i * 94, 102, 82, i === n ? grey : ink, 8);
      local(404, 55 + i * 94, () => swing(i), 0, 0.27);
      text(i + 1, 333, 56 + i * 94, 19, i === n ? orange : muted);
    }
    return n + 1 + " / 3 F";
  }
];
P.follow = [
  2.33,
  (t, on) => {
    const age = Math.max(0, t - 1.91),
      x = 128 + 176 * clamp((t - 0.31) / 1.6);
    landscape();
    ledge(0, 234, 480);
    const tail = on ? -101 * Math.cos(age * 8.1) * Math.exp(-1.36 * age) : -101;
    const h = 55 - 0.21 * Math.abs(tail);
    const mid = tail * 0.21 - (on ? 21 * Math.sin(age * 8) * Math.exp(-1.36 * age) : 16);
    bot(x, 234, age > 0 ? 0 : Math.sin(15 * t), 0, 1.82);
    local(x - 12, 177, () => {
      c.beginPath();
      c.moveTo(7, -13);
      c.quadraticCurveTo(mid, 34, tail, h);
      c.lineTo(tail - 22, h - 13);
      c.lineTo(tail - 7, h - 21);
      c.quadraticCurveTo(mid - 30, 19, -14, -12);
      c.fillStyle = orange;
      c.fill();
      oval(tail, h, 6, 6, light);
    });
    if (age > 0) {
      path([x, 80, x, 110], paper, 2);
      pill("몸 정지", x, 58);
    }
    return age === 0 ? "달리기" : on && age < 2 ? "망토 흔들림" : "정지";
  }
];
P.ease = [
  1.1,
  (t, on) => {
    grid();
    const f = clamp((t - 0.47) / 3.55),
      pos = (u) => (on ? ease(u, 0, 1) : u);
    box(31, 43, 418, 181, ink, 10);
    box(50, 56, 380, 168, shade(56, 222, "#e28c50", "#f5d69c"));
    path([50, 178, 160, 126, 257, 161, 333, 123, 430, 192, 430, 224, 50, 224], grey);
    const width = 379 - 347 * pos(f);
    box(50, 56, width, 168, panel);
    box(41 + width, 56, 9, 168, muted);
    box(25 + width, 122, 8, 39, paper, 4);
    for (let i = 0; i <= 10; i++) {
      const x = 429 - 347 * pos(i / 10);
      box(x - 3, 246, 6, 29, i / 10 <= f ? orange : grey, 3);
    }
    return "같은 시간 간격";
  }
];
P.squash = [
  2.23,
  (t, on) => {
    const u = clamp((t - 0.48) / 1.65),
      v = clamp((t - 2.34) / 1.87);
    const jump = 4 * u * (1 - u) + 2.25 * v * (1 - v);
    const y = 246 - 62 * jump;
    const land = ease(t, 2.08, 2.21) - ease(t, 2.24, 2.59);
    const crouch = on ? land + 0.4 * (ease(t, 0, 0.29) - ease(t, 0.29, 0.57)) : 0;
    const stretch = on
      ? 1 + 0.16 * (ease(t, 1.48, 1.96) - ease(t, 1.96, 2.12)) - 0.16 * land + 0.1 * Math.sin(tau * v) * Math.exp(-v)
      : 1;
    gdirStage();
    oval(240, 246, 71 - 26 * jump, 8, "#090828ac");
    if (t >= 2.13 && t < 2.46)
      for (const d of [-1, 1]) {
        local(240, 246, () => {
          c.scale(d, 1);
          c.globalAlpha = 1 - ease(t, 2.26, 2.46);
          path([32, 0, 140, -5, 95, -10, 151, -52, 81, -25, 94, -55], gdirFire);
          path([46, -2, 119, -7, 88, -10, 126, -35], gdirGold);
          path([131, -24, 168, -40, 149, -27], gdirGold);
        });
      }
    local(240, y, () => gdirFighter(crouch, stretch, jump), 0, 0.91);
    text("세로  " + Math.round(stretch * 100) + " %", 240, 279, 18, gdirGold);
    return u < 0.5 ? "도약" : u < 1 ? "낙하" : v === 0 ? "착지" : "반동";
  }
];
P.ragdoll = [
  3.84,
  (t, on) => {
    grid();
    ledge(0, 235, 480);
    const f = ease(t, 1.46, 2.45),
      a = t - 1.46;
    const wobble = a > 0 ? Math.sin(4.7 * a) * Math.exp(-1.23 * a) : 0;
    const lean = on ? wobble * 0.92 : f * 1.55;
    const x = 219 + (on ? 61 * ease(t, 1.75, 2.62) : 76 * f),
      y = 159 + f * (on ? 8 : 55);
    for (const d of [-1, 1]) {
      const foot = 217 + d * 27 + (on ? 61 * ease(t, d < 0 ? 2.47 : 1.73, d < 0 ? 3 : 2.29) : d * 14 * f);
      const lift = on && d === 1 ? 25 * Math.sin(Math.PI * ease(t, 1.73, 2.29)) : 0;
      const kx = (x + foot) / 2 - 19 * f,
        ky = (y + 226) / 2 - lift;
      path([foot, 227 - lift, kx, ky, x, y], muted, 15);
      oval(kx, ky, 9, 9, paper);
      oval(foot, 228 - lift, 16, 7, ink);
    }
    local(
      x,
      y,
      () => {
        box(-18, -74, 36, 80, paper, 14);
        oval(0, -93, 20, 21, paper);
        box(-19, -97, 28, 9, ink, 4);
        for (const d of [-1, 1]) {
          const ax = d * 21 + (on ? wobble * 88 : 0);
          path([0, -62, ax, -43, ax + d * 12, -12], grey, 12);
          oval(ax, -43, 8, 8, orange);
        }
        oval(0, 0, 10, 10, orange);
      },
      lean
    );
    const time = Math.max(0, t - 1.47);
    oval(Math.min(183, 12 + 116 * t) - 103 * time, 103 + Math.min(109, 93 * time * time), 18, 18, orange);
    if (a > 0 && a < 0.44) burst(193, 103, 60, a / 0.44);
    return a < 0 ? "접근" : a < 1.4 ? "충격" : on ? "균형 회복" : "쓰러짐";
  }
];
export function duckAmount(t) {
  return ease(t, 1.2, 1.4) - ease(t, 3.2, 3.8);
}
P.duck = [
  2.23,
  (t, on) => {
    grid();
    const active = t >= 1.2 && t < 3.2;
    for (let i = 0; i < 2; i++) {
      const y = 105 + i * 119;
      const db = on ? -8 * duckAmount(t) : 0;
      text(i ? "배경 음악" : "안내음", 86, y - 61, 21, paper);
      text(i ? Math.round(db) + " dB" : active ? "재생 중" : "대기", 385, y - 61, 20, light);
      box(26, y - 36, 428, 72, ink, 10);
      for (let j = 0; j < 50; j++) {
        const k = (0.45 + 0.55 * Math.abs(Math.cos(3 * t + j * 0.43))) * Math.abs(Math.sin(j * 1.9 + t * 6));
        const h = 1 + 31 * k * (i ? 10 ** (db / 20) : Number(active));
        box(42 + j * 8, y - h, 5, h * 2, i ? paper : orange, 2);
      }
    }
    return active ? "동시 재생" : "음악";
  }
];
P.voices = [
  2.87,
  (t, on) => {
    grid();
    const request = t >= 1.2 && t < 3.2;
    const rows = [["바람", 30], ["발소리", 50], request && on ? ["안내음", 100] : ["물방울", 10]];
    for (const [i, [name, priority]] of rows.entries()) {
      const y = 51 + i * 62;
      box(30, y - 25, 420, 51, ink, 8);
      text(name, 105, y, 22, paper);
      meter(180, y - 6, 169, priority / 100, priority === 100 ? orange : muted, 12, panel);
      text(priority, 400, y, 22, light);
    }
    if (request) pill(on ? "물방울 중단  →  안내음 재생" : "빈자리 없음  →  안내음 누락", 240, 248, ink, orange);
    else pill("동시 재생  3 / 3", 240, 248);
    return request ? "우선순위 100" : "재생 중";
  }
];
