# WTF Words

Words To Feed (your AI). Terms For Vibes.

AI에게 맡길 때, 막연한 형용사 대신 정확한 용어 하나를 넣으면 결과가 달라진다. 이 저장소는 그 용어를 모아 두는 정적 용어집이다. 게임 연출, 게임 디자인, 프론트엔드와 게임 UI/UX, 백엔드, 그리고 회의실에서 쓸모 있는 자유주제까지.

화면의 글은 한국어이고, 용어 이름은 영어다. 한국어 이름이 자연스러운 것만 `ko`에 적는다.

사이트: https://itismyfield.github.io/wtf-words/

## 용어 추가

용어 하나가 파일 하나다. `terms/<id>.json`을 새로 만들고(비슷한 용어 파일을 복사해 고치는 게 가장 빠르다), 아래처럼 빌드해서 확인한다.

```bash
node scripts/build.mjs        # terms/ 검증 후 data/ 생성 (Node 20+, 의존성 없음)
python3 -m http.server 4173   # http://127.0.0.1:4173 에서 미리 보기
```

`data/`는 빌드 결과라 커밋하지 않는다(`.gitignore`). 배포 워크플로가 같은 스크립트로 다시 만든다. 빌드는 필수 필드, `field` 값, id 중복, 파일 이름(`<id>.json`), `related`가 가리키는 용어, `anim.preset`에 맞는 장면이 있는지 검사하고, 하나라도 틀리면 실패한다.

- `id`: 슬러그. 파일 이름과 같아야 하고, 카드 주소가 `#id`가 된다. 영문 소문자, 숫자, 하이픈.
- `term`: 영어 이름.
- `ko`: 한국어 이름. 없으면 빼도 된다.
- `field`: `game-direction`(게임연출), `film-direction`(영상연출), `game-design`(게임디자인), `frontend-ux`(프론트엔드 UI/UX), `game-ux`(게임 UI/UX), `backend`(백엔드), `game-programming`(게임 프로그래밍), `art`(아트·원화: 일러스트, 원화, 배경의 질감·재질 표현), `misc`(자유주제) 중 하나.
- `summary`: 한 줄 뜻.
- `without`: 이 단어 없이 시키면 나오는 결과.
- `with`: 이 단어를 넣으면 달라지는 것.
- `prompt`: AI에게 줄 주문 한 문장.
- `source`: 출처. 예: `lauren`, `swyx`, `가붕이`.
- `added`: `YYYY-MM-DD`.
- `related`: 다른 용어의 `id` 배열. 없어도 된다.
- `clips`: 선택 사항. 권리자 공식 채널의 YouTube 영상만 최대 두 개까지 넣는다. `title`(작품명 – 장면), `youtube`(영상 ID), `channel`(공식 채널명)을 적고 `start`(0 이상의 정수 초)는 장면 시각을 확인했을 때만 넣는다. oEmbed로 제목과 `author_name`을 확인하고 영상 파일은 저장하지 않는다.
- `anim`: 카드의 그림. 코드를 고치지 않고 프리셋을 골라 파라미터만 적는다.

```json
"anim": {
  "preset": "jump",
  "without": { "grace": 0, "caption": "발판을 벗어나면 점프 입력을 무시한다" },
  "with": { "grace": 8, "caption": "8프레임 안에 들어온 점프 입력을 받는다" }
}
```

`params`는 양쪽이 공유한다. `without`과 `with`에서 패널별로 값을 덮어쓴다. `caption`은 패널 아래 한 줄이다. 각 장면은 같은 시계로 5초씩 반복한다. 화면 밖으로 나가면 멈춘다. 동작 줄이기를 켜면 처음부터 핵심 장면을 보여 준다.

- 기존 프리셋을 쓸 때는 `terms/`에서 비슷한 용어의 `anim`을 복사한다. 예를 들어 `jump`는 발판을 벗어나고 5프레임 뒤에 점프를 시도한다. `grace`가 5 이상이면 점프한다.
- 새 2D 장면은 `assets/scenes/`의 해당 파일에 `P.이름 = [핵심시점, (t, on, params) => 상태문구]` 형태로 등록한다. 시간은 초 단위다. `on`은 왼쪽이 0, 오른쪽이 1이다. 같은 시점에서 원인과 결과를 비교할 수 있도록 핵심시점을 잡는다.
- `assets/viz.js`가 재생과 소리를 맡는다. `assets/illustrations.js`에는 480 × 300 좌표계의 그리기 함수와 `samples/index.html`에서 함께 쓰는 여섯 장면이 있다. 소리는 듣기 버튼을 눌렀을 때만 재생한다.

`summary`, `without`, `with` 안에 다른 용어의 영어 이름이나 `ko`가 그대로 들어가면, 빌드가 그 자리를 찾아 두고 페이지가 그 카드로 가는 링크로 바꾼다. 철자가 같아야 한다. 영어는 대소문자를 가리지 않고, 더 긴 이름부터 맞춘다. 카드 안의 ‘같이 보면’은 `related`를 그대로 보여 준다.

분야별 목록은 분야 안에서 `added`가 이른 순, 같은 날이면 id 알파벳 순이다. 최신순은 `added`가 늦은 것을 위로 올리고, 날짜가 같으면 분야별 순서에서 뒤에 있는 항목을 먼저 둔다.

## 화면

- 용어집(`#/`): 분야 필터, 검색(`/`), 분야별·최신순. 검색은 영어 단어의 앞부분과 한글 두 글자 조각으로 찾고, 한 글자만 넣으면 용어 이름에서만 찾는다.
- 용어 상세(`#<id>`): 그림, 없을 때·있을 때, 프롬프트 복사, 같이 보면.
- 플래시카드(`#/cards`): 용어 ↔ 뜻 뒤집기, 분야 필터, 섞기, 알아요(→)·다시(←), 모르는 것만.
- 퀴즈(`#/quiz`): 뜻이나 그림을 보고 4지선다 10문제, 점수와 자주 틀린 용어.

진행 기록은 브라우저 `localStorage`의 `wtfw:v1` 한 키에 남는다.

## 로컬에서 보기

```bash
python3 -m http.server 4173
```

먼저 `node scripts/build.mjs`로 `data/`를 만든 다음, 브라우저에서 http://127.0.0.1:4173 을 연다. `index.html`을 파일로 직접 열면 `data/`를 읽지 못한다.

### 데이터 구조와 부하 시험

용어가 수만 개여도 첫 화면은 `data/manifest.json`(분야별 개수, 샤드 정보, 버전)과 `data/recent.json`(최근 50개)만 받는다. 목록은 화면 근처 행만 그리고, 행은 `data/r/<n>.json`(분야별 순서 100개씩)에서 스크롤할 때 받는다. 상세는 id 해시로 나눈 `data/d/<00-ff>.json` 하나, 검색은 토큰별 색인 `data/s/*.json`만 받는다. 모든 요청에 manifest의 버전이 `?v=`로 붙는다.

```bash
node scripts/gen-fake.mjs 50000 /tmp/wtfw-fake/terms
node scripts/build.mjs --src /tmp/wtfw-fake/terms --out /tmp/wtfw-fake/data
```

## GitHub Pages

`main`에 푸시하면 `.github/workflows/pages.yml`이 Node 20으로 `node scripts/build.mjs`를 돌려 `data/`를 만든 뒤 저장소 루트를 GitHub Pages로 배포한다. `actions/configure-pages`(enablement: true), `actions/upload-pages-artifact`, `actions/deploy-pages`를 쓴다.

Pages가 아직 꺼져 있으면 한 번은 저장소 설정에서 켜야 한다.

1. Settings → Pages
2. Build and deployment → Source: **GitHub Actions**

`enablement: true`는 Pages 사이트를 새로 만들 권한이 있는 토큰이 필요하다. Actions의 기본 `GITHUB_TOKEN`에는 그 권한이 없어서, 사이트가 없는 상태에서는 Configure 단계가 `Resource not accessible by integration`으로 실패할 수 있다. 위처럼 소스를 GitHub Actions로 한 번 지정해 두면, 그다음 푸시부터는 워크플로가 배포한다.

## 3D 시각화

깊이처럼 입체로 봐야 이해하기 쉬운 장면에는 three.js를 쓴다. `assets/viz3d.js`의 `P3.zfight`는 카메라를 움직여 같은 바닥에서 깊이 설정을 비교한다. `draw(ctx, t)`가 공유 렌더러의 결과를 각 패널에 복사하고, 카드가 사라지면 `dispose()`가 장면 자원을 해제한다.

`assets/vendor/`의 three.js는 3D 카드가 화면에 들어왔을 때만 불러온다. WebGL을 쓸 수 없으면 깊이 비교 모식도를 보여 준다.

## 코드 주석

코드에 주석을 쓰지 않는다. 이유와 맥락은 커밋·PR·이슈에 쓴다. 배포 전에 `node scripts/no-comments.mjs`가 JS·CSS·HTML·YAML의 주석을 찾아 배포를 막고, `--fix`를 붙이면 주석만 지운다.
