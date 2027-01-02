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
  star,
  grid,
  cursor,
  gem
} from "../illustrations.js";

export const P = {};

function feButton(label, y, x = 48, w = 384, primary = true) {
  box(x, y - 21, w, 42, primary ? feIris : "#eff0f8", 10);
  text(label, x + w / 2, y, 19, primary ? "#fff" : feInk);
}

function feApproach(t, at, x, y) {
  const k = ease(t, at - 1.15, at - 0.1);
  fePointer(mix(397, x, k), mix(244, y, k), t - at);
}

P.affordance = [
  1.87,
  (t, on) => {
    feWorkspace("배송 정보");
    const hover = on && t > 1.39, open = on && t > 2.05;
    ["일반 배송", open ? "서울 성동구" : "주소 확인", "내일 도착 예정"].forEach((label, i) => {
      const y = 137 + 53 * i, active = on && i === 1;
      if (active) box(48, y - 17, 384, 43, "#c8c1fa", 10);
      box(48, y - 22, 384, 43, active ? hover ? feIris : "#ebe8ff" : "#f4f5fb", 10);
      const color = active && hover ? "#fff" : feInk;
      text(label, 145, y, 19, color);
      if (active) {
        const h = open ? -4 : 4;
        path([388, y - h, 396, y + h, 404, y - h], color, 3);
      }
    });
    feApproach(t, 1.8, 328, 194);
    return open ? "주소 열림" : hover ? "강조" : "탐색";
  }
];

const feInk = "#20213b", feIris = "#6248e7", feSlate = "#68708a", feRule = "#e8e9f2";

function feAvatar(x, y, r, i) {
  const [bg, hair, skin, shirt] = [
    ["#ffcda7", "#442b44", "#ffad7e", "#8a4ee4"],
    ["#c7bcff", "#292541", "#f2b58e", "#3647ae"],
    ["#a9e8e1", "#7d3e39", "#ffca97", "#df6545"]
  ][i];
  local(x, y, () => {
    oval(0, 0, 20, 20, bg);
    c.clip();
    oval(0, -3, 12, i === 1 ? 11 : 16, hair);
    if (!i) oval(-7, -13, 6, 6, hair);
    oval(0, 21, 16, 13, shirt);
    box(-3, 4, 7, 8, skin, 3);
    oval(1, -1, 9, 10, skin);
    oval(-8, 0, 2, 2.5, skin);
    if (i === 2) box(-9, -12, 19, 8, hair, 3);
    else {
      oval(-4, -9, 9, 5, hair);
      oval(8, -9, 5, 4, hair);
    }
    for (const u of [-2, 5]) oval(u, -1, 1, 1.4, feInk);
    path([0, 4, 2, 4.6, 4, 3.5], "#993f42", 1);
  }, 0, r / 20);
}

let feFrame;

function feWorkspace(title) {
  c.lineCap = c.lineJoin = "round";
  if (feFrame) c.drawImage(feFrame, 0, 0, 480, 300);
  else feFrame = feWorkspaceFrame();
  c.font = 'bold 21px -apple-system, sans-serif';
  text(title, 91 + c.measureText(title).width / 2, 77, 21, feInk, 750);
}

function feWorkspaceFrame() {
  box(0, 0, 480, 300, shade(0, 300, "#e3e5ff", "#c1c8ef"));
  c.save();
  c.shadowColor = "#35317244";
  c.shadowBlur = 28;
  c.shadowOffsetY = 10;
  box(26, 14, 428, 272, "#fff", 15);
  c.restore();
  box(26, 14, 428, 35, "#f4f5fb", [15, 15, 0, 0]);
  ["#fa837a", "#f3be58", "#63c69d"].forEach((col, i) => oval(46 + i * 14, 32, 4.2, 4.2, col));
  box(144, 21, 192, 21, "#fff", 7);
  text("mori.team", 246, 32, 13, feSlate, 550);
  ring(202, 30, 3, feSlate, 1.4);
  box(197.5, 30, 9, 6, feSlate, 1.6);
  path([425, 32, 437, 32, 431, 32, 431, 26, 431, 38], feSlate, 1.7);
  box(26, 49, 428, 1, feRule);
  box(48, 61, 31, 31, feIris, 9);
  path([55, 82, 55, 72, 63, 79, 71, 72, 71, 82], "#fff", 3.5);
  for (let j = 0; j < 3; j++) oval(360 + j * 6, 77, 1.8, feSlate);
  feAvatar(415, 77, 16, 0);
  box(48, 103, 384, 1, feRule);
  const frame = document.createElement("canvas");
  frame.width = 960;
  frame.height = 600;
  frame.getContext("2d").drawImage(c.canvas, 0, 0, 960, 600);
  return frame;
}

function fePointer(x, y, dt) {
  if (dt >= 0 && dt < 0.4) ring(x, y, 6 + dt * 60, "#795aff77", 2);
  local(x, y, () => {
    const shape = [0, 0, 3, 26, 9, 20, 15, 31, 21, 28, 15, 17, 24, 16, 0, 0];
    path(shape, "#fff", 4);
    path(shape, feInk);
  }, 0, dt >= 0 && dt < 0.18 ? 0.84 : 1);
}

P.debounce = [
  2.65,
  (t, on, p) => {
    feWorkspace("자료 검색");
    const step = 0.24, n = Math.min(p.text.length, Math.max(0, Math.floor((t - 0.57) / step)));
    const since = t - 0.57 - step * n, count = on ? Number(n > 0 && since >= p.wait) : n;
    box(48, 117, 384, 52, "#ebe8ff", 13);
    box(51, 120, 378, 46, feIris, 11);
    box(53, 122, 374, 42, "#fff", 9);
    ring(77, 141, 8, feSlate, 2.2);
    path([83, 147, 89, 153], feSlate, 2.3);
    const query = p.text.slice(0, n);
    c.font = '600 23px -apple-system, sans-serif';
    const w = c.measureText(query).width;
    text(query, 103 + w / 2, 143, 23, feInk, 600);
    box(106 + w, 131, 2, 24, feIris);
    if (on && n && !count) box(58, 163, 364 * clamp(since / p.wait), 3, "#ae9fff", 2);
    fePointer(360, 148, t - 0.5);
    text("서버 요청", 86, 199, 18, feSlate);
    text(count + "회", 409, 198, 23, feIris, 750);
    for (let i = 0; i < p.text.length; i++) {
      const x = 49 + 78 * i, sent = i < count;
      box(x, 221, 70, 42, sent ? feIris : "#f2f3f9", 10);
      if (sent) text(p.text.slice(0, on ? n : i + 1), x + 35, 242, 17, "#fff");
      else box(x + 29, 241, 12, 2, "#c9ccdf", 1);
    }
    return on && n && !count ? "300 ms 대기" : count + "회 요청";
  }
];
P.empty = [
  2.31,
  (t, on) => {
    feWorkspace("내 노트");
    if (!on) return "0개";
    if (t < 2.76) {
      box(210, 122, 29, 23, feIris, 5);
      box(210, 129, 60, 34, feIris, 6);
      box(216, 134, 48, 22, "#fff", 4);
      path([208, 141, 274, 141, 269, 163, 211, 163], "#a99bff");
      text("아직 만든 노트가 없어요", 240, 191, 19, feSlate);
      feButton("＋ 첫 노트 만들기", 240, 120, 240);
      feApproach(t, 2.5, 326, 246);
      return "0개";
    }
    box(48, 120, 384, 54, "#f4f5fb", 10);
    feAvatar(79, 147, 17, 0);
    text("첫 번째 노트", 166, 147, 19, feInk);
    text("방금", 390, 147, 16, feSlate);
    feButton("＋ 새 노트", 240, 120, 240, false);
    return "1개";
  }
];

P.scent = [
  2.32,
  (t, on, p) => {
    feWorkspace("장비 강화 확률 찾기");
    const pos = on ? p.target : 2 * ease(t, 0.5, 1.4) - ease(t, 1.65, 2.2);
    if (t > 2.81) {
      text(on ? "장비 강화 확률표" : "환불 규정", 240, 143, 22, feInk);
      if (on) {
        [100, 75, 50].forEach((v, i) => {
          const x = 110 + 130 * i;
          box(x - 60, 173, 120, 86, "#f1efff", 10);
          text("+" + (i + 1), x, 196, 16, feSlate);
          text(v + "%", x, 231, 24, feIris);
        });
      } else feButton("메뉴로 돌아가기", 225, 120, 240, false);
      return on ? "도착" : "다른 메뉴";
    }
    p.labels.forEach((label, i) => {
      const y = 137 + i * 53, active = t > 1.38 && Math.round(pos) === i;
      box(48, y - 22, 384, 44, active ? "#ebe8ff" : "#f4f5fb", 10);
      text(label, 163, y, 19, active ? feIris : feInk);
      path([393, y - 6, 399, y, 393, y + 6], active ? feIris : feSlate, 2.5);
    });
    fePointer(322, 140 + pos * 53, t - 2.4);
    return "메뉴 선택";
  }
];

P.reveal = [
  1.61,
  (t, on) => {
    feWorkspace("알림 설정");
    const expand = on && t > 2.65 && t < 4.4;
    if (!on || expand) {
      for (let j = 0; j < (on ? 25 : 28); j++) {
        const x = 53 + (j % 4) * 96, y = 117 + Math.floor(j / 4) * 23;
        box(x, y, 16, 16, j % 3 ? feRule : feIris, 4);
        if (!(j % 3)) path([x + 4, y + 8, x + 7, y + 11, x + 12, y + 5], "#fff", 2);
        box(x + 23, y + 5, 36 + ((j * 7) % 19), 6, "#b4b9cf", 3);
      }
      if (!on) fePointer(185 + 95 * Math.sin(t * 3), 176 + 40 * Math.cos(t * 3), -1);
    } else {
      ["메시지", "댓글", "새 소식"].forEach((label, i) => {
        const y = 127 + i * 38;
        text(label, 96, y, 18, feInk);
        box(374, y - 12, 47, 24, i === 2 ? "#c7ccdc" : feIris, 13);
        oval(i === 2 ? 386 : 409, y, 9, 9, "#fff");
      });
      feButton("고급 설정  25개", 248, 48, 384, false);
      path([386, 245, 393, 252, 400, 245], feSlate, 2.5);
      feApproach(t, 2.43, 340, 245);
    }
    return !on ? "28개" : expand ? "고급 설정" : "필수 3개";
  }
];

function feMug(x, y, scale) {
  local(x, y, () => {
    oval(2, 23, 41, 5, "#5245b339");
    ring(24, 1, 12, "#fff", 6);
    box(-25, -17, 50, 40, "#fff", 9);
    oval(0, -16, 25, 6, "#fff");
    oval(0, -16, 21, 4, "#794331");
    path([-8, 10, -8, 0, 0, 7, 8, 0, 8, 10], feIris, 3.5);
  }, 0, scale);
}

export function feShop(t, on) {
  feWorkspace("팀 스토어");
  const loaded = t >= 2.32, hit = t >= 3.08, offset = loaded || on ? 78 : 0;
  if (offset) {
    box(48, 115, 384, 70, loaded ? "#d5cfff" : feRule, 10);
    if (loaded) {
      feMug(330, 149, 1);
      feButton("상세 보기", 158, 63, 142, hit && !on);
    } else text("이미지 불러오는 중", 240, 150, 16, feSlate);
  }
  text("팀 머그컵", 106, 132 + offset, 19, feInk);
  text("12,000원", 380, 132 + offset, 18, feSlate);
  feButton(hit && on ? "담기 완료" : "담기", 170 + offset, 48, 384, !(hit && on));
  const aim = ease(t, 0.75, 2.18);
  fePointer(mix(396, 177, aim), mix(245, on ? 251 : 173, aim), t - 3.08);
  return hit ? (on ? "담기 완료" : "상세 보기 클릭") : loaded ? "이미지 도착" : "불러오는 중";
}

P.degrade = [
  3.22,
  (t, on) => {
    feWorkspace("장바구니");
    const fail = t > 1.23, done = on && t > 3.64;
    if (fail && !on) {
      ring(240, 143, 19, "#d44561", 3);
      path([240, 134, 240, 145], "#d44561", 3);
      oval(240, 151, 2, 2, "#d44561");
      text("페이지를 불러올 수 없어요", 240, 190, 20, feInk);
      feButton("다시 시도", 244, 48, 384, false);
      return "전체 중단";
    }
    box(48, 116, 69, 54, "#d5cfff", 10);
    feMug(80, 142, 0.73);
    text("팀 머그컵", 179, 143, 20, feInk);
    text("12,000원", 380, 143, 18, feSlate);
    if (!fail) feButton("함께 본 상품", 196, 48, 384, false);
    feButton(done ? "결제 완료" : "결제하기", 244);
    if (!done) feApproach(t, 3.38, 322, 245);
    return done ? "결제 완료" : fail ? "추천 중단" : "정상";
  }
];

P.latency = [
  1.94,
  (t, on) => {
    feWorkspace("파일 내보내기");
    const request = t >= 1, done = t >= 3.51, busy = request && on && !done;
    box(48, 120, 384, 65, "#f4f5fb", 11);
    box(65, 133, 48, 39, "#a89aff", 7);
    oval(78, 144, 4, 4, "#fff");
    path([69, 167, 82, 153, 89, 160, 98, 149, 110, 167], "#fff");
    text("사진 12장", 177, 153, 20, feInk);
    text("24 MB", 386, 153, 16, feSlate);
    feButton(done ? "다운로드" : busy ? "압축 중…" : "저장", 231, 48, 384, !busy);
    if (busy) {
      local(171, 231, () => ring(0, 0, 9, feIris, 3, 0.7), t * 7);
      box(56, 249, 368 * clamp((t - 1) / 2.51), 4, feIris, 2);
    }
    feApproach(t, 1, 322, 236);
    return done ? "응답 도착" : request ? "처리 중" : "요청 전";
  }
];

P.optimistic = [
  2.46,
  (t, on) => {
    feWorkspace("팀 할 일");
    const dt = t - 1.05, reject = t >= 3.21, waiting = dt >= 0 && !reject, done = on && waiting;
    box(47, 114, 386, 57, done ? "#edeaff" : "#f5f6fb", 11);
    for (let i = 0; i < 2; i++) {
      const y = 142 + 57 * i;
      box(63, y - 14, 28, 28, i ? "#c7ccdc" : feIris, 8);
      if (!i && done) path([70, y, 75, y + 5, 84, y - 6], "#fff", 3.5);
      else {
        box(65, y - 12, 24, 24, "#fff", 6);
        if (!i && waiting) local(77, y, () => ring(0, 0, 8, feIris, 3, 0.69), t * 8);
      }
      text(i ? "팀에 공유하기" : "시안 검토하기", 170, y, 20, !i && done ? feIris : feInk);
      if (!i && done) box(106, y - 1, 129, 2, feIris);
      feAvatar(401, y, 17, i + 1);
    }
    box(47, 228, 386, 1, feRule);
    if (reject) text("저장 실패 · 읽기 전용 문서입니다", 240, 256, 17, "#b33448");
    else {
      box(62, 251, 202, 9, feRule, 5);
      if (done) box(62, 251, 101, 9, feIris, 5);
      text((done ? "1" : "0") + " / 2 완료", 375, 256, 17, done ? feIris : feSlate);
    }
    const approach = ease(t, 0, 1.05), away = ease(t, 1.15, 1.6);
    fePointer(mix(291, 84, approach) + 15 * away, mix(210, 150, approach) + 9 * away, dt);
    return reject ? (on ? "되돌림" : "저장 거절") : waiting ? "처리 중" : "대기";
  }
];
P.focustrap = [
  2.48,
  (t, on) => {
    feWorkspace("내 파일");
    const keys = [0.78, 1.78, 2.82, 3.84];
    const count = keys.filter(at => t >= at).length;
    const step = t - (keys[count - 1] ?? -1), focus = count % (on ? 2 : 4);
    const outline = (x, y, w, h) => {
      const pad = 5 + 4 * (1 - ease(step, 0, 0.26));
      c.beginPath();
      c.roundRect(x - pad, y - pad, w + 2 * pad, h + 2 * pad, 12);
      c.strokeStyle = "#fff";
      c.lineWidth = 7;
      c.stroke();
      c.strokeStyle = feIris;
      c.lineWidth = 4;
      c.stroke();
    };
    for (let i = 0; i < 3; i++) {
      const y = 137 + i * 57;
      box(48, y - 18, 36, 36, ["#b9acff", "#ffcda7", "#a9e8e1"][i], 8);
      box(99, y - 8, 109, 7, feRule, 4);
      box(99, y + 6, 63, 5, feRule, 3);
      feAvatar(410, y, 16, i);
    }
    const share = () => {
      box(232, 61, 104, 32, "#eeebff", 8);
      text("전체 공유", 284, 77, 17, feIris);
    };
    share();
    box(26, 50, 428, 236, "#20213b88", [0, 0, 15, 15]);
    if (focus === 2) {
      share();
      outline(232, 61, 104, 32);
    } else if (focus === 3) {
      feAvatar(415, 77, 16, 0);
      outline(399, 61, 32, 32);
    }
    box(93, 113, 294, 118, "#20213b44", 14);
    box(93, 108, 294, 118, "#fff", 14);
    text("파일을 삭제할까요?", 240, 139, 21, feInk);
    ["취소", "삭제"].forEach((label, i) => {
      const x = 113 + i * 136;
      feButton(label, 187, x, 118, i === 1);
      if (focus === i) outline(x, 166, 118, 42);
    });
    const y = step < 0.22 ? 243 : 238;
    box(196, 244, 88, 31, feInk, 8);
    box(196, y, 88, 31, step < 0.22 ? "#c7bcff" : "#fff", 8);
    text("Tab", 228, y + 16, 17, feInk);
    path([250, y + 16, 265, y + 16, 259, y + 10], feInk, 2);
    path([259, y + 22, 265, y + 16], feInk, 2);
    box(268, y + 9, 2, 14, feInk);
    return "Tab " + count + "회 · " + (focus > 1 ? "창 밖" : "창 안");
  }
];

P.virtualize = [
  3.2,
  (t, on) => {
    feWorkspace("주문 10,000건");
    const run = Math.max(0, t - 0.7);
    const at = on ? run * 3.2 : Math.floor(run * 1.6);
    const first = Math.floor(at), shift = (at - first) * 40;
    c.save();
    c.beginPath();
    c.rect(48, 108, 384, 120);
    c.clip();
    for (let i = 0; i < 4; i++) {
      const y = 128 + i * 40 - shift, n = first + i;
      feAvatar(69, y, 15, n % 3);
      text("주문 #" + (1001 + n), 156, y, 17, feInk);
      text((1 + n % 4) * 12 + ",000원", 302, y, 16, feSlate);
      box(360, y - 13, 71, 26, "#eeebff", 8);
      text("접수", 395, y, 15, feIris);
    }
    c.restore();
    box(48, 232, 384, 41, "#f4f5fb", 10);
    text("DOM에 있는 행", 132, 253, 17, feSlate);
    text(on ? "12개" : "10,000개", 368, 253, 21, feIris, 750);
    return run ? (on ? "부드럽게 이동" : "끊김") : "스크롤 전";
  }
];
P.skeleton = [
  1.7,
  (t, on) => {
    feWorkspace("활동 피드");
    const loaded = t > 2.6, asking = t > 0.5;
    const x = ((t * 380) % 720) - 160;
    const shine = c.createLinearGradient(x - 100, 0, x + 100, 55);
    shine.addColorStop(0, "#dfe2ee");
    shine.addColorStop(0.5, "#f1f2f8");
    shine.addColorStop(1, "#dfe2ee");
    const posts = [["유진", "새 시안을 올렸어요"], ["준호", "검토를 마쳤어요"], ["서아", "팀에 공유했어요"]];
    posts.forEach(([name, post], i) => {
      const y = 134 + i * 57;
      if (loaded) {
        feAvatar(69, y, 20, i);
        text(name, 119, y - 10, 18, feInk);
        text(["방금", "3분 전", "8분 전"][i], 174, y - 10, 14, feSlate, 500);
        c.font = '500 17px -apple-system, sans-serif';
        text(post, 102 + c.measureText(post).width / 2, y + 11, 17, feSlate, 500);
      } else if (on && asking) {
        oval(69, y, 20, 20, shine);
        box(102, y - 18, 95, 14, shine, 5);
        box(102, y + 5, [164, 135, 142][i], 13, shine, 5);
      }
      if (i < 2 && (loaded || (on && asking))) box(102, y + 28, 323, 1, feRule);
    });
    fePointer(373, 85, t - 0.5);
    return loaded ? "불러옴" : asking ? (on ? "자리 표시" : "빈 화면") : "요청 전";
  }
];
P.fitts = [
  1.8,
  (t, on, p) => {
    feWorkspace("회의록");
    [254, 182, 231, 98].forEach((w, i) => box(52, 125 + i * 24, w, 10, "#e6e8f4", 5));
    box(156, 192, 2, 20, feIris);
    const x = p.x + p.w / 2 + (on ? 34 : 0), y = p.y + p.h / 2;
    const duration = 0.33 + 0.55 * Math.log2(1 + Math.hypot(x - 168, y - 204) / p.w);
    const age = t - 0.65 - duration, saved = age >= 0;
    const k = ease(t, 0.65, duration + 0.65);
    const px = mix(168, x, k), py = mix(204, y, k);
    c.setLineDash([5, 6]);
    path([168, 204, x, y], "#a7a0dd", 2);
    c.setLineDash([]);
    path([168, 204, px, py], feIris, 3);
    oval(168, 204, 5, 5, feIris);
    box(p.x, p.y, p.w, p.h, saved ? "#12775c" : feIris, on ? 10 : 5);
    if (on) text(saved ? "저장됨" : p.label, x - 50, y, 18, "#fff");
    else {
      box(x - 7, y - 7, 14, 14, "#fff", 2);
      box(x - 4, y - 7, 8, 4, feIris);
      box(x - 4, y + 1, 8, 5, feIris);
    }
    text(saved ? "저장 완료" : "저장 위치로 이동", 116, 248, 17, saved ? "#12775c" : feSlate);
    fePointer(px, py, age);
    return saved ? "저장 완료" : t < 0.65 ? "작성 중" : "이동 중";
  }
];
P.throttle = [
  2.4,
  (t, on, p) => {
    feWorkspace("스크롤 추적");
    const n = Math.max(0, Math.min(28, Math.floor((t - 0.4) * 10) + 1));
    const runs = Math.ceil(n / p.every);
    text("스크롤 이벤트", 105, 133, 18, feSlate);
    text(n + "개", 404, 133, 21, feInk);
    for (let i = 0; i < 28; i++) {
      const x = 49 + (i % 14) * 27.5, y = i < 14 ? 155 : 188;
      const run = i < n && i % p.every === 0;
      box(x, y, 23, 27, run ? feIris : i < n ? "#d7d9ea" : "#f3f4fa", 6);
      if (run) path([x + 7, y + 11, x + 11.5, y + 16, x + 16, y + 11], "#fff", 2.5);
    }
    box(48, 231, 384, 42, "#f4f5fb", 10);
    text("핸들러 실행", 113, 252, 18, feSlate);
    text(runs + "회", 394, 252, 22, feIris, 750);
    return n ? runs + "회 실행" : "대기";
  }
];
P.inline = [
  2.7,
  (t, on) => {
    const sent = t >= 2.5, fixed = on && t >= 3.55;
    const error = on && t >= 1.3 && !fixed;
    feWorkspace("가입");
    const red = "#bd3046";
    const email = "min@mori".slice(0, Math.floor(8 * clamp(t / 1.1))) + (fixed ? ".com" : "");
    const password = !on && sent ? "" : "●".repeat(Math.floor(8 * clamp((t - 1.3) / 0.9)));
    for (const [y, name, value] of [[112, "이메일", email], [190, "비밀번호", password]]) {
      text(name, 86, y + 18, 16, feSlate);
      box(136, y, 295, 36, y === 112 && error ? red : "#d6d9ea", 8);
      box(138, y + 2, 291, 32, "#fff", 6);
      text(value, 283, y + 18, 18, feInk);
    }
    if (error) text("도메인을 끝까지 적어 주세요", 282, 167, 17, red);
    if (!on && sent) {
      box(185, 57, 163, 38, "#ffe9ed", 8);
      text("입력값을 확인해 주세요", 266, 76, 15, red);
    }
    const success = fixed && t >= 4.15;
    box(136, 237, 295, 36, success ? "#12775c" : feIris, 8);
    text(success ? "가입 완료" : "가입하기", 283, 255, 17, "#fff");
    if (on && error) fePointer(384, 134, t - 3.3);
    else if (t >= 2.2) fePointer(370, 252, t - (on ? 4.15 : 2.5));
    return error ? "이메일 오류" : !on && sent ? "가입 실패" : success ? "가입 완료" : "입력 중";
  }
];
P["layout-shift"] = [3.18, feShop];
P.breadcrumbs = [
  2.45,
  (t, on) => {
    const list = on && t > 2.65;
    feWorkspace("문서 양식");
    if (on) {
      text("양식", 68, 130, 18, feIris);
      text("›", 106, 130, 20, feSlate);
      text("회계", 144, 130, 18, list ? feInk : feIris);
      if (!list) text("›    영수증", 222, 130, 18, feInk);
    }
    text(list ? "회계 양식" : "영수증", 240, 170, 24, feInk);
    const rows = list ? ["영수증", "지출 결의서"] : ["받는 사람", "금액"];
    rows.forEach((label, i) => {
      const y = 211 + i * 38;
      box(48, y - 16, 384, 32, "#f4f5fb", 6);
      text(label, 116, y, 17, list ? feIris : feSlate);
      if (list) text("›", 410, y, 20, feIris);
    });
    if (!list) feApproach(t, 2.5, 144, 139);
    return list ? "회계 양식 목록" : on ? "상위 분류로 이동" : "분류 찾는 중";
  }
];
P.undo = [
  3.4,
  (t, on) => {
    const deleted = t >= 1, restored = on && t >= 3;
    feWorkspace("내 메모");
    const notes = ["장보기", "여행 준비", "독서 목록"];
    if (deleted && !restored) notes.splice(1, 1);
    notes.forEach((note, i) => {
      const y = 125 + 39 * i;
      box(48, y - 17, 384, 34, restored && i === 1 ? "#dcf9ef" : "#f4f5fb", 6);
      text(note, 113, y, 17, feInk);
      text("삭제", 392, y, 16, feSlate);
    });
    if (!deleted) feApproach(t, 1, 399, 170);
    else if (!restored) {
      box(48, 232, 384, 41, feInk, 9);
      text("메모를 삭제했어요", 151, 253, 17, "#fff");
      if (on) {
        text("실행 취소", 367, 253, 17, "#91fadd");
        feApproach(t, 3, 394, 261);
      }
    }
    return restored ? "메모 복원" : deleted ? "메모 삭제" : "메모 목록";
  }
];

P.password = [
  3,
  (t, on) => {
    feWorkspace("로그인");
    const shown = on && t >= 2 && t < 4;
    text("비밀번호", 90, 126, 18, feInk);
    box(48, 145, 384, 52, feRule, 10);
    box(50, 147, 380, 48, "#fff", 9);
    text(shown ? "Mori202G" : "• • • • • • • •", 132, 171, 22, feInk);
    if (on) text(shown ? "숨기기" : "보기", 384, 171, 18, feIris);
    feButton("로그인", 240);
    if (on) feApproach(t, t < 3.5 ? 2 : 4, 396, 182);
    return shown ? "마지막 글자 G" : "비밀번호 가림";
  }
];

P.sticky = [
  3.5,
  (t, on) => {
    feWorkspace("재고표");
    const offset = 126 * clamp((t - 1) / 2);
    c.save();
    c.beginPath();
    c.rect(46, 106, 388, 168);
    c.clip();
    ["연필", "지우개", "공책", "가위", "풀", "자", "색종이"].forEach((name, i) => {
      const y = 169 + 42 * i - offset;
      if (i % 2) box(46, y - 21, 388, 42, "#f3f4ff");
      [name, 14 + i, 26 + 2 * i].forEach((v, j) => text(String(v), 110 + j * 130, y, 19, feInk));
    });
    const top = on ? 106 : 106 - offset;
    box(46, top, 388, 42, feIris);
    ["품목", "입고", "출고"].forEach((v, i) => text(v, 110 + i * 130, top + 21, 18, "#fff"));
    c.restore();
    return offset < 42 ? "재고표" : on ? "열 제목 고정" : "열 제목이 화면 밖으로";
  }
];

P.autocomplete = [
  2.4,
  (t, on) => {
    feWorkspace("도서 검색");
    const prefix = t < 0.6 ? "" : t < 1.2 ? "어" : "어린";
    const selected = on && t >= 3.4;
    const query = selected ? "어린 왕자" : prefix;
    box(57, 113, 366, 48, feIris, 8);
    box(59, 115, 362, 44, "#fff", 6);
    text(query + (selected ? "" : "│"), 240, 137, 20, feInk);
    if (on && prefix === "어린" && !selected) {
      box(57, 166, 366, 46, t >= 2.8 ? feIris : "#eceeff", 6);
      text("어린 왕자", 240, 189, 19, t >= 2.8 ? "#fff" : feInk);
      text("어린이 사전", 240, 235, 19, feInk);
    }
    return selected ? "제목 입력 완료" : on && prefix === "어린" ? "후보 2개" : "제목 입력 중";
  }
];
P.counter = [
  3.6,
  (t, on) => {
    feWorkspace("한 줄 소개");
    const value = "책을 좋아해요!".slice(0, Math.floor(8 * clamp((t - 0.3) / 2.8)));
    text("공백 포함 최대 10자", 150, 127, 17, feInk);
    box(57, 145, 366, 56, feIris, 8);
    box(59, 147, 362, 52, "#fff", 6);
    text(value + "│", 240, 173, 21, feInk);
    if (on) text(10 - value.length + "자 남음", 372, 226, 19, feIris);
    return t < 3.1 ? "소개 입력 중" : on ? "2자 남음" : "제한 10자";
  }
];
P.inputMask = [
  3.6,
  (t, on) => {
    feWorkspace("생년월일");
    const digits = "19980407".slice(0, Math.floor(8 * clamp((t - 0.3) / 2.8)));
    const value = on ? [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6)].filter(Boolean).join("-") : digits;
    text("숫자 8자리", 110, 119, 17, feInk);
    box(57, 139, 366, 62, feIris, 8);
    box(59, 141, 362, 58, "#fff", 6);
    text(value + "│", 240, 170, 26, feInk);
    return digits.length < 8 ? "날짜 입력 중" : on ? "연·월·일 구분" : "숫자 8자리";
  }
];
P.pagination = [
  2.5,
  (t, on) => {
    feWorkspace("주문 9건");
    const third = on && t >= 1.4;
    const offset = on ? (third ? 6 : 0) : 6 * ease(t, 1.4, 3.7);
    c.save();
    c.beginPath();
    c.rect(50, 101, 380, 120);
    c.clip();
    for (let i = 0; i < 9; i++) {
      const y = 121 + 40 * (i - offset);
      box(52, y - 18, 376, 36, i === 6 ? "#e6e1ff" : feRule, 6);
      text("주문 00" + (i + 1), 122, y, 18, i === 6 ? feIris : feInk);
      text("결제 완료", 360, y, 16, feSlate);
    }
    c.restore();
    if (on) {
      for (let n = 1; n <= 3; n++) {
        const active = n === (third ? 3 : 1);
        const x = 240 + 48 * (n - 2);
        box(x - 18, 233, 36, 36, active ? feIris : feRule, 8);
        text(String(n), x, 251, 18, active ? "#fff" : feInk);
      }
    } else {
      box(435, 101, 5, 120, feRule, 3);
      box(435, 101 + offset * 80 / 6, 5, 40, feSlate, 3);
    }
    return offset === 6 ? "주문 007 도착" : t < 1.4 ? "주문 007 찾기" : "스크롤 중";
  }
];
P.selectAll = [
  2.2,
  (t, on) => {
    feWorkspace("발송 대기");
    const count = t < 1 ? 0 : on ? 3 : Math.min(3, Math.floor(t));
    for (let i = on ? 0 : 1; i <= 3; i++) {
      const y = 116 + i * 42;
      const checked = i ? i <= count : count === 3;
      box(58, y - 11, 22, 22, checked ? feIris : feSlate, 5);
      if (checked) path([62, y, 67, y + 5, 76, y - 5], "#fff", 3);
      else box(60, y - 9, 18, 18, "#fff", 3);
      text(i ? "주문 00" + i : "전체 선택", 154, y, 18, feInk);
    }
    text(count + "건 선택", 365, 116, 18, feIris);
    const step = on ? 1 : Math.max(1, count);
    fePointer(73, 119 + (on ? 0 : 42 * (step + (step < 3 ? ease(t, step + 0.55, step + 1) : 0))), t - step);
    return count + " / 3건 선택";
  }
];

P.toast = [2, (t, on) => {
  feWorkspace("사진 공유");
  box(48, 104, 384, 43, "#f4f5fb", 8);
  text("album.example/trip", 155, 126, 18, feSlate);
  feButton("링크 복사", 183);
  feApproach(t, 1.3, 301, 187);
  const show = on && t >= 1.3 && t < 3.3;
  if (show) {
    c.globalAlpha = ease(t, 1.3, 1.48) - ease(t, 3.1, 3.3);
    box(112, 224, 256, 46, feInk, 11);
    path([136, 247, 142, 253, 153, 240], "#91fadd", 3);
    text("링크를 복사했어요", 255, 247, 18, "#fff");
    c.globalAlpha = 1;
  }
  return t < 1.3 ? "복사 전" : show ? "복사 알림" : on ? "알림 사라짐" : "화면 변화 없음";
}];

P.drawer = [2.4, (t, on) => {
  const f = ease(t, 1, 1.45) - ease(t, 3.8, 4.25);
  box(32, 19, 416, 262, "#f3eee4", 12);
  for (const y of [42, 50, 58]) path([54, y, 78, y], ink, 3);
  text("여행 일기", 335, 50, 20, ink);
  box(56, 83, 368, 94, "#c6d4ce");
  oval(358, 113, 19, 19, orange);
  path([56, 164, 149, 97, 261, 157, 316, 129, 424, 168, 424, 177, 56, 177], "#51706b");
  for (let i = 0; i < 4; i++) box(56, 196 + 17 * i, i === 3 ? 243 : 364, 5, "#928e85", 2);
  if (f > 0) {
    const w = on ? 208 : 416;
    c.save();
    c.beginPath();
    c.roundRect(32, 19, 416, 262, 12);
    c.clip();
    local(32 - w * (1 - f), 19, () => {
      box(0, 0, w, 262, "#26313c");
      text("메뉴", 52, 32, 21, paper);
      text("×", w - 30, 32, 26, paper);
      box(14, 69, w - 28, 48, orange, 7);
      ["여행 일기", "사진첩", "즐겨찾기"].forEach((s, i) => text(s, w / 2, 93 + i * 54, 19, i ? paper : ink));
    });
    c.restore();
  }
  return f ? on ? "왼쪽 메뉴" : "전체 화면 메뉴" : "여행 일기";
}];
