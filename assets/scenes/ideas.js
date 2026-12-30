import {
  c,
  ink,
  paper,
  orange,
  light,
  muted,
  ease,
  box,
  path,
  text,
  ring,
  check,
  cross
} from "../illustrations.js";

export const P = {};

function miscDiscussion(t, question, reply, width = 314) {
  miscMeeting(t, t < 0.82 ? 1 : t < 1.96 ? -1 : 0);
  miscSpeech(true, 14, width, question);
  miscSpeech(false, 76, 322, reply, ease(t, 0.82, 1.12));
}
function miscNote(t, draw) {
  c.save();
  c.globalAlpha = ease(t, 1.75, 2.05);
  box(112, 137, 256, 66, ink, 14);
  draw();
  c.restore();
}
P.timebox = [
  4.2,
  (t, on, p) => {
    miscDiscussion(t, "버튼 모서리는 둥글게 할까요?", on ? "5분만 쓰고 데이터 모델을 보죠." : "반경을 몇 픽셀로 할까요?");
    const minute = Math.round(60 * ease(t, 1.75, 4.1));
    miscNote(t, () => {
      const style = Math.min(minute, p.segs[0][1]);
      text("버튼 모서리", 190, 156, 18, paper);
      text(style + "분", 311, 156, 19, on ? paper : light);
      text("데이터 모델", 190, 183, 18, paper);
      text(Math.min(minute - style, p.segs[1][1]) + "분", 311, 183, 19, on ? light : paper);
    });
    return minute + "분 / 60분";
  }
];
function miscMeeting(t, speaking, nod = 0) {
  const wall = c.createLinearGradient(0, 0, 0, 300);
  wall.addColorStop(0, "#293434");
  wall.addColorStop(1, "#65776b");
  box(0, 0, 480, 300, wall);
  for (let x = 40; x < 480; x += 100) box(x, 0, 2, 260, "#19211e40");
  const gesture = 0.85 + 0.15 * Math.sin(t * 16);
  steelmanSpeaker(61, 1, speaking === 1 ? gesture : 0, 0);
  steelmanSpeaker(419, -1, speaking === -1 ? gesture : 0, nod);
  box(0, 257, 480, 43, "#382e29");
  box(0, 257, 480, 8, "#ae8256");
  path([140, 261, 124, 213, 186, 213, 201, 261], "#1a2324");
  box(140, 257, 94, 5, ink, 2);
  box(155, 231, 13, 8, muted, 4);
  ring(317, 244, 9, paper, 5);
  box(288, 229, 29, 32, paper, 5);
  box(292, 230, 21, 3, "#70492a", 2);
}
function miscSpeech(left, y, w, message, alpha = 1) {
  const x = left ? 25 : 455 - w, color = left ? paper : "#ffcb91";
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y + (1 - alpha) * 10);
  box(0, 0, w, 46, color, 16);
  path(left ? [30, 44, 30, 60, 49, 44] : [w - 54, 44, w - 31, 59, w - 34, 44], color);
  text(message, w / 2, 24, 20, ink);
  c.restore();
}
P.lead = [
  2.13,
  (t, on) => {
    const scroll = 72 * ease(t, 2.64, 4.03);
    miscMeeting(t, 0, 5 * Math.sin(Math.PI * ease(t, on ? 0.4 : 3.7, on ? 1 : 4.3)));
    box(94, 13, 292, 187, ink, 10);
    box(99, 18, 282, 177, paper, 6);
    box(113, 33, 23, 16, "#446d69", 3);
    path([114, 35, 124, 42, 135, 35], paper, 1.5);
    text("출시 일정 보고", 236, 42, 20, ink);
    box(111, 62, 258, 1, "#c7c3b3");
    c.save();
    c.beginPath();
    c.rect(106, 73, 257, 108);
    c.clip();
    const lines = ["부하 시험을 세 번 했습니다.", "마지막 시험에서 응답이", "평소보다 느려졌습니다.", "서버 증설에 7일이 걸립니다."];
    lines.splice(on ? 0 : 4, 0, "출시를 일주일 미룹시다.");
    lines.forEach((str, i) => {
      const y = 91 + 36 * i - scroll;
      if (i === (on ? 0 : 4)) box(110, y - 17, 252, 33, light, 5);
      text(str, 236, y, 19, ink);
    });
    c.restore();
    box(368, 73, 4, 108, "#dad7c8", 2);
    box(368, 73 + scroll * 0.6, 4, 64, "#759c92", 2);
    return scroll ? "아래로 읽기" : "첫 화면";
  }
];
P.fence = [
  3.65,
  (t, on) => {
    miscDiscussion(t, "이 날짜 검사는 지워도 될까요?", on ? "기록을 보니 중복 청구를 막네요." : "쓸모없어 보이니 지우죠.");
    const duplicate = !on && t > 2.85;
    miscNote(t, () => {
      box(126, 146, 53, 48, paper, 6);
      box(126, 146, 53, 19, orange, 5);
      text("2월", 152, 156, 14, ink);
      text("29", 152, 180, 22, ink);
      text(on ? "검사 유지" : "검사 삭제", 265, 157, 17, paper);
      text(duplicate ? "중복 청구  2회" : "청구  1회", 265, 183, 20, duplicate ? orange : light);
      if (duplicate) cross(344, 178);
      else if (t > 2.85) check(344, 178, light);
    });
    return t < 1.75 ? "코드 검토" : "윤년 2월 29일";
  }
];
P.partition = [
  4.17,
  (t, on, p) => {
    miscMeeting(t, t < 0.85 ? 1 : 0);
    miscSpeech(true, 14, 306, "고객 여섯 명을 나눠 볼까요?");
    const groups = on ? ["AB", "CD", "EF"] : ["AB", "BCE", "F"];
    const n = Math.max(0, Math.min(6, Math.floor((t - 0.5) * 2)));
    for (const [j, group] of groups.entries()) {
      const x = 138 + j * 102;
      box(x - 48, 79, 96, 59, paper, 9);
      text(p.parts[j][0], x, 95, 17, ink);
      [...group].forEach((id, k) => {
        if (id.charCodeAt(0) - 65 >= n) return;
        const u = x + (k - (group.length - 1) / 2) * 29;
        box(u - 12, 108, 24, 24, !on && id === "B" ? orange : "#446d69", 6);
        text(id, u, 121, 17, !on && id === "B" ? ink : paper);
      });
    }
    box(112, 149, 256, 49, ink, 12);
    text(n < 6 ? "A   B   C   D   E   F" : on ? "6명 모두 한 번씩" : "B 중복  ·  D 누락", 240, 174, 20, light);
    return "고객 " + n + " / 6";
  }
];
P.premortem = [
  3.11,
  (t, on) => {
    const late = !on && t > 3.62;
    miscMeeting(t, t < 0.8 ? 1 : t < 2 ? -1 : 0);
    miscSpeech(true, 14, 308, on ? "6개월 뒤, 왜 실패했을까요?" : "일정에 문제없을까요?");
    miscSpeech(false, 76, 295, on ? "결제 연동이 늦어졌어요." : "일정이 좀 빠듯해요.", ease(t, 0.76, 1.04));
    const note = ease(t, late ? 3.62 : 1.6, late ? 3.9 : 1.94);
    c.save();
    c.globalAlpha = note;
    box(115, 137, 250, 65, ink, 14);
    text(late ? "출시 뒤 발견" : "지금 할 일", 240, 157, 18, paper);
    text(on ? "결제 시험 서버 확보" : late ? "결제 연동 지연" : "일정 재검토", 240, 183, 20, light);
    c.restore();
    return on ? "시작 전 대비" : late ? "출시 후" : "계획 회의";
  }
];
P.vacuous = [
  3.73,
  (t, on) => {
    miscDiscussion(t, "모든 작업이 1초 안에 끝났나요?", on ? "잠깐, 검사할 작업이 없잖아요." : "1초를 넘긴 작업이 없네요.");
    const done = t > 2.55;
    miscNote(t, () => {
      text("검사한 작업  0건", 240, 156, 18, paper);
      text(done ? on ? "테스트 실패" : "테스트 통과" : "판정 중", 240, 183, 20, light);
      if (done) {
        if (on) cross(332, 181);
        else check(332, 181, "#95cdb4");
      }
    });
    return done ? "검사 종료" : "빈 대기열";
  }
];
P.xy = [
  3.82,
  (t, on) => {
    const reply = ease(t, 0.8, 1.08), answer = ease(t, 2.45, 2.76);
    miscMeeting(t, t < 0.8 || (on && t > 1.68 && t < 2.45) ? 1 : t < 1.68 ? -1 : 0);
    miscSpeech(true, 14, 312, "파일명 끝 세 글자만 줘요.");
    miscSpeech(false, 76, on ? 156 : 296, on ? "왜 필요해요?" : "끝에서 세 글자만 남길게요.", reply);
    if (on) miscSpeech(true, 76, 238, "확장자를 찾으려고요.", ease(t, 1.68, 1.94));
    box(115, 137, 250, 65, ink, 14);
    c.save();
    c.globalAlpha = answer;
    box(on ? 222 : 260, 148, on ? 95 : 57, 42, light, 5);
    c.restore();
    for (const [i, ch] of [..."photo.jpeg"].entries()) {
      text(ch, 136 + 19 * i, 169, 25, answer > 0.5 && i >= (on ? 5 : 7) ? ink : paper);
    }
    if (answer) {
      if (on) check(340, 169, light);
      else cross(340, 169);
    }
    return answer ? (on ? "확장자 .jpeg" : "끝 세 글자 peg") : "요청";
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
    miscDiscussion(t, "10% 할인 테스트는 통과했나요?", on ? "네, 주문액에 0.9를 곱했어요." : "네, 예시 세 개의 답을 넣었어요.");
    const fresh = t > 2.85;
    miscNote(t, () => {
      text("기존 테스트  3 / 3 통과", 240, 156, 17, paper);
      text("새 주문 5만 원", 186, 183, 17, paper);
      text(fresh ? on ? "45,000원" : "0원" : "…", 292, 183, 18, light);
      if (fresh) {
        if (on) check(347, 182, light);
        else cross(347, 182);
      }
    });
    return fresh ? (on ? "새 주문 정답" : "새 주문 오답") : "할인 계산";
  }
];
P.twoway = [
  2.8,
  (t, on) => {
    miscDiscussion(t, "두 변경 모두 승인이 필요한가요?", on ? "문구는 되돌릴 수 있으니 고치죠." : "둘 다 승인부터 받으세요.", 340);
    const approved = t > 4.15;
    miscNote(t, () => {
      for (const [i, name] of ["문구 수정", "컬럼 삭제"].entries()) {
        const done = approved || (on && !i && t > 2.15);
        const y = 156 + i * 27;
        text(name, 177, y, 18, paper);
        text(done ? "완료" : "승인 대기", 282, y, 18, done ? light : paper);
        if (done) check(342, y, light);
        else {
          ring(342, y, 9, muted, 2);
          path([342, y - 6, 342, y, 347, y + 2], paper, 2);
        }
      }
    });
    return approved ? "승인 완료" : on && t > 2.15 ? "문구 수정 완료" : "변경 검토";
  }
];
P.acceptance = [
  3.4,
  (t, on) => {
    const attempts = Math.min(5, Math.max(0, Math.floor((t - 1.7) / 0.29)));
    const tested = attempts === 5;
    miscDiscussion(t, on ? "5번 틀리면 10분간 잠가 주세요." : "로그인 화면을 만들어 주세요.", tested ? on ? "다섯 번째에 잠겼어요." : "다섯 번 틀려도 또 입력돼요." : "비밀번호를 틀려 볼게요.", 324);
    miscNote(t, () => {
      for (let i = 0; i < 5; i++) {
        const x = 164 + i * 38;
        if (i < attempts) cross(x, 155);
        else ring(x, 155, 8, muted, 2);
      }
      text(tested ? on ? "잠금 해제까지 10분" : "비밀번호 다시 입력" : "비밀번호 오류 " + attempts + "회", 240, 184, 18, tested ? light : paper);
    });
    return tested ? on ? "잠금 확인" : "계속 입력 가능" : "로그인 테스트";
  }
];
P.pareto = [
  3.8,
  (t, on) => {
    miscDiscussion(t, "버그 열 종류 중 뭘 먼저 고칠까요?", on ? "크래시가 가장 잦은 두 개요." : "맨 먼저 접수된 두 개요.", 344);
    const done = +(t > 2.14) + +(t > 3.05);
    const shares = on ? [50, 30] : [3, 1];
    const solved = shares.slice(0, done).reduce((sum, share) => sum + share, 0);
    miscNote(t, () => {
      text(done ? shares.slice(0, done).join("% + ") + "% 수정" : "버그 10종", 240, 156, 17, paper);
      text("크래시 " + solved + "% 감소", 240, 183, 22, light);
    });
    return (on ? "빈도순" : "접수순") + " · " + done + "/10종";
  }
];
P.yagni = [
  3.9,
  (t, on, p) => {
    miscDiscussion(t, "로그인 화면 하나만 만들어 주세요.", on ? "네, 요청한 기능만 넣을게요." : "나중을 위해 확장 기능도 넣죠.", 350);
    const items = p.items.filter((item) => !on || !item.s);
    miscNote(t, () => {
      items.forEach((item, i) => {
        const x = 180 + 120 * (i % 2), y = (items.length === 2 ? 170 : 156) + 27 * Math.floor(i / 2);
        c.save();
        c.globalAlpha *= ease(t, 1.85 + i * 0.39, 2.15 + i * 0.39);
        text(item.t, x, y, 17, item.s ? orange : paper);
        c.restore();
      });
    });
    return t < 1.75 ? "요구사항" : "구현 항목 " + items.length + "개";
  }
];
P.whys = [
  4.1,
  (t, on) => {
    const causes = ["메모리가 꽉 찼어요.", "캐시가 계속 커져요.", "옛 항목이 그대로 남아요.", "만료 시각이 없어요.", "설정에 만료 시간을 빠뜨렸어요."];
    const step = Math.min(4, Math.max(0, Math.floor((t - 1.45) / 0.56)));
    miscDiscussion(t, "서버가 왜 멈췄죠?", on || !step ? causes[on ? step : 0] : "재시작했는데 또 멈췄어요.");
    miscNote(t, () => {
      const count = on ? step : 0;
      for (let i = 0; i < 5; i++) {
        const x = 152 + i * 44;
        if (i) path([x - 31, 156, x - 13, 156], i <= count ? orange : muted, 2);
        ring(x, 156, 12, i <= count ? orange : muted, 2);
        text(String(i + 1), x, 156, 15, i <= count ? paper : muted);
      }
      text(!on ? "서버 재시작" : step === 4 ? "만료 시간 설정" : "왜 그랬을까요?", 240, 185, 18, light);
    });
    return on ? "질문 " + (step + 1) + "/5" : step ? "장애 재발" : "첫 답";
  }
];
P.opportunity = [
  3,
  (t, on) => {
    miscDiscussion(t, "여기서 워크숍을 열까요?", on ? "빌려주면 20만 원이 남아요." : "우리 방이니 대관료는 없죠.");
    miscNote(t, () => {
      text("대관료", 184, 156, 18, paper);
      text("0원", 306, 156, 19, paper);
      text("포기한 수익", 184, 183, 18, paper);
      text(on ? "20만 원" : "?", 306, 183, 20, light);
    });
    return on && t > 1.75 ? "기회비용 20만 원" : "워크숍 장소";
  }
];
P.sunk = [
  3,
  (t, on) => {
    miscDiscussion(t, "시제품을 완성할까요?", on ? "더 들 돈과 매출을 따져 봐요." : "이미 쓴 500만 원이 아깝죠.");
    miscNote(t, () => {
      text(on ? "추가 비용    200만 원" : "이미 쓴 돈    500만 원", 240, 157, 19, paper);
      text(on ? "예상 매출    150만 원" : "개발 계속", 240, 184, 19, light);
    });
    return t < 2 ? "개발 회의" : on ? "50만 원 손실 예상 · 중단" : "개발 계속";
  }
];

P.scope = [
  3.5,
  (t, on) => {
    miscDiscussion(t, "이번에 댓글도 넣을까요?", on ? "댓글은 다음 주에 따로 잡죠." : "네. 답글도 같이 넣죠.");
    miscNote(t, () => {
      text("금요일 출시", 240, 156, 17, paper);
      text(on ? "게시글 작성" : t < 2.6 ? "게시글 작성 · 댓글" : "게시글 작성 · 댓글 · 답글", 240, 183, 18, light);
    });
    return t < 1.75 ? "게시글 작성 1건" : on ? "이번 주 1건" : t < 2.6 ? "이번 주 2건" : "이번 주 3건";
  }
];

P.anchoring = [
  3.5,
  (t, on) => {
    miscDiscussion(t, on ? "며칠 걸릴까요?" : "열흘이면 될까요?", on ? "각자 적고 같이 열죠." : "그쯤 걸리겠네요.");
    miscNote(t, () => {
      text("예상 작업 기간", 240, 155, 17, paper);
      text(on ? "5일     8일     15일" : "9일     10일     11일", 240, 184, 19, light);
    });
    return t < 2 ? "일정 회의" : on ? "개별 추정" : "첫 제안 · 10일";
  }
];

P.survivorship = [
  3.5,
  (t, on) => {
    miscDiscussion(t, "튜토리얼이 쉬웠나요?", on ? "중간에 나간 분께도 묻죠." : "끝낸 분들은 쉽대요.");
    miscNote(t, () => {
      text("튜토리얼 시작 · 100명", 240, 155, 17, paper);
      text(on ? "완료 30명    이탈 70명" : "완료 30명", 240, 184, 19, light);
    });
    return t < 2 ? "난이도 조사" : on ? "전체 100명" : "완료자 30명";
  }
];
P.weighted = [
  3.5,
  (t, on) => {
    miscDiscussion(t, "두 반 전체 평균은 몇 점이죠?", on ? "학생 수만큼 곱해서 더하죠." : "두 평균을 더해 반으로 나눠요.");
    miscNote(t, () => {
      text("10명 평균 90점  ·  90명 평균 50점", 240, 155, 15, paper);
      text(on ? "(900 + 4500) ÷ 100 = 54점" : "(90 + 50) ÷ 2 = 70점", 240, 183, 18, light);
    });
    return t < 2 ? "전체 평균 계산" : on ? "학생 기준 54점" : "학급 기준 70점";
  }
];
P.median = [
  3.6,
  (t, on) => {
    miscDiscussion(t, "보통 얼마나 기다렸죠?", on ? "가운데 값은 3분이에요." : "평균은 12분이에요.");
    miscNote(t, () => {
      [1, 2, 3, 4, 50].forEach((v, i) => {
        text(v + "분", 148 + i * 46, 155, 16, on && i === 2 ? orange : paper);
      });
      text(on ? "세 번째 값  3분" : "60분 ÷ 5 = 12분", 240, 183, 19, light);
    });
    return t < 2 ? "대기 시간 집계" : on ? "중앙값 3분" : "평균 12분";
  }
];
P.mode = [
  3.6,
  (t, on) => {
    miscDiscussion(t, "몇 분짜리 판이 제일 많죠?", on ? "4분이 세 번 나왔어요." : "평균은 6분이에요.");
    miscNote(t, () => {
      [4, 8, 4, 4, 10].forEach((v, i) => {
        text(v + "분", 148 + i * 46, 155, 16, on && v === 4 ? orange : paper);
      });
      text(on ? "4분 × 3회" : "30분 ÷ 5 = 6분", 240, 183, 19, light);
    });
    return t < 2 ? "클리어 시간 집계" : on ? "최빈값 4분" : "평균 6분";
  }
];
P.percentagePoint = [
  3.6,
  (t, on) => {
    miscDiscussion(t, "전환율이 얼마나 올랐죠?", on ? "5%p 올랐어요." : "지난주보다 50% 늘었어요.");
    miscNote(t, () => {
      text("지난주 10% → 이번 주 15%", 240, 155, 17, paper);
      text(on ? "15% − 10% = 5%p" : "(15% − 10%) ÷ 10% = 50%", 240, 183, 17, light);
    });
    return t < 2 ? "전환율 비교" : on ? "차이 5%p" : "증가율 50%";
  }
];
