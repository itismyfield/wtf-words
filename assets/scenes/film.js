import { c, bind, local, ease, box, oval, path, text, arrow, ring, tau } from "../illustrations.js";

export const P = {};
const paper = "#f5efde", sheet = "#fffaf0", ink = "#343332", lead = "#77736c", wash = "#d9d4c8", accent = "#e46422";
function pen(d, fill, color = ink, width = 2) {
  const p = new Path2D(d);
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke(p);
  c.save();
  c.translate(1.4, -1);
  c.globalAlpha *= .23;
  c.lineWidth = .9;
  c.stroke(p);
  c.restore();
}
function hatch(x, y, n, length, step = 5) {
  for (let i = 0; i < n; i++) path([x + i * step, y, x + i * step - length * .6, y + length], "#39373266", 1);
}
function frame(x, y, w, draw) {
  local(x, y, () => {
    box(0, 0, 416, 234, sheet);
    c.save();
    c.beginPath();
    c.rect(0, 0, 416, 234);
    c.clip();
    draw();
    c.restore();
    pen("M0 0H416V234H0Z", null, ink, w === 416 ? 2 : 4);
  }, 0, w / 416);
}
function board(t, cut, note, draw, previous) {
  c.lineJoin = c.lineCap = "round";
  box(0, 0, 480, 300, paper);
  text("C–0" + cut, 56, 16, 16, ink, 800);
  path([91, 16, 389, 16], "#aca697", 1);
  text(t.toFixed(1) + " s", 423, 16, 15, lead);
  frame(32, 31, 416, draw);
  if (previous) {
    box(16, 185, 152, 89, paper);
    frame(20, 189, 144, previous);
    box(20, 167, 53, 22, ink);
    text("C–0" + (cut - 1), 46, 178, 14, sheet);
  }
  text(note, 240, 284, 18, ink);
  box(32, 280, 8 + 70 * t / 5, 5, accent);
  return note;
}
function actor(x, y, scale, left = false, scarf = true, tilt = 0) {
  local(x, y, () => {
    if (left) c.scale(-1, 1);
    pen("M-14 14L-16 39L-45 52L-54 75L-59 146L-41 150L-32 103L-39 158L35 158L31 102L46 150L60 146L49 69Q48 54 32 48L13 39L12 13Z", scarf ? wash : lead);
    pen("M-16 25L-13 43L7 61L16 39L12 17Z", sheet);
    pen("M-36 56L-31 100M35 57L30 100M-30 49L-17 77L-6 67L5 89L6 155M27 49L22 74L11 69M-25 99H-7V119H-25Z", null, ink, 1.6);
    hatch(-40, 66, 4, 17);
    if (scarf) pen("M-18 32Q3 39 19 33L24 46L11 54L-9 53L-21 46ZM-12 52L-20 92L-5 99L1 53Z", accent);
    local(0, 0, () => {
      pen("M-22 -19Q4 -36 24 -17L25 -2L31 7L26 9L25 19L15 28L1 25L-13 15L-22 7Z", sheet);
      pen("M-13 15Q-24 12 -19 4Q-15 0 -10 6", sheet, lead, 1.5);
      pen("M9 0Q14 -3 21 -1M8 -7L20 -9M16 15L23 15", null, ink, 1.7);
      oval(17, 3, 2.8, 4.5, ink);
      oval(18, 1, 1, 1, sheet);
      if (scarf) {
        pen("M-14 25L-27 18L-24 15L-34 18L-30 5Q-40 -33 -6 -35L-14 -40Q-2 -41 6 -35Q23 -37 31 -14L22 -18L26 -9L11 -20L15 -10L2 -16L-8 11L-12 4L-17 3Z", "#565451");
        pen("M-27 -8Q-21 -26 0 -29M-17 -6L-8 -20M-4 -24L8 -28", null, wash, 1.3);
        oval(-14, 14, 2.7, 3.4, accent);
      } else {
        pen("M-21 15L-31 1L-27 -7L-35 -9L-22 -17L-27 -26L-11 -25L-15 -34L0 -31L14 -39L14 -33L29 -31L24 -26L34 -22L23 -13L11 -18L-6 -8L-9 9L-14 2L-18 3Z", wash);
        hatch(-17, -23, 7, 12);
        ring(17, 3, 9, ink, 1.6);
        path([-11, 1, 8, 2], ink, 1.5);
      }
    }, tilt);
  }, 0, scale);
}
function shore(t, x = 301, y = 64, r = 34, horizon = 134) {
  local(0, horizon - 134, () => pen("M-8 127L44 96L68 104L93 89L152 118L190 124L206 133H-8Z", wash, lead, 1.5));
  oval(x, y, r, r, accent);
  box(0, horizon, 416, 234 - horizon, "#e8e4da");
  path([0, horizon, 416, horizon], ink, 2);
  for (let i = 0; i < 45; i++) {
    const u = i * 73 % 450 - 28 + Math.sin(i + 3 * t) * 5, v = horizon + 5 + i * 19 % 98;
    path([u, v, u + 9, v - 1, u + 33, v], Math.abs(x - u) < r ? accent : "#8d8981aa", 1.5);
  }
  for (let i = 0; i < 3; i++) local(89 + i * 32 + t * 6, 46 + i % 2 * 13, () => pen("M-10 -3Q-4 -4 0 2Q3 -4 10 -4"));
}
function clock(t) {
  box(0, 0, 416, 234, wash);
  for (let i = 0; i < 10; i++) path([i * 48, 0, i * 48 - 2, 234], lead, 1);
  local(208, 111, () => {
    oval(0, 0, 85, 85, sheet);
    ring(0, 0, 85, ink, 7);
    ring(0, 0, 78, lead, 1);
    for (let i = 0; i < 12; i++) {
      c.rotate(tau / 12);
      path([0, -65, 0, -73], ink, 3);
    }
    path([-36, -21, 0, 0, 29, -53], ink, 6);
    c.rotate(t * .7);
    path([0, 12, 0, -63], accent, 3);
    oval(0, 0, 6, 6, accent);
  });
}
function station(t) {
  shore(t, 333, 53, 24);
  pen("M-10 165L427 150V237H-10Z", paper);
  pen("M0 180L421 157M0 186L420 162M0 226L423 177M0 236L425 182");
  for (let i = 0; i < 16; i++) path([i * 31, 184 - i * 1.7, i * 31 - 53, 239 - i * 4.4], lead, 4);
  pen("M52 91H222V164L52 170Z", sheet);
  pen("M22 101L65 60H210L249 99Z", wash);
  hatch(79, 66, 26, 27);
  pen("M75 165V112H118V165ZM150 114H203V145H150ZM176 114V145", wash);
  box(80, 116, 32, 26, lead);
  path([265, 12, 265, 164, 270, 163, 270, 12, 265, 12, 234, 12, 307, 12], ink, 3);
  pen("M-5 3Q140 47 267 13Q360 35 429 18");
  oval(134, 79, 15, 15, sheet);
  ring(134, 79, 15, ink, 2);
  path([126, 75, 134, 79, 139, 69], ink, 2);
  box(222, 119, 61, 20, accent);
  text("해안역", 252, 129, 14, sheet);
  actor(308, 125, .24, true);
}
function face() {
  pen("M0 26H416M0 33H416M0 178H416M83 0V234M353 0V234", null, lead, 1.4);
  hatch(4, 35, 16, 22);
  actor(228, 104, 2.48);
}
P["establishing-shot"] = [1.8, (t, on) => {
  const first = () => on ? station(t) : clock(t), next = t > 2.6;
  return board(t, next ? 2 : 1, next ? "승강장 · 얼굴" : on ? "해안역 · 전경" : "시계 · 근접", next ? face : first, next ? first : null);
}];
P["match-cut"] = [3, (t, on) => {
  const next = t >= 2.2;
  return board(t, next ? 2 : 1, next ? on ? "같은 자리 · 같은 크기" : "오른쪽 위로 이동" : "시계 · 정면", () => {
    if (!next) return clock(t);
    shore(t, on ? 208 : 344, on ? 111 : 55, on ? 85 : 30, 201);
    c.setLineDash([6, 6]);
    ring(208, 111, 85, ink, 2);
  }, next ? () => clock(2.2) : null);
}];
function train(t) {
  box(0, 0, 416, 234, wash);
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4;
    path([228 + 100 * Math.cos(a), 117 + 88 * Math.sin(a), 228 + 300 * Math.cos(a), 117 + 255 * Math.sin(a)], lead, i % 3 + 1);
  }
  local(221, 119, () => {
    pen("M-123 102V-75Q-122 -113 -84 -113H84Q123 -113 123 -75V102Z", sheet, ink, 5);
    pen("M-106 -83H106V8H-106Z", ink);
    path([0, -81, 0, 8], wash, 5);
    pen("M-93 -18L-42 -69M-72 -18L-23 -69M38 -18L87 -69", null, lead, 6);
    box(-121, 17, 242, 22, accent);
    for (const x of [-89, 89]) ring(x, 65, 14, ink, 5);
    box(-58, 60, 116, 42, ink);
    hatch(-41, 65, 18, 30);
  }, 0, .55 + .83 * ease(t, 1.4, 4.6));
}
function dissolve(t, on) {
  return on ? +(t >= 2.4) : ease(t, 1.4, 3.8);
}
function split(on) {
  return on ? [1.65, 3.35] : [2.5, 2.5];
}
export function filmSound(audio, name, on) {
  const buffer = audio.createBuffer(1, 5 * audio.sampleRate, audio.sampleRate);
  const samples = buffer.getChannelData(0), [start, end] = split(on);
  let seed = 137, surf = 0;
  for (let i = 0; i < samples.length; i++) {
    const t = i / audio.sampleRate, mix = dissolve(t, on);
    const wave = name === "j-cut" ? 1 - ease(t, end - .04, end) : 1 - mix;
    const horn = name === "j-cut" ? ease(t, start, start + .04) : mix;
    seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
    surf += .12 * (seed / 2147483648 - 1 - surf);
    const whistle = Math.sin(tau * 370 * t) + .6 * Math.sin(tau * 466 * t);
    samples[i] = ease(t, 0, .1) * (1 - ease(t, 4.2, 5)) *
      (wave * surf * (.35 + .14 * Math.sin(t * 4)) + horn * .15 * whistle);
  }
  return buffer;
}
P["smash-cut"] = [2.55, (t, on) => {
  const mix = dissolve(t, on);
  return board(t, mix ? 2 : 1, !mix ? "파도" : mix < 1 ? "천천히 겹치기" : "열차 · 기적 소리", () => {
    shore(t);
    if (mix) {
      c.globalAlpha = mix;
      train(t);
    }
  }, mix ? () => shore(2.4) : null);
}];
P["j-cut"] = [2.1, (t, on) => {
  const [a, b] = split(on);
  return board(t, t < 2.5 ? 1 : 2, on ? "J컷 · L컷" : "동시 전환", () => {
    frame(9, 6, 192, () => shore(t));
    frame(215, 6, 192, () => train(2.7));
    for (const [label, start, end, y] of [["파도", 0, b, 144], ["기적", a, 5, 194]]) {
      const x = start * 80 + 8, w = (end - start) * 80;
      box(x, y - 19, w, 38, t >= start && t < end ? accent : lead, 3);
      text(label, x + 27, y, 17, sheet);
      for (let i = 54; i < w - 5; i += 5) {
        const h = 3 + 10 * Math.abs(Math.sin(i * .18));
        path([x + i, y - h, x + i, y + h], sheet, 2);
      }
    }
    path([208, 114, 208, 229], ink, 1);
    const x = 8 + 80 * t;
    path([x, 2, x, 227], ink, 3);
    path([x - 8, 0, x, 13, x + 8, 0], ink);
  });
}];
function pair(close, swap) {
  pen("M0 45H416M0 50H416M0 157H416M0 172H416M208 0V182M198 0V182", null, lead, 1.6);
  hatch(3, 52, 82, 10);
  const s = close ? 1.94 : 1.09;
  actor(close ? 88 : 121, close ? 100 : 79, s, false, !swap);
  actor(close ? 328 : 295, close ? 93 : 75, s, true, swap);
  for (const d of [-1, 1]) arrow(208 + 61 * d, 100, 208 + 16 * d, 100, accent, 3);
}
P["180-degree-rule"] = [3.1, (t, on) => {
  const close = t >= 2.15;
  return board(t, close ? 2 : 1, close ? on ? "축 유지" : "축 넘어감" : "두 사람 · 정면", () => pair(close, close && !on), close ? () => pair(false, false) : null);
}];
function look(t) {
  actor(138, 128, 2.5, false, true, -.42 * ease(t, .4, 1.3));
  if (t > 1) arrow(211, 103, 358, 33, accent, 4);
}
function plane(x, y, scale, angle) {
  local(x, y, () => {
    pen("M-58 -24L67 0L-45 27L-27 4Z", sheet, ink, 3);
    pen("M-58 -24L67 0L-26 3L-38 15L-36 -2Z", accent);
    pen("M-35 -2L67 0L-26 3L-38 15Z", wash);
  }, angle, scale);
}
P["eyeline-match"] = [3.1, (t, on) => {
  const next = t >= 2;
  return board(t, next ? 2 : 1, !next ? "위를 보다" : on ? "하늘 · 올려다보기" : "바닥 · 내려다보기", () => {
    if (!next) return look(t);
    if (on) {
      pen("M-10 124Q-10 94 26 100Q46 37 105 86Q150 78 153 117L200 122ZM299 51Q308 33 329 35Q359 -4 384 27Q412 13 432 51Z", wash, lead);
      pen("M174 235V218L280 178L307 196L432 148V235Z", wash);
      plane(201 + (t - 2) * 42, 121 - (t - 2) * 22, 1.21, -.34);
    } else {
      for (let i = 0; i < 7; i++) pen(`M0 ${i * 45}h416M${i * 87} 0l-95 234`, null, lead, 1.3);
      hatch(197, 118, 25, 22);
      plane(247, 110, 1.21, -.34);
    }
  }, next ? () => look(2) : null);
}];
const layers = new Map();
function focusLayer(draw, blur) {
  if (!layers.has(draw)) {
    const ctx = document.createElement("canvas").getContext("2d"), main = c;
    ctx.canvas.width = 832;
    ctx.canvas.height = 468;
    ctx.scale(2, 2);
    ctx.lineJoin = ctx.lineCap = "round";
    bind(ctx);
    draw();
    bind(main);
    layers.set(draw, ctx.canvas);
  }
  c.save();
  if (blur) c.filter = `blur(${blur}px)`;
  c.drawImage(layers.get(draw), 0, 0, 416, 234);
  c.restore();
}
function friend() {
  pen("M0 20H416M0 30H416M14 0V234M65 0V234M378 0V234M0 144H416M0 153H416", null, lead);
  hatch(0, 32, 83, 18);
  actor(303, 93, 1.94, true, false);
}
function ticket() {
  local(117, 156, () => {
    pen("M-105 -57H105V-9Q90 0 105 9V57H-105V9Q-90 0 -105 -9Z", paper, ink, 3);
    box(-104, -53, 207, 14, accent);
    text("해안역 → 서울역", -14, -12, 21, ink, 800);
    text("07:30   /   2호차", -13, 24, 17, ink);
    for (let i = 0; i < 12; i++) box(69, i * 9 - 51, 2, 4, ink);
    for (let i = 0; i < 13; i++) box(77, i * 6 - 33, 12, i % 3 + 1, ink);
  }, -.17);
}
P["rack-focus"] = [3.4, (t, on) => {
  const f = on * ease(t, 1.35, 3.3);
  return board(t, 1, f > .5 ? "초점 · 뒤쪽 얼굴" : "초점 · 앞쪽 표", () => {
    focusLayer(friend, (1 - f) * 11);
    focusLayer(ticket, f * 11);
  });
}];
function corridor(scale) {
  local(208, 110, () => {
    for (const d of [-1, 1]) {
      path([0, 0, 512 * d, -290], lead, 2);
      path([0, 0, 512 * d, 287], lead, 2);
      for (const k of [82, 128, 210, 360]) {
        local(k * d, 0, () => {
          box(-k * .07, -k * .58, k * .14, k * 1.16, wash);
          pen(`M${-k * .07} ${-k * .58}v${k * 1.16}M${k * .07} ${-k * .58}v${k * 1.16}`, null, ink, 1.7);
          hatch(-k * .06, -k * .54, 3, 12);
        });
      }
    }
    for (const y of [55, 78, 110, 173, 276]) path([-y * 1.8, y, y * 1.8, y], lead, 1.2);
    pen("M-65 -37H65V37H-65Z", wash);
    pen("M-24 37V-26H24V37Z", sheet);
    box(-17, -17, 34, 21, accent);
    box(14, 11, 4, 4, ink);
  }, 0, scale);
}
P["dolly-zoom"] = [3.75, (t, on) => {
  const f = ease(t, .55, 3.75);
  return board(t, 1, on ? "후진 + 줌인" : "후진", () => {
    corridor(1 + (on ? 1.25 : -.26) * f);
    actor(103, 99, 2.04 * (on ? 1 : 1 - .52 * f));
    arrow(319, 123, 386, 191, accent, 5);
    if (on) arrow(371, 76, 298, 106, accent, 5);
  });
}];
P["dutch-angle"] = [3.25, (t, on) => {
  const angle = on * .29 * ease(t, .45, 2.7);
  return board(t, 1, on ? "시계 방향으로 기울이기" : "수평 유지", () => {
    local(208, 117, () => {
      c.translate(-208, -117);
      corridor(1.48);
      actor(156, 93, 1.85);
    }, angle);
    c.setLineDash([9, 7]);
    path([0, 165, 416, 165], accent, 2.5);
    if (on) {
      c.setLineDash([]);
      pen("M301 30Q353 39 367 88", null, accent, 4);
      arrow(361, 72, 367, 89, accent, 4);
    }
  });
}];
function bench(t) {
  shore(t, 322, 47, 26);
  box(0, 163, 416, 71, wash);
  pen("M0 163H416M0 184H416M0 209H416", null, lead, 1.3);
  for (const x of [119, 297]) {
    box(x, 101, 8, 103, ink);
    box(x - 6, 200, 22, 5, ink);
  }
  pen("M93 94H331V113H93ZM93 118H331V137H93ZM93 149H331L345 165H78Z", paper);
  box(78, 165, 267, 8, ink);
  hatch(137, 174, 38, 21);
  for (let i = 0; i < 2; i++) local((t * 98 + i * 145) % 450, 142 + i * 42 + 9 * Math.sin(t * 4), () => oval(0, 0, 9, 3, accent), t * 2);
}
P["pillow-shot"] = [2.45, (t, on) => {
  const pause = on && t < 3.45, first = t < 1.4;
  const leave = () => { bench(t); actor(246 + 190 * t, 76, 1.24, false, false); };
  return board(t, first ? 1 : (pause || !on) ? 2 : 3, first ? "떠나는 친구" : pause ? "빈자리 · 정지" : "남은 사람", first ? leave : pause ? () => bench(t) : face);
}];
P["itano-circus"] = [3.15, (t, on) => {
  const f = ease(t, .2, 4.8), x = 176 + f * 201, y = 126 - 55 * Math.sin(f * 4);
  return board(t, 1, on ? "교차 · 추적" : "직선 · 추적", () => {
    for (let i = 0; i < 24; i++) {
      const v = 9 + i * 47 % 225, u = 415 - (i * 153 + t * 149) % 510;
      path([u, v, u + 55, v - 12], wash, 2);
    }
    for (let i = 0; i < 9; i++) {
      const k = i - 4, end = x - 22 - i % 3 * 13, h = y + (on ? 3 : 13) * k;
      const curve = new Path2D();
      curve.moveTo(-18, on ? 115 + k * 43 : h + 58);
      if (on) curve.bezierCurveTo(x * .73, 115 - k * 84, x * .29, y + k * 91 + 98 * Math.cos(t + i), end, h);
      else curve.lineTo(end, h);
      c.lineWidth = on ? 1.5 + i * .88 : 3;
      c.strokeStyle = i % 3 === 0 ? accent : i % 2 ? ink : lead;
      c.stroke(curve);
      oval(end, h, 5, 3, ink);
    }
    plane(x + 10, y, .59, -.21);
    if (on) arrow(38, 208, 122, 171, accent, 4);
  });
}];
function noodles(t) {
  box(0, 138, 416, 96, wash);
  hatch(127, 185, 41, 32);
  pen("M90 114Q109 206 209 206Q309 206 326 114Z", paper, ink, 4);
  oval(208, 114, 118, 37, ink);
  oval(208, 114, 112, 33, accent);
  for (let i = 0; i < 5; i++) local(121 + i * 28, 110, () => pen("M0 9Q15 -23 32 4T62 1", null, sheet, 5));
  for (let i = 0; i < 3; i++) local(160 + i * 47, 79 - Math.sin(t * 4 + i) * 8, () => pen("M0 0C27 -19 -17 -28 3 -55", null, lead, 4));
  pen("M222 123L356 25M235 122L369 28", null, ink, 5);
}
P["kuleshov-effect"] = [3.75, (t, on) => {
  const first = t < 1.2, last = t >= 2.75;
  const middle = on ? () => noodles(t) : face;
  return board(t, first ? 1 : last ? 3 : 2, first ? "무표정" : last ? "첫 얼굴 그대로" : on ? "국수" : "무표정", first || last ? face : middle, last ? middle : null);
}];

P["dolly-in"] = [3.8, (t, on) => {
  const f = ease(t, .55, 3.8);
  const scale = 1 / (1 - .5 * f);
  return board(t, 1, on ? "Dolly in · 전진" : "Zoom in · 줌인", () => {
    corridor(on ? 1 / (1 - .12 * f) : scale);
    actor(208 - 52 * scale, 110, scale);
  });
}];

P["jump-cut"] = [1.85, (t, on) => {
  const cut = on && t >= 1.5;
  const draw = time => {
    shore(time);
    actor(48 + 76 * time, 96 + 3 * Math.sin(time * 12), 1);
  };
  return board(t, cut ? 2 : 1, cut ? "2초 생략" : "걸어가는 중", () => draw(cut ? t + 2 : t), cut && t < 2.9 ? () => draw(1.49) : null);
}];
