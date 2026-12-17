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
  (t, on, p) => {
    beBoard();
    const failed = on && t >= 3.45;
    let done = 0;
    text("작업 대기열", 240, 34, 20, beWhite);
    beNode(62, "요청 서버");
    beNode(418, "처리 서버");
    for (let i = 0; i < p.count; i++) {
      const y = 72 + i * 34, f = (t - i * 0.38) / 1.35;
      const stuck = i === 1 && f >= 0.5, waiting = stuck && !failed;
      const color = stuck ? beAmber : beBlue;
      if (f >= 1 && !stuck) done++;
      beFlow(104, 172, y, f * 2);
      if (!waiting) beFlow(308, 376, y, stuck ? (t - 3.45) * 2 : f * 2 - 1, color);
      const status = waiting ? "대기" : stuck ? "실패" : f >= 1 ? "완료" : f >= 0 ? "처리 중" : "";
      text("#" + (i + 1), 199, y, 18, beWhite);
      text(status, 263, y, 18, color);
      if (waiting) local(300, y, () => ring(0, 0, 8, beAmber, 3, 0.7), t * 5);
    }
    const left = p.count - done - Number(failed);
    beResult("완료 " + done + "건  ·  " + (failed ? "실패 1건" : "남은 작업 " + left + "건"), left ? beAmber : beBlue);
    return left ? "처리 중" : "모두 종료";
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
    beBoard();
    const timeout = t >= 2.6;
    text(on ? "Effect<User, Timeout, DB>" : "Promise<User>", 240, 34, 20, beWhite);
    beNode(62, "호출부");
    beNode(418, "사용자 DB", true, timeout);
    for (const [i, label] of ["성공", "오류", "의존성"].entries()) {
      const y = 82 + 50 * i, f = (t - 0.45 * i) * 2;
      const known = on || i === 0, color = known ? beBlue : beAmber;
      beFlow(104, 151, y, f);
      if (f < 1) continue;
      text(label, 188, y, 18, beWhite);
      beRecord(294, y, 124, known ? ["User", "Timeout", "DB"][i] : "?", color);
    }
    if (timeout) beFlow(376, 362, 132, (t - 2.6) * 2, beAmber);
    beResult(!timeout ? "반환 타입 확인" : on ? "Timeout 처리  ·  재시도" : "예상 밖의 오류  ·  중단", timeout && !on ? beAmber : beBlue);
    return timeout ? "시간 초과" : "호출 준비";
  }
];
P.rollout = [
  2.34,
  (t, on, p) => {
    beBoard();
    const released = t >= 0.8, off = on && t >= 3.17;
    const n = off || !released ? 0 : on ? Math.round(100 * p.percent) : 100;
    text(!released ? "배포 전" : t >= 3.17 ? "오류 발생" : "새 기능 배포", 240, 34, 20, t >= 3.17 ? beAmber : beWhite);
    beNode(62, "배포 서버");
    beFlow(104, 155, 132, (t - 0.2) / 0.6);
    if (on) {
      box(162, 115, 68, 34, n ? beBlue : "#527493", 17);
      oval(n ? 213 : 179, 132, 12, 12, beNavy);
      text(n ? "켜짐" : "꺼짐", 196, 177, 18, beWhite);
    } else beRecord(196, 132, 70, "전체");
    beFlow(237, 269, 132, n ? t * 2 % 1 : -1, n ? beBlue : "#678aab");
    for (let i = 0; i < 100; i++) {
      const x = 287 + i % 10 * 17, y = 64 + Math.floor(i / 10) * 16;
      const active = i < n;
      oval(x, y, 5, 5, active ? beBlue : beNavy);
      c.strokeStyle = active ? beWhite : "#678aab";
      c.lineWidth = 1.2;
      c.stroke();
    }
    beResult("공개  " + n + " / 100명", n === 100 && t >= 3.17 ? beAmber : beBlue);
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
    beBoard();
    const write = t >= 1.14, read = t >= 2.08, sync = t >= 4.17;
    const color = on ? beBlue : beAmber;
    text(write ? "재고 9개 쓰기 완료" : "재고 10개", 240, 34, 20, beWhite);
    beNode(62, "원본 " + (write ? 9 : 10) + "개", true);
    beNode(418, "복제본 " + (sync ? 9 : 10) + "개", true);
    text(sync ? "복제 완료" : write ? "복제 중" : "쓰기 요청", 240, 75, 18, beWhite);
    if (write) beFlow(104, 376, 102, (t - 1.14) / 3.03);
    else beFlow(240, 104, 102, t / 1.14);
    if (read) {
      beFlow(on ? 104 : 376, on ? 171 : 309, 161, (t - 2.08) / 0.6, color);
      beRecord(240, 161, 124, on ? "원본 읽기" : "복제본 읽기", color);
    }
    beResult(read ? "읽은 재고  " + (on ? 9 : 10) + "개" : "재고 차감", read ? color : beBlue);
    return read ? "읽기" : write ? "복제 대기" : "쓰기";
  }
];
P.local = [
  2.56,
  (t, on) => {
    beBoard();
    const offline = t < 3.4, typed = t >= 1.04, saved = typed && on, synced = saved && t >= 4.2;
    text(offline ? "오프라인" : "다시 연결됨", 240, 34, 20, offline ? beAmber : beWhite);
    local(62, 132, () => {
      box(-37, -45, 74, 98, beNavy, 8);
      c.strokeStyle = beWhite;
      c.lineWidth = 2;
      c.stroke();
      box(-12, -38, 24, 3, beBlue, 2);
      for (const y of [-19, -9, 1]) box(-25, y, y === 1 ? 30 : 50, 3, beBlue);
      if (saved) path([-12, 26, -4, 34, 13, 17], beBlue, 4);
      else if (typed) {
        path([-9, 17, 9, 35], beAmber, 3);
        path([-9, 35, 9, 17], beAmber, 3);
      }
    });
    text("내 기기", 62, 208, 18, beWhite);
    beNode(418, "서버 DB", true);
    beRecord(240, 132, 136, typed ? "회의는 3시" : "메모", typed && !on ? beAmber : beBlue);
    beFlow(166, 106, 132, saved ? (t - 1.04) * 2 : -1, saved ? beBlue : "#678aab");
    if (offline) {
      path([314, 132, 328, 132], beAmber, 2);
      path([358, 132, 376, 132], beAmber, 2);
      path([334, 123, 352, 141], beAmber, 3);
      path([334, 141, 352, 123], beAmber, 3);
    } else beFlow(314, 376, 132, saved ? (t - 3.4) / 0.8 : -1);
    beResult(!typed ? "편집 시작" : !saved ? "저장 실패" : synced ? "동기화 완료" : "기기에 저장", typed && !on ? beAmber : beBlue);
    return offline ? "연결 끊김" : "온라인";
  }
];
P.branch = [
  3.48,
  (t, on) => {
    beBoard();
    const change = t >= 2.15, conflict = change && !on;
    const spread = on ? ease(t, 0.6, 1.56) : 0;
    text(on ? "PR별 DB 브랜치" : "공유 스테이징 DB", 240, 34, 20, beWhite);
    beNode(62, "main", true);
    for (let i = 0; i < 2; i++) {
      const y = 136 + (i ? 48 : -48), dbY = mix(136, y, spread);
      const color = i && conflict ? beAmber : beBlue;
      path([104, 136, 133, 136, 170, dbY], beBlue, 2);
      if (i === 0 || spread) local(203, dbY - 132 * 0.75, () => beNode(0, "", true, i && conflict), 0, 0.75);
      path([236, dbY, 255, dbY, 286, y], color, 2);
      beFlow(286, 327, y, (t - 2.15 - i * 0.6) / 0.6, color);
      beRecord(391, y, 112, i ? "PR B" : "PR A", color);
      text(!change ? "준비" : !i ? "열 삭제" : conflict ? "테스트 실패" : "테스트 통과", 391, y + 35, 17, color);
    }
    beResult(!change ? "테스트 준비" : conflict ? "B에서도 열이 사라짐" : "A에서만 열 삭제", conflict ? beAmber : beBlue);
    return change ? "스키마 변경" : "분기";
  }
];
P.trace = [
  3.91,
  (t, on) => {
    beBoard();
    const ms = Math.min(1000, Math.round(t * 281));
    text("요청 #27  ·  " + ms + " ms", 240, 34, 20, beWhite);
    for (const [i, [name, start, duration]] of [["인증", 0, 80], ["조회", 80, 840], ["전송", 920, 80]].entries()) {
      const x = 72 + i * 168, slow = on && i === 1 && ms > 300;
      beNode(x, name, i === 1, slow);
      if (i < 2) beFlow(x + 43, x + 125, 132, on ? (ms - start - duration) / 50 : -1, slow ? beAmber : beBlue);
      const elapsed = Math.max(0, Math.min(ms - start, duration));
      text(on ? elapsed + " ms" : "?", x, 67, 20, slow ? beAmber : beBlue);
    }
    beResult(ms < 1000 ? "응답 대기" : on ? "DB 조회에 840 ms" : "지연 구간 알 수 없음", on ? beBlue : beAmber);
    return ms === 1000 ? "응답 완료" : "요청 중";
  }
];
P.redaction = [
  3.6,
  (t, on, p) => {
    beBoard();
    text(on ? "민감정보를 가린 로그" : "원문 로그", 240, 34, 20, beWhite);
    beNode(62, "API 서버");
    beNode(418, "로그", true);
    for (const [i, item] of p.items.entries()) {
      const y = 69 + i * 46, f = (t - i * 0.78) / 0.7;
      const color = item.mask && !on ? beAmber : beBlue;
      beFlow(104, 153, y, f);
      if (f < 1) continue;
      beRecord(240, y, 162, on ? item.mask ?? item.t : item.t, color);
      beFlow(327, 376, y, f - 1, color);
    }
    beResult(t < 1.48 ? "로그 기록 중" : on ? "이메일과 토큰 가림" : "이메일과 토큰 노출", on ? beBlue : beAmber);
    return t < 3.74 ? "기록 중" : "기록 완료";
  }
];
