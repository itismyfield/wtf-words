import { c, tau, clamp, ease, mix, box, oval, path, local, ring, text } from "../illustrations.js";

export const P = {};
const ink = "#30213f", cream = "#fff9d8", gold = "#ffdb59", mint = "#63ffbb", red = "#ff654b";
const palette = {
  i: "#c7dafa", k: ink, w: cream, y: gold, g: "#ed913d", a: "#8cfeff", b: "#53adea", d: "#46538b",
  e: "#ffe3b4", n: "#e79b71", z: "#ff897c", r: "#db4359", m: "#8a3551", s: "#985837",
  p: "#6e378d", v: "#b254c5", l: "#fa94d8", t: "#209488", f: mint
};
const roles = [
  ["#52334c", "#a55237", "#f28a38", "#ffcc67", "#3c4f9a", "#699df5"],
  ["#342653", "#563a85", "#8952c0", "#dd9afa", "#a02052", "#ff4d57"],
  ["#164b61", "#197777", "#2cba92", "#98f690", "#179383", "#f7ffdb"]
];
const sprites = new Map();
function sprite(rows, colors = palette) {
  const image = document.createElement("canvas");
  image.width = Math.max(...rows.map(row => row.length));
  image.height = rows.length;
  const g = image.getContext("2d");
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) if (row[x] !== " ") {
      g.fillStyle = colors[row[x]];
      g.fillRect(x, y, 1, 1);
    }
  });
  return image;
}
function stamp(rows, x, y) {
  if (!sprites.has(rows)) sprites.set(rows, sprite(rows));
  c.drawImage(sprites.get(rows), x, y);
}
const locks = [
  ["    kkk     kk", "   k322kkkkk32k", "   k1322333321k", "    k123333332kk"],
  [" kkkkkk", "k233332kk   kk", "k32112222kkyyyk", "k21kkk1222kgygkk", "k1k   k1122kkk"],
  ["             kkk", "      kk    kffk", "      kfkkkkftk", "       ktffftk", "        ktttk"]
];
const face = [
  "       kkkkkkkkk", "     kk223333322kk", "   kk2233444333322k", "  k2233443333333332k",
  " k123333332333323332k", " k123333322333222332k", "k1232233223322n22332k", "k1122222n232neen2222k",
  "k112221nn22neeeenk22k", "k01221neekkkkeeekkkek", "k0101neekwakeeekwakek", "k01ennnekabkeeekabkek",
  "k012nnnekddkeeekddkek", "k0111nnneeeeeeeeeeeek", " k0111nzzeeeeeeeezzk", " k00111nneeeekeeeek",
  "  k00111knneeeeeek", "   kkkk05kkkkkkkk", "     k655556665k", "   kk566666yg55kk",
  "  k665ww655y55666k", "  k6555w655555655k", "  kggk5555gy55kggk", "  kenk5555yg55kenk",
  "  kkkkddddkkdddkkk", "    k56665555665k", "   k5665555556655k", "   kkkkkkkkkkkkkkk",
  "     kdddk  kdddk", "     kgggk  kgggk", "    kddddk  kddddk", "    kkkkkk  kkkkkk"
];
const shield = [
  "     kkkkk", "  kkkywwwykkk", " kywwydddywwyk", " kydbbbbbbbdgk", " kgbbaaaaabdgk",
  " kgbbdkkkdbdgk", " kgbbdkkkdbdgk", " kgbbdkkkdbdgk", " kgbbdkkkdbdgk", " kgbbdkkkdbdgk",
  " kgdbdkkkdbdgk", "  kgddkkkddgk", "  kygddkddgyk", "   kygdddggk", "    kyggggk", "     kyggk", "      kkk"
];
const staff = ["    kk", " k kyyk k", "kykywwykyk", "kywaaaawyk", "kgaffftagk", " kgattagk", "  kgyygk", "   kggk", "   kyyk", ...Array(17).fill("   ksk"), "   kgk", "    k"];
const blade = ["   k", "  kwk", " kawbk", ...Array(13).fill(" kawbk"), "kywwyyk", "kggyggk", "  kgk", "  ksk", "  ksk", "  kyk", "   k"];
const beast = [
  "  kk               kk", " kwk               kwk", " kwik    kkkkk    kiwk", " kgywkkkklllllkkkkwygk",
  "  kgylvvvvvvvvvvvlygk", "  kpvvvlllllllvvvvvpk", " kpvvlvvvvvvvvvvvlvvpk", " kpvppppvvvvvvvppppvpk",
  "kpvpkkyykkvpvkkyykkvppk", "kpvppkywyykkkyywykppvpk", "kppppkggggkkkggggkppppk", "kpppppkkkkpppkkkkpppppk",
  " kpppppppppppppppppppk", " kpppkkwwkkkkkwwkkpppk", "  kpppkwwkrrrkwkppppk", "   kpppkkmrrrmkppppk",
  "  kvvppppkkkkppppvvvk", " klvvvpppppppppppvlvvk", " kwwwkddppppppddkwwwkk", "  kkkpddkkkkkkddpkkk",
  "    kpppk    kpppk", "   kwwwik    kiwwwk", "   kkkkkk    kkkkkk"
];
const chest = ["   kkkkkkkkkkkkkkk", "  kgwwyyyyyyyywwwgk", " kgysggsgggggsssyygk", " kysrssrrrrrrsrssygk", " kysmssmmmmmmssmsygk", " kyyyyyykkkkkyyyyyyk", " kgggggkywwwykgggggk", " kysksskyykyyksssygk", " kysrsskggkggkrsrygk", " kysrssskkkkksrsrygk", " kgsmssmmmmmmssmsggk", " kgggggggggggggggggk", "  kkkkkkkkkkkkkkkkk"];
function hero(role) {
  if (!sprites.has(role)) {
    const colors = { ...palette };
    roles[role].forEach((color, i) => { colors[i + 1] = color; });
    colors[0] = ink;
    sprites.set(role, sprite([...locks[role], ...face], colors));
  }
  return sprites.get(role);
}
const fields = new Map();
function field(trail = false, close = false) {
  if (!fields.has(trail)) {
    const image = document.createElement("canvas");
    image.width = 240;
    image.height = 150;
    const g = image.getContext("2d");
    let seed = 325;
    const rand = n => Math.floor(n * ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296));
    const rect = (x, y, w, h, color) => {
      g.fillStyle = color;
      g.fillRect(Math.round(x), Math.round(y), w, h);
    };
    function spot(x, y, w, h, color) {
      for (let j = -h; j <= h; j++) {
        const r = Math.round(w * Math.sqrt(1 - j * j / (h * h + 1)));
        rect(x - r, y + j, r * 2 + 1, 1, color);
      }
    }
    for (let y = -8; y < 160; y += 10) for (let x = ((y + 8) % 20) * 2 - 20; x < 265; x += 40) {
      const color = ["#8acb4e", "#99d759", "#94d455", "#94d858"][rand(4)];
      for (let j = -10; j < 10; j++) {
        const w = 20 - 2 * Math.abs(j);
        rect(x - w, y + j, w * 2, 1, color);
      }
    }
    for (let i = 0; i < 1550; i++) {
      const x = rand(240), y = rand(150);
      rect(x, y, rand(3) + 1, 1, i % 2 ? "#aee85d" : "#79bf49");
      if (i % 5 === 0) rect(x + 1, y - 1, 1, 2, "#c6ee69");
    }
    if (trail) for (let x = -5; x < 244; x++) {
      const y = 129 - x * 0.43 + 6 * Math.sin(x / 27), w = 14 + rand(4);
      rect(x, y - w, 1, w * 2, "#d4bf62");
      rect(x, y - w + 2, 1, w * 2 - 5, "#f3d586");
      for (let j = 0; j < 6; j++) rect(x, y + rand(25) - 12, 2, 1, j % 2 ? "#efc675" : "#ffe497");
    }
    for (const [x, y] of [[27, 67], [59, 35], [98, 23], [153, 27], [218, 82], [205, 116], [38, 119], [18, 106]]) {
      spot(x, y + 3, 10, 4, "#67aa45");
      rect(x - 7, y - 4, 14, 8, "#647b61");
      rect(x - 6, y - 6, 12, 8, "#99aa79");
      rect(x - 5, y - 6, 10, 5, "#c4cf93");
      rect(x - 6, y - 4, 3, 2, "#dddfad");
      for (let i = 0; i < 5; i++) {
        const u = x + rand(13) - 6, v = y + rand(7) + 4;
        spot(u, v + 1, 2, 1, "#519c47");
        rect(u - 1, v, 3, 1, cream);
        rect(u, v - 1, 1, 3, cream);
        rect(u, v, 1, 1, "#ff9f35");
      }
    }
    for (const [x, y, r] of [[4, 63, 22], [29, 40, 20], [66, 19, 21], [126, 11, 23], [168, 16, 18], [241, 42, 19], [242, 101, 16], [8, 164, 26], [44, 168, 24], [200, 169, 27], [234, 158, 23]]) {
      spot(x, y, r + 4, 9, "#31784480");
      spot(x, y, 10, 4, "#644339");
      rect(x - 7, y - 22, 14, 23, "#895738");
      rect(x - 5, y - 18, 3, 17, "#b2733a");
      const leaves = ["#145949", "#20834b", "#40a843", "#7dc938", "#b3e543", "#e0f475"];
      for (let i = 0; i < 70; i++) {
        const a = i * 2.4, d = r * Math.sqrt(1 - i / 70), u = Math.cos(a) * d, v = Math.sin(a) * d;
        const tone = Math.max(0, Math.min(3, Math.floor(1.6 - (v * 1.7 + u) / r)));
        for (let j = 0; j < 3; j++) spot(x + u - j, y - r - 7 + v - j * 2, 6 - j * 2, 5 - j * 2, leaves[tone + j]);
      }
    }
    const shade = g.createRadialGradient(120, 74, 49, 120, 74, 139);
    shade.addColorStop(0, "#27543700");
    shade.addColorStop(1, "#10274390");
    rect(0, 0, 240, 150, shade);
    fields.set(trail, image);
  }
  c.imageSmoothingEnabled = false;
  if (close) c.drawImage(fields.get(trail), 25, 15, 190, 119, 0, 0, 480, 300);
  else c.drawImage(fields.get(trail), 0, 0, 480, 300);
}
function health(x, y, hp, enemy = false, mark = null) {
  const color = mark?.muted ? "#e7d085" : enemy ? red : mint;
  box(x - 25, y - 4, 50, 9, ink, 2);
  box(x - 23, y - 2, Math.round(46 * hp), 5, color);
  box(x - 23, y - 2, Math.round(46 * hp), 1, "#ffffffaa");
  if (!mark) return;
  if (enemy && mark.shape) {
    path([x - 32, y - 16, x - 16, y + 12, x - 48, y + 12], ink);
    path([x - 32, y - 10, x - 21, y + 9, x - 43, y + 9], color);
  } else {
    oval(x - 32, y, 12, 12, ink);
    oval(x - 32, y, 9, 9, color);
  }
}
function unit(role, x, y, t, size = 2, { walk = false, swing = 0, hp = 1, attached = false, mark } = {}) {
  const bob = Math.round((walk ? 3 * Math.abs(Math.sin(t * 10)) : Math.sin(t * 4 + role)) * size);
  oval(x, y, 12 * size, 3 * size, "#36402e66");
  local(Math.round(x), Math.round(y - bob), () => {
    const body = hero(role);
    c.drawImage(body, -10, -body.height);
    if (!role) {
      stamp(shield, 1, -18);
      for (let i = 0; i < 4; i++) {
        const lit = !attached || hp * 4 >= 4 - i;
        box(7, -14 + 2 * i, 3, 1.6, lit ? mint : "#453655");
        if (lit) box(7, -14 + 2 * i, 1, 1, cream);
      }
    } else if (role === 1) local(8, -10, () => stamp(blade, -3, -20), 0.34 + swing * 1.08);
    else stamp(staff, 5, -29);
  }, walk ? 0.08 : 0, size);
  if (!attached) health(x, y - 38 * size - 10, hp, false, mark);
}
function foe(x, y, t, hp, size = 3, mark = null, recoil = 0) {
  oval(x, y, size * 12, size * 3, "#36402e6e");
  const lift = Math.round(3 * Math.sin(t * 5) + 14 * recoil);
  local(x + 12 * recoil, y - lift, () => stamp(beast, -11, -23), recoil * 0.23, size);
  health(x, y - size * 23 - 15, hp, true, mark);
}
function portraits(leader, start = 166, y = 263, manual = [1]) {
  for (let role = 0; role < 3; role++) {
    const x = start + role * 74, selected = role === leader;
    box(x - 32, y - 33, 64, 68, ink, 10);
    box(x - 29, y - 30, 58, 62, selected ? gold : "#9b94bd", 7);
    box(x - 26, y - 27, 52, 56, roles[role][0], 5);
    c.drawImage(hero(role), 0, 1, 21, 21, x - 22, y - 27, 44, 44);
    box(x - 26, y + 11, 52, 18, ink, 3);
    text(manual.includes(role) ? "수동" : "자동", x, y + 21, 14, selected ? gold : cream);
    if (selected) {
      path([x - 13, y - 46, x + 13, y - 46, x, y - 30], ink);
      path([x - 8, y - 44, x + 8, y - 44, x, y - 34], gold);
    }
  }
}
function party(t, x, y, walk = false) {
  unit(1, x - 76, y - 38, t, 1.5, { walk });
  unit(2, x - 94, y + 30, t, 1.5, { walk });
  unit(0, x, y, t, 1.5, { walk });
}
function label(str, x, y, color = cream, size = 20) {
  text(str, x, y, size, ink, 900);
  c.lineWidth = 5;
  c.lineJoin = "round";
  c.strokeStyle = ink;
  c.strokeText(str, x, y);
  text(str, x, y, size, color, 900);
}
function tap(x, y, age) {
  if (age < 0 || age > 0.52) return;
  const radius = 10 + age * 59;
  ring(x, y, radius, ink, 6);
  ring(x, y, radius, cream, 3);
  oval(x, y, 6, 6, cream);
}
function battle(t, age, hp, feedback, marker, critical) {
  field(false, true);
  unit(0, 129, 132, t, 2.25);
  unit(2, 74, 226, t, 2.25);
  const swing = ease(age, -0.29, 0) - ease(age, 0.09, 0.52);
  const recoil = feedback && age >= 0 ? 1 - ease(age, 0, 0.31) : 0;
  unit(1, 219 + swing * 58, 197 - swing * 10, t, 2.75, { swing });
  foe(364, 176, t, hp, 3.5, null, recoil);
  if (marker && age >= 0 && age < 0.24) {
    for (let i = 0; i < 4; i++) local(361, 137, () => {
      path([8, 0, 36, 0], ink, 11);
      path([8, 0, 36, 0], gold, 7);
      path([8, 0, 32, 0], "#fff", 4);
    }, tau * (i + 0.5) / 4, critical ? 1.3 : 1);
  }
  if (feedback && age >= 0 && age < 0.74) {
    label(critical ? "348" : "126", 371, 46 - 22 * age, critical ? "#ffac36" : "#fff", critical ? 39 : 29);
    for (let i = 0; i < 8 && recoil; i++) local(361, 137, () => {
      const d = 72 - 29 * recoil;
      box(d, -3, 10 * recoil, 6, i % 2 ? cream : gold);
    }, i * tau / 8);
  }
  portraits(1);
}
function feedback(t, on, full) {
  const hits = [1.647, 2.914, 4.18], n = hits.filter(at => t >= at).length;
  const next = hits[n];
  const age = t - (next && next - t <= 0.29 ? next : hits[n - 1] ?? hits[0]);
  battle(t, age, [1, 0.82, 0.34, 0.16][n], full && on, on, n === 2);
  tap(364, 138, t - 0.56);
  return !n ? "적 선택" : on && age >= 0 && age < 0.24 ? "명중" : "자동 공격";
}
P.confirm = [2.97, (t, on) => feedback(t, on, true)];
P.hitmarker = [2.97, (t, on) => feedback(t, on, false)];
P.buffer = [
  2.52,
  (t, on, p) => {
    const frame = Math.floor(t * 5), pressed = frame >= p.press, ready = frame >= p.lock;
    const saved = on && p.press >= p.lock - p.buffer;
    const second = saved && ready;
    const age = second ? t - p.lock / 5 : t - 1.3;
    battle(t, age, second ? 0.39 : t >= 1.3 ? 0.82 : 1, true, true, second);
    tap(364, 138, t - p.press / 5);
    if (pressed) label(!saved ? "입력 무시" : ready ? "연속 공격" : "입력 저장", 226, 44, saved ? gold : cream);
    return !ready ? "공격 동작 중" : second ? "바로 실행" : "대기";
  }
];
P.hud = [
  3.2,
  (t, on) => {
    field(false, true);
    const damage = Math.min(3, Math.floor(t)), hp = 1 - damage / 4;
    const recoil = damage ? 1 - ease(t - damage, 0, 0.35) : 0;
    unit(1, 103, 117, t, 2);
    unit(2, 69, 216, t, 2);
    unit(0, 224 - recoil * 10, 207, t, 4.25, { hp, attached: on });
    foe(399 - recoil * 65, 185, t, 1, 3);
    portraits(0);
    return on ? "방패의 빛" : "머리 위 체력 바";
  }
];
P.redundant = [
  3.2,
  (t, on) => {
    field(false, true);
    const mark = { shape: on, muted: t > 1.6 };
    unit(1, 116, 116, t, 1.9, { mark });
    unit(2, 80, 222, t, 1.9, { mark });
    unit(0, 211, 184, t, 2.2, { mark });
    foe(335, 122, t, 1, 2.6, mark);
    foe(409, 212, t, 1, 2.6, mark);
    portraits(0);
    return mark.muted ? "표시 색이 비슷할 때" : "적과 아군";
  }
];
P.deadzone = [
  3.65,
  (t, on, p) => {
    const release = ease(t, 0.54, 1.3), input = mix(0.78, p.rest, release), zone = p.zone || 0;
    const output = clamp((input - zone) / (1 - zone));
    const drift = Math.max(0, t - 1.3) * output * 310;
    field(true);
    oval(268, 162, 32, 12, ink);
    oval(268, 162, 29, 10, gold);
    oval(268, 162, 25, 7, "#876849");
    unit(1, 177, 107, t, 1.5);
    unit(2, 173, 205, t, 1.5);
    unit(0, 220 + Math.min(1.3, t) * 37 + drift, 162, t, 1.5, { walk: output > 0 });
    portraits(0);
    oval(75, 74, 59, 59, "#30213fee");
    ring(75, 74, 48, "#a9a2be", 2);
    if (on) ring(75, 74, 48 * zone, mint, 3);
    oval(75 + 48 * input, 74, 5, 5, cream);
    label(release < 1 ? "패드 스틱" : "손을 뗌", 75, 153, cream, 16);
    return release < 1 ? "이동" : output ? "미끄러짐" : "정지";
  }
];
P.inputprompt = [
  2.75,
  (t, on) => {
    field(true);
    party(t, 223 + 36 * ease(t, 0, 1), 164, t < 1);
    const pad = t >= 1.4 && t < 4, usePad = on && pad;
    local(347, 132, () => stamp(chest, -10, -12), 0, 3);
    box(290, 38, 114, 44, ink, 9);
    if (usePad) oval(315, 60, 16, 16, "#88dcff");
    else box(300, 45, 30, 30, cream, 4);
    text(usePad ? "X" : "E", 315, 61, 21, ink);
    text("열기", 368, 61, 20, cream);
    portraits(0);
    return pad ? "게임패드 입력" : "키보드 입력";
  }
];
P.safearea = [
  2.6,
  (t, on) => {
    field(true);
    const walk = ease(t, 0.45, 4.35);
    party(t, 195 + 146 * walk, 163 - 38 * walk, walk > 0 && walk < 1);
    portraits(0, on ? 96 : 34, 253);
    const inset = 52 * ease(t, 0.46, 1.32);
    box(-16, 147, inset + 16, 136, "#171422", 23);
    oval(inset - 18, 214, 7, 7, "#353148");
    return on ? "노치 안쪽" : "노치에 가림";
  }
];
P.offscreen = [
  2.1,
  (t, on) => {
    field(true);
    const approach = ease(t, 0.5, 4.6), x = 673 - 310 * approach, y = 76 + 71 * approach;
    party(t, 228, 163);
    if (x < 512) foe(x, y, t, 1, 2);
    if (on && x >= 496) local(445, y, () => {
      path([-24, -28, 25, 0, -24, 28, -12, 0], ink);
      path([-17, -20, 18, 0, -17, 20, -8, 0], red);
      path([-9, -10, 8, 0, -9, 10], cream, 3);
    }, Math.atan2(y - 163, x - 228), 0.77 + approach * 0.68);
    portraits(0);
    return x < 496 ? "적 등장" : on ? "접근 방향" : "탐험 중";
  }
];
function portal(t) {
  oval(388, 105, 47, 13, "#32565e90");
  oval(388, 103, 40, 10, "#1c8582");
  oval(388, 101, 36, 8, mint);
  for (let i = 0; i < 30; i++) {
    const w = Math.round(12 * Math.sqrt(1 - ((i - 15) / 16) ** 2));
    box(388 - w * 3, 13 + 3 * i, 6 * w, 3, "#34405b");
    box(394 - w * 3, 13 + 3 * i, 6 * w - 12, 3, "#31dbba");
    if (i > 2 && i < 28) box(400 - w * 3, 13 + 3 * i, 6 * w - 24, 3, "#1991a6");
  }
  for (let i = 0; i < 13; i++) {
    const y = (i * 31 + 140 - t * 24) % 64;
    box(371 + i * 17 % 35, 27 + y, 4, 6, i % 3 ? mint : cream);
  }
  label("탈출", 388, 62, cream, 18);
}
P.invisible = [
  1.58,
  (t, on) => {
    field(Boolean(on));
    portal(t);
    const pause = !on && t < 2, walk = ease(t, on ? 0.5 : 2, 4.7);
    party(t, 154 + 225 * walk, 181 - 77 * walk, walk > 0 && walk < 1);
    portraits(0);
    if (pause) {
      box(0, 0, 480, 300, "#25193266");
      box(81, 93, 318, 107, ink, 10);
      text("빛나는 문으로 이동해 탈출하세요", 240, 128, 19, cream);
      box(187, 152, 106, 33, gold, 6);
      text("확인", 240, 169, 17, ink);
    }
    return pause ? "설명 창" : walk === 1 ? "탈출 지점" : on ? "길 따라 이동" : "이동";
  }
];
const crystal = ["     kk", "    kwbk", "   kwaabk", "  kwaaabbk", " kawaabbbdk", "kwwaabbbddk", " kaabbbddk", "  kabbddk", "   kbddk", "    kdk", "     k"];
P.hold = [
  2.16,
  (t, on, p) => {
    field(true);
    party(t, 233, 147);
    box(0, 0, 480, 300, "#20142e88");
    box(39, 24, 402, 252, ink, 14);
    box(44, 29, 392, 242, "#4d4163", 10);
    const short = t >= 0.9 && t < 1.25, long = t >= 2.75 && t < 4.15;
    const progress = short ? (t - 0.9) / p.hold : long ? (t - 2.75) / p.hold : 0;
    const gone = on ? t >= 2.75 + p.hold : t >= 0.9;
    text("가방", 90, 60, 22, cream);
    text("적재 무게", 250, 60, 15, cream);
    box(293, 54, 117, 12, ink, 3);
    box(295, 56, gone ? 51 : 88, 8, gold, 2);
    for (let i = 0; i < 5; i++) {
      const x = 91 + i * 74;
      box(x - 30, 85, 62, 62, i === 0 && !gone ? gold : "#867698", 6);
      box(x - 27, 88, 56, 56, ink, 4);
      if (i === 0 && !gone) local(x, 116, () => stamp(crystal, -5, -5), 0, 4);
      if (i === 1) local(x, 116, () => stamp(chest, -10, -6), 0, 2);
    }
    text("보호 슬롯", 118, 171, 16, cream);
    for (const x of [65, 126]) {
      box(x, 189, 53, 53, mint, 5);
      box(x + 3, 192, 47, 47, ink, 3);
      ring(x + 26, 211, 7, mint, 3);
      box(x + 16, 211, 21, 15, mint, 2);
    }
    text(gone ? "수정을 버렸어요" : "푸른 수정", 309, 173, 18, cream);
    box(213, 194, 192, 48, ink, 6);
    if (!gone) {
      box(217, 198, 184 * clamp(progress), 40, "#b1455d", 3);
      text(on ? "길게 눌러 버리기" : "버리기", 309, 220, 18, cream);
    } else text("빈칸", 309, 220, 18, "#afa5bc");
    tap(379, 228, t - 0.9);
    if (on) tap(379, 228, t - 2.75);
    return gone ? "버림" : short || long ? "누르는 중" : t > 1.25 ? "취소" : "선택";
  }
];

export { ink, cream, gold, mint, field, unit, foe, portraits, party, label, tap, battle, stamp, shield, staff, crystal };
P.castbar = [
  3.1,
  (t, on) => {
    const age = t - 3.5, casting = t >= 1 && age < 0;
    const hit = t >= 4 && !on;
    field(false, true);
    unit(0, 104, 139, t, 2, { hp: hit ? 0.3 : 1 });
    unit(2, 68, 211, t, 2, { hp: hit ? 0.3 : 1 });
    const swing = on ? ease(age, -0.2, 0) - ease(age, 0.1, 0.55) : 0;
    unit(1, 214 + 58 * swing, 191, t, 2.6, { swing, hp: hit ? 0.3 : 1 });
    foe(362, 189, t, 1, 3.6, null, swing);
    portraits(1);
    if (on && casting) {
      box(249, 16, 218, 55, ink, 8);
      text("화염 폭풍", 307, 35, 18, cream);
      text((4 - t).toFixed(1) + "초", 423, 35, 18, gold);
      box(261, 51, 194, 9, "#594563", 3);
      box(261, 51, 194 * (t - 1) / 3, 9, gold, 3);
    }
    if (hit) {
      for (const x of [68, 104, 214]) path([x - 28, 210, x, 210 - 180 * (1 - ease(t, 4, 4.5)), x + 28, 210], "#ff633e99");
      label("파티 피해", 145, 54, red);
    }
    if (on && age >= 0) label("시전 차단", 360, 54, mint);
    box(369, 233, 99, 51, ink, 8);
    box(373, 237, 91, 43, on && casting ? gold : cream, 5);
    text("차단", 418, 258, 19, ink);
    if (on) tap(447, 269, age);
    return hit ? "공격 적중" : on && age >= 0 ? "차단 성공" : on && casting ? "시전 중" : "전투 중";
  }
];
P.cooldown = [
  2.5,
  (t, on) => {
    field(false, true);
    unit(0, 104, 139, t, 2);
    unit(2, 68, 211, t, 2);
    unit(1, 204, 191, t, 2.6);
    foe(362, 189, t, 1, 3.6);
    portraits(2, 95, 261, [2]);
    const waiting = t >= 1 && t < 4;
    const face = waiting ? "#594563" : gold;
    box(319, 226, 149, 58, ink, 8);
    box(323, 230, 141, 50, face, 5);
    text(waiting && on ? Math.ceil(4 - t) + "초" : "파티 보호막", 394, 255, 20, waiting ? cream : ink);
    tap(439, 270, t - 1);
    if (!on && waiting) tap(439, 270, (t - 1) % 0.8);
    return waiting ? "재사용 대기 중" : "보호막 사용 가능";
  }
];

P.bufftimer = [
  2.5,
  (t, on) => {
    field(false, true);
    foe(362, 189, t, 1, 3.6);
    portraits(2, 95, 261, [2]);
    [[0, 162, 144], [2, 68, 211], [1, 246, 201]].forEach(([id, x, y], i) => {
      unit(id, x, y, t, 2);
      const left = Math.ceil(3 + i - t);
      if (left <= 0) return;
      box(x - 45, y - 128, 90, 30, ink, 6);
      text(on ? "공격↑ " + left + "초" : "공격↑", x, y - 113, 16, gold);
    });
    return t >= 3 ? "공격력 증가 종료 · " + Math.min(3, Math.floor(t) - 2) + "명" : "공격력 증가 · 3명";
  }
];
P.itemCompare = [
  2.6,
  (t, on) => {
    field();
    const compare = on && t >= 1;
    portraits(t >= 1 ? 1 : 0, 166, 258);
    for (let i = compare ? 0 : 1; i < 2; i++) {
      const x = compare ? 132 + i * 216 : 240, color = i ? gold : cream;
      box(x - 98, 20, 196, 168, ink, 9);
      box(x - 95, 23, 190, 162, color, 7);
      box(x - 92, 26, 184, 156, "#3e315a", 6);
      label(i ? "전리품 · 강철검" : "장착 중 · 철검", x, 49, color);
      local(x, 102, () => stamp(blade, -3, -11), 0.7, 3);
      label(i ? "공격력 32" : "공격력 24", x - (compare && i ? 21 : 0), 156);
      if (compare && i) label("+8", x + 55, 156, mint);
    }
    if (t >= 1) tap(240, 258, t - 1);
    return t < 1 ? "전리품 확인" : "검사 선택";
  }
];
P.segmented = [
  3.2,
  (t, on) => {
    field();
    const hp = 1 - 0.45 * ease(t, 1, 2.8);
    portraits(1);
    unit(0, 150, 164, t);
    unit(2, 68, 205, t);
    unit(1, 222, 204, t, 2, { swing: ease(t, 1, 2) });
    foe(358, 210, t, hp, 4);
    box(32, 10, 416, 66, ink, 8);
    label(on ? "보스 체력  ·  한 칸 100" : "보스 체력", 240, 29, cream, 17);
    box(40, 46, 400, 20, "#655379");
    box(40, 46, 400 * hp, 20, red);
    if (on) for (let i = 1; i < 10; i++) box(39 + 40 * i, 46, 2, 20, ink);
    return t < 1 ? "전투 시작" : t < 2.8 ? "파티 공격 중" : "공격 종료";
  }
];
P.healPreview = [
  2.5,
  (t, on) => {
    field(false, true);
    foe(388, 195, t, 1, 3.6);
    portraits(2, 95, 261, [2]);
    const selected = t >= 1, healed = t >= 3.8;
    const hp = healed ? 70 : 30;
    unit(2, 64, 202, t);
    unit(0, 157, 155, t);
    if (selected) oval(258, 209, 37, 11, gold);
    unit(1, 258, 209, t, 2, { hp: hp / 100 });
    const preview = on && selected && !healed;
    box(183, 55, 150, 49, ink, 7);
    text(preview ? "30 → 70 / 100" : hp + " / 100", 258, 71, 17, cream);
    box(193, 86, 130, 10, "#604f72");
    box(193, 86, hp * 1.3, 10, mint);
    if (preview) {
      box(232, 86, 52, 10, gold);
      box(249, 121, 18, 5, gold);
    }
    return healed ? "치료 완료" : selected ? "전사 선택" : "치료 준비";
  }
];
