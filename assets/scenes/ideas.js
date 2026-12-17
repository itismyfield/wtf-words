import {
  c,
  ink,
  paper,
  orange,
  light,
  muted,
  grey,
  clamp,
  ease,
  box,
  path,
  text,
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

P.timebox = [
  3.86,
  (t, on, p) => {
    grid();
    const minute = Math.min(60, Math.floor(t * 14));
    let used = 0;
    dial(117, 140, 82, minute / 60);
    pill(minute + "분", 116, 255);
    for (const [i, [label, duration]] of p.segs.entries()) {
      const n = Math.min(duration, Math.max(0, minute - used));
      const y = 53 + i * 84;
      text(label, 303, y, 20, paper);
      text(n + "분", 420, y, 20, light);
      meter(234, y + 26, 211, n / 60, i === 1 ? orange : muted);
      used += duration;
    }
    return "회의 60분";
  }
];
P.lead = [
  2.13,
  (t, on) => {
    grid();
    const scroll = 107 * ease(t, 2.64, 4.03);
    box(47, 21, 386, 258, paper, 12);
    text("출시 일정 보고", 238, 54, 24, ink);
    c.save();
    c.beginPath();
    c.rect(53, 81, 373, 157);
    c.clip();
    const lines = ["지난주부터 부하 시험을", "세 차례 진행했습니다.", "마지막 시험에서 응답이", "늦어졌습니다."];
    lines.splice(on ? 0 : 4, 0, "출시를 일주일 미룹시다.");
    lines.forEach((str, i) => {
      const y = 110 + 50 * i - scroll;
      if (i === (on ? 0 : 4)) box(66, y - 19, 348, 40, orange, 6);
      text(str, 240, y, 22, ink);
    });
    c.restore();
    box(420, 80 + scroll * 0.75, 6, 91, grey, 4);
    return scroll ? "아래로 읽기" : "첫 화면";
  }
];
P.fence = [
  3.65,
  (t, on) => {
    grid();
    box(39, 41, 133, 157, paper, 11);
    box(39, 41, 133, 44, orange, 10);
    text("2월", 105, 64, 23, ink);
    text("29", 105, 136, 55, ink);
    const change = t > 1.04;
    if (change && on) pill("기록 · 윤년 중복 방지", 322, 56, ink, orange, 19);
    box(211, 98, 224, 61, ink, 10);
    text("날짜 검사", 325, 129, 24, paper);
    if (change && !on) path([239, 131, 411, 131], orange, 4);
    if (t > 2.04) {
      pill("청구  1회", 150, 242);
      if (!on && t > 2.87) pill("중복 청구", 337, 242, ink, orange);
      if (on) check(309, 243);
    }
    return change ? (on ? "검사 유지" : "검사 삭제") : "변경 전";
  }
];
P.partition = [
  4.17,
  (t, on) => {
    grid();
    const labels = on ? ["신규", "기존", "휴면"] : ["신규", "모바일", "VIP"];
    const groups = on
      ? [
          [0, 1],
          [2, 3],
          [4, 5]
        ]
      : [[0, 1], [1, 2, 4], [5]];
    const n = Math.min(6, Math.floor(t * 1.77));
    for (let i = 0; i < 6; i++) {
      const count = groups.filter((g) => g.includes(i)).length;
      const x = 65 + i * 70;
      badge(x, 47, String.fromCharCode(65 + i), i < n && count !== 1);
      if (i < n) text(count + "회", x, 87, 19, count === 1 ? muted : light);
    }
    for (const [j, group] of groups.entries()) {
      const x = 92 + j * 148;
      box(x - 66, 112, 132, 112, ink, 9);
      text(labels[j], x, 140, 21, paper);
      group.forEach((i, k) => {
        if (i < n) badge(x + (k - (group.length - 1) / 2) * 41, 187, String.fromCharCode(65 + i), !on && i === 1);
      });
    }
    text(n < 6 ? "고객 분류 중" : on ? "6명 모두 한 번씩" : "B 중복  ·  D 누락", 240, 262, 23, light);
    return "고객 " + n + " / 6";
  }
];
P.premortem = [
  3.11,
  (t, on) => {
    grid();
    pill(on ? "6개월 뒤, 왜 실패했을까?" : "일정에 문제없을까?", 240, 46, ink, orange, 22);
    const rows = [
      ["결제 연동 지연", "시험 서버 확보"],
      ["담당자 부재", "인수인계"],
      ["일정 초과", "범위 조정"]
    ];
    if (!on && t < 3.62) text("“일정이 좀 빠듯해요.”", 240, 154, 24, paper);
    else
      rows.forEach(([cause, fix], i) => {
        const y = 114 + i * 53;
        if (t < (on ? 0.57 + i * 0.68 : 3.62 + i * 0.27)) return;
        box(25, y - 22, 430, 45, ink, 8);
        text(cause, 138, y, 20, paper);
        if (on) {
          arrow(222, y, 258, y, orange);
          text(fix, 349, y, 20, light);
        } else text("출시 후 발견", 347, y, 20, light);
      });
    return on ? "시작 전 대비" : t < 3.62 ? "계획 회의" : "출시 후";
  }
];
P.vacuous = [
  3.73,
  (t, on) => {
    grid();
    text("모든 작업이 1초 안에 끝났나?", 240, 48, 24, paper);
    for (let i = 0; i < 6; i++) {
      const x = 49 + i * 66;
      box(x, 93, 53, 59, ink, 8);
      if (Math.floor(t * 3) === i) ring(x + 27, 124, 16, orange);
    }
    text("검사한 작업  0건", 240, 189, 22, muted);
    if (t > 2.21) pill(on ? "실패  ·  검사 대상 없음" : "통과  ·  위반 0건", 240, 249, ink, orange, 23);
    return t > 2.21 ? "검사 종료" : "빈 대기열";
  }
];
P.xy = [
  3.82,
  (t, on) => {
    grid();
    const answer = t > 2.28;
    pill("파일명 끝 세 글자를 잘라 줘", 240, 45);
    if (t > 0.81) text(on ? "왜 필요해요?  →  확장자를 찾으려고요." : "뒤에서 세 글자만 남길게요.", 240, 108, 21, paper);
    for (const [i, ch] of [..."photo.jpeg"].entries()) {
      const x = 78 + i * 36,
        active = answer && i >= (on ? 5 : 7);
      box(x - 16, 148, 32, 52, active ? orange : ink, 5);
      text(ch, x, 174, 26, active ? ink : paper);
    }
    if (answer) {
      text(on ? "확장자  .jpeg" : "끝 세 글자  peg", 224, 249, 24, paper);
      if (on) check(354, 249);
      else cross(354, 249);
    }
    return answer ? "결과" : "요청";
  }
];
function steelmanSpeaker(x, flip, speaking, agree) {
  c.save();
  c.translate(x, 240 + agree);
  c.scale(flip, 1);
  const shirt = flip > 0 ? "#759c92" : orange;
  box(-37, -35, 69, 70, shirt, 26);
  box(-10, -56, 23, 30, "#c58861", 8);
  c.save();
  c.translate(0, -64);
  c.rotate(agree * 0.026);
  box(-24, -29, 50, 48, "#efb982", 18);
  path([23, -9, 31, 1, 22, 3], "#efb982");
  box(-28, -34, 54, 18, ink, 9);
  box(-29, -30, 28, 38, ink, 10);
  box(-9, -6, 11, 14, "#e2a376", 6);
  box(14, -8, 4, 6, ink, 2);
  box(16, 7, 9, speaking ? 5 : 2, "#793e31", 2);
  if (flip > 0) {
    ring(16, -5, 10, ink, 2);
    path([6, -6, -5, -8], ink, 2);
  } else box(-36, -24, 17, 29, ink, 9);
  c.restore();
  c.lineCap = "round";
  path([-14, -12, 1, 13, 37, 12 - speaking * 14], flip > 0 ? "#446d69" : "#d56032", 17);
  path([39, 12 - speaking * 14, 52, 12 - speaking * 19], "#efb982", 12);
  c.restore();
}
P.steelman = [
  4,
  (t, on) => {
    const wall = c.createLinearGradient(0, 0, 0, 300);
    wall.addColorStop(0, "#293434");
    wall.addColorStop(1, "#65776b");
    box(0, 0, 480, 300, wall);
    for (let x = 40; x < 480; x += 100) box(x, 0, 2, 260, "#19211e40");
    const reply = ease(t, 0.74, 1.04), answer = ease(t, 2.46, 2.78);
    const nod = Math.sin(Math.PI * ease(t, 1.65, 2.12));
    steelmanSpeaker(61, 1, +(t < 0.7), on ? nod * 6 : 0);
    steelmanSpeaker(419, -1, +((t > 0.74 && t < 1.75) || (t > 2.45 && t < 3.4)), 0);
    box(0, 257, 480, 43, "#382e29");
    box(0, 257, 480, 8, "#ae8256");
    path([140, 261, 124, 213, 186, 213, 201, 261], "#1a2324");
    box(140, 257, 94, 5, ink, 2);
    box(155, 231, 13, 8, muted, 4);
    ring(317, 244, 9, paper, 5);
    box(288, 229, 29, 32, paper, 5);
    box(292, 230, 21, 3, "#70492a", 2);
    box(25, 14, 253, 47, paper, 16);
    path([55, 59, 55, 76, 74, 59], paper);
    text("전원 출근을 제안합니다", 151, 38, 20, ink);
    c.save();
    c.translate(0, (1 - reply) * 12);
    c.globalAlpha = reply;
    box(111, 76, 344, 52, "#ffcb91", 16);
    path([401, 126, 424, 141, 421, 126], "#ffcb91");
    text(on ? "신입이 곁에서 바로 배울 수 있죠." : "늘 그렇게 해 왔다는 거죠?", 283, 103, 20, ink);
    c.restore();
    c.save();
    c.translate(0, (1 - answer) * 12);
    c.globalAlpha = answer;
    box(116, 142, 251, 61, ink, 14);
    path([366, 164, 380, 171, 365, 180], ink);
    text(on ? "그럼 멘토와 신입만" : "옛날 방식이니", 242, 161, 19, paper);
    text(on ? "같이 출근하면 어떨까요?" : "기각하겠습니다.", 242, 185, 19, light);
    c.restore();
    return !reply ? "전원 출근안" : !answer ? (on ? "찬성 근거 확인" : "약한 근거로 바꾸기") : on ? "근거에 답하기" : "바로 기각";
  }
];
P.goodhart = [
  3.7,
  (t, on) => {
    grid();
    box(47, 17, 386, 266, paper, 12);
    text("할인 계산 테스트", 240, 45, 22, ink);
    const rows = [
      ["1만 원 주문", "9천 원"],
      ["2만 원 주문", "1만 8천 원"],
      ["3만 원 주문", "2만 7천 원"]
    ];
    const passed = rows.filter((_, i) => t > 0.8 + i * 0.5).length;
    rows.forEach(([input, output], i) => {
      const y = 83 + i * 38;
      box(72, y - 16, 336, 32, "#dedfd2", 7);
      text(input, 143, y, 18, ink);
      text(output, 290, y, 18, ink);
      if (i < passed) check(382, y, ink);
    });
    const fresh = t > 2.9;
    box(72, 205, 336, 58, ink, 9);
    text("새 주문 5만 원", 165, 234, 19, paper);
    if (fresh) {
      text(on ? "4만 5천 원" : "0원", 312, 234, 19, orange);
      if (on) check(382, 234);
      else cross(382, 234);
    }
    return fresh ? (on ? "새 주문 정답" : "새 주문 오답") : "통과 " + passed + "/3";
  }
];
P.twoway = [
  1.8,
  (t, on) => {
    grid();
    box(47, 17, 386, 266, paper, 12);
    text("변경 계획", 240, 45, 22, ink);
    const rows = [
      ["문구 수정", "되돌림 가능", 1.2],
      ["컬럼 삭제", "되돌림 불가", 3.6]
    ];
    rows.forEach(([name, tag, full], i) => {
      const y = 112 + i * 84;
      box(68, y - 36, 344, 68, "#dedfd2", 9);
      text(name, 130, y - 14, 20, ink);
      text(tag, 130, y + 14, 15, grey);
      const span = on ? full : 3.6;
      const k = clamp((t - 0.5) / span);
      meter(206, y - 8, 140, k, i && on ? ink : orange, 12, muted);
      if (k >= 1) check(382, y - 2);
    });
    const quick = on && t > 1.7;
    return quick ? "문구 수정 완료" : t > 0.5 ? "검토 중" : "대기";
  }
];
// 막대 10개를 한 칸씩 고치며 크래시가 얼마나 줄었는지 보여 준다.
P.pareto = [
  1.3,
  (t, on, p) => {
    grid();
    text("크래시 원인 10종", 240, 36, 21, paper);
    const raw = [3, 1, 6, 2, 4, 1, 30, 2, 1, 50];
    const order = p.sorted ? [...raw].sort((a, b) => b - a) : raw;
    const done = Math.max(0, Math.min(10, Math.floor((t - 0.3) / 0.5)));
    let solved = 0;
    for (const [i, v] of order.entries()) {
      const h = Math.max(4, v * 1.7);
      if (i < done) solved += v;
      box(66 + i * 36, 190 - h, 26, h, i < done ? orange : muted, 4);
    }
    box(60, 192, 360, 1, light);
    text("해소 " + solved + "%", 120, 228, 24, paper);
    meter(210, 222, 210, solved / 100, orange, 12, "#141917");
    text("고친 것 " + done + "/10", 240, 266, 19, light);
    return done ? "크래시 " + solved + "% 해소" : "대기";
  }
];
