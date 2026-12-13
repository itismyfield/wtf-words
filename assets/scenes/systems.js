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
P.events = [
  4.13,
  (t, on) => {
    grid();
    const n = Math.min(3, Math.floor(t * 1.04)),
      replay = on && t > 3.54;
    const stop = replay ? 2 : n;
    const v = [0, 100, 70, 90];
    pill("잔액 " + v[stop] + "원", 240, 53, ink, orange, 26);
    for (let i = 0; i < 3; i++) {
      const x = 95 + 145 * i;
      if (i < n && (on || i === n - 1)) {
        if (i > 0 && on) arrow(x - 88, 154, x - 57, 154, grey);
        box(x - 56, 114, 112, 84, i >= stop ? panel : ink, 9);
        text(on ? ["+100", "−30", "+20"][i] : v[n] + "원", x, 155, 25, i >= stop ? grey : paper);
        if (i === stop - 1) path([x - 51, 204, x + 51, 204], orange, 4);
      }
    }
    text(replay ? "두 번째 거래까지 재생" : on ? "거래 순서대로 기록" : "잔액 덮어쓰기", 240, 255, 22, paper);
    return replay ? "과거 복원" : "거래 " + n + "건";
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
    grid();
    const made = Math.floor(t * 4),
      done = Math.floor(t * 1.25),
      n = on ? Math.min(p.cap, made - done) : made - done;
    const blocked = on && n === p.cap;
    pill(blocked ? "생산 대기" : "생산 중", 98, 54, blocked ? ink : paper, blocked ? orange : ink);
    pill("처리 " + done + "개", 379, 54);
    arrow(134, 108, 345, 108, blocked ? grey : orange);
    for (let i = 0; i < 18; i++) {
      const x = 41 + (i % 6) * 68,
        y = 128 + Math.floor(i / 6) * 44;
      if (i < p.cap || i < n) {
        box(x, y, 57, 36, i < n ? (i >= p.cap ? orange : paper) : panel, 6);
        if (i < n) text(done + i + 1, x + 28, y + 18, 18, ink);
      }
    }
    text("대기열  " + n + (on ? " / " + p.cap : "개"), 240, 278, 21, paper);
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
    grid();
    const retry = t > 2.04,
      again = t > 3.02;
    for (let i = 0; i < 2; i++) {
      if (i && !retry) continue;
      const y = 69 + 102 * i;
      pill(on ? "키  A7" : i ? "재시도" : "결제", 84, y);
      packet(143, y, 301, y, ease(t, 0.4 + 1.64 * i, 1.38 + 1.64 * i));
      if (t > 1.38 + 1.64 * i) {
        if (i && on) arrow(361, 141, 361, 99, orange);
        else {
          box(303, y - 27, 141, 54, paper, 6);
          text("영수증 " + (i + 1), 373, y, 20, ink);
        }
      }
    }
    if (on && again) text("기존 응답", 362, 177, 20, light);
    if (t > 1.46) text("응답 유실", 219, 111, 18, muted);
    text("결제 합계  " + (again && !on ? "20,000" : t > 1.38 ? "10,000" : "0") + "원", 240, 253, 25, light);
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
