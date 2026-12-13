let c;
function bind(ctx) {
  c = ctx;
}
const ink = "#181a19",
  paper = "#f6f1df",
  orange = "#ff8843",
  light = "#ffcc8e";
const clamp = (x) => Math.max(0, Math.min(1, x));
const mix = (a, b, f) => a + (b - a) * f;
function ease(t, a, b) {
  const f = clamp((t - a) / (b - a));
  return f * f * (3 - 2 * f);
}
function box(x, y, w, h, color, r = 0) {
  c.fillStyle = color;
  if (!r) return c.fillRect(x, y, w, h);
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function oval(x, y, w, h, color) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}
function path(points, color, width = 0) {
  c.beginPath();
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  if (width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  } else {
    c.fillStyle = color;
    c.fill();
  }
}
function text(str, x, y, size, color, weight = 650) {
  c.fillStyle = color;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = weight + " " + size + 'px -apple-system, BlinkMacSystemFont, "Malgun Gothic", sans-serif';
  c.fillText(str, x, y);
}
function shade(y, end, a, b) {
  const g = c.createLinearGradient(0, y, 0, end);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  return g;
}
function room(t, on) {
  const eye = 2 * ease(t, 0.45, 3.6);
  const gap = on ? 0.82 : -1.32;
  const X = (x, z) => 240 + (x * 284) / (z - eye);
  const Y = (y, z) => 141 + ((1.65 - y) * 284) / (z - eye);
  box(0, 141, 480, 160, shade(141, 300, "#5a5950", "#282b2b"));
  for (let i = -6; i <= 6; i++) path([240, 141, 240 + i * 165, 300], "#222523", 1);
  for (let z = 3; z <= 10; z++) box(0, Y(0, z), 480, 1, "#222523");
  const floor = Y(0, 10),
    top = Y(3.55, 10),
    a = X(0.72, 10),
    b = X(3.28, 10);
  box(0, 0, 480, floor, shade(20, floor, "#494f4b", "#a69f87"));
  for (let i = -5; i <= 5; i++) box(X(i, 10), 0, 1, floor, "#393b38");
  for (let i = -4; i <= 4; i += 2) {
    const x = X(i, 10);
    box(x - 13, top + 6, 26, 4, "#f6f0d6");
    path([x - 13, top + 10, x + 13, top + 10, x + 30, floor, x - 30, floor], "#ffe7af22");
  }
  for (const i of [-2, -1, 0]) {
    const x = X(i, 10),
      w = X(i + 0.8, 10) - x;
    box(x, floor - w, w, w, "#393d3b");
    box(x + 3, floor - w + 3, w - 6, w - 6, "#64675b");
    path([x + 4, floor - 4, x + w - 4, floor - w + 4], "#393d3b", 3);
    path([x + 4, floor - w + 4, x + w - 4, floor - 4], "#393d3b", 3);
  }
  box(a - 5, top - 5, b - a + 10, floor - top + 5, ink);
  box(a, top, b - a, floor - top, shade(top, floor, "#ff7d32", "#ffc885"));
  box(a - 3, top - 27, b - a + 6, 18, orange);
  text("EXIT", (a + b) / 2, top - 17, 14, ink, 800);
  path([a, floor, b, floor, X(3.28, 5), Y(0, 5), X(0.72, 5), Y(0, 5)], "#ffa25685");
  const low = Y(0, 5),
    high = Y(3.9, 5);
  for (const side of [-1, 1]) {
    const end = X(gap + side * 1.04, 5);
    const far = X(gap + side * 1.04, 5.35);
    const left = side < 0 ? -15 : end,
      right = side < 0 ? end : 500;
    path([end, high, far, Y(3.9, 5.35), far, Y(0, 5.35), end, low], "#222524");
    box(left, high, right - left, low - high, shade(high, low, "#555a57", "#303532"));
    for (let i = 0; i < 5; i++) {
      const x = end + (i * side * 284) / (5 - eye);
      box(x, high, 1, low - high, "#212522");
      box(x + 1, high, 1, low - high, "#747568");
      for (const y of [high + 20, low - 33]) oval(x + side * 11, y, 2, 2, "#292c29");
    }
    if (side === (on ? -1 : 1)) {
      const mark = end + side * 73;
      text("B–02", mark, Y(1.74, 5), 29, "#b4b6ab", 800);
      for (let j = -1; j <= 1; j++) {
        const x = mark + j * 16;
        path([x + side * 5, Y(1.44, 5) - 5, x, Y(1.44, 5), x + side * 5, Y(1.44, 5) + 5], "#b4b6ab", 3);
      }
    }
    box(left, Y(1, 5), right - left, 5, "#888473");
    box(left, low - 12, right - left, 12, "#202422");
    box(end - 2, high, 4, low - high, "#a6a18f");
    path([left, low, right, low, right + 14, low + 14, left - 12, low + 14], "#11141270");
  }
  box(14, 178, 114, 108, "#131715eb", 9);
  const map = (x) => 71 + 10 * x,
    origin = 273 - eye * 8;
  box(24, 190, 94, 85, "#343936");
  box(78, 188, 26, 5, orange);
  const target = map((2 * (5 - eye)) / (10 - eye));
  path([71, origin, 91, 192], on ? orange : "#807e74", 2);
  path([71, origin, target, 233], paper, 2);
  box(24, 230, map(gap - 1.04) - 24, 6, paper);
  box(map(gap + 1.04), 230, 118 - map(gap + 1.04), 6, paper);
  if (!on) oval(target, 233, 5, 5, orange);
  oval(71, origin, 5, 5, paper);
  return t < 0.45 ? "입구" : on ? "출구 보임" : "시야 차단";
}
function step(t, on) {
  const lift = ease(t, 1.6, 2.18) - ease(t, 2.58, 3.28);
  const shift = ease(t, 1.86, 3.12);
  const load = on * (ease(t, 0.52, 1.52) - ease(t, 2.64, 3.52));
  const center = 240 + 18 * ease(t, 2.87, 3.63);
  const hip = center - 34 * load,
    y = 128 + 7 * load + 3 * Math.sin(shift * Math.PI);
  box(0, 0, 480, 300, shade(0, 300, "#262b2a", "#41453e"));
  for (let i = 0; i < 480; i += 30) box(i, 0, 1, 300, "#c8cfbf15");
  for (let i = 6; i < 300; i += 30) box(0, i, 480, 1, "#c8cfbf15");
  box(0, 247, 480, 53, "#292c29");
  box(0, 246, 480, 2, "#8b8f82");
  box(180, 248, 45, 6, load > 0.5 ? orange : paper, 3);
  box(266 + 36 * shift, 248, 45, 6, lift > 0.06 ? "#585d55" : paper, 3);
  oval(249, 246, 106, 6, "#15171688");
  c.lineCap = "round";
  for (const s of [-1, 1]) {
    const x = hip + s * 16,
      foot = s < 0 ? 202 : 278 + 36 * shift,
      h = s < 0 ? 237 : 237 - 43 * lift;
    const knee = (x + foot) / 2 + s * (6 + lift * (s > 0 ? 14 : 0));
    const mid = (y + h) / 2 + 3 - (s > 0 ? 9 * lift : 0);
    path([x, y, knee, mid], s < 0 ? "#a9aca2" : "#cdcfc3", 26);
    path([knee, mid, foot, h], "#797f79", 18);
    oval(knee, mid, 11, 11, "#dad9c9");
    path([foot, h - 6, foot, h + 1, foot + s * 13, h + 3], paper, 13);
  }
  const chest = hip + 6 * load;
  path([hip, y, chest, y - 47], "#181e1e", 46);
  path([chest - 25, y - 46, chest + 25, y - 46, hip + 20, y - 9, hip - 20, y - 9], "#59615d");
  for (const s of [-1, 1]) {
    const x = chest + s * 25;
    const reach = lift * 10;
    path([x, y - 44, x + s * 29, y - 17 - reach, x + s * 52, y - 3 - 2 * reach], paper, 13);
    oval(x, y - 44, 10, 10, "#b2b6ab");
    oval(x + s * 52, y - 3 - 2 * reach, 8, 9, "#b2b6ab");
  }
  oval(chest, y - 72, 17, 21, paper);
  box(chest - 15, y - 76, 30, 10, ink, 5);
  box(chest - 6, y - 72, 12, 2, orange);
  c.setLineDash([5, 5]);
  path([hip, y, hip, 245], orange, 2);
  c.setLineDash([]);
  oval(hip, y, 10, 10, ink);
  oval(hip, y, 7, 7, orange);
  path([hip - 9, y, hip - 27, y - 15, 83, y - 15], orange, 1.4);
  text("골반", 64, y - 15, 17, light);
  path([hip - 6, 239, hip + 6, 239, hip, 247], orange);
  if (lift > 0.05) text(on ? "디딘 발 위" : "발 바깥", hip, 274, 18, light);
  return t < 0.5 ? "준비" : t < 1.65 ? (on ? "왼쪽으로 이동" : "중심 고정") : t < 3.24 ? "한 발 들기" : "착지";
}
function party(t, on) {
  const fade = ease(t, 1.12, 1.78) - ease(t, 4.1, 4.72);
  const swap = ease(t, 1.85, 2.9);
  const x = [101, 240 + 139 * swap, 379 - 139 * swap];
  box(0, 0, 480, 300, shade(0, 300, "#abae9f", "#f6eed6"));
  oval(240, 142, 119, 119, "#fff8de70");
  path([0, 143, 50, 107, 94, 140, 137, 116, 240, 186, 365, 100, 417, 126, 480, 84, 480, 300, 0, 300], "#8e968630");
  box(0, 224, 480, 76, "#b5b5a6");
  for (const i of [0, 2, 1]) {
    const s = i === 1 ? 1 : i === 2 ? -1 : 0;
    const dy = s * Math.sin(swap * Math.PI) * 35;
    const scale = 1 + dy / 300;
    c.save();
    c.translate(x[i], 230 + dy);
    c.scale(scale, scale);
    oval(0, 0, 56, 7, "#1a231c44");
    const knight = on && i === 0,
      mage = on && i === 1,
      scout = on && i === 2;
    function hero(dark) {
      const base = dark ? ink : ["#656f70", "#de6d31", "#59625a"][i];
      const trim = dark ? ink : paper;
      const suit = dark ? ink : "#333b39";
      c.lineCap = "round";
      if (scout) {
        path([-5, -110, -15, -151, -7, -176, 4, -143, 8, -116], base);
        path([-9, -107, 12, -151, 27, -157, 16, -125], base);
        path([10, -90, 36, -104, 65, -93, 44, -89, 53, -80, 25, -86, 16, -71], base);
      }
      for (const a of [-1, 1]) {
        const f = knight ? 25 : scout ? 19 : 14;
        path([a * 12, -49, a * f, -8, a * (f + 8), -6], suit, 15);
        path([a * 18, -80, a * (mage ? 39 : 32), mage ? -63 : -49], suit, 15);
        oval(a * (mage ? 39 : 32), mage ? -63 : -49, 8, 9, base);
      }
      if (mage) {
        path([-39, -8, -16, -81, 16, -81, 39, -8], base);
        path([39, -6, 39, -111], suit, 6);
        path([39, -98, 25, -116, 39, -137, 53, -116], base);
        oval(39, -116, 6, 8, trim);
      }
      box(-24, -89, 48, 55, base, 13);
      if (knight) {
        box(-44, -95, 88, 28, base, 10);
        path([-44, -91, -37, -110, -28, -95, -19, -107, -12, -89], base);
        path([44, -91, 37, -110, 28, -95, 19, -107, 12, -89], base);
        path([18, -74, 41, -84, 62, -74, 58, -37, 41, -21, 22, -37], suit);
        path([25, -69, 41, -77, 55, -69, 52, -41, 41, -30, 29, -41], trim);
      }
      box(-21, -129, 42, 43, base, 16);
      box(-16, -112, 32, 13, suit, 5);
      if (!dark) for (const a of [-1, 1]) box(a * 7 - 2, -108, 4, 6, trim, 1);
      if (mage) {
        path([-29, -124, -10, -165, 10, -179, 6, -163, 26, -124], base);
        oval(0, -124, 43, 8, base);
        box(-21, -137, 42, 6, trim, 3);
      }
      box(-22, -54, 44, 7, suit);
      if (i === 0) path([-9, -79, 9, -79, 8, -66, 0, -60, -8, -66], trim);
      if (i === 1) path([0, -85, 4, -76, 14, -75, 6, -68, 9, -58, 0, -64, -9, -58, -6, -68, -14, -75, -4, -76], trim);
      if (i === 2) path([-11, -63, 0, -81, 11, -63, 0, -68], trim);
    }
    hero(true);
    if (fade < 1) {
      c.globalAlpha = 1 - fade;
      hero(false);
    }
    c.restore();
    if (fade < 0.2) text(["수호자", "마법사", "정찰병"][i], x[i], 264, 18, ink);
  }
  return fade < 0.2 ? "직업 확인" : swap > 0 && swap < 1 ? "자리 바꾸기" : "역광";
}
function jump(t, on) {
  const start = clamp((t - 0.68) / 1.1),
    move = ease(t, 1.84, 2.28);
  const f = clamp((t - 2.45) / 1.88);
  const shift = on * 12 * move;
  const rise = on ? 144 - 392 * f + 440 * f * f : 144 + 48 * clamp(f * 3) ** 2;
  const y = t < 2.45 ? 192 - 48 * start : rise;
  const x = 228 + shift;
  box(0, 0, 480, 300, shade(0, 300, "#202526", "#454e4b"));
  for (let i = 0; i < 480; i += 48) {
    box(i, 0, 2, 300, "#161c1e66");
    for (let j = 0; j < 300; j += 48) box(i, j, 48, 2, "#161c1e66");
  }
  for (let i = -12; i < 480; i += 48) {
    box(i, 258, 46, 42, "#1d2425");
    box(i, 258, 46, 6, "#b8b7a5");
    box(i + 6, 270, 6, 6, "#535854");
  }
  for (let i = 0; i < 240; i += 48) {
    box(i, 96, 46, 48, "#767c74");
    box(i + 4, 100, 38, 40, "#545b56");
    box(i + 9, 105, 28, 29, "#3b413e");
    box(i, 138, 48, 6, "#c5c5b6");
  }
  const detail = t >= 1.75 && t < 2.65;
  if (detail) {
    box(228, 132, 12, 12, orange);
    path([228, 132, 176, 80, 151, 80], light, 1.5);
    box(15, 42, 140, 94, ink, 6);
    const edge = 86,
      left = edge - 32 + (shift * 16) / 6;
    box(22, 48, 64, 32, "#898c80");
    box(54, 64, 32, 16, orange);
    box(left, 80, 148 - left, 48, paper);
    for (let i = 0; i <= 7; i++) box(22 + 16 * i, 48, 1, 80, "#14181677");
    for (let i = 0; i <= 5; i++) box(22, 48 + 16 * i, 126, 1, "#14181677");
    path([edge, 47, edge, 129], orange, 2);
    text(on && move === 1 ? "2 px 이동" : "2 px 겹침", 85, 160, 18, light);
  }
  oval(x + 36, 255, 34, 4, "#161a1b66");
  c.save();
  c.translate(x, y);
  box(0, 0, 72, 36, paper);
  box(12, 6, 54, 24, ink);
  box(30, 12, 6, 12, orange);
  box(48, 12, 6, 12, orange);
  box(12, 36, 48, 18, orange);
  for (const a of [0, 1]) {
    box(a * 60, 42, 12, 12, paper);
    box(12 + a * 30, 54, 18, 12, paper);
  }
  c.restore();
  if (detail && !on) box(228, 144, 12, 6, orange);
  return t < 0.68 ? "준비" : t < 1.78 ? "점프" : t < 2.45 ? (on ? "보정" : "충돌") : t < 4.33 ? (on ? "통과" : "낙하") : "착지";
}
function doorClosure(t) {
  return ease(t, 0.85, 1.65) - ease(t, 3.45, 4.25);
}
function sound(t, on) {
  const door = doorClosure(t),
    cut = on * door;
  box(0, 0, 480, 300, shade(0, 300, "#242826", "#414640"));
  for (let i = 0; i < 480; i += 24) box(i, 0, 1, 300, "#cbd2b909");
  const beat = 0.5 + 0.5 * Math.cos((2 * Math.PI * t) / 0.5);
  for (let i = 0; i < 7; i++) {
    const r = 65 + i * 47 + (42 * (t % 0.5)) / 0.5;
    for (const side of [0, 1]) {
      c.save();
      c.beginPath();
      c.rect(side * 240, 0, 240, 220);
      c.clip();
      c.strokeStyle = orange;
      c.globalAlpha = (1 - i * 0.077) * (1 - side * cut * 0.84);
      c.lineWidth = 2.6;
      c.beginPath();
      c.arc(81, 120, r, -0.44, 0.44);
      c.stroke();
      c.restore();
    }
  }
  for (const s of [0, 1]) {
    const h = 55 + door * 55;
    box(227, s ? 220 - h : 0, 26, h, "#161c19");
    box(231, s ? 220 - h + 3 : 0, 18, h - 3, "#a9a99a");
    box(232, s ? 222 - h : h - 8, 16, 6, orange);
  }
  box(45, 76, 66, 88, ink, 9);
  box(50, 81, 56, 78, "#697066", 5);
  oval(78, 99, 10, 10, ink);
  oval(78, 133, 21, 21, ink);
  oval(78, 133, 10 + beat * 5, 10 + beat * 5, orange);
  c.lineCap = "round";
  c.strokeStyle = paper;
  c.lineWidth = 9;
  c.beginPath();
  c.arc(395, 120, 34, Math.PI, Math.PI * 2);
  c.stroke();
  for (const s of [-1, 1]) box(385 + s * 31, 115, 20, 34, paper, 8);
  text("음원", 78, 189, 17, paper);
  text("듣는 위치", 395, 189, 17, paper);
  box(0, 220, 480, 80, "#191b1a");
  for (let i = 0; i < 26; i++) {
    const amp = (0.66 + 0.34 * Math.cos(t * 12.566 + i * 0.81)) * (1 - (0.35 * i) / 26);
    const h = 46 * amp * (1 - cut * (0.6 + 0.39 * ease(i, 2, 19)));
    box(80 + i * 12.1, 280 - h, 8, Math.max(2, h), orange, 1);
  }
  text("저음", 42, 262, 17, paper);
  text("고음", 436, 262, 17, paper);
  return door === 1 ? "문 닫힘" : door === 0 ? "문 열림" : t < 2 ? "닫는 중" : "여는 중";
}
function shop(t, on) {
  const loaded = t >= 2.32,
    hit = t >= 3.08;
  const offset = loaded || on ? 72 : 0;
  const target = on ? 218 : 146;
  box(0, 0, 480, 300, "#383d39");
  box(74, 21, 332, 264, "#1c211f55", 16);
  box(74, 15, 332, 264, paper, 16);
  text("FIELD SHOP", 159, 42, 16, ink, 850);
  box(96, 60, 288, 1, "#cecebf");
  if (offset) {
    box(96, 69, 288, 97, loaded ? "#e9ae77" : "#ddded1", 7);
    if (loaded) {
      oval(240, 123, 53, 5, "#7a542d40");
      c.strokeStyle = paper;
      c.lineWidth = 7;
      c.beginPath();
      c.arc(269, 101, 13, 0, Math.PI * 2);
      c.stroke();
      box(209, 82, 58, 42, paper, 8);
      oval(238, 84, 29, 6, "#fff9e6");
      oval(238, 84, 23, 4, "#51372b");
      path([228, 109, 239, 94, 249, 109], orange);
    } else text("이미지 불러오는 중", 240, 104, 16, "#65675f");
  }
  text("캠핑 머그", 135, 110 + offset, 18, ink);
  text("12,000원", 344, 110 + offset, 17, ink);
  box(96, 126 + offset, 141, 41, hit && on ? orange : ink, 7);
  text(hit && on ? "담기 완료" : "담기", 166, 147 + offset, 18, hit && on ? ink : paper);
  if (loaded) {
    box(100, 126, 133, 36, hit && !on ? orange : "#f8f5e8", 6);
    text("상세 보기", 166, 146, 17, ink);
  }
  if (hit && !on) {
    box(88, 167, 304, 98, "#e1dfd0", 8);
    text("상품 상세", 240, 198, 18, ink);
    text("용량 350 mL  ·  무게 180 g", 240, 237, 16, "#56564e");
  }
  const fly = ease(t, 0.42, 1.98);
  const x = mix(370, 181, fly),
    y = mix(249, target, fly);
  if (hit && t < 3.62) {
    c.strokeStyle = orange;
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x, y, 14 + 26 * ease(t, 3.08, 3.62), 0, Math.PI * 2);
    c.stroke();
  }
  const cursor = [x, y, x + 5, y + 32, x + 12, y + 24, x + 20, y + 37, x + 26, y + 33, x + 18, y + 20, x + 29, y + 18, x, y];
  path(cursor, paper, 4);
  path(cursor, ink);
  return hit ? (on ? "담기 완료" : "잘못 누름") : loaded ? "이미지 도착" : "담기로 이동";
}
function makeMusic(ctx) {
  const rate = ctx.sampleRate,
    buf = ctx.createBuffer(1, rate * 5, rate);
  const values = buf.getChannelData(0);
  const notes = [262, 330, 392, 494, 392, 330, 294, 392, 330, 294];
  for (let j = 0; j < values.length; j++) {
    const time = j / rate,
      u = time % 0.5,
      phase = 2 * Math.PI * notes[Math.floor(time * 2)] * u;
    const env = Math.min(1, u * 150) * Math.exp(-4 * u) * clamp((0.5 - u) * 50);
    values[j] =
      env * (0.24 * Math.sin(phase) + 0.13 * Math.sin(2 * phase) + 0.08 * Math.sin(4 * phase) + 0.055 * Math.sin(8 * phase));
  }
  return buf;
}
export {
  c,
  bind,
  ink,
  paper,
  orange,
  light,
  clamp,
  mix,
  ease,
  box,
  oval,
  path,
  text,
  shade,
  room,
  step,
  party,
  jump,
  doorClosure,
  sound,
  shop,
  makeMusic
};

export const muted = "#b2baaf",
  panel = "#424943",
  grey = "#70796f",
  tau = 2 * Math.PI;
export function local(x, y, draw, angle = 0, scale = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  draw();
  c.restore();
}
export function ring(x, y, r, color, w = 3, part = 1) {
  c.beginPath();
  c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + tau * part);
  c.strokeStyle = color;
  c.lineWidth = w;
  c.stroke();
}
export function pill(label, x, y, fg = paper, bg = ink, size = 20) {
  text("", 0, 0, size, fg);
  const w = c.measureText(label).width + 28;
  box(x - w / 2, y - size * 0.87, w, size * 1.74, bg, 8);
  text(label, x, y, size, fg);
}
export function meter(x, y, w, v, color = orange, h = 12, bg = "#141917") {
  box(x, y, w, h, bg, h / 2);
  if (v > 0) box(x, y, w * clamp(v), h, color, h / 2);
}
export function arrow(x, y, u, v, color = paper, width = 3) {
  const a = Math.atan2(v - y, u - x);
  path([x, y, u, v], color, width);
  local(u, v, () => path([-12, -7, 2, 0, -12, 7], color), a);
}
export function star(x, y, r, color = orange, n = 4) {
  const points = [];
  for (let i = 0; i < 2 * n; i++) {
    const a = (i * Math.PI) / n,
      l = i % 2 ? r * 0.36 : r;
    points.push(x + l * Math.sin(a), y - l * Math.cos(a));
  }
  path(points, color);
}
export function grid() {
  box(0, 0, 480, 300, shade(0, 300, "#222825", "#363e38"));
  for (let i = 0; i < 480; i += 40) box(i, 0, 1, 300, "#bac7ad10");
  for (let j = 10; j < 300; j += 40) box(0, j, 480, 1, "#bac7ad10");
}
export function cursor(x, y, down) {
  local(
    x,
    y,
    () => {
      if (down) ring(0, 0, 19, orange, 4);
      const a = [0, 0, 5, 32, 12, 24, 20, 37, 26, 33, 18, 20, 29, 18, 0, 0];
      path(a, paper, 5);
      path(a, ink);
    },
    0,
    down ? 0.85 : 1
  );
}
export function check(x, y, color = orange) {
  path([x - 10, y, x - 3, y + 7, x + 11, y - 8], color, 5);
}
export function cross(x, y, color = orange) {
  path([x - 8, y - 8, x + 8, y + 8], color, 4);
  path([x + 8, y - 8, x - 8, y + 8], color, 4);
}
export function badge(x, y, label, active = false) {
  oval(x, y, 19, 19, active ? orange : paper);
  text(label, x, y, 20, ink);
}
export function gem(x, y, r = 16, color = orange) {
  local(
    x,
    y,
    () => {
      path([-18, -5, -10, -14, 10, -14, 18, -5, 0, 17], color);
      path([-18, -5, 18, -5, 0, 17], "#19181444");
      path([-9, -5, 0, -14, 9, -5, 0, 17], "#fff6cd66");
      path([-18, -5, 18, -5], "#fffeecab", 2);
    },
    0,
    r / 16
  );
}
export function burst(x, y, r, f, color = orange) {
  local(x, y, () => {
    for (let i = 0; i < 10; i++) {
      c.rotate(tau / 10);
      const k = r * (i % 2 ? 0.74 : 1);
      path([k * f, -3, k * (0.5 + 0.5 * f), 0, k * f, 3], color);
    }
  });
}
export function dial(x, y, r, v, color = orange) {
  ring(x, y, r, "#171c19", 10);
  ring(x, y, r, color, 10, v);
  const a = v * tau;
  path([x, y, x + Math.sin(a) * r * 0.73, y - Math.cos(a) * r * 0.73], paper, 4);
  oval(x, y, 6, 6, paper);
}
