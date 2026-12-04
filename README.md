# WTF Words

Words To Feed (your AI). Terms For Vibes.

AI에게 맡길 때, 막연한 형용사 대신 정확한 용어 하나를 넣으면 결과가 달라진다. 이 저장소는 그 용어를 모아 두는 정적 용어집이다. 게임 연출, 게임 디자인, 프론트엔드와 게임 UI/UX, 백엔드, 그리고 회의실에서 쓸모 있는 자유주제까지.

화면의 글은 한국어이고, 용어 이름은 영어다. 한국어 이름이 자연스러운 것만 `ko`에 적는다.

사이트: https://itismyfield.github.io/wtf-words/

## 용어 추가

`terms.json`은 배열이다. 맨 끝에 객체를 하나 붙이면 된다. 빌드 단계는 없다.

- `id`: 슬러그. 카드 주소가 `#id`가 된다. 영문 소문자, 숫자, 하이픈.
- `term`: 영어 이름.
- `ko`: 한국어 이름. 없으면 빼도 된다.
- `field`: `game-direction`(게임연출), `game-design`(게임디자인), `frontend-ux`(프론트엔드 UI/UX), `game-ux`(게임 UI/UX), `backend`(백엔드), `misc`(자유주제) 중 하나.
- `summary`: 한 줄 뜻.
- `without`: 이 단어 없이 시키면 나오는 결과.
- `with`: 이 단어를 넣으면 달라지는 것.
- `prompt`: AI에게 줄 주문 한 문장.
- `source`: 출처. 예: `lauren`, `swyx`, `가붕이`.
- `added`: `YYYY-MM-DD`.
- `related`: 다른 용어의 `id` 배열. 없어도 된다.

`summary`, `without`, `with` 안에 다른 용어의 영어 이름이나 `ko`가 그대로 들어가면, 페이지가 그 카드로 가는 링크로 바꾼다. 철자가 같아야 한다. 영어는 대소문자를 가리지 않고, 더 긴 이름부터 맞춘다. 카드 안의 ‘같이 보면’은 `related`를 그대로 보여 준다.

정렬의 최신순은 `added`가 늦은 것을 위로 올린다. 날짜가 같으면 파일에서 더 아래에 있는 항목을 최근에 더한 것으로 본다.

## 로컬에서 보기

```bash
python3 -m http.server 4173
```

브라우저에서 http://127.0.0.1:4173 을 연다. `index.html`을 파일로 직접 열면 `terms.json`을 읽지 못한다.

## GitHub Pages

`main`에 푸시하면 `.github/workflows/pages.yml`이 저장소 루트를 GitHub Pages로 배포한다. `actions/configure-pages`(enablement: true), `actions/upload-pages-artifact`, `actions/deploy-pages`를 쓴다.

Pages가 아직 꺼져 있으면 한 번은 저장소 설정에서 켜야 한다.

1. Settings → Pages
2. Build and deployment → Source: **GitHub Actions**

`enablement: true`는 Pages 사이트를 새로 만들 권한이 있는 토큰이 필요하다. Actions의 기본 `GITHUB_TOKEN`에는 그 권한이 없어서, 사이트가 없는 상태에서는 Configure 단계가 `Resource not accessible by integration`으로 실패할 수 있다. 위처럼 소스를 GitHub Actions로 한 번 지정해 두면, 그다음 푸시부터는 워크플로가 배포한다.
