import {
  c,
  ink,
  paper,
  orange,
  light,
  muted,
  panel,
  grey,
  tau,
  clamp,
  mix,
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
  check,
  cross,
  gem,
  burst
} from "../illustrations.js";

export const P = {};

export function landscape(scroll = 0) {
  box(-30, -30, 540, 360, shade(0, 255, "#283333", "#a2a896"));
  oval(363, 75, 40, 40, "#f8ecd5bb");
  for (let k = 0; k < 2; k++) {
    const s = (scroll * (k + 1) * 0.23) % 150;
    for (let i = -2; i < 6; i++) {
      const x = i * 150 - s,
        y = 84 + k * 54 + (i % 2) * 15;
      path([x - 110, 280, x + 32, y, x + 202, 280], k ? "#414e49" : "#69766e");
      path([x + 32, y, x + 60, y + 117, x + 202, 280], k ? "#394640" : "#5b6961");
    }
  }
  box(-40, 225, 560, 120, "#26302d");
}
export function ledge(x, y, w) {
  box(x, y, w, 300, "#222927");
  box(x, y, w, 8, "#c3c8b4");
  box(x, y + 8, w, 9, "#59635a");
  for (let i = 8; i < w - 10; i += 27) box(x + i, y + 24, 8, 6, "#414c45");
}
export function bot(x, y, run = 0, spin = 0, scale = 1, accent = orange) {
  local(
    x,
    y,
    () => {
      for (const d of [-1, 1]) {
        const a = run * d;
        path([d * 8, -17, d * 9 + a * 10, -5 - Math.max(0, a * 6), d * 9 + a * 10 + 5, -5 - Math.max(0, a * 6)], ink, 10);
        path([d * 8, -17, d * 9 + a * 10, -5 - Math.max(0, a * 6), d * 9 + a * 10 + 5, -5 - Math.max(0, a * 6)], paper, 6);
      }
      box(-15, -37, 30, 22, ink, 7);
      box(-12, -35, 24, 18, accent, 5);
      box(-22, -60, 44, 30, ink, 10);
      box(-20, -58, 40, 25, paper, 8);
      box(-11, -53, 29, 15, ink, 5);
      box(-2, -49, 4, 7, accent);
      box(9, -49, 4, 7, accent);
      for (const d of [-1, 1]) oval(d * 15 - run * 7, -24 + d * 4, 6, 6, paper);
    },
    spin,
    scale
  );
}
export function chest(x, y, level = 1) {
  local(x, y, () => {
    box(-28, -36, 56, 36, ink, 5);
    box(-25, -33, 50, 30, level > 1 ? orange : muted, 4);
    box(-25, -21, 50, 5, ink);
    box(-6, -24, 12, 14, paper, 2);
    box(-2, -20, 4, 6, ink);
    if (level >= 3) {
      gem(0, -50, 13);
      star(-29, -49, 8, paper);
      star(27, -38, 6, paper);
    }
  });
}
function gdTrail(f, point, color = gdSea) {
  const points = [];
  for (let i = 0; i < 40 * f; i++) points.push(...point(i / 40));
  c.setLineDash([7, 5]);
  path([...points, ...point(f)], color, 3);
  c.setLineDash([]);
}
function gdMiss(x, y) {
  for (const d of [-1, 1]) path([x - 10, y - d * 10, x + 10, y + d * 10], gdRed, 4);
}
P.jump = [
  3.33,
  (t, on, p) => {
    const run = clamp(t / 1.4), late = clamp((t - 1.4) / 0.65), q = clamp((t - 2.05) / 1.85);
    const jump = p.grace >= 5;
    const flight = (u) => jump ? [198 + 177 * u, 163 - 360 * u * (1 - u) - 8 * u] : [198 + 68 * u, 163 + 175 * u * u];
    gdPlan();
    gdWall(35, 173, 113, 23);
    gdWall(335, 173, 110, 23);
    gdRoute(38, 145, 140);
    if (p.grace) {
      box(148, 170, p.grace * 10, 8, "#107e8444");
      for (let i = 0; i <= p.grace; i++) box(148 + i * 10, 169, 2, 11, gdSea);
      gdNote(p.grace + " F", 186, 208, gdSea);
    }
    if (t >= 2.05) {
      path([94, 65, 165, 65, 198, 103, 198, 152], gdInk, 1.5);
      gdNote("점프 +5 F", 96, 49);
      oval(198, 163, 5, 5, gdInk);
      gdTrail(q, flight, jump ? gdSea : gdRed);
    }
    const [x, y] = t < 2.05 ? [52 + run * 96 + late * 50, 155 + late * late * 8] : flight(q);
    gdPawn(x, y, false, 1, !jump ? q * 1.5 : 0);
    if (!jump && q > 0.81) gdMiss(244, 230);
    const label = t < 1.4 ? "달리기" : t < 2.05 ? "발판 이탈" : jump ? "점프 허용" : "입력 무시";
    gdNote(label, 103, 267, t < 2.05 ? gdInk : jump ? gdSea : gdRed);
    return label;
  }
];
P.nudge = [
  2.85,
  (t, on, p) => {
    const up = ease(t, 0.45, 1.9), shift = ease(t, 1.9, 2.11), after = ease(t, 2.11, 3.4);
    const clear = p.nudge >= 2;
    gdPlan();
    gdWall(39, 99, 184, 25);
    gdWall(297, 99, 144, 25);
    gdWall(39, 239, 402, 11);
    const x = 235 + (clear ? 16 * shift : 0), y = 222 - 47 * up + (clear ? -108 : 47) * after;
    gdTrail(up, (a) => [235, 223 - 47 * a]);
    if (clear && shift > 0) gdTrail(after, (a) => [251, 175 - 108 * a]);
    if (t >= 1.9) {
      ring(223, 129, 14, gdRed, 2);
      path([209, 137, 161, 171, 95, 171], gdInk, 1.6);
      gdNote("2 px", 118, 155, gdRed);
      if (clear) gdRoute(231, 141, 263);
      else if (after > 0.56) gdMiss(235, 141);
    }
    gdPawn(x, y, false, 1, !clear ? -0.4 * after : 0);
    const label = t < 1.9 ? "점프" : clear ? "옆으로 밀어 통과" : "모서리에 충돌";
    gdNote(label, 240, 276, t < 1.9 ? gdInk : clear ? gdSea : gdRed);
    return label;
  }
];
P.strafe = [
  3.98,
  (t, on) => {
    const q = clamp((t - 0.83) / 3.05), speed = 12 + Math.round(on * q * 4);
    const flight = (u) => [258 - on * 163 * u * u, 206 - 127 * u];
    const [x, y] = flight(q);
    gdPlan();
    gdWall(186, 222, 144, 17);
    gdWall(39, 95, 114, 17);
    gdWall(39, 39, 10, 55);
    gdWall(143, 39, 10, 55);
    ring(95, 76, 30, "#107e8477", 2);
    gdNote("착지점", 95, 143);
    gdRoute(428, 111, 322, q > 0 ? gdSea : gdInk);
    gdNote("왼쪽 입력", 374, 83);
    gdTrail(q, flight);
    if (q === 1 && !on) gdMiss(x, y);
    else gdPawn(x, y + 14, false, 0.91 + 0.35 * Math.sin(q * Math.PI), -on * q * 0.26);
    gdNote(speed + " m/s", 240, 269, speed > 12 ? gdSea : gdInk);
    return !q ? "도약" : q < 1 ? "공중 이동" : on ? "착지" : "발판 이탈";
  }
];
export function gdHall() {
  gdPlan();
  for (const y of [40, 225]) gdWall(34, y, 412, 13);
}
P.momentum = [
  3.42,
  (t, on) => {
    const stages = [0, 1.35, 2.28, 3.38, 5];
    const stage = stages.slice(1, 4).filter((at) => t >= at).length;
    const distance = (time) => {
      let x = 61;
      for (let i = 0; i < 4; i++) {
        const duration = stages[i + 1] - stages[i],
          u = clamp((time - stages[i]) / duration);
        x += 72 * duration * u * (!i ? 1 : on ? 1.25 : u / 2);
      }
      return Math.min(x, 421);
    };
    const x = distance(t),
      u = (t - stages[stage]) / (stages[stage + 1] - stages[stage]),
      speed = !stage ? 10 : on ? 12.5 : 10 * u,
      jump = stage === 2 ? Math.sin(Math.PI * u) : 0;
    gdHall();
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 15; j++) box(411 + i * 11, 59 + j * 11, 11, 11, (i + j) % 2 ? gdPaper : gdInk);
    path([42, 156, 411, 156], "#53778666", 2);
    for (let i = 0; i < t * 5; i++) oval(distance(i / 5), 156, 3.5, 3.5, gdSea);
    for (const at of stages.slice(1, 4)) {
      if (at > t) break;
      const mark = distance(at);
      path([mark, 170, mark, 191], gdInk, 1.5);
      ring(mark, 156, 7, gdInk, 2);
      path([mark - 7, 198, mark, 191, mark + 7, 198], gdInk, 2);
    }
    if (x < 362 && speed > 2) gdRoute(x + 23, 156, Math.min(410, x + 38 + speed * 3));
    if (speed > 9 && x > 114)
      for (const dy of [-9, 0, 9]) path([x - 71 + dy, 137 + dy - jump * 37, x - 29, 137 + dy - jump * 37], gdSea, 2);
    oval(x, 169, 21, 6, "#233f5926");
    gdPawn(x, 165 - 37 * jump, false, 1, stage === 1 ? 0.83 : 0);
    const action = ["달리기", "슬라이드", "점프", "착지"][stage];
    gdNote(action, 154, 268);
    gdNote(x === 421 ? "도착" : speed.toFixed(1) + " m/s", 306, 268, speed < 5 ? gdRed : gdSea);
    return x === 421 ? "도착" : action;
  }
];
P.burden = [
  4.35,
  (t, on, p) => {
    const n = Math.min(3, Math.floor(t / 0.8)), kg = 20 + 20 * n;
    const speed = on && kg > 60 ? p.cap : 1;
    const x = Math.min(424, 52 + 80 * (Math.min(t, 2.4) + Math.max(0, t - 2.4) * speed));
    gdPlan();
    for (const y of [86, 218]) gdWall(34, y, 412, 13);
    for (let i = 0; i < 10; i++) box(422, 104 + i * 11, 11, 11, i % 2 ? gdInk : gdPaper);
    gdRoute(37, 160, 419, "#53778677");
    if (x > 74) gdRoute(37, 160, x - 12);
    for (let i = 0; i < 3; i++) {
      const picked = i < n, u = picked ? x - 39 : 116 + i * 64, v = picked ? 174 - i * 17 : 160;
      box(u - 14, v - 10, 28, 19, gdInk, 3);
      box(u - 12, v - 8, 24, 14, gdRed, 2);
      for (const dx of [-8, 5]) box(u + dx, v - 8, 3, 14, "#ffbc66");
    }
    gdPawn(x, 174, false, 1, speed < 1 ? 0.25 : 0);
    gdNote(kg + (on ? " / 60" : "") + " kg", 240, 55, speed < 1 ? gdRed : gdInk);
    gdNote(8 * speed + " m/s", 240, 267, speed < 1 ? gdRed : gdSea);
    return speed < 1 ? "한도 초과" : n < 3 ? "짐 줍기" : "속도 유지";
  }
];
P.invisible = [
  1.5,
  (t, on) => {
    landscape();
    ledge(0, 231, 158);
    ledge(158, 185, 117);
    ledge(349, 185, 140);
    const x = 43 + 94 * Math.max(0, t - (on ? 0 : 1.85));
    const q = clamp((x - 113) / 97),
      v = clamp((x - 242) / 142);
    bot(x, 231 - 46 * q - 76 * 4 * q * (1 - q) - 82 * 4 * v * (1 - v), Math.sin(t * 14));
    if (!on && t < 1.85) {
      box(62, 39, 356, 132, ink, 14);
      text("장애물 넘기", 240, 77, 25, paper);
      pill("SPACE", 160, 125, ink, orange);
      text("점프하세요", 301, 125, 22, paper);
    }
    if (on) {
      gem(162, 61);
      gem(314, 56);
    }
    return x < 113 ? (on ? "낮은 턱" : "설명 창") : x < 242 ? "첫 점프" : "응용";
  }
];
function gdExit(open) {
  for (const y of [60, 178]) gdWall(425, y, 20, 44);
  if (open) {
    box(425, 113, 20, 62, "#107e8433");
    gdRoute(393, 144, 453);
  } else {
    box(425, 111, 20, 66, gdInk);
    for (let i = 0; i < 5; i++) box(428, 114 + i * 13, 14, 8, gdRed);
  }
}
export function sightline(t, on) {
  gdHall();
  gdExit(true);
  const gap = on ? 144 : 92,
    x = 58 + 40 * ease(t, 0.4, 1.7),
    end = on ? 425 : 229,
    spread = (end - x) * 0.09;
  path([x, 144, end, 144 - spread, end, 144 + spread], on ? "#107e843b" : "#e2543638");
  for (const dy of [-spread, spread]) path([x, 144, end, 144 + dy], on ? gdSea : gdRed, 1.5);
  gdWall(230, 59, 20, gap - 83);
  gdWall(230, gap + 24, 20, 197 - gap);
  gdRoute(x + 19, 144, on ? 386 : 222, on ? gdSea : gdRed);
  if (!on) {
    oval(229, 144, 13, 13, gdPaper);
    for (const d of [-1, 1]) path([221, 144 - d * 8, 237, 144 + d * 8], gdRed, 4);
  }
  gdPawn(x, 159);
  gdNote("출구", 389, 93);
  gdNote(on ? "출구까지 보임" : "시야 차단", 240, 268, on ? gdSea : gdRed);
  return on ? "시야 확보" : "가림";
}
P.softlock = [
  4.32,
  (t, on) => {
    const push = ease(t, 0.5, 1.82),
      fall = ease(t, 1.82, 2.52),
      reset = on && t >= 2.83,
      retry = reset ? ease(t, 3.4, 4.24) : 0,
      solved = retry === 1;
    gdHall();
    gdExit(solved);
    box(225, 132, 76, 68, gdInk, 8);
    box(231, 142, 64, 52, "#112739", 5);
    for (const x of [235, 255, 275]) path([x, 154, x + 7, 163, x + 14, 154], "#547188", 3);
    box(114, 68, 52, 50, gdInk, 6);
    box(117, 71, 46, 44, solved ? gdSea : gdPaper, 4);
    ring(140, 93, 16, gdSea, 4);
    c.setLineDash([5, 4]);
    path([166, 93, 365, 93, 365, 144, 420, 144], solved ? gdSea : "#53778688", 2.5);
    c.setLineDash([]);
    if (reset) gdRoute(223, 166, 166);
    else gdRoute(147, 166, 218, gdRed);
    const x = reset ? 140 : 140 + 123 * push,
      size = reset ? ease(t, 2.83, 3.13) : 1 - fall;
    if (size > 0) local(x, 166 - retry * 73, () => {
      box(-21, -21, 42, 44, gdInk, 4);
      box(-18, -18, 36, 35, "#ffb15c", 2);
      for (const d of [-1, 1]) path([-14, 14 * d, 14, -14 * d], "#ac502d", 5);
      box(-18, -18, 36, 4, gdPaper);
    }, 0, size);
    gdPawn(reset ? 140 : 86 + 123 * push, reset ? 217 - 65 * retry : 179, false, 0.86);
    const status = solved ? "발판 작동 · 문 열림" : reset ? "상자 복구" : fall === 1 ? "상자 소실 · 문 잠김" : "상자 밀기";
    gdNote(status, 240, 268, solved ? gdSea : !reset && fall === 1 ? gdRed : gdInk);
    return solved ? "해결" : reset ? "재시도" : fall === 1 ? "진행 불가" : "밀기";
  }
];
P.deadzone = [
  3.65,
  (t, on, p) => {
    const release = ease(t, 0.54, 1.3);
    const input = mix(0.78, p.rest, release),
      v = clamp((input - (p.zone || 0)) / (1 - (p.zone || 0)));
    landscape();
    ledge(0, 239, 480);
    const x = 178 + Math.min(1.3, t) * 65 + (on ? 0 : Math.max(t - 1.3, 0) * 39);
    box(262, 187, 2, 52, light);
    bot(x, 239, v ? Math.sin(t * 9) : 0);
    oval(98, 113, 77, 77, ink);
    ring(98, 113, 61, grey, 2);
    if (on) ring(98, 113, 18, orange, 4);
    oval(98 + input * 80, 113, 12, 12, paper);
    pill("입력 " + Math.round(input * 100) + "%", 291, 56);
    pill("출력 " + Math.round(v * 100) + "%", 291, 103, ink, orange);
    return release < 1 ? "조작 중" : on ? "정지" : "표류";
  }
];
P.buffer = [
  3.2,
  (t, on, p) => {
    const f = Math.min(p.frames, Math.floor(t * 5)),
      pressed = f >= p.press,
      ready = f >= p.lock;
    const queued = on && pressed && !ready;
    const second = ready && on;
    landscape();
    ledge(0, 189, 480);
    const a = ease(f, 0, 6),
      b = second ? ease(f, 12, 16) : 0;
    bot(97 + 107 * a + 110 * b, 189, Math.sin(f), ready ? b * 0.4 : (1 - a) * 0.4, 1.28);
    if (pressed) pill(queued ? "입력 보관" : second ? "연속 동작" : "입력 소멸", 244, 50, ink, orange);
    for (let i = 0; i < p.frames; i++) {
      box(30 + i * 21, 223, 18, 20, i < p.lock ? grey : panel, 2);
      if (i === p.press || (i === p.lock && on)) box(30 + i * 21, 223, 18, 20, orange, 2);
    }
    box(29 + Math.min(19, f) * 21, 217, 3, 33, paper);
    text("8 F 입력", 157, 272, 20, light);
    text("12 F 실행 가능", 346, 272, 20, paper);
    return !ready ? "동작 중" : second ? "즉시 실행" : "대기";
  }
];

function health(value, x = 35, y = 34) {
  box(x - 10, y - 15, 183, 44, ink, 8);
  meter(x, y, 102, value / 100, orange, 14, grey);
  text(value, x + 137, y + 8, 21, paper);
}
function hazard(t, on, roll, p) {
  const impact = roll ? p.hit * 5 : 2.5,
    hit = t >= impact,
    safe = roll && on && t >= p.band[0] * 5 && t <= p.band[1] * 5,
    evaded = roll && on && p.hit >= p.band[0] && p.hit <= p.band[1],
    hp = !hit || evaded ? 100 : roll ? 65 : on ? 1 : 0;
  gdHall();
  const q = roll ? ease(t, p.act * 5, 2 * impact - p.act * 5) : 0,
    x = roll ? 94 + 292 * q : 240,
    strike = ease(t, 1.93, impact) - ease(t, impact + 0.15, 3.17);
  if (roll) {
    gdRoute(60, 142, 419);
    const a = 240 + (impact - t) * 122;
    if (a >= 40 && a <= 425) {
      path([a, 142, a + 51, 130, a + 38, 142, a + 51, 154], gdRed);
      oval(a, 142, 16, 16, gdInk);
      oval(a, 142, 13, 13, gdRed);
      oval(a - 4, 137, 5, 4, "#ffba65");
    }
    if (safe) {
      oval(x, 142, 40, 40, "#66d6c766");
      ring(x, 142, 40, gdSea, 4);
    }
    local(x, 142, () => gdPawn(0, 16), tau * q);
    for (let i = 0; i < 25; i++) {
      const covered = on && (i + 0.5) / 25 >= p.band[0] && (i + 0.5) / 25 <= p.band[1];
      box(65 + 14 * i, 201, 12, 12, covered ? gdSea : "#9cafb0", 1);
    }
    path([240, 198, 233, 188, 247, 188], gdRed);
    box(238 + (t - 2.5) * 70, 197, 4, 20, gdInk);
  } else {
    for (const r of [38, 62]) ring(240, 152, r, "#385f7644", 1.5);
    gdPawn(240, 106 + 29 * strike, true, 1);
    gdPawn(240, 190, false, 1, !hp ? -1.45 : hit ? -0.16 : 0);
    if (hit) gdNote("−120", 337, 146, gdRed);
  }
  if (hit && t < impact + 0.45 && !evaded) {
    const radius = 37 + 60 * (t - impact);
    for (let i = 0; i < 10; i++) local(240, 145, () => path([0, radius - 9, 0, radius], gdRed, 3), i * tau / 10);
  }
  const result = !hit ? (safe ? "무적 구간" : roll ? "회피" : "강공격") : evaded ? "피해 없음" : roll ? "피격" : hp ? "생존" : "탈락";
  gdNote("HP  " + hp, 157, 268, hit && !on ? gdRed : gdInk);
  gdNote(result, 314, 268, hit ? (on ? gdSea : gdRed) : gdInk);
  return result;
}
P.window = [2.68, (t, on, p) => hazard(t, on, true, p)];
P.oneshot = [3.44, (t, on, p) => hazard(t, on, false, p)];
export const gdInk = "#233f59",
  gdPaper = "#fff9e5",
  gdRed = "#e25436",
  gdSea = "#107e84";
let gdSheet;
export function gdPlan() {
  if (!gdSheet) {
    gdSheet = document.createElement("canvas");
    gdSheet.width = 960;
    gdSheet.height = 600;
    const ctx = gdSheet.getContext("2d");
    ctx.fillStyle = "#f5eed7";
    ctx.fillRect(0, 0, 960, 600);
    let seed = 27;
    for (let i = 0; i < 48000; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      ctx.fillStyle = i % 2 ? "#6c552815" : "#ffffff6a";
      ctx.fillRect(seed % 960, (seed >>> 12) % 600, 3, 1);
    }
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = i % 5 ? "#477e9228" : "#477e9244";
      ctx.fillRect(i * 40, 0, 1, 600);
      ctx.fillRect(0, i * 40, 960, 1);
    }
  }
  c.drawImage(gdSheet, 0, 0, 480, 300);
  for (const x of [20, 460])
    for (const y of [20, 280]) {
      path([x - 9, y, x + 9, y], gdInk, 1.2);
      path([x, y - 9, x, y + 9], gdInk, 1.2);
      ring(x, y, 5, gdInk, 1);
    }
  for (let x = 40; x <= 440; x += 10) box(x, 18, 1, x % 50 ? 3 : 7, "#486a7f99");
  c.lineJoin = "round";
}
export function gdWall(x, y, w, h) {
  box(x + 5, y + 9, w, h, "#23476630");
  box(x - 1.5, y - 1.5, w + 3, h + 8, gdInk);
  box(x, y, w, h, "#a3b9bb");
  for (let i = 0; i < w + h; i += 7) {
    path([x + Math.max(0, i - h), y + Math.min(i, h), x + Math.min(i, w), y + Math.max(0, i - w)], "#527183", 1.2);
  }
  box(x, y, w, 2, "#e8f2e9");
  for (let i = 16; i < w; i += 40) box(x + i, y + h + 1, 3, 3, "#a3b9bb");
}
export function gdPawn(x, y, red = false, size = 1, tilt = 0) {
  const base = red ? "#ae342b" : "#085669",
    mid = red ? gdRed : gdSea,
    top = red ? "#ff9163" : "#54cbbf";
  local(
    x,
    y,
    () => {
      oval(8, 6, 29, 12, "#233f5933");
      oval(0, 0, 25, 13, gdInk);
      oval(0, -3, 23, 11, gdPaper);
      oval(0, -4, 20, 9, base);
      path([-20, -5, -9, -23, 9, -23, 20, -5], gdInk);
      path([-17, -5, -7, -23, 7, -23, 17, -5], mid);
      oval(0, -6, 17, 6, mid);
      path([-14, -6, -7, -18, -3, -16, -8, -4], top);
      oval(0, -28, 18, 18, gdInk);
      oval(0, -28, 15.5, 15.5, base);
      oval(-1, -30, 14, 13, mid);
      oval(-5, -34, 8, 7, top);
      oval(-8, -36, 3, 2.5, gdPaper);
      path([0, -29, 8, -26, 0, -23], gdPaper, 2.6);
    },
    tilt,
    size
  );
}
export function gdRoute(x, y, end, color = gdSea) {
  const d = Math.sign(end - x);
  c.setLineDash([7, 5]);
  path([x, y, end - 8 * d, y], color, 3);
  c.setLineDash([]);
  path([end, y, end - 15 * d, y - 8, end - 12 * d, y, end - 15 * d, y + 8], color);
}
export function gdNote(label, x, y, color = gdInk) {
  text(label, x, y, 18, color, 750);
}
P.telegraph = [
  2.42,
  (t, on) => {
    const elapsed = t - 2.6,
      warn = on && t >= 2 && elapsed < 0,
      hit = elapsed >= 0;
    const dodge = on ? ease(t, 2.12, 2.6) : 0;
    gdPlan();
    for (const x of [40, 340]) for (const y of [40, 220]) gdWall(x, y, 100, 20);
    for (const x of [40, 420]) for (const y of [62, 180]) gdWall(x, y, 20, 37);
    for (const r of [47, 80]) ring(240, 150, r, "#385f7644", 1.5);
    for (const x of [152, 328]) path([x, 150, x + (x < 240 ? 16 : -16), 150], gdInk, 2);
    if (warn || (hit && elapsed < 0.54)) {
      oval(240, 150, 80, 80, hit ? "#e8593288" : "#f77b4e47");
      ring(240, 150, 80, gdRed, 3);
      ring(240, 150, 72, gdRed, 6, warn ? clamp((t - 2) / 0.6) : 1);
      for (let i = 0; i < 8; i++) local(240, 150, () => path([-6, -63, 0, -54, 6, -63], gdRed), (i * tau) / 8);
      if (warn) {
        if (dodge > 0.27) text("!", 240, 150, 38, gdRed, 900);
        gdRoute(259, 150, 396);
      } else star(240, 150, 55, gdRed, 9);
    }
    gdPawn(240, 81 + 26 * (ease(t, 2.53, 2.6) - ease(t, 2.66, 2.97)), true, 1.12);
    gdPawn(240 + 131 * dodge, 164 - 16 * Math.sin(dodge * Math.PI), false, 1, hit && !on ? -1.14 : 0);
    gdNote(
      hit ? (on ? "회피 성공" : "피해 −35") : warn ? "공격 범위" : "대기",
      240,
      269,
      (hit && !on) || warn ? gdRed : gdInk
    );
    return hit ? (on ? "피해 없음" : "피격") : warn ? "경고" : "접근";
  }
];
const guxDark = "#0c1c2b", guxWhite = "#f7fff9", guxMint = "#66ffdf", guxRed = "#ff5437";
let guxVista;

function guxCanyon() {
  if (!guxVista) {
    const sky = shade(0, 200, "#327391", "#ffd699");
    sky.addColorStop(0.55, "#b8dfd7");
    box(0, 0, 480, 300, sky);
    const glow = c.createRadialGradient(324, 86, 21, 324, 86, 154);
    glow.addColorStop(0, "#ffe8afdd");
    glow.addColorStop(1, "#ffe2a400");
    box(0, 0, 480, 220, glow);
    oval(324, 86, 27, 27, "#fffad6");
    for (let i = 1; i < 22; i++) {
      const x = (i * 109) % 480, y = 40 + 44 * Math.sin(i * 6.8);
      path([x - 64, y + 4, x, y, x + 14, y + 2, x + 60, y + 3], "#fff4cf51");
    }
    path([0, 130, 60, 59, 87, 88, 107, 81, 183, 123, 228, 104, 246, 106, 292, 141, 355, 105, 387, 88, 480, 134, 480, 225, 0, 225], "#879fa1");
    for (const [x, y, w, side] of [[187, 96, 31, 1], [340, 118, 29, -1], [128, 62, 54, 1], [382, 77, 48, -1], [17, 37, 89, 1], [491, 31, 61, -1]]) {
      local(x, y, () => {
        c.scale(side * w / 50, 1);
        const rock = shade(0, 148, "#325368", "#71919a");
        path([-58, 200, -42, 35, -33, 29, -30, 4, 5, 0, 24, 5, 26, 29, 32, 34, 36, 75, 49, 82, 63, 210], rock);
        path([5, 0, 24, 5, 26, 29, 32, 34, 36, 75, 49, 82, 54, 145, 28, 98, 22, 48, 16, 44], "#ffc48599");
        for (let i = 0; i < 8; i++) {
          const u = i * 6 - 26, v = 8 + (i * 31) % 23;
          path([u, v, u + 5, v - 2, u + 7, v + 52, u + 2, v + 89], "#162f422e");
        }
      });
    }
    box(0, 94, 480, 126, shade(94, 212, "#f8ddb100", "#f6d7a7"));
    for (const [x, h] of [[212, 63], [369, 85], [444, 129], [65, 149]]) {
      const y = 195 - h;
      path([x - 8, 202, x - 2, y, x + 2, y, x + 8, 202], "#304c58");
      path([x - 12, y + 14, x + 14, y + 14, x + 4, y + 20, x - 6, y + 20, x - 12, y + 14], "#263e4e", 2);
      box(x, y - 15, 1.8, 19, "#354f58");
      oval(x, y - 14, 2.5, 2.5, "#ff784e");
      for (const j of [0, 5]) {
        c.beginPath();
        c.moveTo(x - 11, y + 14 + j);
        c.quadraticCurveTo(x - 48, y + 38 + j, x - 110, y - 9 + j);
        c.strokeStyle = "#294556";
        c.lineWidth = 1;
        c.stroke();
      }
    }
    path([0, 146, 61, 167, 127, 156, 220, 187, 291, 193, 376, 171, 432, 164, 480, 131, 480, 300, 0, 300], "#294552");
    path([238, 183, 306, 183, 529, 300, -40, 300], shade(183, 300, "#86a3a4", "#233645"));
    for (const side of [-1, 1]) {
      const a = 272 + side * 33, b = 272 + side * 236;
      path([a, 183, b, 300], "#172e3c", 8);
      path([a, 183, b, 300], "#ffbd62", 2);
      path([272 + side * 9, 183, 272 + side * 75, 300], "#293e48", 2);
      for (let i = 0; i < 7; i++) {
        const k = (i / 7) ** 2, y = 183 + k * 117, x = mix(a, b, k), h = 6 + k * 45;
        box(x - 3 - 6 * k, y - h, 6 + 12 * k, h, "#172f40");
        box(x - 3 - 6 * k, y - h, 6 + 12 * k, h * 0.21, "#ffcb7a");
        path([272, y, x, y], "#19364799", 1 + k);
      }
    }
    const layer = document.createElement("canvas");
    layer.width = 960;
    layer.height = 600;
    const ctx = layer.getContext("2d");
    ctx.filter = "blur(2.7px)";
    ctx.drawImage(c.canvas, -6, -4, 972, 608);
    guxVista = layer;
  }
  c.drawImage(guxVista, 0, 0, 480, 300);
}

function guxHealth(hp) {
  box(-54, -15, 108, 30, guxDark, 6);
  path([-45, 0, -33, 0, -39, 0, -39, -6, -39, 6], guxWhite, 3.8);
  for (let j = 0; j < 10; j++) {
    box(-25 + j * 7.3, -7, 5.6, 14, j * 10 >= hp ? "#384755" : hp > 30 ? guxMint : guxRed, 1);
  }
}

function guxPilot(hp) {
  const shell = shade(-77, -18, "#fff5cd", "#819fae");
  path([-106, 154, -92, 47, -54, 9, 12, -4, 67, 33, 91, 152], guxDark);
  path([48, 23, 74, 38, 91, 74, 86, 111, 64, 113, 39, 80], "#45637b");
  path([38, 32, 57, 24, 74, 32, 87, 63, 76, 71, 60, 69], shell);
  path([57, 24, 74, 32, 87, 63, 80, 66, 68, 37], "#ffe6a3");
  path([65, 41, 72, 45, 77, 58, 70, 54], "#ee6035");
  box(-34, -75, 82, 92, guxDark, 32);
  box(-30, -80, 78, 83, shell, 32);
  box(-28, -67, 77, 61, "#3f5a70", 24);
  box(-31, -73, 66, 57, shell, 21);
  path([-30, -48, -17, -57, 14, -57, 26, -50, 21, -30, -13, -26, -28, -32], "#476477");
  path([-22, -44, 14, -47, 14, -40, -21, -37], guxDark);
  path([-14, -43, 7, -45], guxMint, 2.5);
  box(31, -61, 21, 42, guxDark, 8);
  box(35, -57, 12, 34, "#ec8643", 5);
  box(39, -54, 8, 27, "#ffc778", 4);
  path([-26, -64, -13, -75, 18, -76, 32, -69], "#fff3c1", 3);
  path([-48, -10, -29, -17, 16, -9, 43, -16, 49, 2, 28, 22, -44, 14], "#a92e2c");
  path([-44, -11, -24, -16, 14, -9, 43, -16, 34, -2, -6, 4], "#ff693a");
  path([-40, -5, -89, 17, -127, 13, -84, 33, -37, 19], "#e1472e");
  box(-74, -49, 5, 87, guxDark, 2);
  box(-74, -49, 5, 8, "#ffad54", 2);
  box(-81, 4, 134, 135, guxDark, 20);
  box(-76, 8, 124, 120, "#648198", 15);
  box(-73, 14, 116, 105, "#233b50", 12);
  box(-65, 21, 101, 29, "#122534", 6);
  for (let j = 0; j < 4; j++) box(-54, 68 + 8 * j, 75, 4, guxDark, 2);
  for (const x of [-69, 26]) box(x, 60, 10, 45, "#8298a0", 3);
  if (hp != null) local(-14, 36, () => guxHealth(hp));
}

function guxScene(t, hp = 100, attached = false, close = false) {
  c.lineCap = c.lineJoin = "round";
  guxCanyon();
  const sway = Math.sin(t * 3.2);
  local(close ? 185 + 31 * sway : 102 + 6 * sway, (close ? 153 : 192) + 4 * Math.sin(t * 6.4),
    () => guxPilot(attached ? hp : null), 0.04 * sway, close ? 1.33 : 1);
  box(0, 0, 480, 68, shade(0, 68, "#061929ad", "#06192900"));
  box(0, 243, 480, 57, shade(243, 300, "#06192900", "#06192999"));
  if (!attached) local(75, 33, () => guxHealth(hp));
  for (let i = -6; i <= 6; i++) {
    const x = 270 + i * 15;
    box(x, 19, 1.5, i % 3 ? 4 : 8, "#ffffffc9");
  }
  text("N", 270, 39, 13, guxWhite);
  path([265, 12, 275, 12, 270, 18], guxMint);
  for (let j = 0; j < 3; j++) {
    const x = 383 + j * 34;
    path([x, 252, x + 15, 267, x, 282, x - 15, 267], "#0d2130ce");
    path([x, 252, x + 15, 267, x, 282, x - 15, 267, x, 252], j ? "#b7c9d5" : guxMint, 1.4);
    if (j === 0) path([x + 2, 258, x - 5, 268, x, 268, x - 2, 276, x + 6, 265, x, 265], guxMint);
    if (j === 1) path([x - 5, 267, x + 5, 267, x, 267, x, 262, x, 272], guxWhite, 2.5);
    if (j === 2) ring(x, 267, 5, guxWhite, 2);
  }
}

function guxScout(x, y, t) {
  local(x, y, () => {
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      path([9, -7, 46, -22, 39, 1, 16, 10], guxDark);
      path([21, -9, 46, -22, 37, -8, 25, -3], "#ffe3ac");
      path([24, 2, 39, -4, 36, 2, 25, 7], guxRed);
      path([26, 7, 35, 4, 30, 15 + 3 * Math.sin(15 * t)], "#ffdb8e");
      c.restore();
    }
    oval(0, 0, 23, 23, guxDark);
    ring(0, 0, 20, "#95aab5", 2);
    ring(0, 0, 14, guxRed, 5);
    oval(0, 0, 7, 7, "#ffab62");
    path([-7, -49, 7, -49, 0, -40], guxRed);
  }, 0.1 * Math.sin(3 * t));
}

function guxSight(x, y, locked = false) {
  const col = locked ? guxMint : guxWhite;
  for (const [color, w] of [["#0a1a2caa", 5], [col, 2.5]]) {
    for (let j = 0; j < 4; j++) local(x, y, () => {
      ring(0, 0, 27, color, w, 0.13);
      path([10, -25, 15, -36], color, w);
    }, (j / 4 - 0.065) * tau);
    oval(x, y, w * 0.95, w * 0.95, color);
  }
}

P.hud = [
  3.4,
  (t, on) => {
    const hp = t < 1.55 ? 100 : t < 2.75 ? 60 : 30;
    guxScene(t, hp, on, true);
    for (const at of [1.55, 2.75]) {
      if (t < at || t >= at + 0.5) continue;
      const impact = c.createRadialGradient(240, 150, 70, 240, 150, 260);
      impact.addColorStop(0, "#ff452400");
      impact.addColorStop(1, "#ff4926c9");
      c.globalAlpha = 1 - ease(t, at, at + 0.5);
      box(0, 0, 480, 300, impact);
    }
    return "체력 " + hp;
  }
];
P.safearea = [
  3.58,
  (t, on) => {
    landscape();
    ledge(0, 233, 480);
    bot(250, 233, Math.sin(t * 8));
    const k = ease(t, 1, 2.7) - ease(t, 4, 4.75);
    const margin = on ? 60 : 13;
    health(75, margin, margin + 4);
    pill("860", 427 - (on ? 54 : 0), margin + 10);
    for (const s of [0, 1]) {
      box(s ? 480 - 45 * k : 0, 0, 45 * k, 300, ink);
      box(0, s ? 300 - 38 * k : 0, 480, 38 * k, ink);
    }
    c.setLineDash([7, 5]);
    path([47, 40, 433, 40, 433, 260, 47, 260, 47, 40], orange, 2);
    c.setLineDash([]);
    return k > 0.96 ? "화면 잘림" : "안전 영역";
  }
];
P.offscreen = [
  2.3,
  (t, on) => {
    const x = 806 - 106 * t, y = 125 - 38 * Math.cos(2.45 * t);
    guxScene(t);
    guxSight(268, 146);
    if (x < 528) guxScout(x, y, t);
    if (on && x >= 528) {
      const angle = Math.atan2(y - 146, x - 268), v = 146 + Math.tan(angle) * 171;
      const distance = Math.ceil((x - 268) / 14);
      local(439, v, () => {
        path([-27, -29, 27, 0, -27, 29, -15, 0], guxDark);
        path([-23, -25, 22, 0, -23, 25, -13, 0], guxRed);
        path([-12, -13, 10, 0, -12, 13], guxWhite, 4);
      }, angle, mix(0.6, 1.2, clamp((806 - x) / 278)));
      box(346, v - 15, 63, 30, "#0c1c2be6", 6);
      text(distance + " m", 377, v + 1, 17, guxWhite);
    }
    return x >= 528 ? "화면 밖" : "진입";
  }
];
export function drone(x, y, angle = 0) {
  local(
    x,
    y,
    () => {
      path([-49, -23, -7, -8, -16, 16, -42, 6], paper);
      path([49, -23, 7, -8, 16, 16, 42, 6], paper);
      oval(0, 0, 29, 29, ink);
      ring(0, 0, 19, orange, 6);
      oval(0, 0, 8, 8, paper);
      star(0, 38, 9, light);
    },
    angle
  );
}
function reticle(x, y) {
  ring(x, y, 12, paper, 2);
  for (let i = 0; i < 4; i++) local(x, y, () => path([16, 0, 25, 0], paper, 3), (i * tau) / 4);
}
P.assist = [
  3.52,
  (t, on) => {
    const u = ease(t, 0.3, 4.1), x = 222 + 80 * u, y = 136 + 19 * Math.cos(4 * u);
    const pull = on * ease(u, 0.35, 0.61);
    guxScene(t);
    guxScout(x, y, t);
    guxSight(mix(115 + 301 * u, x, pull), mix(146, y, pull), pull > 0.95);
    return pull > 0.95 ? "표적 추적" : "이동";
  }
];
function gdSight(x, y) {
  ring(x, y, 32, gdInk, 2);
  for (let i = 0; i < 4; i++) local(x, y, () => path([24, 0, 41, 0], gdInk, 3), i * tau / 4);
  oval(x, y, 3, 3, gdInk);
}
P.magnet = [
  3.54,
  (t, on) => {
    const q = clamp((t - 0.72) / 2.64), hit = on && q === 1;
    const flight = (a) => [94 + 285 * a, 178 - on * 64 * a];
    gdPlan();
    for (const y of [42, 221]) gdWall(35, y, 410, 12);
    path([87, 178, 385, 178], "#233f5966", 2);
    gdSight(379, 178);
    gdPawn(69, 193);
    gdTrail(q, flight);
    gdPawn(379, 126, true, 1, hit ? 0.24 : 0);
    if (hit) star(368, 112, 28, "#ffbb42", 8);
    else if (q === 1) gdMiss(379, 178);
    else if (q > 0) oval(...flight(q), 7, 7, gdSea);
    gdNote("조준점 고정", 240, 268);
    return q < 1 ? "조준" : hit ? "명중" : "빗나감";
  }
];
P.favor = [
  3.65,
  (t, on) => {
    const pass = ease(t, 1.15, 2.78), rewind = on * ease(t, 2.78, 3.5);
    const x = 205 + 175 * pass, hit = rewind === 1;
    gdPlan();
    gdWall(36, 39, 408, 12);
    gdWall(36, 189, 408, 12);
    gdPawn(77, 147);
    gdPawn(x, 147, true);
    if (t >= 1.15) {
      gdRoute(106, 130, 182);
      gdSight(205, 130);
      if (rewind > 0) {
        gdRoute(381, 76, 205, gdRed);
        local(0, 0, () => {
          c.globalAlpha = 0.62;
          gdPawn(380 - rewind * 175, 147, true);
        });
      }
      if (hit) star(204, 130, 27, "#ffbc46", 8);
      else if (pass === 1 && !on) gdMiss(205, 130);
    }
    const marker = 89 + pass * 302;
    path([89, 235, 391, 235], gdInk, 2);
    for (const u of [89, 391]) box(u - 1, 228, 2, 14, gdInk);
    oval(marker, 235, 7, 7, gdSea);
    gdNote("입력", 89, 265);
    gdNote("서버 도착", 391, 265);
    gdNote("+" + Math.round(pass * 100) + " ms", 240, 265, gdSea);
    return t < 1.15 ? "조준" : pass < 1 ? "전송 중" : hit ? "과거 위치 · 명중" : on ? "되감기" : "현재 위치 · 빗나감";
  }
];
function feedback(t, on, full) {
  landscape();
  const n = Math.floor(clamp((t - 0.38) / 3.8) * 3);
  const dt = t - (0.38 + (n * 3.8) / 3),
    hit = n > 0 && dt < 0.72;
  const x = 240 + (hit && on && full ? 24 * (1 - ease(dt, 0, 0.4)) : 0);
  drone(x, 146, hit && on && full ? -0.35 * (1 - dt / 0.72) : 0);
  if (full) health(100 - 23 * n);
  reticle(240, 146);
  if (hit && on) {
    for (let i = 0; i < 4; i++) local(240, 146, () => path([30, 0, 50, 0], light, 6), tau / 8 + (i * tau) / 4);
    if (full) pill("−23", 308, 107 - dt * 55, ink, orange);
  }
  for (let i = 0; i < 3; i++) {
    const x = 150 + 90 * i;
    ring(x, 261, 18, grey);
    if (i < n && on) check(x, 261);
    else text(i < n ? "?" : i + 1, x, 261, 19, paper);
  }
  return hit && on ? "명중" : n + " / 3";
}
P.confirm = [3.17, (t, on) => feedback(t, on, true)];
P.hitmarker = [3.17, (t, on) => feedback(t, on, false)];
function redundantMark(x, y, triangle, color) {
  if (triangle) {
    path([x, y - 16, x + 16, y + 12, x - 16, y + 12], ink);
    path([x, y - 10, x + 11, y + 9, x - 11, y + 9], color);
  } else {
    oval(x, y, 13, 13, ink);
    oval(x, y, 10, 10, color);
  }
}
P.redundant = [
  3.4,
  (t, on) => {
    const fade = ease(t, 1.53, 2.58), move = ease(t, 0.25, 4.64);
    const color = (enemy) => {
      const rgb = enemy ? [255, 125, 57] : [97, 221, 115];
      return "rgb(" + rgb.map((v, i) => mix(v, [231, 201, 99][i], fade)).join(",") + ")";
    };
    box(0, 0, 480, 300, "#192120");
    c.save();
    c.beginPath();
    c.roundRect(10, 10, 460, 226, 11);
    c.clip();
    box(0, 0, 480, 240, "#39443f");
    for (let i = 0; i < 7; i++) {
      ring(4, 239, 48 + i * 11, "#596256", 1);
      ring(443, 2, 65 + i * 10, "#596256", 1);
    }
    for (let x = 0; x < 480; x += 40) box(x, 0, 1, 240, "#f2ecd811");
    for (let y = 0; y < 240; y += 40) box(0, y, 480, 1, "#f2ecd811");
    const river = [180, -10, 257, 68, 257, 94, 205, 146, 205, 196, 260, 251];
    c.lineJoin = "round";
    path(river, "#81918a", 41);
    path(river, "#203539", 36);
    path(river, "#2d484a", 28);
    for (const road of [[0, 97, 84, 97, 132, 145, 276, 145, 359, 62, 483, 62], [113, 0, 166, 53, 345, 53, 345, 248], [93, 243, 93, 184, 132, 145, 132, 0]]) {
      path(road, "#26312f", 19);
      path(road, "#687065", 14);
      path(road, "#a2a18a", 1);
    }
    for (const [x, y, w, h] of [[33, 32, 50, 22], [66, 54, 17, 23], [38, 121, 32, 27], [157, 76, 30, 47], [187, 76, 20, 14], [112, 184, 51, 18], [278, 9, 43, 22], [261, 169, 21, 47], [282, 196, 35, 20], [385, 92, 57, 21], [385, 113, 19, 24], [365, 181, 29, 34], [405, 181, 42, 34]]) {
      box(x + 3, y + 5, w, h, "#1b2522");
      box(x, y, w, h, "#939887");
      box(x + 3, y + 3, w - 6, h - 6, "#535f54");
    }
    for (const [x, y, dx, dy, enemy] of [[59, 97, 41, 15, 1], [166, 53, 43, 0, 0], [345, 97, 0, -45, 1], [93, 204, 39, -59, 0], [241, 145, 42, -7, 1], [429, 158, -49, 0, 0]]) {
      redundantMark(x + dx * move, y + dy * move, on && enemy, color(enemy));
    }
    c.restore();
    for (const enemy of [0, 1]) {
      const x = enemy ? 143 : 43;
      redundantMark(x, 267, on && enemy, color(enemy));
      text(enemy ? "적" : "아군", x + (enemy ? 33 : 42), 268, 19, paper);
    }
    text(fade === 0 ? "원래 색" : fade < 1 ? "색 차이 줄이기" : "같은 색으로 보기", 370, 268, 18, muted);
    return fade === 0 ? "색 구분" : fade < 1 ? "색 변화" : on ? "모양으로 구분" : "구분 불가";
  }
];
const gpMint = "#63f6cf", gpOrange = "#ffad58", gpInk = "#0d141d", gpSteel = "#9db7cd";
function gpLabel(str, x, y, color, size = 15, align = "center") {
  c.fillStyle = color;
  c.textBaseline = "middle";
  c.textAlign = align;
  c.font = `600 ${size}px Menlo, Consolas, monospace`;
  c.fillText(str, x, y);
}
export function gpOverlay(view, settings, metric, value, warn) {
  const accent = warn ? gpOrange : gpMint;
  box(0, 0, 480, 37, gpInk);
  box(0, 254, 480, 46, gpInk);
  box(15, 13, 10, 10, gpMint);
  gpLabel(view, 35, 19, "#edf6ff", 16, "left");
  gpLabel(settings, 464, 19, gpSteel, 15, "right");
  gpLabel(metric, 16, 277, gpSteel, 17, "left");
  gpLabel(value, 464, 277, accent, 20, "right");
  for (const [dx, dy, color] of [[22, 6, "#ff7e79"], [0, -23, gpMint], [-15, 10, "#76aeff"]]) {
    path([34, 229, 34+dx, 229+dy], color, 2);
    oval(34+dx, 229+dy, 3, 3, color);
  }
}
function gpOrb(x, y, r, color) {
  oval(x, y, r, r, "#1a3541");
  c.strokeStyle = color;
  c.lineWidth = 1.5;
  c.stroke();
  for (const f of [-0.6, 0, 0.6]) {
    c.beginPath();
    c.ellipse(x, y+f*r, r*Math.sqrt(1-f*f), r*0.19, 0, 0, tau);
    c.stroke();
  }
  for (const a of [-0.35, 0.35]) {
    c.beginPath();
    c.ellipse(x, y, r*0.38, r, a, 0, tau);
    c.stroke();
  }
}
P.objectpool = [
  3.22,
  (t, on) => {
    box(0, 0, 480, 300, shade(37, 254, "#101a27", "#273d50"));
    for (let i = -18; i <= 18; i++) path([240+i*19, 37, 240+i*69, 254], "#44617b", 0.8);
    for (let i = 0; i <= 12; i++) {
      const y = 37 + 217 * i / (36 - 2*i);
      path([0, y, 480, y], "#44617b", 0.8);
    }
    const shots = Math.max(0, Math.min(8, Math.floor((t-0.4)/0.38)+1));
    const active = new Set();
    for (let i = 0; i < shots; i++) {
      const f = (t-0.4-i*0.38)/1.32;
      if (f >= 1) continue;
      const x = 44 + f*396, y = 122 - Math.sin(f*Math.PI)*34;
      const id = on ? i%4 : i;
      active.add(id);
      oval(x, 152, 24, 6, "#050c1880");
      path([x, y+21, x, 152], gpSteel, 1);
      c.strokeStyle = gpMint;
      c.lineWidth = 1;
      c.strokeRect(x-21, y-21, 42, 42);
      gpOrb(x, y, 17, gpMint);
      gpLabel("#0"+(id+1), x, y-32, "#edf6ff");
    }
    for (let i = 0; i < 8; i++) {
      const x = 92+i*48, allocated = i < (on ? 4 : shots);
      const color = !allocated ? "#486177" : active.has(i) ? gpMint : on ? gpSteel : gpOrange;
      box(x-21, 181, 42, 57, gpInk);
      c.strokeStyle = color;
      c.lineWidth = 1.5;
      c.strokeRect(x-21, 181, 42, 57);
      if (allocated) {
        if (active.has(i) || on) gpOrb(x, 200, 11, color);
        else for (const sign of [-1, 1]) path([x-8,200-8*sign,x+8,200+8*sign], color, 2);
        gpLabel("0"+(i+1), x, 226, color);
      }
    }
    gpOverlay("OBJECTS", "LIVE " + active.size + "  /  POOL " + (on ? 4 : 0), "RUNTIME ALLOC", on ? "0" : String(shots), !on && shots);
    return shots ? "발사 " + shots + "회" : "대기";
  }
];
P.deltatime = [
  1.6,
  (t, on, p) => {
    grid();
    text("달리기 4초", 240, 36, 21, paper);
    const lanes = [
      ["30 FPS", 1],
      ["120 FPS", 4]
    ];
    for (const [i, [label, speed]] of lanes.entries()) {
      const y = 92 + i * 78;
      text(label, 86, y - 26, 19, light);
      box(60, y, 360, 4, muted, 2);
      const v = p.scaled ? clamp(t / 4) : clamp((t / 4) * speed);
      box(60 + 330 * v, y - 22, 30, 36, v >= 1 ? orange : paper, 6);
      if (v >= 1) text("도착", 405, y - 40, 19, orange);
    }
    box(60, 232, 360, 44, ink, 9);
    text(p.scaled ? "이동 = 속도 × 프레임 간격" : "이동 = 프레임마다 +2", 240, 254, 20, paper);
    return p.scaled ? (t >= 4 ? "동시에 도착" : "같은 속도") : t >= 1 ? "120 FPS가 4배 빠름" : "달리는 중";
  }
];
