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
  shade,
  local,
  ring,
  pill,
  meter,
  arrow,
  star,
  grid,
  cursor,
  check,
  cross,
  gem
} from "../illustrations.js";

export const P = {};

function windowFrame(title) {
  box(0, 0, 480, 300, shade(0, 300, "#303934", "#596159"));
  box(43, 22, 396, 270, "#131b1755", 16);
  box(42, 15, 396, 270, paper, 16);
  for (let i = 0; i < 3; i++) oval(68 + i * 16, 42, 5, 5, i ? muted : orange);
  text(title, 253, 43, 21, ink);
  box(42, 67, 396, 2, "#d9dacb");
}
function action(label, y, active = true) {
  box(81, y - 21, 318, 43, active ? ink : "#dbddcf", 9);
  text(label, 240, y, 21, active ? paper : ink);
}
function pointer(t, at, x, y) {
  const k = ease(t, at - 1.12, at);
  cursor(mix(407, x, k), mix(235, y, k), t >= at && t <= at + 0.36);
}
P.affordance = [
  1.87,
  (t, on) => {
    windowFrame("배송 정보");
    const hover = t > 1.32,
      open = on && t > 2.05;
    for (let i = 0; i < 3; i++) {
      const y = 106 + i * 60;
      const chosen = i === 1 && on;
      if (chosen) box(76, y - 17, 328, 46, "#b3b5ab", 8);
      box(76, y - 22, 328, 44, chosen && hover ? orange : "#e2e2d6", 8);
      text(["일반 배송", open ? "서울 성동구" : "주소 확인", "도착 예정일"][i], 183, y, 21, ink);
      if (chosen) arrow(347, y, 375, y, ink);
    }
    pointer(t, 1.8, 295, 165);
    return open ? "주소 열림" : on && hover ? "강조" : "탐색";
  }
];
P.debounce = [
  2.65,
  (t, on, p) => {
    const n = Math.min(p.text.length, Math.floor(t / 0.42));
    const count = on ? Number(t >= 0.42 * p.text.length + p.wait) : n;
    windowFrame("검색");
    box(77, 85, 326, 48, "#e1e1d5", 9);
    ring(103, 108, 9, ink);
    path([110, 115, 119, 124], ink, 3);
    text(p.text.slice(0, n) + "│", 223, 109, 26, ink);
    if (on) meter(78, 140, 324, n ? clamp((t - 0.42 * n) / p.wait) : 0, orange, 6, muted);
    for (let i = 0; i < p.text.length; i++) {
      const x = 111 + i * 64,
        active = i < count;
      box(x - 25, 162, 50, 42, active ? ink : "#dadbce", 6);
      if (active) text("↗", x, 183, 26, orange);
    }
    text("서버 요청  " + count + "회", 239, 245, 24, ink);
    return on && n && !count ? "300 ms 대기" : count + "회 요청";
  }
];
P.empty = [
  2.31,
  (t, on) => {
    windowFrame("내 노트");
    if (!on) return "0개";
    if (t < 2.76) {
      box(209, 107, 63, 37, "#ba7138", 6);
      box(212, 98, 32, 24, "#ba7138", 4);
      box(211, 111, 65, 35, orange, 5);
      text("아직 만든 노트가 없어요", 240, 175, 21, ink);
      action("＋  첫 노트 만들기", 229);
      pointer(t, 2.5, 312, 226);
    } else {
      box(77, 98, 326, 60, "#dedfd1", 9);
      text("첫 번째 노트", 190, 128, 23, ink);
      check(361, 128, ink);
      action("＋  새 노트", 229, false);
    }
    return t < 2.76 ? "0개" : "1개";
  }
];
P.scent = [
  2.32,
  (t, on, p) => {
    windowFrame("장비 강화 확률 찾기");
    const pos = on ? 0 : Math.floor(t * 1.4) % 3;
    for (const [i, name] of p.labels.entries()) {
      const y = 111 + i * 61;
      box(75, y - 22, 330, 45, i === pos && t > 1.38 ? orange : "#dedfd2", 9);
      text(name, 208, y, 21, ink);
      arrow(352, y, 377, y, ink);
    }
    cursor(295, 117 + pos * 61, t > 2 && on);
    if (on && t > 2.81) {
      box(67, 77, 344, 194, paper);
      text("장비 강화 확률표", 239, 112, 23, ink);
      for (let i = 0; i < 3; i++) {
        const y = 154 + i * 42;
        text("+" + (i + 1), 125, y, 20, ink);
        meter(156, y - 6, 147, 1 - i * 0.25, orange, 12, muted);
        text(100 - i * 25 + "%", 351, y, 20, ink);
      }
    }
    return on && t > 2.81 ? "도착" : "메뉴 선택";
  }
];
P.reveal = [
  1.61,
  (t, on) => {
    windowFrame("알림 설정");
    const expand = on && t > 2.65 && t < 4.4;
    if (!on || expand) {
      for (let j = 0; j < (on ? 25 : 28); j++) {
        const i = j % 4,
          k = Math.floor(j / 4),
          x = 65 + i * 89,
          y = 87 + k * 28;
        box(x, y, 16, 16, j % 3 ? muted : orange, 4);
        box(x + 22, y + 5, 37 + (j % 4) * 5, 6, grey, 3);
      }
      if (!on) cursor(182 + 95 * Math.sin(t * 3), 152 + 40 * Math.cos(t * 3), false);
    } else {
      for (const [i, name] of ["메시지", "댓글", "새 소식"].entries()) {
        const y = 100 + i * 45;
        text(name, 143, y, 21, ink);
        box(307, y - 13, 52, 26, i === 2 ? muted : ink, 15);
        oval(i === 2 ? 321 : 345, y, 10, 10, paper);
      }
      action("고급 설정  25개  ▾", 240, false);
      pointer(t, 2.43, 326, 238);
    }
    return !on ? "28개" : expand ? "고급 설정" : "필수 3개";
  }
];
P.degrade = [
  3.22,
  (t, on) => {
    windowFrame("장바구니");
    const fail = t > 1.23,
      done = on && t > 3.64;
    if (fail && !on) {
      cross(240, 128);
      text("페이지를 불러올 수 없어요", 240, 176, 22, ink);
      action("다시 시도", 232);
      return "전체 중단";
    }
    gem(119, 115, 25);
    text("유리 펜던트", 234, 115, 21, ink);
    text("₩ 9,000", 354, 115, 20, ink);
    if (!fail) action("함께 본 상품", 174, false);
    action(done ? "결제 완료" : "결제하기", 234);
    if (!done) pointer(t, 3.38, 311, 231);
    return fail ? "추천 중단" : "정상";
  }
];
P.latency = [
  1.94,
  (t, on) => {
    const request = t > 1,
      done = t > 3.51;
    windowFrame("파일 내보내기");
    text("사진 12장", 240, 115, 25, ink);
    action(done ? "다운로드" : request && on ? "압축 중…" : "저장", 179);
    if (request) {
      text("서버 처리 시간", 160, 240, 19, ink);
      meter(249, 234, 141, (t - 1) / 2.51, orange, 12, muted);
    }
    pointer(t, 1, 308, 174);
    return done ? "응답 도착" : request ? "처리 중" : "요청 전";
  }
];
P.optimistic = [
  2.46,
  (t, on) => {
    windowFrame("공유 할 일");
    const reject = t >= 3.21,
      waiting = t >= 1.05 && !reject;
    box(73, 96, 334, 65, "#dfdfd0", 8);
    box(95, 111, 36, 36, ink, 8);
    if (waiting) {
      if (on) check(113, 128);
      else local(113, 128, () => ring(0, 0, 11, paper, 3, 0.65), t * 9);
    }
    text("검토 마치기", 253, 128, 23, ink);
    if (waiting && on) box(180, 127, 146, 3, ink);
    if (reject) action("저장 실패 · 읽기 전용 문서", 221, false);
    else text(waiting ? "서버 응답 대기" : "미완료", 238, 224, 22, grey);
    pointer(t, 1.05, 120, 132);
    return reject ? (on ? "되돌림" : "저장 거절") : waiting ? "처리 중" : "대기";
  }
];
P.hold = [
  1.82,
  (t, on, p) => {
    grid();
    const short = t >= 0.64 && t < 1.02,
      long = t >= 2.52 && t < 3.52;
    const sold = t >= (on ? 3.52 : 0.64);
    box(70, 30, 340, 240, ink, 15);
    if (!sold) {
      gem(239, 101, 41);
      star(194, 71, 9, light);
      text("전설 보석", 240, 160, 22, paper);
      const f = short ? t - 0.64 : long ? t - 2.52 : 0;
      box(119, 195, 242, 50, panel, 10);
      meter(119, 195, 242, f, orange, 50, panel);
      text(on ? "1초 눌러 " + p.act : p.act, 240, 220, 22, paper);
      if (short || long) ring(339, 220, 13, paper, 4);
      cursor(341, short || long ? 221 : 246, short || long);
    } else {
      text("판매 완료", 240, 116, 31, paper);
      pill("+ 800 G", 240, 182, ink, orange, 24);
    }
    return sold ? "판매 완료" : short ? "짧은 입력" : long ? "누르는 중" : t > 1 ? "취소" : "대기";
  }
];
P.focustrap = [
  2.48,
  (t, on) => {
    const keys = [0.78, 1.78, 2.82, 3.84];
    const count = keys.filter((at) => t >= at).length;
    const step = t - (keys[count - 1] ?? -1);
    const focus = on ? count % 2 : count % 4;
    const keyDown = step < 0.22;
    const outline = (x, y, w, h) => {
      const pad = 5 + 4 * (1 - ease(step, 0, 0.26));
      c.beginPath();
      c.roundRect(x - pad, y - pad, w + 2 * pad, h + 2 * pad, 12);
      c.strokeStyle = ink;
      c.lineWidth = 7;
      c.stroke();
      c.strokeStyle = orange;
      c.lineWidth = 4;
      c.stroke();
    };
    box(0, 0, 480, 300, shade(0, 300, "#4a5755", "#242c2a"));
    box(21, 19, 438, 267, ink, 17);
    box(21, 14, 438, 267, paper, 17);
    text("내 파일", 99, 49, 21, ink);
    box(328, 32, 106, 35, "#d4d4c4", 7);
    text("전체 공유", 381, 50, 18, ink);
    for (let i = 0; i < 3; i++) {
      const y = 102 + i * 64;
      box(37, y - 28, 406, 1, "#c9cabc");
      box(46, y - 13, 30, 27, ["#71998f", "#aa8261", "#738598"][i], 4);
      path([49, y + 9, 57, y - 2, 62, y + 3, 67, y - 4, 74, y + 9], paper);
      oval(54, y - 6, 3, 3, paper);
      box(91, y - 7, 123 - i * 16, 6, grey, 3);
      box(91, y + 5, 53, 4, muted, 2);
      for (let j = 0; j < 3; j++) oval(408 + j * 8, y, 2.5, 2.5, grey);
    }
    box(21, 14, 438, 267, "#111c1ac4", 17);
    if (focus > 1) {
      const share = focus === 2, x = share ? 328 : 46;
      box(x, 32, 106, 35, paper, 7);
      text(share ? "전체 공유" : "내 파일", x + 53, 50, 18, ink);
      outline(x, 32, 106, 35);
    }
    box(93, 89, 294, 144, "#0b100f70", 16);
    box(93, 82, 294, 144, paper, 16);
    box(126, 116, 21, 23, ink, 4);
    box(123, 110, 27, 4, ink, 2);
    box(131, 106, 11, 5, ink, 2);
    for (const x of [132, 139]) box(x, 120, 2, 14, paper);
    text("파일을 삭제할까요?", 260, 125, 22, ink);
    for (const [i, label] of ["취소", "삭제"].entries()) {
      const x = 116 + i * 132;
      box(x, 162, 116, 40, i ? ink : "#dcdece", 8);
      text(label, x + 58, 183, 19, i ? paper : ink);
      if (focus === i) outline(x, 162, 116, 40);
    }
    box(197, 239, 86, 36, ink, 8);
    const y = keyDown ? 243 : 237;
    box(197, y, 86, 32, keyDown ? orange : paper, 8);
    text("Tab", 229, y + 17, 18, ink);
    path([250, y + 16, 267, y + 16, 261, y + 10], ink, 2);
    path([261, y + 22, 267, y + 16], ink, 2);
    box(270, y + 9, 2, 14, ink);
    return "Tab " + count + "회 · " + (focus > 1 ? "창 밖" : "창 안");
  }
];
P.virtualize = [
  2.9,
  (t, on) => {
    windowFrame("주문 10,000건");
    const run = Math.max(0, t - 0.7);
    const at = on ? run * 3.2 : Math.floor(run * 1.6) * 0.8;
    const first = Math.floor(at),
      shift = (at - first) * 38;
    c.save();
    c.beginPath();
    c.rect(42, 75, 396, 152);
    c.clip();
    for (let i = 0; i < 5; i++) {
      const y = 94 + i * 38 - shift;
      box(75, y - 15, 330, 31, "#dedfd2", 7);
      text("주문 #" + (1001 + first + i), 190, y, 18, ink);
      box(312, y - 3, 70, 6, grey, 3);
    }
    c.restore();
    box(75, 234, 330, 43, ink, 9);
    text("DOM에 있는 행", 185, 256, 18, paper);
    text(on ? "12개" : "10,000개", 334, 256, 21, orange);
    return run ? (on ? "부드럽게 이동" : "끊김") : "스크롤 전";
  }
];
P.inputprompt = [
  3.1,
  (t, on) => {
    grid();
    const pad = t > 1.8,
      swapped = on && pad;
    box(182, 104, 116, 70, muted, 8);
    box(182, 104, 116, 22, grey, 8);
    box(230, 122, 20, 24, ink, 4);
    box(150, 38, 180, 46, paper, 10);
    if (swapped) oval(194, 61, 15, 15, orange);
    else box(179, 46, 30, 30, ink, 6);
    text(swapped ? "X" : "E", 194, 61, 19, swapped ? ink : paper);
    text("상자 열기", 264, 61, 21, ink);
    box(48, 202, 160, 70, pad ? panel : orange, 10);
    text("키보드", 128, 237, 21, pad ? paper : ink);
    box(272, 202, 160, 70, pad ? orange : panel, 10);
    text("게임패드", 352, 237, 21, pad ? ink : paper);
    return pad ? (on ? "패드 안내" : "키보드 안내 남음") : "키보드 사용";
  }
];
P.skeleton = [
  1.7,
  (t, on) => {
    windowFrame("피드");
    const loaded = t > 2.6,
      asking = t > 0.5;
    const pulse = 0.5 + 0.5 * Math.sin(t * 6);
    for (let i = 0; i < 3; i++) {
      const y = 112 + i * 62;
      if (loaded) {
        oval(92, y, 18, 18, ink);
        text("민수 · 방금", 206, y - 12, 19, ink);
        text("배포를 마쳤다", 195, y + 12, 17, grey);
      } else if (on && asking) {
        const col = pulse > 0.5 ? "#d6d8cb" : "#bfc2b4";
        oval(92, y, 18, 18, col);
        box(122, y - 18, 190, 12, col, 5);
        box(122, y + 6, 130, 12, col, 5);
      }
    }
    return loaded ? "불러옴" : asking ? (on ? "자리 표시" : "빈 화면") : "요청 전";
  }
];
// 스크롤 이벤트 28개가 들어올 때 핸들러가 몇 번 도는지 센다.
P.throttle = [
  2.4,
  (t, on, p) => {
    windowFrame("스크롤 추적");
    const n = Math.max(0, Math.min(28, Math.floor((t - 0.4) / 0.1) + 1));
    let runs = 0;
    for (let i = 0; i < n; i++) {
      const run = i % p.every === 0;
      if (run) runs++;
      const x = 78 + i * 12;
      box(x, run ? 96 : 118, 6, run ? 62 : 40, run ? orange : "#bfc1b2", 2);
    }
    text("이벤트 " + n + "개", 160, 196, 22, ink);
    box(81, 218, 318, 43, ink, 9);
    text("핸들러 실행  " + runs + "회", 240, 240, 22, paper);
    return n ? runs + "회 실행" : "대기";
  }
];
