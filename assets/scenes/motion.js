import {
  c,
  bind,
  doorClosure,
  ink,
  paper,
  orange,
  light,
  muted,
  panel,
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
  star,
  grid,
  burst
} from "../illustrations.js";

export const P = {};

function gdirContactFrame(t) {
  return Math.floor((t - 2.24) * 9 + 0.0001);
}
function gdirContact(f, hold, fx) {
  const frame = f < 0 ? f : Math.max(0, f - hold);
  gdirStrike(ease(frame, -5, 0), ease(frame, 0, 9), ease(frame, 0, 7) * (1 - ease(frame, 8, 16)), (f - fx) / 3, 1.1);
}
P.impact = [
  2.31,
  (t, on, p) => {
    const f = gdirContactFrame(t),
      fx = on ? 0 : -3,
      sound = on ? 0 : 4;
    gdirContact(f, p.hitstop || 0, fx);
    box(0, 203, 480, 97, gdirInk);
    for (const [i, at] of [0, fx, sound].entries()) {
      const y = 222 + 29 * i;
      text(["판정", "효과", "소리"][i], 48, y, 17, "#fff");
      for (let j = -6; j <= 7; j++) {
        const x = 245 + j * 26;
        box(x, y - 10, 21, 20, j === at ? (f >= at ? gdirFire : gdirGold) : "#373657", 3);
        if (j === at) text(at > 0 ? "+" + at : at, x + 10, y, 13, gdirInk);
      }
    }
    if (f >= -6 && f <= 7) {
      const x = 255 + f * 26;
      path([x - 10, 203, x + 10, 203, x, 212], gdirGold);
      c.strokeStyle = "#fff";
      c.lineWidth = 2;
      c.strokeRect(x - 12, 210, 25, 82);
    }
    return f < fx ? "접근" : f < 0 ? "효과" : f === 0 && on ? "동시 적중" : f < sound ? "접촉" : "효과음";
  }
];
let gdirCut;
function gdirCutIn() {
  if (!gdirCut) {
    gdirCut = document.createElement("canvas");
    gdirCut.width = 240;
    gdirCut.height = 150;
    const g = gdirCut.getContext("2d");
    g.drawImage(gdirSprite(gdirKnight), 85, 49);
    g.fillRect(106, 76, 14, 7);
    g.drawImage(gdirSprite(gdirFist), 115, 73);
    g.drawImage(gdirSprite(gdirMaw), 123, 55);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = "#080713";
    g.fillRect(0, 0, 240, 150);
  }
  box(0, 0, 480, 300, "#fffdeb");
  local(248, 152, () => {
    for (let i = 0; i < 68; i++) {
      c.rotate(tau / 68);
      const r = 86 + ((i * 41) % 95);
      path([r, 0, 305, -4, 305, 5 + i % 9], gdirInk);
    }
  });
  c.imageSmoothingEnabled = false;
  c.drawImage(gdirCut, 0, 0, 480, 300);
  local(248, 152, () => {
    star(0, 0, 65, gdirInk, 9);
    star(0, 0, 53, "#fff", 9);
    star(0, 0, 29, gdirInk, 5);
    star(0, 0, 16, "#fff");
  }, 0.23);
}
P.flash = [
  2.4,
  (t, on, p) => {
    const f = gdirContactFrame(t),
      cut = on && f >= 0 && f < p.flash;
    if (cut) gdirCutIn();
    else gdirContact(f, 0, 0);
    box(0, 257, 480, 43, gdirInk);
    for (let i = -4; i <= 7; i++) {
      const x = 52 + 32 * (i + 4),
        lit = on && i >= 0 && i < p.flash;
      box(x, 266, 25, 23, lit ? "#fff" : "#403e64", 3);
      if (lit) star(x + 12, 278, 10, gdirInk, 6);
      else text(i, x + 12, 278, 15, "#fff");
      if (f === i) path([x + 4, 256, x + 21, 256, x + 12, 264], gdirGold);
    }
    return cut ? "반전 · " + (f + 1) + " / " + p.flash + " F" : "일반 프레임";
  }
];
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
  box(-100, -100, 680, 480, shade(-100, 200, "#101932", "#73a1c0"));
  for (let i = 0; i < 14; i++) {
    const x = i * 36,
      y = 29 + Math.sin(i * 7) * 32;
    box(x, y, 35, 170, "#253753");
    for (let j = 0; j < 22; j++)
      box(x + 4 + (j % 3) * 10, y + 4 + Math.floor(j / 3) * 12, 6, 7, j % 5 ? "#354a66" : "#7795ac");
  }
  for (const d of [-1, 1])
    local(289, 165, () => {
      c.scale(d, 1);
      for (let n = 1; n < 7; n++) {
        const a = 1.62 ** n,
          x = 14 * a;
        local(
          x,
          0,
          () => {
            c.transform(1, 0.11, 0, 1, 0, 0);
            box(0, -22, 9, 23, "#152031");
            box(0, -20, 0.8, 21, "#48576a");
            for (let j = 0; j < 4; j++) {
              box(0.8, -19 + j * 3.6, 8, 2.6, "#26374b");
              box(1, -18 + j * 3.6, 7.6, 0.2, "#485a6f");
              box(2, -19 + j * 3.6, 0.3, 2.6, "#1b2539");
            }
            box(0.7, -4.2, 8, 5.5, "#0d1827");
            for (let j = 0; j < 8; j++) box(1, -3.5 + j * 0.5, 7, 0.32, "#27344c");
            const neon = n % 2 ? "#36f4eb" : "#fb4385";
            box(-0.4, -5, 9.4, 1.4, "#0a101e");
            box(-0.4, -4.9, 9.4, 0.22, neon);
            box(-0.4, -3.9, 9.4, 0.12, neon);
            for (let j = 0; j < 5; j++) box(1 + j * 1.3, -4.5, 0.9, 0.3, neon);
            box(-1.7, -13, 2.1, 6.7, "#101526");
            box(-1.55, -12.8, 1.8, 6.3, neon);
            for (let j = 0; j < 3; j++)
              path([-1.38, -11.8 + j * 1.7, -0.65, -11.2 + j * 1.7, 0.02, -11.8 + j * 1.7], "#242840", 0.35);
            box(1, -10, 0.24, 12, "#0d1425");
            for (let j = 0; j < 2; j++) {
              box(4.5, -9 + j * 1.75, 2.5, 1.48, "#536071");
              oval(5.3, -8.3 + j * 1.75, 0.56, 0.56, "#1f3245");
              box(6.2, -8.7 + j * 1.75, 0.5, 0.7, "#243342");
            }
          },
          0,
          a
        );
      }
      for (let n = 0; n < 4; n++) {
        c.beginPath();
        c.moveTo(0, -55 + n * 6);
        c.quadraticCurveTo(115, -42 + n * 6, 339, -183 + n * 12);
        c.strokeStyle = "#182030";
        c.lineWidth = 1.4;
        c.stroke();
      }
      path([0, 0, 410, 33, 410, 72, 0, 2], "#475063");
      path([0, 2, 410, 64, 410, 70], "#8e8b98");
    });
  path([-100, 241, 289, 166, 580, 220, 580, 380, -100, 380], shade(168, 335, "#526075", "#151c2c"));
  for (let i = -6; i <= 6; i++) path([289, 166, 289 + i * 131, 380], "#a0bee328", 1.3);
  for (const i of [1, 2, 3, 4, 5, 6]) {
    const y = 168 + i * i * 5;
    path([-100, y, 580, y], "#11182855", 0.6 + i * 0.32);
  }
  for (let j = -5; j <= 4; j++)
    path([289 + j * 35, 213, 310 + j * 35, 213, 331 + j * 72, 262, 289 + j * 72, 262], "#bfccd370");
  for (const [x, y, r, color] of [
    [116, 80, 105, "#dc1c6261"],
    [394, 100, 122, "#10ebff59"],
    [290, 155, 94, "#7cc0e68c"],
    [190, 232, 70, "#f142782d"]
  ]) {
    const light = c.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, color);
    light.addColorStop(1, "#12385200");
    box(x - r, y - r, r * 2, r * 2, light);
  }
  for (let i = 0; i < 1400; i++) box((i * 131) % 590, 180 + ((i * i * 73) % 147), 2 + (i % 9), 0.7, "#d4e0ef18");
}
function gdirComic(stretch, land) {
  for (const d of [-1, 1])
    local(240, 230, () => {
      c.scale(d, 1);
      for (let i = 0; i < 14; i++) {
        const y = -289 + i * 28;
        const length = ((i * 47) % 88) + 55;
        path(
          [256, y, 256, y + 2 + (i % 5), 256 - length * land, y * (1 - (length * land) / 260)],
          i % 3 ? "#defaff85" : "#0b0d1eaf"
        );
      }
    });
  path([0, 0, 176, 0, 107, 13, 114, 21, 0, 59], gdirInk);
  path([0, 3, 144, 3, 0, 46], "#ebfc20");
  path([0, 9, 64, 3, 0, 24], "#f41769");
  path([480, 300, 312, 300, 480, 212], gdirInk);
  path([480, 300, 354, 300, 480, 235], "#19edf8");
  for (let i = 0; i < 18; i++)
    for (let j = 0; j < 6; j++)
      if (i + j * 2 < 18) oval(477 - 6 * i, 297 - 6 * j, 2.5 - j * 0.38, 2.5 - j * 0.38, gdirInk);
  local(17, 252, () => {
    c.transform(1, -0.1, -0.26, 1, 0, 0);
    path([-12, -18, 119, -14, 96, 1, 130, 18, -11, 21], "#070913");
    c.font = "italic 1000 34px Arial Black, sans-serif";
    c.textAlign = "left";
    c.textBaseline = "middle";
    const label = Math.round(stretch * 100) + "%";
    c.strokeStyle = "#080915";
    c.lineWidth = 7;
    c.strokeText(label, 0, 0);
    c.fillStyle = "#edff29";
    c.fillText(label, 0, 0);
    path([-7, 23, 99, 19, 76, 26, -12, 28], "#fe2683");
    text("세로 비율", 38, 37, 13, "#ffffff", 900);
  });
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
  gdirShape("M-10-17Q-35-25-43-9Q-52 4-76-5Q-64 11-43 6L-54 13Q-39 16-28 5L-33 18Q-18 12-10-17", hair, 2.4);
  gdirShape("M-19-16Q-34-20-43-8Q-56 4-71-2Q-54 8-39-3L-43 3Q-31-10-19-16", shine);
  gdirShape("M-23-17Q-38-19-45-7L-55-2L-41-6Q-35-14-23-17", gdirRim);
  path([-25, -16, -21, -5], "#ff315e", 5);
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
  gdirShape("M5-4L16-2L14 2L9 2Z", "#fff9df");
  oval(13, -0.3, 2.1, 2.6, gdirInk);
  oval(12.5, 0.8, 1.3, 1.4, suit.accent);
  oval(13, -1, 0.7, 0.7, "#fff");
  path([6, -6, 15, -3], gdirInk, 2.2);
  path([11, 8, 17, 7], gdirInk, 1.65);
}
function gdirLimb(x, y, endX, endY, width, base, lightSide, edge) {
  local(
    x,
    y,
    () => {
      c.scale(Math.hypot(endX - x, endY - y) / 40, width / 20);
      gdirShape("M-7-6Q-4-13 11-10L24-9L30-10L42-7L43 7L32 9L28 8Q9 14-5 8Q-10 4-7-6Z", base, 2.3);
      gdirShape("M-5-5Q3-12 19-7L12-3L30-8L40-5L37-2L19-1L15 3L-4 1Z", lightSide);
      if (edge) gdirShape("M-6-4Q-3-12 15-8L6-7L0-5Z", edge);
    },
    Math.atan2(endY - y, endX - x)
  );
}
function gdirLeg(suit, kneeX, kneeY, footX, footY, front) {
  const base = front ? "#191a32" : "#14142b",
    hi = "#394063";
  gdirLimb(0, 0, kneeX, kneeY, 28, base, hi, gdirRim);
  gdirLimb(kneeX, kneeY, footX, footY - 11, 19, base, hi, gdirRim);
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
  gdirLimb(ex, ey, fx, fy, 13, suit.shadow, suit.skin, null);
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
  gdirShape("M-19-37Q-41-21-68-36L-56-25Q-42-16-20-25Z", suit.dark, 2);
  gdirShape("M-24-31Q-49-21-63-33Q-52-20-24-27Z", suit.accent);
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
  path([7, -43, 1, -10], "#932354", 3);
  path([9, -41, 3, -21], "#ff2a85", 2);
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
  const hip = 106 - 48 * crouch - 8 * airborne;
  const lean = 0.12 + 0.49 * crouch;
  local(0, 0, () => {
    c.scale(1 / Math.sqrt(stretch), stretch);
    c.translate(0, -hip);
    gdirLeg(suit, -26 - 20 * crouch, 35 - 11 * crouch, -45 - 18 * crouch, hip - 18 * airborne, false);
    gdirLeg(suit, 32 + 20 * crouch, 32 - 18 * crouch - 20 * airborne, 31 + 12 * crouch, hip - 7 * airborne, true);
    const sx = 54 * Math.sin(lean),
      sy = -54 * Math.cos(lean);
    gdirArm(suit, sx + 4, sy + 4, sx + 26, sy + 27, sx + 53, sy + 13 + 35 * crouch);
    local(
      0,
      0,
      () => {
        gdirJacket(suit);
        local(6, -80, () => gdirFace(suit), -lean * 0.62, 0.83);
      },
      lean
    );
    gdirArm(suit, sx - 7, sy, sx - 32 - 7 * crouch, sy + 25, sx - 53 - 15 * crouch, sy + 53 - 14 * crouch);
  });
}
const gdirPalette = {
  k: "#422a4a",
  h: "#9f4739",
  c: "#d96b34",
  e: "#fff0ca",
  n: "#ecab83",
  z: "#ff9380",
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
  "        uuuuu",
  "      uuaaaaauu",
  "     uattuaaaatu",
  "    uatuu uuattu",
  "   uttu     ugugu",
  "   utu     kkyyykk",
  "   uu    kkiwwwwwikkk",
  "       kkiiiiiiiwwwiikk",
  "      kiiibbbbsiwwwwiiik",
  "     kisbbsssiiwwiwwiisik",
  "    kisbssiiwwwwiiwiisssik",
  "    kssssiwwwwiiiyyiisssbik",
  "   kssbsiwwiiiiyygiyyiissbik",
  "   ksbbssiiiiiygyaaaygiisbik",
  "  kbsbbsssssiygyatttaygyssbk",
  "  kbsbbbbbbygggyyaayyyggyybk",
  "  kdbskgggggccccggyccccgggkk",
  "  kdbkcccchhhcchhcchchhcchk",
  "  kbbkhccchneecheehceehceck",
  "  ksbkchcneeeeeceeeceeeeek",
  "  kiskhcnneekkkkeeeekkkkeek",
  "  ksskhnneekkwwkeeeekwwkeek",
  "  kbbkhhneekuaakeeeekatkeek",
  "   kbkhhneeputtpeeeepuupeek",
  "   kdkhhnnnessseeeeeesseek",
  "   kkkchhnnzzeeeeeeeeezzek",
  "    kkkchhnneeeeeekeeeeek",
  "      kkchhnneeeeeeeeekk",
  "       kkkhhkkkkkkkkkkk",
  "     kkrrrkkrrrrrrrrrk",
  "  kkkrrggrrrrgggrrrmk",
  " krgggrrmmkbkmmymmkbsk",
  "krmrmmkkkssiskbyksisibk",
  "kmkk  kbsiiwwsbssiwisk",
  "kk    kdbbssiibbbsssbk",
  "      kgggggbkkkyykkbk",
  "     kgyyyygkddkggkddk",
  "     kgyyyggkssbkkbbsik",
  "      krgggkbbissbbiisk",
  "       kkkkbbbbbkkbbbk",
  "        kddbbbk  kbbbk",
  "       kgggggk   kggggk",
  "       kdbbbsk   kdbbbsk",
  "       kddddbk   kdddddbk",
  "       kkkkkkk   kkkkkkkk"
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
function gdirGlade() {
  const tile = document.createElement("canvas");
  tile.width = 304;
  tile.height = 214;
  const g = tile.getContext("2d");
  let seed = 297;
  function random(n) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((n * seed) / 4294967296);
  }
  function rect(x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }
  function spot(x, y, w, h, color, ctx = g) {
    ctx.fillStyle = color;
    for (let j = -h; j <= h; j++) {
      const r = Math.round(w * Math.sqrt(1 - (j * j) / (h * h + 1)));
      ctx.fillRect(x - r, y + j, 2 * r + 1, 1);
    }
  }
  function pathY(x) {
    return 111 + Math.round(4 * Math.cos(x / 32));
  }
  rect(0, 0, 304, 214, "#9bd951");
  for (let y = 0; y < 214; y += 16)
    for (let x = 0; x < 304; x += 16) {
      rect(x, y, 16, 16, random(2) ? "#92cf4d" : "#98d652");
      rect(x + 1, y + 1, 14, 14, random(2) ? "#95d450" : "#9ad951");
    }
  for (let i = 0; i < 1700; i++)
    spot(random(304), random(214), random(6) + 1, random(3) + 1, random(2) ? "#e8f36617" : "#61bf4c20");
  for (let x = 0; x < 304; x++) {
    const y = pathY(x);
    const h = 17 + random(3);
    rect(x, y - h - 3, 1, 2 * h + 6, "#a4c851");
    rect(x, y - h - 1, 1, 2 * h + 2, "#cfb84a");
    rect(x, y - h + 1, 1, 2 * h - 2, "#e6c05a");
    rect(x, y - h + 3, 1, 2 * h - 6, "#edca65");
  }
  for (let i = 0; i < 420; i++) {
    const x = random(304),
      y = pathY(x) + random(29) - 14;
    spot(x, y, 1 + random(3), 1, random(2) ? "#f8d97877" : "#cf99332b");
  }
  for (let i = 0; i < 150; i++) {
    const x = random(304),
      y = random(214);
    if (Math.abs(y - pathY(x)) < 19) continue;
    for (let j = 0; j < 3; j++) {
      const xx = x + j * 3,
        yy = y - (j === 1 ? 2 : 0);
      rect(xx, yy, 2, 2, "#5fb44a");
      rect(xx + 1, yy - 1, 2, 1, "#48984d");
      rect(xx, yy + 2, 1, 1, "#cbee6a");
    }
  }
  for (const [x, y, w, h] of [
    [92, 62, 15, 10],
    [109, 56, 17, 13],
    [99, 73, 21, 13],
    [207, 68, 13, 9],
    [221, 63, 21, 13],
    [195, 135, 17, 11],
    [81, 138, 18, 12],
    [65, 144, 13, 9],
    [149, 39, 14, 9]
  ]) {
    rect(x - 1, y + 2, w + 2, h - 2, "#638f57");
    rect(x, y, w, h + 1, "#72976e");
    rect(x + 1, y + 1, w - 2, h - 2, "#a3bf89");
    rect(x + 2, y + 1, w - 5, 1, "#d4e49b");
    rect(x + 3, y + 3, w - 7, h - 6, "#afc98e");
    rect(x - 1, y + h - 3, 3, 3, "#7fb645");
    rect(x + 2, y + h, 3, 2, "#bce651");
  }
  for (const [x, y] of [
    [90, 79],
    [116, 59],
    [185, 63],
    [197, 75],
    [232, 80],
    [143, 143],
    [91, 145],
    [72, 87],
    [256, 141]
  ]) {
    for (let j = 0; j < 6; j++) {
      const xx = x + random(13),
        yy = y + random(10);
      spot(xx, yy + 1, 3, 2, "#71b74c");
      for (const [dx, dy] of [
        [0, -2],
        [0, 2],
        [-2, 0],
        [2, 0]
      ])
        spot(xx + dx, yy + dy, 1, 1, j % 3 ? "#fffacc" : "#ffe785");
      rect(xx - 1, yy - 1, 2, 2, "#efa739");
    }
  }
  const colors = ["#14604a", "#24854a", "#48a941", "#79cb39", "#b1e542", "#e1f675"];
  const leaves = Array.from({ length: 4 }, (_, tone) => {
    const patch = document.createElement("canvas");
    patch.width = patch.height = 13;
    const ctx = patch.getContext("2d");
    spot(6, 6, 6, 6, colors[tone], ctx);
    spot(5, 4, 5, 4, colors[tone + 1], ctx);
    spot(4, 2, 2, 1, colors[tone + 2], ctx);
    return patch;
  });
  function tree(x, y, r) {
    spot(x + 5, y + 5, r + 5, Math.floor(r * 0.48), "#34724863");
    spot(x, y, 11, 5, "#674636");
    rect(x - 8, y - 23, 16, 24, "#795234");
    rect(x - 7, y - 17, 4, 17, "#a47639");
    rect(x + 4, y - 15, 2, 13, "#573a36");
    const cy = y - r - 8;
    spot(x, cy, r, r, "#20623f");
    for (let i = 0; i < 70; i++) {
      const a = 2.4 * i,
        dist = (r - 3) * Math.sqrt(1 - i / 71),
        xx = x + Math.round(Math.cos(a) * dist),
        yy = cy + Math.round(Math.sin(a) * dist);
      const tone = Math.min(3, Math.max(0, Math.floor(1.8 - ((yy - cy) * 1.5) / r - (xx - x) / r)));
      g.drawImage(leaves[tone], xx - 6, yy - 6);
    }
  }
  for (const [x, y, r] of [
    [-1, 83, 29],
    [31, 85, 25],
    [70, 62, 22],
    [108, 35, 24],
    [151, 28, 22],
    [186, 46, 25],
    [239, 51, 26],
    [269, 81, 26],
    [294, 80, 19],
    [13, 188, 31],
    [40, 185, 26],
    [60, 195, 31],
    [106, 208, 28],
    [172, 215, 32],
    [219, 199, 25],
    [251, 190, 23],
    [283, 179, 32]
  ])
    tree(x, y, r);
  for (const [x, y, r] of [
    [100, 37, 45],
    [178, 84, 28],
    [224, 112, 19],
    [75, 120, 15],
    [124, 150, 26]
  ]) {
    const glow = g.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, "#fffa9d65");
    glow.addColorStop(1, "#ffff8500");
    rect(0, 0, 304, 214, glow);
  }
  const vignette = g.createRadialGradient(152, 106, 45, 152, 106, 139);
  vignette.addColorStop(0, "#a9e96e00");
  vignette.addColorStop(0.65, "#368e341b");
  vignette.addColorStop(1, "#092b36bf");
  rect(0, 0, 304, 214, vignette);
  return tile;
}
function gdirStrike(advance, retreat, flight, sparks, size, dx = 0, dy = 0, zoom = 1) {
  if (!gdirPixels) {
    gdirPixels = document.createElement("canvas");
    gdirPixels.width = 240;
    gdirPixels.height = 150;
  }
  gdirForest ??= gdirGlade();
  const g = gdirPixels.getContext("2d");
  g.imageSmoothingEnabled = false;
  g.save();
  g.translate(Math.round(dx * 2), Math.round(dy * 2));
  g.drawImage(gdirForest, -32, -32);
  const x = Math.round(52 + 33 * advance + 4 * retreat),
    m = Math.round(123 + 39 * flight),
    lift = Math.round(24 * flight);
  const hop = Math.round(8 * Math.sin(advance * Math.PI));
  function shadow(x, y, r) {
    g.fillStyle = "#88552770";
    g.beginPath();
    g.ellipse(x, y, r, 5, 0, 0, tau);
    g.fill();
  }
  shadow(x + 16, 94, 16);
  shadow(m + 15, 87, 16 - flight * 4);
  const maw = gdirSprite(gdirMaw);
  for (let row = 0; row < maw.height; row++) {
    const offset = Math.round((16 - row) * flight * 0.58);
    g.drawImage(maw, 0, row, maw.width, 1, m + offset, 55 + row - lift, maw.width, 1);
  }
  g.save();
  g.translate(x, 49 - hop);
  g.drawImage(gdirSprite(gdirKnight), 0, 0);
  const fist = 20 + Math.round(10 * advance * (1 - retreat));
  g.fillStyle = gdirPalette.k;
  g.fillRect(21, 27, fist - 16, 7);
  g.fillStyle = gdirPalette.i;
  g.fillRect(22, 28, fist - 18, 4);
  g.drawImage(gdirSprite(gdirFist), fist, 26 - Math.round(2 * advance));
  g.restore();
  if (flight > 0.3)
    for (let i = 0; i < 3; i++) {
      g.fillStyle = i === 1 ? "#fff599" : "#fffde2";
      const xx = m - 12 - i * 2,
        yy = 62 + i * 8 - lift;
      for (let j = 0; j < 4; j++) g.fillRect(xx + 3 * j, yy - j, 3, 1);
    }
  if (sparks >= 0 && sparks < 1) {
    const flash = g.createRadialGradient(124, 76, 2, 124, 76, 31 * size);
    flash.addColorStop(0, "#fffed8");
    flash.addColorStop(0.38, "#ffe664b0");
    flash.addColorStop(1, "#ff6e2000");
    g.fillStyle = flash;
    g.fillRect(83, 35, 82, 82);
    for (let i = 0; i < 19; i++) {
      const length = (12 + ((i * 7) % 23)) * size,
        a = i * 2.4;
      for (let j = Math.round(sparks * length); j < length; j++) {
        const r = Math.floor((1 - j / length) * 3.7),
          px = 124 + Math.round(j * Math.cos(a)),
          py = 76 + Math.round(j * Math.sin(a));
        g.fillStyle = j < length * 0.55 ? "#ffed56" : "#ff8623";
        g.fillRect(px - r, py - r, 2 * r + 1, 2 * r + 1);
        if (j < length * 0.78) {
          g.fillStyle = "#fffde7";
          g.fillRect(px, py, 1, 1);
        }
      }
    }
    const r = Math.round(9 * size * (1 - sparks));
    g.fillStyle = "#fffde7";
    for (let i = -r; i <= r; i++) g.fillRect(124 - r + Math.abs(i), 76 + i, 2 * (r - Math.abs(i)) + 1, 1);
  }
  if (sparks >= 0 && sparks < 1.85) {
    g.save();
    g.translate(m + 15, 48 - lift - Math.round(4 * sparks));
    g.transform(1, 0, -0.15, 1, 0, 0);
    g.font = "1000 16px Arial";
    g.textAlign = "center";
    g.lineJoin = "round";
    g.lineWidth = 3;
    g.strokeStyle = "#5e2838";
    const damage = size > 1 ? "1,284" : "316";
    g.strokeText(damage, 0, 0);
    g.fillStyle = "#ffffb3";
    g.fillText(damage, 0, 0);
    g.restore();
  }
  g.restore();
  c.imageSmoothingEnabled = false;
  local(240, 150, () => c.drawImage(gdirPixels, -240, -150, 480, 300), 0, zoom);
  box(12, 10, 92, 30, "#283028dc", 5);
  local(29, 25, () => {
    c.imageSmoothingEnabled = false;
    c.drawImage(gdirSprite(gdirKnight), 0, 5, 29, 24, -14, -12, 29, 24);
  });
  box(48, 18, 48, 7, "#191929", 2);
  box(49, 19, 46, 5, "#79ef60", 1);
  box(48, 28, 48, 4, "#191929");
  box(49, 29, 36, 2, "#60cff4");
  box(433, 10, 34, 30, "#283028dc", 5);
  for (let i = 0; i < 3; i++) box(441 + i * 7, 23, 4, 4, "#ffffdf", 1);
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
    for (const x of [6, 474])
      for (const y of [5, 252]) path([x, y + (y === 5 ? 16 : -16), x, y, x + (x === 6 ? 16 : -16), y], "#e5f8ffb3", 2);
    box(0, 261, 480, 39, gdirInk);
    text("진폭", 58, 281, 17, "#c5d9fa");
    for (let i = 0; i < 30; i++) box(97 + i * 9, 275, 6, 12, i < Math.round(shake * 50) ? gdirFire : "#393659");
    text(shake.toFixed(2), 415, 281, 18, gdirGold);
    return index < 0 ? "대기" : strong ? "강한 충격" : "약한 충격";
  }
];

function gdirTake(draw, force = 0) {
  local(240, 240, () => {
    c.translate(-240, -240);
    gdirStage();
    draw();
  }, -0.085);
  for (const d of [-1, 1])
    local(240, 150, () => {
      c.scale(d, 1);
      for (let i = 0; i < 18; i++) {
        const y = -184 + 22 * i,
          r = (26 + ((i * 37) % 117)) * force;
        path([241, y, 241, y + 2 + i % 4, 241 - r, y * (1 - r / 241)], i % 3 ? "#dcffffab" : gdirInk);
      }
    });
  path([0, 0, 176, 0, 107, 13, 114, 21, 0, 59], gdirInk);
  path([0, 3, 144, 3, 0, 46], "#ebfc20");
  path([0, 9, 64, 3, 0, 24], "#f41769");
  path([480, 300, 312, 300, 480, 212], gdirInk);
  path([480, 300, 354, 300, 480, 235], "#19edf8");
  for (let i = 0; i < 17; i++)
    for (let j = 0; i + 2 * j < 17; j++) oval(477 - 6 * i, 297 - 6 * j, 2.6 - j * 0.3, 2.6 - j * 0.3, gdirInk);
}
function gdirPose(lean, back, front, far, near, accessory) {
  const suit = gdirVolt;
  gdirLeg(suit, ...back, false);
  gdirLeg(suit, ...front, true);
  const x = 54 * Math.sin(lean),
    y = -54 * Math.cos(lean);
  gdirArm(suit, x + 5, y, ...far);
  local(0, 0, () => {
    gdirJacket(suit);
    local(6, -80, () => gdirFace(suit), -lean * 0.53, 0.83);
  }, lean);
  if (accessory) accessory(x, y);
  gdirArm(suit, x - 9, y, ...near);
}
function gdirBall(x, y, spin) {
  local(x, y, () => {
    oval(0, 0, 25, 25, gdirInk);
    oval(0, 0, 22, 22, "#c71d50");
    oval(-3, -4, 18, 17, "#ff6222");
    ring(0, 0, 20, gdirGold, 3, 0.34);
    path([-17, -14, -6, -7, 3, 5, 7, 21, 13, 18, 8, 3, -1, -10, -13, -18], gdirInk);
    path([-21, 6, -3, 1, 14, -9, 18, -15, 20, -9, 6, 3, -19, 12], gdirInk);
    path([-15, -8, -10, -15, 1, -17, -6, -12], "#fff4b2");
  }, spin);
}
function gdirPop(x, y, age) {
  if (age < 0 || age > 0.36) return;
  const u = age / 0.36;
  burst(x, y, 113, u, gdirGold);
  star(x, y, 67 * (1 - u), "#ff245c", 8);
  star(x, y, 51 * (1 - u), "#ffffa8", 7);
}
P.anticipate = [
  1.88,
  (t, on) => {
    const prep = on ? ease(t, 0.83, 1.81) - ease(t, 1.92, 2.24) : 0,
      push = ease(t, 1.92, 2.24) - ease(t, 2.52, 3.67),
      shift = 39 * push - 46 * prep,
      hip = 101 - 28 * prep - 11 * push,
      age = t - 2.24,
      flight = Math.max(0, age);
    gdirTake(() => {
      oval(202, 248, 106, 11, "#070516bc");
      local(192 + shift, 246 - hip, () => {
        gdirPose(0.1 - 0.51 * prep + 0.44 * push,
          [-32 - shift * 0.6, 36 - 14 * prep, -68 - shift, hip], [45 - shift * 0.44, 35 - 17 * prep, 65 - shift, hip],
          [37, -26, 55, -52], [-28 - 34 * prep + 82 * push, -23 - 24 * push, -4 - 83 * prep + 102 * push, -39 - 13 * push]);
      });
      gdirBall(370 + 260 * flight, 104 - 97 * flight + 48 * flight ** 2, 7 * flight);
      gdirPop(346, 104, age);
    }, prep * 0.56 + push);
    return age >= 0 ? "타격" : t > 1.92 ? "전진" : prep > 0.1 ? "뒤로 당기기" : "대기";
  }
];
P.smear = [
  2.38,
  (t, on) => {
    const frame = t < 2 ? 0 : t < 2.63 ? 1 : 2,
      angle = [-2.02, -0.21, 1.04][frame];
    gdirTake(() => {
      oval(197, 248, 104, 11, "#070516bc");
      local(190, 158, () => {
        gdirPose(0.19 + 0.14 * frame, [-31, 33, -71, 88], [53, 26, 59, 88], [47, -17, 24, 8],
          [41, -19, 86, -29], () => local(86, -29, () => {
            if (frame === 1 && on) {
              for (const [outer, inner, color, start] of [[125, 20, "#ff2161", -2.02], [120, 55, "#ff7115", -1.98],
                [114, 79, "#ffed42", -1.93], [109, 98, "#fffde3", -1.88], [132, 130, "#fffba3", -1.85]]) {
                c.beginPath();
                c.arc(0, 0, outer, start, angle);
                c.arc(0, 0, inner, angle, start, true);
                c.fillStyle = color;
                c.fill();
              }
              for (let i = 0; i < 7; i++) local(0, 0, () => path([29, 0, 78 + i * 3, -3, 50, 3], "#ffb723"), -1.97 + i * 0.24);
            }
            local(0, 0, () => {
              box(-26, -8, 141, 16, gdirInk, 4);
              box(-22, -5, 134, 9, "#55608d");
              box(21, -5, 84, 4, gdirRim);
              for (const x of [18, 24, 91, 97]) box(x, -7, 4, 14, gdirGold);
              oval(111, 0, 16, 16, gdirInk);
              oval(111, 0, 13, 13, gdirFire);
              star(111, 0, 12, "#fffcca");
            }, angle);
          }));
      });
    }, frame === 1 ? 0.7 : 0.15);
    for (let i = 0; i < 3; i++) {
      box(13 + i * 35, 263, 31, 30, i === frame ? gdirFire : gdirInk, 3);
      text(i + 1, 29 + i * 35, 278, 19, i === frame ? gdirInk : "#fff");
    }
    return frame + 1 + " / 3 F";
  }
];
P.follow = [
  2.31,
  (t, on) => {
    const age = Math.max(0, t - 1.91),
      x = 129 + 153 * clamp((t - 0.31) / 1.6),
      stride = Math.sin(5 * Math.PI * clamp((t - 0.31) / 1.6)),
      hip = 99 - 9 * Math.abs(stride),
      swing = on ? Math.cos(age * 8.1) * Math.exp(-1.46 * age) : 1;
    gdirTake(() => {
      oval(x, 248, 82, 10, "#070516bc");
      local(x, 246 - hip, () => {
        gdirPose(0.13 + Math.abs(stride) * 0.22, [-23 - 24 * stride, 33, -34 - 42 * stride, hip - 32 * Math.max(0, stride)],
          [34 + 25 * stride, 34 - 24 * stride, 34 + 34 * stride, hip + 28 * Math.min(0, stride)],
          [36 - 42 * stride, -23, 61 - 51 * stride, -42], [-25 + 46 * stride, -25, -11 + 61 * stride, 6 - 32 * stride],
          (sx, sy) => local(sx - 16, sy - 7, () => {
            gdirShape("M0-8Q-27 17-22 62L-43 129L-17 118L-6 142L24 120Q-5 68 15 1Z", "#aa164d", 4);
            gdirShape("M-4-2Q-26 34-17 70L-34 119L-14 105L-5 129L13 115Q-9 76 7 3Z", "#ff2558");
            gdirShape("M-4 9L-16 52L-9 87L-8 51L4 25Z", "#ff8266");
            path([-28, 104, -9, 92, 11, 104, 15, 112, -9, 100, -32, 113], "#ffdd36");
          }, 0.18 + 1.24 * swing));
      });
    }, age > 0 ? Math.max(0, 1 - 2 * age) : 0.35);
    return age === 0 ? "달리기" : on && age < 2 ? "망토 흔들림" : "정지";
  }
];
P.arc = [
  2.8,
  (t, on) => {
    gdirStage();
    const f = clamp((t - 0.75) / 3);
    const point = (u) => {
      const d = Math.abs(2 * u - 1);
      return [66 + 348 * u, 195 - 110 * (1 - (on ? d * d : d))];
    };
    const [x, y] = point(f);
    const trail = [], guide = [];
    for (let i = 0; i <= 48; i++) {
      const u = i / 48, pos = point(u);
      guide.push(...pos);
      if (u <= f) trail.push(...pos);
    }
    path(guide, "#ffffff66", 2);
    if (f) path([...trail, x, y], gdirFire, 4);
    for (let i = 0; i <= 12; i++) {
      const [px, py] = point(i / 12);
      oval(px, py, 4, 4, i / 12 <= f ? gdirGold : paper);
    }
    const bend = ease(t, 0.3, 0.65) - ease(t, 0.65, 0.85) + ease(t, 3.65, 3.85) - ease(t, 3.85, 4.2);
    oval(x, 236, 18 + (y - 85) / 7, 5, "#070516bc");
    local(x, y + 41, () => gdirFighter(bend, 1, f > 0 && f < 1 ? 1 : 0), 0, 0.54);
    return !f ? "도약 전" : f === 1 ? "착지" : on ? "포물선" : "직선 두 구간";
  }
];
P.ease = [
  1.29,
  (t, on) => {
    const f = clamp((t - 0.47) / 3.55),
      edge = (u) => 430 - 364 * (on ? ease(u, 0, 1) : u),
      x = edge(f);
    gdirStage();
    oval(370, 236, 49, 6, "#070516bc");
    local(370, 236, () => gdirFighter(0, 1, 0), 0, 0.66);
    local(x, 0, () => {
      box(-405, 0, 405, 250, gdirInk);
      box(-402, 0, 397, 244, "#404c73");
      for (let i = 0; i < 6; i++) {
        const xx = -396 + 58 * i;
        box(xx, 4, 55, 233, "#242d51");
        path([xx, 6, xx + 53, 6, xx + 53, 35, xx, 138], "#334363");
        box(xx, 9, 2, 222, "#546396");
      }
      path([-402, 176, -75, 176, -56, 156, -56, 211, -402, 211], gdirInk);
      for (let i = 0; i < 11; i++) {
        const xx = -400 + i * 30;
        path([xx, 205, xx + 14, 182, xx + 29, 182, xx + 15, 205], gdirGold);
      }
      for (const dx of [-207, -158, -109]) path([dx, 60, dx - 32, 99, dx, 138, dx + 21, 138, dx - 9, 99, dx + 21, 60], "#13deee");
      box(-46, 0, 39, 245, "#141429");
      box(-13, 12, 6, 220, "#18efff");
      box(-48, 89, 27, 76, gdirInk, 6);
      box(-43, 95, 14, 61, gdirFire, 4);
      box(-43, 95, 6, 53, gdirGold, 2);
    });
    for (const side of [0, 430]) {
      box(side, 0, 50, 250, gdirInk);
      box(side + 4, 0, 42, 244, "#333b5e");
      for (let j = 0; j < 8; j++) box(side + 9, 12 + 30 * j, 32, 15, "#151934");
    }
    box(0, 0, 480, 18, gdirInk);
    box(0, 242, 480, 58, gdirInk);
    for (let i = 0; i <= 10; i++) box(edge(i / 10) - 3, 261, 6, 26, i / 10 <= f ? gdirFire : gdirRim, 2);
    path([x - 10, 244, x + 10, 244, x, 258], gdirGold);
    return "같은 시간 간격";
  }
];
P.squash = [
  2.23,
  (t, on) => {
    const u = clamp((t - 0.48) / 1.65),
      v = clamp((t - 2.34) / 1.87);
    const jump = 4 * u * (1 - u) + 2.25 * v * (1 - v);
    const y = 246 - 42 * jump;
    const land = ease(t, 2.08, 2.21) - ease(t, 2.24, 2.59);
    const crouch = on ? land + 0.4 * (ease(t, 0, 0.29) - ease(t, 0.29, 0.57)) : 0;
    const stretch = on
      ? 1 + 0.16 * (ease(t, 1.48, 1.96) - ease(t, 1.96, 2.12)) - 0.16 * land + 0.1 * Math.sin(tau * v) * Math.exp(-v)
      : 1;
    local(240, 242, () => {
      c.rotate(-0.16);
      c.translate(-240, -242);
      gdirStage();
      oval(238, 245, 94 - 27 * jump, 11, "#070516bc");
      if (land > 0)
        for (const d of [-1, 1])
          local(240, 246, () => {
            c.scale(d, 1);
            c.globalAlpha = land;
            const glow = c.createRadialGradient(79, -3, 3, 79, -3, 100);
            glow.addColorStop(0, "#fffdae");
            glow.addColorStop(0.3, "#bd22ffc0");
            glow.addColorStop(1, "#6a44ff00");
            box(-20, -104, 200, 200, glow);
            path([26, 0, 202, -9, 136, -14, 172, -46, 84, -21, 127, -65], "#c733ff");
            path([31, 0, 184, -8, 87, -10, 142, -28, 66, -13, 96, -41], "#ffa2ff");
            path([24, 2, 143, -6, 73, -9, 101, -19], "#ffffce");
            for (let i = 0; i < 14; i++) {
              const x = 58 + ((i * 67) % 127),
                y = -(i * 37) % 62;
              path([x, y, x + 6, y - 1, x + 13 + (i % 9), y - 8], i % 2 ? "#ffccfa" : "#894eff");
            }
          });
      if (land > 0)
        local(240, 243, () => {
          c.globalAlpha = land;
          for (let i = 0; i < 4; i++) {
            c.beginPath();
            c.ellipse(0, 0, 112 + i * 22, 7 + i * 5, -0.03, 0, tau);
            c.lineWidth = i === 0 ? 3 : 1;
            c.strokeStyle = i % 2 ? "#c2afff" : "#fcf7ff";
            c.stroke();
          }
        });
      local(240, y, () => gdirFighter(crouch, stretch, jump), 0, 0.99 - 0.18 * jump);
    });
    gdirComic(stretch, land);
    return u < 0.5 ? "도약" : u < 1 ? "낙하" : v === 0 ? "착지" : "반동";
  }
];

P.ragdoll = [
  3.84,
  (t, on) => {
    const age = t - 1.46,
      time = Math.max(0, age),
      wobble = Math.sin(4.7 * time) * Math.exp(-1.23 * time),
      fall = on ? 0 : ease(time, 0, 0.94),
      step = on ? ease(time, 0.18, 0.83) : 0,
      recover = on ? ease(time, 0.89, 1.5) : 0,
      shift = 65 * step + 68 * fall,
      hip = 104 - 72 * fall - 23 * Math.abs(wobble),
      lift = 28 * Math.sin(Math.PI * step),
      drag = 16 * Math.sin(Math.PI * recover);
    gdirTake(() => {
      oval(240 + shift, 248, 92 + 45 * fall, 11, "#070516bc");
      local(240 + shift, 246 - hip, () => {
        c.scale(-1, 1);
        gdirPose(0.11 - 1.58 * fall - 1.06 * wobble,
          [-24 + 35 * fall, 39 - 38 * fall - lift, -41 + shift - 65 * step, hip - lift],
          [34 + 21 * fall + 43 * wobble, 36 - 47 * fall - drag, 36 + shift - 65 * recover, hip - drag],
          [38 - 73 * fall, -30 - 18 * fall, 58 - 129 * fall, -52 - 6 * fall],
          [-29 - 12 * fall, -21 + 33 * fall, -5 - 67 * fall + 104 * wobble, 8 + 2 * fall - 84 * wobble]);
      });
      const bounce = Math.abs(Math.sin(Math.max(0, time - 0.55) * 5.7)) * 53 * Math.exp(-1.6 * Math.max(0, time - 0.55));
      gdirBall(183 + Math.min(0, age) * 131 - 94 * time, 100 + Math.min(122, 402 * time ** 2) - bounce, t * 4);
      gdirPop(207, 100, age);
    }, Math.max(0, 1 - time * 1.9) * Number(age >= 0));
    return age < 0 ? "접근" : age < 1.4 ? "충격" : on ? "균형 회복" : "쓰러짐";
  }
];
export function duckAmount(t) {
  return ease(t, 1.2, 1.4) - ease(t, 3.2, 3.8);
}
const gdirBell = [
  "       kkkk",
  "      kywwyk",
  "      kyggrk",
  "    kkkyyygkkk",
  "   kywwwwyyyygk",
  "  kywwwyyyyygggk",
  "  kywwyyyyygggrk",
  " kywwyyyyyygggrrk",
  " kywyyyyyyggggrrk",
  " kyyyyyyyggggrrrk",
  " kyyyyyygggggrrrk",
  "kyyyyyygggggrrrrrk",
  "kwwwwyyyyyyyyyyggk",
  "kgggggggggggggrrrk",
  " kkkkkkyyygkkkkkk",
  "      kgygrk",
  "       kkkk"
];
const gdirMusicBox = [
  "      kkkkkkkkkkkkkkkkkkk",
  "    kkwwyyyyyyyyyyyyyyyggkk",
  "   kyggggggggggggggggggggrrk",
  "  kykkmmmmmmmmmmmmmmmmmmkkgrk",
  " kywkklvvvvvvvvvvvvvvvvpkkyrk",
  " kywkklpppppppppppppppppkkyrk",
  " kywkkppppppppppppppppppkkyrk",
  " kykkkkkkkkkkkkkkkkkkkkkkkkgk",
  " kggggggggggggggggggggggggrrk",
  "kwwwwwwwwwwwwwwwwwwwwyyyyyyggk",
  "kyyyyyyyyyyyyyyyyyyyyyyyyyygrk",
  "kggggggggggggggggggggggggggrrk",
  " kkkkkkkkkkkkkkkkkkkkkkkkkkkk",
  " kyyrcccccccccccccccccccchhgrk",
  " kygkhhhhhhhhhhhhhhhhhhhhkgrk",
  " kygrrrrmmmmmmmmmmmmmmmmrrgrk",
  " kygrrrrmmmkkkkkkkkkkmmmrrgrk",
  " kygrrrrmmkwwwwwwwwwykmmrrgrk",
  " kygrrrrmmkyyyyyyyygkkmmrrgrk",
  " kygrrrrmmkygkkkkkygkkmmrrgrk",
  " kygrrrrmmkygkmmmkygkkmmrrgrk",
  " kygrrrrmmkygkmmmkygkkmmrrgrk",
  " kygrrrmkkgygkmkkgygkkmmrrgrk",
  " kygrrrkyyyygkkyyyygkmmmrrgrk",
  " kygrrrkggggkmkggggkmmmmrrgrk",
  " kygrrrmkkkkmmmkkkkmmmmmrrgrk",
  " kygrrrrmmmmmmmmmmmmmmmmrrgrk",
  "kwwwwyyyyyyyyyyyyyyyyyyyyyyggk",
  "kygggggggggggggggggggggggggrrk",
  " kkkkkkkkkkkkkkkkkkkkkkkkkkkk",
  "  kgggk                kgggk",
  "  krrrk                krrrk",
  "   kkk                  kkk"
];
function gdirField() {
  gdirForest ??= gdirGlade();
  c.imageSmoothingEnabled = false;
  c.drawImage(gdirForest, -64, -64, 608, 428);
}
function gdirWalker(x, y, size, facing, phase) {
  local(Math.round(x), Math.round(y), () => {
    oval(0, 0, 15, 4, "#88552780");
    c.scale(facing, 1);
    const knight = gdirSprite(gdirKnight);
    const step = Math.round(phase * 3);
    c.drawImage(knight, 0, 0, 29, 40, -15, -45 - Math.abs(step), 29, 40);
    for (const d of [-1, 1]) {
      const lift = Math.max(0, step * d);
      c.drawImage(knight, d < 0 ? 6 : 15, 39, 10, 6, d < 0 ? -9 : 0, -6 - Math.abs(step), 10, 6 + Math.abs(step) - lift);
    }
  }, 0, size);
}
function gdirChime(t, played) {
  if (t < 1.2 || t >= 3.2) return;
  const beat = [1.2, 1.55, 2.26, 2.61].reduce((a, start) => t >= start ? t - start : a, 0);
  const pulse = played ? Math.exp(-6 * beat) : 0;
  local(361, 61, () => {
    box(-32, -28, 64, 54, "#462346", 9);
    box(-29, -25, 58, 48, "#ffffde", 7);
    path([-9, 22, 0, 34, 9, 22], "#462346");
    path([-7, 19, 0, 29, 7, 19], "#ffffde");
    local(0, -2, () => c.drawImage(gdirSprite(gdirBell), -18, -17, 36, 34), pulse * Math.cos(beat * 38) * 0.5);
    if (!played) path([-22, 17, 21, -20], "#f52d46", 7);
    else for (const d of [-1, 1]) {
      const x = d * (44 + 10 * pulse);
      path([x, -1, x + d * 16, -9], "#66343a", 9);
      path([x, -1, x + d * 16, -9], "#ffef51", 5);
    }
  });
}
function gdirGate(door) {
  oval(240, 201, 40, 12, "#422a4a55");
  for (let i = 0; i < 3; i++) {
    const y = 30 + 20 * i, x = 218 + (i % 2) * 4;
    box(x, y, 44, 22, "#392944");
    box(x + 2, y + 2, 40, 18, "#656586");
    box(x + 2, y + 2, 29, 14, "#a89bbc");
    box(x + 2, y + 2, 29, 4, "#ebe0da");
    box(x + 6, y + 8, 8, 4, "#c9bfd0");
    box(x + 32, y + 4, 6, 12, "#84739c");
  }
  for (const y of [24, 78, 196]) {
    box(210, y, 62, 16, "#392944");
    box(212, y + 2, 58, 10, "#726588");
    box(212, y + 2, 42, 8, "#dbd2dd");
    box(212, y + 2, 42, 2, "#fff2d0");
  }
  c.save();
  c.beginPath();
  c.rect(208, 96, 66, 100);
  c.clip();
  const bottom = 96 + 2 * Math.round(door * 50);
  box(218, bottom - 100, 46, 100, "#422039");
  for (let i = 0; i < 4; i++) {
    box(220 + i * 10, bottom - 100, 8, 96, "#a54933");
    box(220 + i * 10, bottom - 100, 2, 96, "#ec8441");
  }
  for (const y of [bottom - 78, bottom - 15]) {
    box(216, y, 50, 12, "#35213b");
    box(218, y + 2, 46, 6, "#977295");
    for (const x of [222, 252]) box(x, y + 2, 6, 6, "#ffde72");
  }
  c.restore();
}
function gdirMelody(t, gain, gate) {
  oval(90, 187, 48, 10, "#88552780");
  c.drawImage(gdirSprite(gdirMusicBox), 45, 88, 90, 99);
  for (let i = 0; i < 3; i++) {
    const f = (t * 2 / 3 + i / 3) % 1;
    const x = 72 + Math.round(20 * Math.sin(5 * f)), y = 95 - Math.round(78 * f);
    local(x, y, () => {
      c.globalAlpha = Math.min(1, (1 - f) * 4);
      for (const border of [2, 0]) {
        const col = border ? "#462346" : "#fff673";
        box(-6 - border, -4 - border, 10 + border * 2, 8 + border * 2, col);
        box(-border, -19 - border, 4 + border * 2, 18 + border * 2, col);
        box(3 - border, -18 - border, 7 + border * 2, 5 + border * 2, col);
      }
    }, 0, gate ? 1 : gain);
  }
  for (let i = 0; i < 7; i++) {
    const x = 144 + i * 24 + Math.floor(t * 48) % 24;
    const volume = gate && x < 240 ? 1 : gain;
    const radius = Math.round((30 + 6 * Math.cos(t * tau * 2 - i)) * volume);
    for (const border of [2, 0]) for (let j = -radius; j <= radius; j += 2) {
      const dx = x + 2 * Math.round(6 * volume * (1 - (j / radius) ** 2));
      box(dx - border, 136 + j - border, 4 + 2 * border, 4 + 2 * border, border ? "#763449" : "#fff977");
    }
  }
  gdirWalker(366, 197, 2.2, -1, 0);
}
function gdirSoundLabel(x, w, label, highlight = false) {
  box(x - w / 2, 230, w, 46, "#321e3e", 7);
  box(x - w / 2 + 3, 233, w - 6, 40, highlight ? "#ffdf60" : "#463f65", 5);
  text(label, x, 254, 19, highlight ? "#422039" : "#fffce3", 850);
}
P.duck = [
  2.32,
  (t, on) => {
    const db = -8 * on * duckAmount(t), active = t >= 1.2 && t < 3.2;
    gdirField();
    gdirMelody(t, 10 ** (db / 20), false);
    gdirChime(t, true);
    gdirSoundLabel(128, 194, `음악  ${Math.round(db)} dB`);
    gdirSoundLabel(355, 176, active ? "안내음 재생" : "안내음 대기", active);
    return active ? "동시 재생" : "음악";
  }
];
export function gdirOcclusion(t, on) {
  const door = doorClosure(t), cut = on * door;
  gdirField();
  gdirMelody(t, 10 ** (-9 * cut / 20), true);
  gdirGate(door);
  gdirSoundLabel(240, 278, `듣는 소리   ${Math.round(-9 * cut)} dB   ·   ${cut > 0.5 ? "먹먹함" : "선명함"}`);
  return door === 1 ? "문 닫힘" : door === 0 ? "문 열림" : "문 이동";
}
P.voices = [
  2.32,
  (t, on) => {
    const request = t >= 1.2 && t < 3.2, replace = request && on;
    gdirField();
    for (let i = 0; i < 5; i++) {
      const x = Math.round(40 + ((t * 73 + i * 29) % 188)), y = 42 + i * 10;
      path([x - 40, y + 3, x - 5, y - 4, x + 12, y - 3], "#fffdd7bc");
      path([x, y, x + 5, y - 8, x + 16, y - 10, x + 10, y - 2], "#34884d");
    }
    for (const [r, color] of [[63, "#807649"], [60, "#d5e684"], [55, "#1d8087"], [52, "#57ebe5"]])
      oval(104, 160, r, r * 0.43, color);
    const f = t * 4 % 1;
    oval(103, 158, 11 + f * 20, 5 + f * 8, "#d1ffff");
    oval(103, 158, 8 + f * 20, 3 + f * 8, "#45d6df");
    local(104, 103 + Math.floor(f * f * 52), () => {
      path([0, -16, 9, 0, 8, 6, 3, 10, -5, 10, -10, 5, -10, 0], "#245682");
      path([0, -11, 7, 1, 4, 7, -5, 7, -7, 1], "#56ecff");
      box(-5, 0, 4, 4, "#ffffff");
    });
    const walk = ease(t, 0, 4.8);
    for (let i = 0; i < 12 * walk; i++) oval(195 + i * 11, 190 + i % 2 * 8, 5, 3, "#9c623c");
    gdirWalker(203 + walk * 176, 197, 2.2, 1, Math.sin(t * tau * 1.25));
    local(-158 + walk * 176, 0, () => gdirChime(t, replace));
    gdirSoundLabel(93, 138, "바람");
    gdirSoundLabel(240, 138, "발소리");
    gdirSoundLabel(387, 138, replace ? "안내음" : "물방울", replace);
    return request ? (replace ? "안내음 재생" : "안내음 누락") : "재생 중 3 / 3";
  }
];
let gdirValley;
function gdirHorizon() {
  const canvas = document.createElement("canvas");
  canvas.width = 240;
  canvas.height = 85;
  const target = c;
  bind(canvas.getContext("2d"));
  try {
    box(0, 0, 240, 85, shade(0, 57, "#349be6", "#b4fff2"));
    for (let i = 0; i < 22; i++) {
      const x = i * 67 % 257 - 22, y = 10 + i * 31 % 34;
      box(x, y, 22, 3, "#fffde4");
      box(x + 6, y - 3, 9, 4, "#fffde4");
      box(x - 4, y + 3, 35, 1, "#c3f4f1");
    }
    for (let i = 0; i < 3; i++)
      for (let x = 0; x < 240; x++) {
        const y = Math.round(49 + 9 * i + 5 * Math.sin(x / 23 - i) - 16 * Math.abs(Math.cos(x / 30 + 2 * i)) ** 3 + Math.sin(x / 3));
        box(x, y, 1, 85 - y, ["#77bdda", "#469fae", "#32866c"][i]);
        box(x, y, 1, 3, ["#98d9ec", "#63c7ba", "#68b949"][i]);
      }
    for (let x = 0; x < 240; x++) {
      const y = Math.round(66 + 3 * Math.sin(x / 28) + Math.cos(x / 3));
      box(x, y, 1, 85 - y, "#9bd951");
      box(x, y, 1, 4 + x % 3, "#d4ec69");
    }
    for (let i = 0; i < 160; i++) box(i * 41 % 240, 72 + i * 53 % 13, 3, 1, i % 5 ? "#7bc34d" : "#ffffbe");
  } finally {
    bind(target);
  }
  return canvas;
}
function gdirBeacon(t) {
  local(356, 140, () => {
    box(-15, -85, 30, 85, "#563b68");
    box(-13, -84, 20, 84, "#fff0c2");
    box(7, -84, 6, 84, "#b68c98");
    for (let y = -65; y < -10; y += 18) {
      box(-13, y, 7, 4, "#ebbd94");
      box(3, y + 6, 10, 3, "#d8a28a");
      box(-6, y, 6, 10, "#47385e");
      box(-5, y, 3, 7, "#53c9e3");
    }
    for (const y of [-85, -13]) {
      box(-21, y, 42, 14, "#57395f");
      box(-19, y + 2, 38, 8, "#fcb440");
      box(-19, y + 2, 30, 4, "#fff5a1");
    }
    box(-15, -108, 30, 24, "#58314e");
    box(-11, -106, 22, 21, "#ffe261");
    for (let i = 0; i < 12; i++) {
      box(-2 - 2 * i, -132 + i * 2, 4 + i * 4, 3, "#69284c");
      box(-i * 2, -131 + i * 2, 2 + i * 3, 2, "#ed4742");
      box(-i * 2, -131 + i * 2, 2 + i, 2, "#ff8855");
    }
    const glow = c.createRadialGradient(0, -96, 5, 0, -96, 42 + Math.sin(t * 6) * 8);
    glow.addColorStop(0, "#fffcd4");
    glow.addColorStop(0.5, "#ffdc4399");
    glow.addColorStop(1, "#ffe74500");
    box(-50, -146, 100, 100, glow);
    path([-47, -96, -5, -100, 0, -116, 5, -100, 47, -96, 5, -92, 0, -75, -5, -92], "#ffffe0");
  });
}
P.weenie = [
  3.76,
  (t, on) => {
    gdirField();
    gdirValley ??= gdirHorizon();
    c.drawImage(gdirValley, 0, 0, 480, 170);
    for (let x = 0; x < 480; x += 4) {
      const h = Math.round(6 + 4 * Math.sin(x / 21) + 3 * Math.cos(x / 5));
      box(x, 168, 4, h, x % 12 ? "#9bd951" : "#8ed44c");
    }
    if (on) gdirBeacon(t);
    const f = ease(t, 0.35, 4.8);
    const point = v => on ? [128 + 228 * v, 218 - v * 69] : [128 + 72 * Math.sin(v * 10), 218 - 23 * v];
    for (let i = 0; i < 19 * f; i++) {
      const [x, y] = point(i / 19);
      oval(x, y + i % 2 * 5, 5 - i * 0.12, 2, "#956033ac");
    }
    const [x, y] = point(f);
    gdirWalker(x, y, 2.1 - (on ? 1.27 : 0.32) * f, on || Math.cos(f * 10) >= 0 ? 1 : -1, Math.sin(13 * t));
    return on ? "탑으로 이동" : "방향 탐색";
  }
];
function gdirFrame() {
  c.save();
  c.beginPath();
  c.rect(0, 0, 480, 200);
  c.rect(300, 200, 180, 100);
  c.clip();
  gdirComic(1, 0.4);
  c.restore();
}
const gdirTeam = new Map();
function gdirPortrait(role, dark) {
  const key = role + (dark ? 3 : 0);
  if (!gdirTeam.has(key)) {
    const tile = document.createElement("canvas"), target = c;
    tile.width = 408;
    tile.height = 550;
    bind(tile.getContext("2d"));
    try {
      c.scale(2, 2);
      c.translate(102, 266);
      if (role === 1) c.scale(1.04, 0.94);
      if (role === 2) c.scale(0.82, 1.05);
      gdirFighter(role === 1 ? 0.22 : 0, 1, 0);
      if (role === 1) {
        gdirShape("M-75 -121L-68 -169L-46 -183L-15 -165L-22 -128Z", "#595182", 5);
        gdirShape("M-70 -135L-65 -164L-46 -175L-27 -165L-59 -156Z", gdirRim);
        gdirShape("M14 -130L43 -151L77 -132L75 -59L47 -27L17 -46Z", "#46486b", 5);
        gdirShape("M20 -124L44 -142L70 -128L68 -64L48 -39L23 -50Z", gdirVolt.accent, 3);
        gdirShape("M33 -113L46 -124L61 -114L56 -72L47 -58L36 -69Z", gdirInk);
      }
      if (role === 2) {
        gdirShape("M-83 -189L-37 -203L-56 -245L-19 -229L19 -205L61 -195L28 -185L-28 -182Z", "#7543a9", 4);
        gdirShape("M-44 -234L-21 -223L6 -207L-22 -211Z", "#ff86cf");
        path([-35, -200, 19, -203], gdirGold, 6);
        gdirShape("M-20 -115L-88 -61L-50 -65L-58 -44L-10 -78Z", "#f43175", 4);
      }
      if (dark) {
        c.globalCompositeOperation = "source-in";
        c.resetTransform();
        box(0, 0, tile.width, tile.height, "#0a091b");
      }
    } finally {
      bind(target);
    }
    gdirTeam.set(key, tile);
  }
  return gdirTeam.get(key);
}
export function gdirSilhouette(t, on) {
  const fade = ease(t, 1.05, 1.66) - ease(t, 3.75, 4.43);
  gdirStage();
  for (let i = 0; i < 3; i++) {
    const x = 83 + 156 * i, role = on ? [1, 2, 0][i] : 0;
    local(x, 244, () => {
      path([-60, -228, 89, -228, 60, 15, -89, 15], gdirInk);
      path([-56, -222, 84, -222, 56, 10, -84, 10], ["#69e8ff", "#fc77ac", "#edff39"][i]);
      path([-55, -222, 77, -222, -72, -84], "#ffffff49");
      for (let j = 0; j < 14; j++)
        for (let k = 0; k < 5; k++) oval(44 - j * 8, 4 - k * 8, 3 - k * 0.5, 3 - k * 0.5, "#19183c68");
      oval(-5, -1, 53, 6, "#1314329c");
      if (fade < 1) c.drawImage(gdirPortrait(role, false), -83, -213, 163, 220);
      c.globalAlpha = fade;
      if (fade > 0) c.drawImage(gdirPortrait(role, true), -83, -213, 163, 220);
    });
  }
  gdirFrame();
  return fade > 0.5 ? "윤곽만 보기" : "색상 보기";
}
export function gdirWeight(t, on) {
  const shift = ease(t, 0.62, 1.55) - ease(t, 3.05, 3.92);
  const step = ease(t, 1.62, 3), lift = Math.sin(step * Math.PI);
  const x = 236 - 46 * shift * on + 26 * ease(t, 3.05, 3.92);
  const y = 134 + shift * on * 17, floor = 244;
  const right = 267 + step * 52, left = 190;
  gdirStage();
  oval(240, floor, 118, 12, "#080820be");
  for (const foot of [left, right]) {
    const planted = foot === left ? 1 : 1 - lift;
    oval(foot, floor + 2, 30, 8, "#08f5fc");
    oval(foot, floor + 2, 27, 6, planted > 0.9 ? "#dffff9" : gdirInk);
  }
  local(x, y, () => {
    const h = floor - y;
    gdirLeg(gdirVolt, (left - x) * 0.58 - 8 + 25 * shift * on, 38, left - x, h, false);
    gdirLeg(gdirVolt, (right - x) * 0.59 + 15, 38 - lift * 35, right - x, h - lift * 43, true);
    const lean = 0.06 - 0.15 * shift * on;
    local(0, 0, () => {
      gdirArm(gdirVolt, 10, -49, 40, -21, 69, -42 + 12 * lift);
      gdirJacket(gdirVolt);
      local(6, -80, () => gdirFace(gdirVolt), -lean, 0.83);
      gdirArm(gdirVolt, -19, -53, -45, -21, -68, -8 - 19 * lift);
    }, lean);
  });
  const color = "#f7ff37";
  path([x, y, x, floor + 13], gdirInk, 6);
  c.setLineDash([7, 4]);
  path([x, y, x, floor + 13], color, 3);
  c.setLineDash([]);
  oval(x, y, 12, 12, gdirInk);
  oval(x, y, 8, 8, color);
  oval(x, y, 3, 3, gdirInk);
  path([x - 11, floor + 6, x + 11, floor + 6, x, floor + 18], color);
  path([x - 56, 270, x + 58, 266, x + 48, 295, x - 64, 295], gdirInk);
  text("무게중심", x, 282, 16, color, 850);
  gdirFrame();
  return step === 0 ? "준비" : step < 1 ? "한 발 들기" : "착지";
}
P.weight = [2.32, gdirWeight];
P.silhouette = [3.2, gdirSilhouette];
P.occlusion = [2.6, gdirOcclusion];
P.parallax = [
  3.6,
  (t, on) => {
    const distance = 300 * ease(t, 0.45, 4.4);
    box(0, 0, 480, 300, shade(0, 230, "#63509e", "#ffbc85"));
    oval(98, 73, 30, 30, "#ffe7ae");
    for (let x = 384 - distance * (on ? 0.2 : 1) - 420; x < 720; x += 420) {
      path([x - 236, 230, x - 105, 112, x - 76, 136, x, 54, x + 210, 230], "#635887");
      path([x, 54, x + 210, 230, x + 52, 230], "#473f70");
      path([x - 42, 99, x, 54, x + 54, 99, x + 9, 83, x - 4, 94, x - 16, 85], "#ffdfcb");
    }
    box(0, 216, 480, 84, "#34315d");
    for (let x = 384 - distance - 420; x < 560; x += 420) {
      box(x - 10, 160, 20, 104, gdirInk);
      for (let i = 0; i < 3; i++) {
        const w = 50 + i * 15, y = 12 + i * 46;
        path([x - w, y + 102, x, y, x + w, y + 102], gdirInk);
      }
    }
    box(0, 259, 480, 41, gdirInk);
    for (let x = 0; x < 480; x += 4) box(x, 260 - 10 * Math.abs(Math.sin((x + distance) * 0.24)), 4, 12, gdirInk);
    return "나무 " + Math.round(distance) + "px · 산 " + Math.round(distance * (on ? 0.2 : 1)) + "px";
  }
];

P.punchin = [
  2.34,
  (t, on, p) => {
    const age = t - 2.24;
    const zoom = 1 + (p.scale - 1) * ease(age, -0.06, 0.04) * (1 - ease(age, 0.15, 0.65));
    gdirStrike(ease(age, -0.55, 0), ease(age, 0, 1), ease(age, 0, 0.78) * (1 - ease(age, 0.9, 1.78)), age * 3, 1.1, 0, 0, zoom);
    return "화면 배율 " + Math.round(zoom * 100) + "%";
  }
];
P.afterimage = [
  2.5,
  (t, on) => {
    gdirField();
    const dash = clamp((t - 1.8) / 0.9);
    const draw = f => gdirWalker(65 + 350 * f, 205, 2.5, 1, Math.sin(f * tau * 3));
    if (on) {
      c.save();
      for (let i = 3; i > 0; i--) {
        const f = (Math.floor(dash * 6) - i) / 6;
        if (f < 0) continue;
        c.globalAlpha = (0.85 - i * 0.19) * (1 - ease(t, 2.7, 3.5 - i * 0.15));
        draw(f);
      }
      c.restore();
    }
    draw(dash);
    return t < 1.8 ? "대기" : t < 2.7 ? "돌진 중" : "도착";
  }
];
P.lookAhead = [
  2.4,
  (t, on) => {
    const lead = on * 96 * ease(t, 0.3, 1.4);
    const x = 240 - lead, distance = 516 - t * 100;
    local(-lead / 2, 0, gdirField);
    for (let i = 0; i < 3; i++) {
      const tip = x + distance + i * 18;
      path([tip - 11, 208, tip, 168, tip + 11, 208], gdirInk);
      path([tip - 7, 205, tip, 178, tip + 7, 205], "#ff674b");
    }
    for (let u = -(t * 100 + lead) % 64; u < 480; u += 64) {
      box(u, 208, 62, 6, "#754038");
      box(u, 208, 62, 2, "#ffc966");
    }
    gdirWalker(x, 208 - 78 * Math.sin(Math.PI * clamp((t - 4.35) / 1.65)), 2, 1, Math.sin(t * tau * 2));
    return "앞쪽 시야 " + Math.round((480 - x) / 4.8) + "%";
  }
];
P.fadeOut = [
  2.8,
  (t, on) => {
    gdirField();
    const walk = Math.min(t, 2);
    gdirWalker(96 + 100 * walk, 197, 2.2, 1, Math.sin(walk * tau * 1.5));
    const fade = on ? ease(t, 2, 4) : Number(t >= 2);
    box(0, 0, 480, 300, "rgba(0,0,0," + fade + ")");
    return t < 2 ? "이동 중" : fade === 1 ? "암전" : "어두워지는 중";
  }
];
P.landingDust = [
  2.25,
  (t, on) => {
    gdirField();
    const age = t - 2;
    gdirWalker(240, 208 - 118 * Math.sin(Math.PI * clamp(t - 1)), 2.4, 1, 0);
    if (on && age >= 0 && age < 0.8) {
      const u = age / 0.8;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 8; i++) {
          const x = 240 + side * (16 + (55 + i * 16) * (2 * u - u * u));
          const y = 210 - (12 + i % 3 * 10) * Math.sin(Math.PI * u);
          const r = (21 - i * 2) * (1 - u);
          oval(x, y, r * 1.3, r, "#b07248");
          oval(x, y - 3, r * 1.2, r * 0.8, "#ffda95");
        }
      }
    }
    return t < 1 ? "점프 준비" : age < 0 ? "공중" : "착지";
  }
];
