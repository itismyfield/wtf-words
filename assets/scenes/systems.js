import {
  c,
  ink,
  paper,
  orange,
  light,
  muted,
  panel,
  grey,
  clamp,
  mix,
  ease,
  box,
  oval,
  path,
  text,
  local,
  ring,
  pill,
  meter,
  arrow,
  grid,
  check,
  cross,
  badge,
  dial
} from "../illustrations.js";

export const P = {};

function database(x, y, title, accent = false) {
  const color = accent ? orange : muted;
  box(x - 43, y - 26, 86, 52, color);
  oval(x, y + 26, 43, 13, color);
  for (const n of [8, -9, -26]) {
    oval(x, y + n, 43, 14, ink);
    oval(x, y + n - 3, 43, 13, color);
    oval(x + 27, y + n + 19, 3, 3, ink);
  }
  text(title, x, y + 66, 21, paper);
}
function packet(x, y, u, v, f) {
  path([x, y, u, v], grey, 3);
  if (f >= 0 && f <= 1) {
    const a = mix(x, u, f),
      b = mix(y, v, f);
    ring(a, b, 13, "#ff88435c", 6);
    oval(a, b, 8, 8, orange);
  }
}
function logRow(x, y, w, label, value, active = false) {
  box(x, y - 23, w, 46, active ? "#59412f" : ink, 7);
  text(label, x + w * 0.25, y, 20, muted);
  text(value, x + w * 0.71, y, 21, active ? light : paper);
}
P.signal = [
  3.94,
  (t, on) => {
    grid();
    const f = clamp((t - 0.2) / 4.1);
    const Y = (i) => 210 - 8 * Math.sin(i * 2) - 101 * clamp(1 - Math.abs(i - 8) / 3) - 135 * ease(i, 18, 24);
    for (const y of [80, 145, 210]) box(34, y, 410, 1, grey);
    if (on) {
      box(109, 73, 108, 162, "#aab8a332");
      text("배포", 163, 55, 21, paper);
      c.setLineDash([7, 5]);
      path([32, 146, 444, 146], orange, 2);
      c.setLineDash([]);
    }
    const points = [];
    for (let i = 0; i <= 26 * f; i++) points.push(40 + 15 * i, Y(i));
    path(points, paper, 4);
    oval(...points.slice(-2), 7, 7, orange);
    if (f > 0.82 && on) pill("지연 경보", 363, 42, ink, orange);
    text("월", 54, 262, 21, muted);
    text("화", 240, 262, 21, muted);
    text("수", 424, 262, 21, muted);
    return f > 0.82 && on ? "알림 발송" : "응답 시간";
  }
];
P.ledger = [
  4.15,
  (t, on) => {
    grid();
    const n = Number(t > 0.85) + Number(t > 2.18) + Number(t > 3.36);
    const values = [10, 12, 15, 11];
    text("재고", 81, 54, 24, muted);
    text(values[n] + "개", 358, 54, 37, light);
    box(35, 90, 410, 2, grey);
    if (!on) text("변경 기록 없음", 240, 176, 23, muted);
    else
      for (let i = 0; i < n; i++) {
        const y = 127 + i * 56;
        box(39, y - 22, 402, 44, ink, 7);
        text(["09:15", "11:24", "15:07"][i], 105, y, 19, muted);
        text(["민서", "지호", "민서"][i], 215, y, 20, paper);
        text(values[i] + " → " + values[i + 1], 357, y, 22, i === n - 1 ? orange : paper);
      }
    return n + "번 변경";
  }
];
const beWhite = "#eefaff", beBlue = "#80d9ff", beAmber = "#ffbc76", beNavy = "#0a2749";
let beBlueprint;
function beBoard() {
  if (!beBlueprint) {
    beBlueprint = document.createElement("canvas");
    beBlueprint.width = 960;
    beBlueprint.height = 600;
    const ctx = beBlueprint.getContext("2d");
    ctx.scale(2, 2);
    const wash = ctx.createRadialGradient(230, 120, 10, 230, 120, 290);
    wash.addColorStop(0, "#164670");
    wash.addColorStop(1, "#081e3e");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, 480, 300);
    for (let i = 0; i < 480; i += 15) {
      ctx.fillStyle = i % 60 ? "#86d3ff13" : "#86d3ff26";
      ctx.fillRect(i, 0, 0.8, 300);
      if (i < 300) ctx.fillRect(0, i, 480, 0.8);
    }
  }
  c.drawImage(beBlueprint, 0, 0, 480, 300);
  c.lineJoin = c.lineCap = "round";
  for (const x of [20, 460]) for (const y of [20, 280]) {
    path([x - 5, y, x + 5, y], beBlue, 1);
    path([x, y - 5, x, y + 5], beBlue, 1);
  }
}
function beNode(x, title, db = false, paused = false) {
  local(x, 132, () => {
    oval(0, 42, 44, 12, "#04193a99");
    for (let i = 2; i >= 0; i--) {
      const y = i * 23 - 31;
      if (db) {
        c.beginPath();
        c.ellipse(0, y + 19, 34, 10, 0, 0, Math.PI);
        c.lineTo(-34, y);
        c.ellipse(0, y, 34, 10, 0, Math.PI, 2 * Math.PI);
        c.closePath();
        c.fillStyle = beNavy;
        c.fill();
        c.strokeStyle = beWhite;
        c.lineWidth = 2;
        c.stroke();
        oval(0, y, 34, 10, "#226094");
        c.stroke();
        for (let j = 0; j < 4; j++) path([-26 + j * 3, y + 10 + j, -26 + j * 3, y + 15 + j], beBlue, 1);
      } else {
        const outline = [-36,y, -20,y-10, 36,y-10, 36,y+9, 20,y+19, -36,y+19, -36,y];
        path(outline, beNavy);
        path([-36,y, -20,y-10, 36,y-10, 20,y], "#28679a");
        path([20,y, 36,y-10, 36,y+9, 20,y+19], "#10355b");
        path(outline, beWhite, 2);
        path([-36,y, 20,y, 36,y-10], beBlue, 1.5);
        path([20,y, 20,y+19], beBlue, 1.5);
        for (let j = 0; j < 5; j++) path([-28+j*4,y+7,-28+j*4,y+12], beBlue, 1.5);
      }
      oval(db ? 18 : 10, y + (db ? 18 : 10), 2.6, 2.6, paused ? beAmber : beBlue);
    }
    text(title, 0, 76, 18, beWhite);
  });
}
function beFlow(x, end, y, f, color = beBlue) {
  const d = Math.sign(end - x);
  path([x,y,end,y], color, 1.6);
  path([end-7*d,y-4,end,y,end-7*d,y+4], color, 2);
  if (f < 0 || f > 1) return;
  const px = mix(x, end, f);
  oval(px, y, 10, 10, color + "36");
  oval(px, y, 5, 5, beWhite);
}
function beRecord(x, y, w, label, color = beBlue) {
  box(x-w/2, y-20, w, 40, beNavy, 4);
  c.strokeStyle = color;
  c.lineWidth = 2;
  c.stroke();
  box(x-w/2+5, y-14, 4, 28, color);
  text(label, x+3, y+1, 19, color);
}
function beResult(label, color) {
  path([40, 236, 440, 236], "#76ccff75", 1);
  text(label, 240, 265, 24, color);
}
P.events = [
  4.35,
  (t, on) => {
    beBoard();
    const n = Math.min(3, Math.floor(t)), replay = t >= 3.5;
    const stop = on && replay ? (t < 4 ? 1 : 2) : n;
    const balance = [0, 100, 70, 90];
    beNode(62, "거래 서버");
    beNode(418, "저장소", true);
    text(replay ? "두 번째 거래 시점" : "거래 기록", 240, 34, 20, beWhite);
    for (let i = 0; i < 3; i++) {
      const y = 82 + 50 * i;
      if (i < n && (on || i === n - 1)) {
        const color = i < stop ? beBlue : "#88a7cb";
        beRecord(240, y, 124, on ? ["+100", "−30", "+20"][i] : balance[n] + "원", color);
        beFlow(307, 376, y, replay && on && i < 2 ? (t-3.5-i*0.5)*2 : (t-i-1)*3, color);
      } else if (i < n) {
        c.setLineDash([4, 5]);
        c.strokeStyle = "#86bcdf85";
        c.strokeRect(178, y-20, 124, 40);
        c.setLineDash([]);
        text("삭제됨", 240, y, 17, "#91b4d4");
      }
      if (i === n || (i < n && on)) beFlow(104, 173, y, t-i);
    }
    beResult(replay && !on ? "당시 잔액 알 수 없음" : (replay ? "복원한 잔액  " : "잔액  ") + balance[stop] + "원", replay && !on ? beAmber : beBlue);
    return replay ? "과거 조회" : "거래 " + n + "건";
  }
];
P.gate = [
  3.37,
  (t, on) => {
    grid();
    const login = t > 0.8,
      ask = t > 1.72,
      done = t > 2.67;
    badge(81, 64, "A", login);
    text("A로 로그인", 215, 64, 23, paper);
    if (login) check(391, 64);
    if (ask) {
      arrow(81, 95, 81, 131);
      box(57, 149, 51, 43, paper, 5);
      box(57, 141, 28, 13, paper, 4);
      text("B의 문서 요청", 227, 168, 23, paper);
      if (on) cross(391, 168);
      else check(391, 168);
    }
    if (done) pill(on ? "403  ·  소유자 불일치" : "200  ·  문서 열림", 240, 249, ink, orange, 23);
    return done ? "접근 결과" : ask ? "권한 확인" : "신원 확인";
  }
];
P.queue = [
  3.77,
  (t, on, p) => {
    beBoard();
    const input = t * p.rate / 4, output = t * p.out / 4;
    const made = Math.floor(input), done = Math.floor(output);
    const doneAtLastInput = Math.floor(made * p.out / p.rate);
    const accepted = on ? Math.min(made, p.cap + doneAtLastInput) : made;
    const n = accepted - done;
    const blocked = on && n === p.cap;
    beNode(62, blocked ? "생산 대기" : "생산 중", false, blocked);
    beNode(418, "처리 " + done + "건");
    text(blocked ? "대기 신호" : "작업 대기열", 240, 34, 20, blocked ? beAmber : beWhite);
    if (blocked) {
      path([320, 107, 320, 62, 102, 62, 102, 89], beAmber, 2);
      path([96, 81, 102, 89, 108, 81], beAmber, 2);
      oval(320-(t*2%1)*218, 62, 5, 5, beAmber);
    }
    beFlow(104, 150, 132, blocked ? -1 : input%1, blocked ? "#678aab" : beBlue);
    beFlow(330, 376, 132, n ? output%1 : -1);
    for (let i = 0; i < Math.max(n, p.cap); i++) {
      const x = 310 - (i % p.cap) * 28, y = 132 + Math.floor(i / p.cap) * 35;
      const color = i < p.cap ? beBlue : beAmber;
      box(x-12, y-15, 24, 30, beNavy, 3);
      c.strokeStyle = color;
      c.lineWidth = 1.6;
      c.stroke();
      if (i < n) {
        oval(x, y, 7, 7, color);
        oval(x-2, y-2, 2, 2, beWhite);
      }
    }
    if (blocked) for (const x of [121, 130]) box(x, 119, 5, 26, beAmber);
    beResult("대기  " + n + (on ? " / " + p.cap : "") + "건", n > p.cap ? beAmber : beBlue);
    return blocked ? "상한 도달" : "처리 중";
  }
];
P.liveness = [
  4.21,
  (t, on) => {
    grid();
    for (let i = 0; i < 5; i++) {
      const y = 42 + i * 54,
        stuck = i === 1;
      const v = clamp((t - i * 0.16) / (1.2 + i * 0.43));
      const finished = v === 1 && (!stuck || (on && t > 3.45));
      text("작업 " + (i + 1), 72, y, 20, paper);
      meter(133, y - 6, 199, stuck ? Math.min(0.42, v) : v, stuck ? orange : muted);
      if (finished && !stuck) check(397, y);
      else if (finished) text("실패", 397, y, 21, light);
      else local(397, y, () => ring(0, 0, 12, paper, 3, 0.66), t * 5);
    }
    return t < 3.5 ? "실행 중" : on ? "5건 종료" : "1건 대기";
  }
];
P.chaos = [
  3.38,
  (t, on) => {
    grid();
    const fail = t > 1.54,
      stop = on && t > 2.56;
    const fraction = fail ? (stop ? 0.998 : on ? 0.983 : 0.918) : 1;
    text(on ? "실험군 5%" : "전체 서비스", 141, 42, 22, paper);
    for (let i = 0; i < 100; i++) {
      const x = 52 + (i % 10) * 19,
        y = 80 + Math.floor(i / 10) * 19;
      oval(x, y, 6, 6, !fail || stop ? muted : i < (on ? 5 : 100) ? orange : muted);
    }
    dial(343, 135, 53, fraction, fail ? orange : muted);
    text((fraction * 100).toFixed(1) + "%", 343, 222, 31, paper);
    text("결제 성공률", 343, 261, 20, muted);
    return stop ? "99% 미달로 중단" : fail ? "지연 발생" : "정상";
  }
];
P.edge = [
  2.13,
  (t, on) => {
    grid();
    const x = 74,
      edge = 236,
      remote = 407;
    box(44, 105, 60, 93, paper, 10);
    box(49, 112, 50, 71, panel, 6);
    oval(74, 190, 4, 4, ink);
    text("요청", x, 239, 20, paper);
    database(edge, 150, "엣지", on);
    database(remote, 150, "원본");
    const miss = t >= 2.63,
      u = miss ? t - 2.63 : t;
    const distance = on && !miss ? 1 : 2,
      pos = distance - Math.abs(distance - Math.min(2 * distance, u * 1.85));
    packet(105, 149, 193, 149, u * 1.85 < 2 * distance ? pos : -1);
    if (!on || miss) packet(279, 149, 364, 149, pos - 1);
    if (u * 1.85 >= 2 * distance) check(74, 146);
    pill(miss ? "두 번째 요청 · 새 파일" : "첫 요청 · 캐시된 파일", 240, 46);
    return u * 1.85 >= 2 * distance ? "응답 완료" : "왕복 중";
  }
];
P.filter = [
  3.62,
  (t, on, p) => {
    grid();
    text("입력", 100, 43, 22, paper);
    text(on ? p.gate : "그대로", 241, 43, 19, light);
    text(p.sink, 384, 43, 22, paper);
    box(234, 71, 12, 196, on ? orange : grey, 5);
    p.items.forEach(({ t: name, s }, i) => {
      const y = 96 + 51 * i,
        q = ease(t, 0.34 + i * 0.48, 2.05 + i * 0.48);
      const stop = on && s && p.action === "drop";
      const masked = on && s && q > 0.5;
      const value = masked ? (stop ? "제외" : i === 1 ? "a•••@•••" : "••••••") : name;
      const x = stop ? mix(93, 182, Math.min(q * 2, 1)) : mix(93, 383, q);
      pill(value, x, y, s ? light : paper, ink, 19);
      if (stop && q > 0.5) cross(240, y, ink);
    });
    return t < 3.5 ? "분류 중" : p.sink + " 전달";
  }
];
P.lock = [
  2.8,
  (t, on) => {
    grid();
    const second = on && t >= 2.53,
      finished = on && t > 4.04;
    const conflict = !on && t > 1.68;
    const owner = second ? "B" : "A";
    for (const [i, label] of ["R1", "R2"].entries()) {
      const x = 147 + i * 186;
      ring(x, 142, 32, muted, 8);
      box(x - 47, 141, 94, 59, ink, 9);
      text(label, x, 170, 23, paper);
      if (!finished && t > (second ? 2.53 : 0.53) + i * 0.34) badge(x, 76, on ? owner : i ? "B" : "A", true);
      if (finished) check(x, 75);
    }
    if (conflict) {
      arrow(170, 67, 289, 135, orange);
      arrow(310, 67, 192, 135, orange);
    }
    if (on) arrow(206, 164, 272, 164);
    pill(conflict ? "A ↔ B  서로 대기" : finished ? "A, B 완료" : on ? owner + "  R1 → R2" : "각자 하나씩 획득", 240, 249);
    return conflict ? "교착" : finished ? "해제" : "자원 잠금";
  }
];
P.race = [
  4.29,
  (t, on) => {
    grid();
    const a = t > 1.59,
      b = t > 3.06;
    for (const [i, y] of [94, 207].entries()) {
      const start = i === 1 && on ? 1.86 : 0.3;
      const q = clamp((t - start) / (i ? 3.06 - start : 1.29));
      badge(62, y, i ? "B" : "A", q > 0);
      packet(86, y, 320, 149, q);
      if (q > 0) pill(i && on ? "1 + 1" : "0 + 1", 189, y);
      if (q === 1) check(64, y + 36);
    }
    database(365, 150, on ? "방 객체" : "공유 값", on);
    pill("접속자  " + (b && on ? 2 : a ? 1 : 0) + "명", 240, 42, ink, orange);
    return b ? (on ? "2명 반영" : "1명 누락") : on ? "순서대로" : "동시 읽기";
  }
];
P.signature = [
  3.51,
  (t, on) => {
    grid();
    pill(on ? "Effect〈User, Error, DB〉" : "Promise〈User〉", 240, 46);
    for (const [i, name] of ["성공", "오류", "의존성"].entries()) {
      const y = 110 + i * 54;
      if (t > 0.48 + i * 0.45) logRow(43, y, 394, name, !i ? "User" : on ? (i === 1 ? "Timeout" : "DB") : "?", on && i === 1);
    }
    if (t > 2.6) text(on ? "Timeout → 재시도" : "예상 밖 오류 → 중단", 240, 270, 22, light);
    return t > 2.6 ? "시간 초과" : "반환 타입";
  }
];
P.rollout = [
  2.34,
  (t, on, p) => {
    grid();
    const released = t > 0.8,
      off = on && t > 3.17;
    const n = off || !released ? 0 : on ? Math.round(100 * p.percent) : 100;
    text("새 기능", 101, 45, 22, paper);
    box(320, 24, 102, 43, n ? orange : grey, 26);
    oval(n ? 397 : 345, 45, 15, 15, paper);
    for (let i = 0; i < 100; i++) {
      const x = 39 + (i % 20) * 21,
        y = 95 + Math.floor(i / 20) * 28;
      const color = i < n ? orange : muted;
      oval(x, y, 5, 5, color);
      box(x - 7, y + 6, 14, 9, color, 4);
    }
    text("공개  " + n + " / 100명", 240, 262, 23, paper);
    return off ? "즉시 끄기" : released ? "배포 후" : "배포 전";
  }
];
P.retry = [
  3.76,
  (t, on) => {
    beBoard();
    const retry = t >= 2.04, first = t >= 1.38, again = t >= 3.02;
    beNode(62, "결제 서버");
    beNode(418, "결제 내역", true);
    text(on ? "같은 키로 요청" : "키 없이 요청", 240, 34, 20, beWhite);
    for (let i = 0; i < (retry ? 2 : 1); i++) {
      const y = 90 + 84*i, f = (t-0.4-i*1.64)/0.98;
      beFlow(104, 173, y, f*2);
      beRecord(240, y, 122, (i ? "재시도" : "결제") + (on ? "  A7" : ""));
      if (i && on && again) {
        beFlow(377, 307, y, (t-3.02)/0.94);
        text("기존 응답", 240, 213, 17, beBlue);
      } else beFlow(307, 377, y, f*2-1, i && again ? beAmber : beBlue);
    }
    if (first) {
      beFlow(377, 307, 132, (t-1.38)*3, beAmber);
      text("응답 유실", 240, 133, 17, beAmber);
      path([286,126,298,138], beAmber, 2.5);
      path([286,138,298,126], beAmber, 2.5);
    }
    const duplicate = again && !on;
    if (duplicate) text("추가 결제", 240, 213, 17, beAmber);
    beResult("결제 합계  " + (duplicate ? "20,000" : first ? "10,000" : "0") + "원", duplicate ? beAmber : beBlue);
    return retry ? "재시도" : "첫 요청";
  }
];

P.stale = [
  3.28,
  (t, on) => {
    grid();
    const write = t > 1.14,
      read = t > 2.08;
    const sync = t > 4.17;
    database(111, 143, "원본 " + (write ? 9 : 10), on && read);
    database(373, 143, "복제본 " + (sync ? 9 : 10), !on && read);
    packet(157, 143, 327, 143, clamp((t - 1.14) / 3.03));
    pill(write ? "재고 9개 쓰기 완료" : "재고 10개", 240, 44);
    if (read) {
      const x = on ? 111 : 373;
      arrow(x, 228, 240, 251, orange);
      pill("읽은 값  " + (on ? 9 : 10) + "개", 240, 264, ink, orange);
    }
    return read ? "읽기" : write ? "복제 대기" : "쓰기";
  }
];
P.local = [
  2.56,
  (t, on) => {
    grid();
    const offline = t < 3.4,
      typed = t > 1.04;
    box(37, 69, 175, 159, paper, 9);
    box(56, 91, 95, 7, grey);
    box(56, 112, 133, 7, muted);
    if (typed) text("회의는 3시", 122, 155, 23, ink);
    if (typed && on) check(175, 198, ink);
    database(374, 147, "서버", on && !offline);
    packet(215, 146, 327, 146, on ? (t - 3.4) / 0.8 : -1);
    if (offline) cross(269, 146);
    pill(offline ? "오프라인" : "다시 연결됨", 240, 39);
    text(!typed ? "편집 시작" : !on ? "저장 실패" : t < 4.21 ? "기기에 저장" : "동기화 완료", 240, 264, 23, light);
    return offline ? "연결 끊김" : "온라인";
  }
];
P.branch = [
  3.48,
  (t, on) => {
    grid();
    const spread = on ? ease(t, 0.6, 1.56) : 0,
      change = t >= 2.15;
    database(85, 137, "main");
    for (let i = 0; i < 2; i++) {
      const y = 135 + (i ? 68 : -60) * spread;
      path([130, 137, 167, 137, 222, y, 258, y], i ? muted : orange, 3);
      if (on || !i) database(271, y, on ? "" : "공유 DB", !i);
      const a = 71 + i * 138;
      text("PR " + (i ? "B" : "A"), 397, a, 21, paper);
      pill(!change ? "원본" : i ? (on ? "격리됨" : "충돌") : "열 삭제", 396, a + 38);
    }
    return change ? "스키마 변경" : "분기";
  }
];
P.trace = [
  3.91,
  (t, on) => {
    grid();
    const ms = Math.min(1000, Math.round(t * 281));
    text("요청  #27", 116, 43, 23, paper);
    text(ms + " ms", 368, 43, 26, light);
    meter(37, 77, 406, ms / 1000);
    if (on) {
      for (const [i, [label, start, len]] of [
        ["인증", 0, 80],
        ["조회", 80, 840],
        ["전송", 920, 80]
      ].entries()) {
        const y = 129 + i * 58;
        text(label, 66, y, 20, paper);
        const x = 117 + start * 0.31;
        box(117, y - 8, 310, 16, ink, 5);
        if (ms >= start) box(x, y - 8, Math.min(ms - start, len) * 0.31, 16, i === 1 ? orange : muted, 5);
        if (ms >= start + len) text(len + " ms", i === 2 ? 358 : 225, y + 22, 18, paper);
      }
    } else {
      text("어느 구간이 느릴까?", 240, 154, 24, paper);
      for (let i = 0; i < 3; i++) pill(["인증 ?", "조회 ?", "전송 ?"][i], 106 + 134 * i, 218);
    }
    return ms === 1000 ? "응답 완료" : "추적 중";
  }
];
