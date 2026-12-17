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
const gdirBlue = {
  cloth: "#f1faff",
  fold: "#88b4da",
  dark: "#384b86",
  skin: "#ffba89",
  shadow: "#c36a50",
  hair: "#282039",
  shine: "#584469",
  belt: "#e94325"
};
const gdirRed = {
  cloth: "#ff6845",
  fold: "#be3341",
  dark: "#652745",
  skin: "#df8758",
  shadow: "#944138",
  hair: "#24182c",
  shine: "#63354b",
  belt: "#ffc04a"
};
function gdirFace(suit, hurt) {
  const { skin, shadow, hair, shine } = suit;
  gdirShape("M-11-5L-14 15L-2 24L8 11L8 2Z", shadow, 3);
  gdirShape("M-13-6Q-14-21 4-19Q18-19 18-6L17-2L21 4L18 5L16 13Q14 17 10 16L-1 11L-10 2Z", skin, 2.5);
  gdirShape("M-10-6L17-10L17-5L9-6L3 3L1 8L9 15L-1 11L-11 1Z", shadow);
  if (suit === gdirBlue) {
    gdirShape(
      "M-12 9L-19 4L-16 2L-23-5L-19-6L-25-15L-15-14L-19-23L-6-20L-3-26L4-22Q18-24 24-15L18-16L21-10L13-13L7-6L6-13L-2-4L-4 3L-8 1Z",
      hair,
      3
    );
    gdirShape("M-22-14L-12-13L-16-21L-6-18L-3-23L5-20L-2-19L-8-15L-12-17L-10-11Z", gdirRim);
    gdirShape("M-13-11L0-18L13-18L2-15L-7-8L-6-12Z", shine);
    gdirShape("M-16-5L-31-8L-53-2L-38-2L-25-4L-14 0Z", gdirFire, 1.8);
    gdirShape("M-16-5Q-29-3-39 11L-30 8L-14-1Z", "#dd3f26", 1.8);
    gdirShape("M-18-7L-2-9L-5-5L-17-2Z", gdirFire);
  } else {
    gdirShape("M-12 8Q-25 3-20-9Q-26-18-15-21Q-11-30-2-25Q5-30 11-23Q22-25 21-15Q26-7 16-9L10-12L2-9L-4 2Z", hair, 3);
    gdirShape("M-18-10Q-24-17-13-19Q-11-26-3-23Q1-27 7-22L-1-20L-6-16L-11-18Z", shine);
    gdirShape("M-18-10Q-24-17-13-19Q-11-26-3-23L-11-20L-12-17Z", gdirRim);
    gdirShape("M1 6L9 11L16 10L16 14Q14 19 8 16L1 11Z", hair);
  }
  gdirShape("M-3 1Q-8-7-10-2Q-11 4-4 6", skin, 1.6);
  path([-8, -1, -5, 1, -6, 3], shadow, 1.35);
  if (hurt > 0.18) path([8, -3, 15, 0, 8, 1], gdirInk, 1.8);
  else {
    gdirShape("M7-3L16-2L14 1L10 1Z", "#fff9df");
    oval(14, -1, 1.5, 2.1, gdirInk);
  }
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
  const base = front ? "#20203e" : "#171a34",
    hi = front ? "#494575" : "#34345d";
  gdirLimb(0, 0, kneeX, kneeY, 29, base, hi, gdirRim);
  gdirLimb(kneeX, kneeY, footX, footY - 11, 22, base, hi, gdirRim);
  local(footX, footY, () => {
    gdirShape("M-10-16L6-16L11-10Q23-8 22-2L18 0H-12L-13-6Z", suit.dark, 3);
    gdirShape("M-9-14L6-14L8-10L-6-7Z", suit.cloth);
    path([-11, -3, 19, -3], suit.belt, 3);
    path([4, -10, 11, -7], gdirRim, 2);
  });
}
function gdirArm(suit, sx, sy, ex, ey, fx, fy) {
  gdirLimb(sx, sy, ex, ey, 21, suit.dark, suit.fold, gdirRim);
  gdirLimb(ex, ey, fx, fy, 15, suit.shadow, suit.skin, null);
  local(
    fx,
    fy,
    () => {
      gdirShape("M-14-7L-2-7L0 7L-13 7Z", "#f6eee3", 2.2);
      path([-10, -6, -8, 6, -5, -6], "#7395b9", 1.5);
      gdirShape("M-4-7Q1-13 10-10L14-6L13 3L9 7L1 8L-5 4Z", suit.skin, 2.6);
      gdirShape("M-3 0L11 0L9 5L1 7L-3 4Z", suit.shadow);
      path([11, 0, 4, -1, 0, 2], gdirInk, 1.6);
      path([0, -8, 7, -9], "#ffdf9b", 2);
    },
    Math.atan2(fy - ey, fx - ex)
  );
}
function gdirFighter(x, y, suit, reach, hurt, crouch = 0, stretch = 1, airborne = 0) {
  const rival = suit === gdirRed;
  const hip = 88 - 38 * crouch - 8 * airborne;
  const lean = 0.12 + 0.37 * reach - 0.93 * hurt + 0.49 * crouch;
  local(x, y, () => {
    c.scale((rival ? -1 : 1) / Math.sqrt(stretch), stretch);
    c.translate(0, -hip);
    gdirLeg(
      suit,
      -26 - 14 * reach - 20 * crouch,
      35 - 11 * crouch,
      -45 - 31 * reach - 18 * crouch,
      hip - 18 * airborne,
      false
    );
    gdirLeg(
      suit,
      32 + 11 * reach + 20 * crouch,
      32 - 18 * crouch - 20 * airborne,
      31 + 19 * reach + 12 * crouch,
      hip - 7 * airborne,
      true
    );
    const sx = 54 * Math.sin(lean),
      sy = -54 * Math.cos(lean);
    gdirArm(suit, sx + 4, sy + 4, sx + 19 - 17 * reach, sy + 30, sx + 39 - 14 * reach, sy + 1 + 7 * reach);
    local(
      0,
      0,
      () => {
        gdirShape("M-19-59Q-2-72 17-57L26-35L19-14L24 4L-1 10L-26 3L-21-17L-29-40Z", suit.fold, 3.5);
        gdirShape("M-19-54L6-60L17-55L23-34L13-20L20-27L15-13L-11-10L0-19L-20-16L-24-39Z", suit.cloth);
        gdirShape("M-21-53L-11-37L6-31L-7-23L8-26L-12-13L-23-17L-24-39Z", suit.fold);
        gdirShape("M-20-56L-7-67L17-59L6-30Z", suit.dark, 2.4);
        gdirShape("M-8-61L12-58L6-43Z", suit.skin);
        gdirShape("M13-61L20-55L-8-9L-14-12Z", suit.fold, 2);
        gdirShape("M-23-60L-12-64L-5-56L-23-39L-30-43Z", suit.cloth, 2.5);
        gdirShape("M-21-12L19-13L20-4L-22-3Z", gdirInk, 2);
        path([-20, -9, 18, -10], suit.belt, 3);
        gdirShape("M-11-10L-37-6L-60 7L-44 5L-26 0L-10-3Z", suit.belt, 2);
        gdirShape("M-9-7L-14 8L-34 24L-26 24L-6 12L-3-7Z", suit.belt, 2);
        local(6, -80, () => gdirFace(suit, hurt), -lean * 0.62 - 0.38 * hurt);
      },
      lean
    );
    gdirArm(
      suit,
      sx - 7,
      sy,
      sx - 22 + 57 * reach - 13 * hurt,
      sy + 31 - 30 * reach,
      sx + 9 + 64 * reach - 31 * hurt,
      sy + 9 - 12 * reach + 39 * hurt
    );
  });
}
function gdirSparks(x, y, age, size) {
  if (age < 0 || age >= 1) return;
  local(
    x,
    y,
    () => {
      for (let i = 0; i < 19; i++) {
        const r = 38 + ((i * 41) % 73),
          start = r * age;
        local(
          0,
          0,
          () => {
            path([start, -6 * (1 - age), r, 0, start, 7 * (1 - age)], i % 2 ? gdirFire : gdirGold);
            path([start, -2, start + (r - start) * 0.86, 0, start, 2], "#fff4ba");
          },
          i * 2.4
        );
      }
      star(0, 0, 49 * (1 - age), "#fffee0", 7);
    },
    0,
    size
  );
}
function gdirStrike(advance, retreat, flight, sparks, size) {
  const x = 111 + 49 * advance + 12 * retreat;
  const opponent = 292 + 60 * flight;
  gdirStage();
  oval(x, 245, 82, 7, "#0c0926ab");
  oval(opponent, 245, 63, 7, "#0c0926ab");
  gdirFighter(opponent, 246, gdirRed, 0, Math.min(1, flight * 1.8 + 0.12 * advance));
  gdirFighter(x, 246, gdirBlue, advance - retreat * 0.89, 0);
  gdirSparks(271, 108, sparks, size * 0.56);
}
P.hitstop = [
  2.69,
  (t, on, p) => {
    const f = Math.floor((t - 2.24) * 9 + 0.0001);
    const frame = f < 0 ? f : Math.max(0, f - p.hitstop);
    gdirStrike(ease(frame, -5, 0), ease(frame, 0, 9), ease(frame, 0, 7) * (1 - ease(frame, 8, 16)), frame / 4, 1.1);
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
    local(
      240 + shake * 67 * Math.sin(64 * age),
      150 + shake * 44 * Math.sin(54 * age),
      () => {
        c.translate(-240, -150);
        gdirStrike(
          jab,
          0,
          (strong ? 0.65 : 0.21) * Math.sin(Math.PI * clamp(age / 0.64)),
          age / 0.46,
          strong ? 1.2 : 0.52
        );
      },
      shake * 0.23 * Math.sin(67 * age)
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
    local(240, y, () => gdirFighter(0, 0, gdirBlue, 0, 0, crouch, stretch, jump), 0, 0.91);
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
