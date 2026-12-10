# MCP 개념 정리 페이지 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** MCP `2026-07-28` 리비전을 기준으로 한 한국어 전문가용 단일 페이지 기술 문서를 만들고, GitHub Pages 로 서빙할 수 있는 정적 파일로 완성한다.

**Architecture:** `index.html`(본문) + `assets/style.css` + `assets/app.js` 세 파일이 그대로 서빙된다. 본문은 15개 `<section>` 으로 이루어지고, 절 묶음별로 조각 파일을 따로 쓴 뒤 한 번 조립한다. `tools/check.py` 가 구조·JSON·앵커·구 리비전 용어 누출을 검사한다.

**Tech Stack:** HTML, CSS, 바닐라 JS, 인라인 SVG. 검사 스크립트는 Python 3 표준 라이브러리만 사용. 외부 의존성 없음.

**Spec:** `docs/superpowers/specs/2026-12-10-mcp-primer-design.md`

## Global Constraints

- 본문 기준 리비전은 `2026-07-28`. 구 리비전 내용은 "이전 리비전" 박스, 13절, 또는 `data-legacy` 로 표시한 요소 안에만 둔다.
- 와이어 수준 서술(메서드명, 필드명, 헤더명, 오류 코드, MUST/SHOULD 수준)은 조사 노트에 있는 것만 쓴다. 노트에 없으면 쓰지 않거나 `aside.gap` 으로 "스펙에 규정 없음" 또는 "미확인" 표기.
- 조사 노트 위치: `/private/tmp/claude-501/s/814630607830/scratchpad/research/01-base-and-server-features.md`, `02-mrtr-subscriptions-extensions-security.md`, `03-sdk-auth-compat.md`, `04-observability-opsec.md`. 원문 사본은 같은 폴더의 `raw/`.
- MUST/SHOULD/MAY 수준을 원문과 다르게 옮기지 않는다.
- 스펙 자체의 불일치 두 건(서버 측 구독 종료, Tasks `tasks/update` 예시 필드명)은 `aside.conflict` 로 양쪽을 그대로 적는다.
- 한국어로 쓴다. 기술 용어·메서드명·필드명·헤더명은 영어 원문 그대로 `<code>` 로 표기한다.
- 외부 CDN, 웹폰트, 분석 스크립트, 외부 이미지 금지. 페이지는 외부 요청 없이 동작한다.
- 회사 내부 정보, 개인정보, 인증 정보를 넣지 않는다. 예시의 토큰·도메인은 스펙 예시 값(`example.com` 등)만 쓴다.
- 조회 기준일 표기: 2026-12-10.
- 블로그의 문장·그림을 옮기지 않는다. 보안 절의 일곱 계층 구성에만 출처로 표기한다.
- git 초기화, 커밋, 원격 저장소 생성, 푸시, Pages 활성화는 Task 8 에서만 하며, 요청자가 저장소 구조·소유·공개 범위를 정하고 승인한 뒤에 한다.
- 설계 문서 5.1 의 "CSS 와 JS 는 파일 안에 포함"은 편집 안정성을 위해 `assets/` 의 별도 파일로 바꾼다. 빌드 없이 그대로 서빙된다는 제약은 유지된다.

## Review Focus

1. 좁은 화면(360px)에서 넓은 표와 긴 코드 줄: 페이지 전체가 가로로 밀리지 않고 해당 요소만 가로 스크롤된다. → Task 7 브라우저 확인.
2. JS 가 꺼져 있거나 실패한 경우: 본문과 목차 링크는 그대로 읽히고 이동된다. 복사 버튼과 현재 절 표시만 빠진다. → Task 1 의 구조(목차는 정적 HTML), Task 7 확인.
3. 다크 테마에서 SVG 다이어그램과 배지: 글자와 선이 배경과 구분된다. → Task 1 에서 SVG 가 CSS 변수만 쓰도록 규약, Task 7 확인.
4. 독자가 코드 예시를 복사해 그대로 쓰는 경우: `data-lang="json"` 블록은 전부 유효한 JSON 이고, `_meta` 를 생략한 예시는 생략 사실이 블록 제목이나 바로 위 문장에 적혀 있다. → `tools/check.py` 규칙 2, Task 6 대조.
5. 구 리비전 용어가 현행 서술에 섞이는 경우: `Mcp-Session-Id`, `notifications/initialized`, `resources/subscribe`, `logging/setLevel`, `tasks/result`, `Last-Event-ID` 가 표시된 영역 밖에 나오면 검사가 실패한다. → `tools/check.py` 규칙 6.

---

## 파일 구조

| 파일 | 책임 |
|---|---|
| `index.html` | 머리말, 정적 목차, 15개 절 본문 |
| `assets/style.css` | 레이아웃, 테마(라이트·다크), 구성 요소 스타일, 인쇄 스타일 |
| `assets/app.js` | 현재 절 표시, 좁은 화면 목차 토글, 코드 복사 버튼, JSON·HTTP 구문 강조 |
| `tools/check.py` | 페이지 검사. `python3 tools/check.py index.html` |
| `.nojekyll` | Jekyll 처리 끄기 |
| `.gitignore` | `.DS_Store` |
| 조각 파일 (임시) | `/private/tmp/claude-501/s/814630607830/scratchpad/fragments/sNN.html`. 조립 후에는 `index.html` 만 고친다. |

## 작성 규약 (모든 본문 Task 의 Interfaces)

**절 id (순서 고정)**

`s1-overview`, `s2-architecture`, `s3-messages`, `s4-discovery`, `s5-server-features`, `s6-mrtr`, `s7-utilities`, `s8-transport`, `s9-authorization`, `s10-extensions`, `s11-security`, `s12-observability`, `s13-migration`, `s14-checklist`, `s15-references`

**구조**

```html
<section id="s5-server-features">
  <h2>5. 서버 기능</h2>
  <p class="lead">절 한두 문장 요약.</p>
  <h3 id="s5-tools">Tools</h3>
  …
  <p class="src">출처: <a href="https://modelcontextprotocol.io/specification/2026-07-28/server/tools">Tools — 스펙 2026-07-28</a></p>
</section>
```

- 조각 파일에는 `<section>…</section>` 하나만 담는다. `h3` 의 id 는 절 번호 접두사(`s5-…`)로 시작한다. `h4` 는 id 없이 쓴다.
- `h3` 소절마다 끝에 `p.src` 가 하나 이상 있다. `s1`, `s15` 는 예외.

**구성 요소**

| 용도 | 마크업 |
|---|---|
| 규범 수준 | `<span class="norm must">MUST</span>`, `norm mustnot`(MUST NOT), `norm should`(SHOULD), `norm shouldnot`(SHOULD NOT), `norm may`(MAY) |
| 이전 리비전 박스 | `<aside class="legacy"><p class="box-title">이전 리비전 (2025-11-25 이하)</p>…</aside>` |
| 참고 | `<aside class="note"><p class="box-title">…</p>…</aside>` |
| 주의·함정 | `<aside class="warn">…</aside>` |
| 스펙에 규정 없음·미확인 | `<aside class="gap"><p class="box-title">스펙에 규정 없음</p>…</aside>` |
| 스펙 내부 불일치 | `<aside class="conflict"><p class="box-title">스펙 내 불일치</p>…</aside>` |
| Deprecated | `<span class="dep">Deprecated</span>` |
| 출처 층 (11·12·14절) | `<span class="tier spec">스펙 규정</span>`, `tier official`(공식 가이드), `tier external`(외부 지침), `tier impl`(구현자 결정) |
| 코드 | `<pre class="code" data-lang="json" data-title="제목"><code>…HTML 이스케이프…</code></pre>` |
| 표 | `<div class="table-wrap"><table>…</table></div>` |
| 다이어그램 | `<figure class="diagram"><svg viewBox="0 0 W H" role="img" aria-label="…">…</svg><figcaption>…</figcaption></figure>` |
| 체크리스트 | `<ul class="checklist"><li><span class="norm must">MUST</span> 내용 <a class="ref" href="…">출처</a></li></ul>` |
| 구 리비전 용어를 박스 밖에서 다룰 때 | 해당 요소(`tr`, `p`, `li`, `div`)에 `data-legacy` 속성 |

- `data-lang` 값: `json`(검사 대상, 완전한 JSON), `jsonc`(생략·주석이 있는 JSON, 검사 제외), `http`, `ts`, `python`, `sh`, `text`.
- SVG 는 색을 직접 쓰지 않고 클래스만 쓴다: `d-box`(상자), `d-box-accent`, `d-line`(선), `d-arrow`(화살표 선), `d-text`, `d-text-muted`, `d-text-accent`, `d-lifeline`(점선). 화살촉은 `marker-end="url(#arrow)"` 를 쓰며 `#arrow` 마커는 `index.html` 머리말의 숨은 SVG 에 한 번만 정의된다.

---

### Task 1: 뼈대, 스타일, 스크립트, 검사 도구

**Files:**
- Create: `index.html`, `assets/style.css`, `assets/app.js`, `tools/check.py`, `.nojekyll`, `.gitignore`

**Interfaces:**
- Produces: 위 작성 규약의 모든 클래스에 대한 스타일. `index.html` 안의 조립 지점 주석 `<!-- SECTIONS -->`. 검사 명령 `python3 tools/check.py index.html` (성공 시 종료 코드 0, `OK` 출력. 실패 시 규칙 번호와 위치를 줄마다 출력하고 종료 코드 1).

- [ ] **Step 1: `tools/check.py` 작성.** `html.parser` 로 다음 규칙을 검사한다.
  1. 15개 절 id 가 모두 있고 순서가 맞다.
  2. `pre[data-lang="json"]` 의 텍스트가 `json.loads` 로 파싱된다.
  3. id 가 중복되지 않고, 모든 `href="#…"` 가 존재하는 id 를 가리킨다.
  4. 외부 자원 로드가 없다: `script[src]`, `link[href]`, `img[src]`, `source[src]` 가 `http` 로 시작하지 않고, CSS 에 `@import` 와 `url(http` 가 없다 (`assets/style.css` 도 검사).
  5. `s1`, `s15` 를 뺀 절의 모든 `h3` 소절에 `p.src` 가 있다.
  6. 구 리비전 용어(Review Focus 5 의 여섯 개)가 `aside.legacy`, `section#s13-migration`, `[data-legacy]` 밖의 텍스트에 없다.
  7. `ul.checklist > li` 마다 `span.norm` 과 `a.ref` 가 있다.
- [ ] **Step 2: 검사가 실패하는지 확인.** 빈 `index.html` 로 실행. Expected: 규칙 1 실패, 종료 코드 1.
- [ ] **Step 3: `index.html` 뼈대 작성.** `lang="ko"`, 제목 "MCP 개념 정리 — Model Context Protocol 2026-07-28", 기준 리비전과 조회 기준일 표기, 정적 목차(`nav#toc`, 15개 절 링크), `#arrow` 마커 정의, `<main>` 안에 `<!-- SECTIONS -->`, 15개 절의 임시 stub.
- [ ] **Step 4: `assets/style.css` 작성.** 시스템 서체, 본문 폭 약 46rem, 넓은 화면(≥1024px) 좌측 고정 목차, 좁은 화면 접히는 목차, `prefers-color-scheme` 라이트·다크, 작성 규약의 모든 구성 요소, `.table-wrap` 과 `pre.code` 의 가로 스크롤, 인쇄 스타일(목차·버튼 숨김).
- [ ] **Step 5: `assets/app.js` 작성.** `IntersectionObserver` 로 목차의 현재 절에 `aria-current="true"`, 목차 토글 버튼, `pre.code` 마다 복사 버튼과 `data-title` 머리줄, `json`·`jsonc`·`http` 구문 강조(문자열·키·숫자·리터럴·헤더명). JS 없이도 본문이 읽혀야 한다.
- [ ] **Step 6: 검사 통과 확인.** Run: `python3 tools/check.py index.html`. Expected: `OK` (stub 절은 `h3` 가 없으므로 규칙 5 통과).

### Task 2: 1–4절 (개요, 아키텍처, 메시지 모델, 탐색과 협상)

**Files:**
- Create: 조각 `s01.html` – `s04.html`

**Interfaces:**
- Consumes: 작성 규약. 노트 `01`(1절 base protocol, discover, 캐싱), `03`(Part D 하위 호환).
- Produces: 소절 id `s3-meta`(요청별 `_meta`), `s3-result-type`, `s4-discover`, `s4-version`, `s4-capabilities`, `s4-caching`. 다른 절이 이 id 로 링크한다.

- [ ] **Step 1: 조각 작성.** 반드시 포함할 것:
  - 1절: MCP 가 푸는 문제, 기준 리비전, 이 문서의 표기법(배지, 박스, 출처 층) 범례.
  - 2절: host / client / server, data layer 와 transport layer, 구성도 SVG 1개.
  - 3절: JSON-RPC 요청·응답·알림 형태, stateless 의 의미, 필수 `_meta` 키 두 개와 선택 키, 필수 키를 모두 실은 완전한 요청 예시 1개(`json`), 이후 예시는 `_meta` 를 생략한다는 고지, `resultType`, "서버는 JSON-RPC 요청을 시작하지 않는다", 요청 한 건의 흐름 SVG 1개, `initialize` 핸드셰이크에 대한 이전 리비전 박스.
  - 4절: `server/discover` 요청·응답 전체 형태(`serverInfo` 가 `_meta` 에 있다는 점), 버전 협상과 `UnsupportedProtocolVersion`, capability 규칙과 `MissingRequiredClientCapability`, `ttlMs`·`cacheScope` 의미와 적용 대상 결과 여섯 개, TTL 은 polling 간격이 아니라는 점.
- [ ] **Step 2: 조각 단독 검사.** Run: `python3 tools/check.py --fragment <파일>` (규칙 2, 5, 6 만 적용). Expected: `OK`.

### Task 3: 5–7절 (서버 기능, MRTR·Elicitation, 변경 알림과 유틸리티)

**Files:**
- Create: 조각 `s05.html` – `s07.html`

**Interfaces:**
- Consumes: 작성 규약. 노트 `01`(2–5절), `02`(1–4절).
- Produces: 소절 id `s5-tools`, `s5-resources`, `s5-prompts`, `s6-mrtr`, `s6-request-state`, `s6-elicitation`, `s6-deprecated`(Roots·Sampling·Logging), `s7-subscriptions`, `s7-pagination`, `s7-completion`, `s7-progress`, `s7-cancellation`, `s7-errors`.

- [ ] **Step 1: 조각 작성.** 반드시 포함할 것:
  - 5절: 세 기능의 list / call·read·get 메시지, tool 정의 필드, annotation 네 개와 기본값, `inputSchema` 와 `outputSchema` 의 차이, `structuredContent`, `isError` 와 프로토콜 오류의 구분, `x-mcp-header`, 목록의 결정적 순서, resource contents(text / blob), resource template.
  - 6절: `InputRequiredResult` 구조, 허용 메서드 세 개, 재시도 규칙(새 id, `inputResponses`, `requestState` 되돌려 보내기), MRTR 왕복 SVG 1개, `requestState` 를 공격자 입력으로 취급하는 규칙, Elicitation form·URL 모드와 응답 action, Roots·Sampling·Logging 의 deprecated 상태·대체 경로·가장 이른 제거 시점, 규정 없는 한계(`aside.gap`).
  - 7절: `subscriptions/listen` 필터와 ack, `subscriptionId`, 전달 보장이 규정되지 않은 점, 서버 측 종료 불일치(`aside.conflict`), pagination, completion, progress, cancellation(stdio 와 HTTP 의 차이), 오류 코드 표(현행·폐기 코드 포함).
- [ ] **Step 2: 조각 단독 검사.** Expected: `OK`.

### Task 4: 8–10절 (Transport, 인가, 확장)

**Files:**
- Create: 조각 `s08.html` – `s10.html`

**Interfaces:**
- Consumes: 작성 규약. 노트 `03`(Part C, D), `02`(5, 6, 8절), 설계 문서 6절의 transports·authorization 요약, 필요 시 `raw/` 의 transports·authorization 원문.
- Produces: 소절 id `s8-stdio`, `s8-http`, `s8-headers`, `s8-compat`, `s9-discovery`, `s9-registration`, `s9-tokens`, `s9-stepup`, `s10-framework`, `s10-tasks`, `s10-apps`, `s10-skills`.

- [ ] **Step 1: 조각 작성.** 반드시 포함할 것:
  - 8절: stdio 프레이밍·stdout/stderr 규칙·종료 절차, Streamable HTTP 단일 엔드포인트, 필수 헤더 표, 응답 형식 두 가지, `Origin` 검증, 취소 방식, 완전한 HTTP 요청·응답 예시(`http`), 세션·GET 스트림·SSE 재개·HTTP+SSE 에 대한 이전 리비전 박스, 구 리비전 상대와의 탐지·폴백 규칙.
  - 9절: 인가가 선택 사항이라는 점과 stdio 의 처리, 인가 흐름 SVG 1개, protected resource metadata 와 인가 서버 메타데이터 탐색 순서, 클라이언트 등록 우선순위 네 단계와 CIMD 예시, DCR deprecated, PKCE `S256`, `resource` 파라미터, audience 검증과 token passthrough 금지, `iss` 검증, 401·403 과 step-up.
  - 10절: 확장의 이름·협상·수명 주기, Tasks(상태, `tasks/get`·`tasks/update`·`tasks/cancel`, `ttlMs`·`pollIntervalMs`, `isError` 와 task 상태의 관계, 예시 불일치 `aside.conflict`), MCP Apps 와 Skills over MCP 개요.
- [ ] **Step 2: 조각 단독 검사.** Expected: `OK`.

### Task 5: 11–12절 (보안, 모니터링과 관측성) — 최우선

**Files:**
- Create: 조각 `s11.html`, `s12.html`

**Interfaces:**
- Consumes: 작성 규약. 노트 `04` 전체, `02`(7절 보안), `03`(Part C 공격과 완화), 설계 문서 5.3 의 일곱 계층 지침과 6절의 "지켜야 할 조사 결과".
- Produces: 소절 id `s11-model`(신뢰 경계와 통제 지점), `s11-authn`, `s11-authz`, `s11-least-privilege`, `s11-input-validation`, `s11-approval`, `s11-audit`, `s11-monitoring`, `s11-threats`(위협 표), `s12-tracing`, `s12-otel`, `s12-logging`, `s12-signals`, `s12-tools`, `s12-sdk`, `s12-what-to-log`.

- [ ] **Step 1: 조각 작성.** 반드시 포함할 것:
  - 11절: 사용자 → AI(host) → client → server ↔ 연동 대상 흐름과 통제 지점을 직접 그린 SVG 1개. 일곱 계층(Authentication, Authorization, Least Privilege, Input Validation, Approval, Audit, Monitoring)을 소절로 하고 각 소절을 `tier spec` / `tier official`·`tier external` / `tier impl` 세 묶음으로 나눠 적는다. 일곱 계층 구성의 출처로 블로그 6편을 표기한다. 위협 표: 위협, 해당 계층, 완화책, 출처 층. confused deputy, token passthrough, SSRF, state handle hijacking, `requestState` 변조, 로컬 서버 침해, tool poisoning·shadowing·rug pull, prompt injection, `Origin` 미검증(DNS rebinding) 중 노트에 근거가 있는 것만.
  - 12절: trace context(`_meta` 키 세 개, 스펙이 정하는 범위와 OTel 이 정하는 범위), OTel MCP 규약의 span·속성·메트릭 표와 Development 상태·구 리비전 기준이라는 경고, Logging 의 현재 동작과 대체 경로, progress·오류·`Mcp-Method`/`Mcp-Name` 헤더를 관측 신호로 쓰는 법, Inspector(기본값이 legacy 라는 점), SDK 의 관측성 지원(확인된 TypeScript·Python 만, 나머지는 미확인), 기록할 것과 기록하면 안 되는 것.
- [ ] **Step 2: 조각 단독 검사.** Expected: `OK`.

### Task 6: 13–15절과 조립

**Files:**
- Create: 조각 `s13.html` – `s15.html`
- Modify: `index.html` (`<!-- SECTIONS -->` 자리에 조각 15개를 순서대로 삽입, stub 제거)

**Interfaces:**
- Consumes: Task 2–5 의 조각과 소절 id. 노트 `03`(Part A, B, D), 설계 문서 6절의 changelog 요약, 각 구 리비전 changelog(추가 조회).

- [ ] **Step 1: 구 리비전 changelog 조회.** `https://modelcontextprotocol.io/specification/<리비전>/changelog` 를 `2025-03-26`, `2025-06-18`, `2025-11-25` 에 대해 조회해 리비전당 두세 줄 요약을 얻는다. 조회하지 못한 리비전은 표에서 빼고 그 사실을 적는다.
- [ ] **Step 2: 조각 작성.**
  - 13절: 리비전 연혁 표, `2025-11-25` → `2026-07-28` 대조 표(제거·대체·deprecated), 하위 호환 매트릭스, SDK 지원 현황 표(버전, 지원 여부, 주의점, 미확인 항목), 최소 서버 예시(TypeScript `serveStdio`, Python `MCPServer`).
  - 14절: 조건별 체크리스트(모든 서버 / Streamable HTTP / 인가 / Tools·Resources·Prompts / MRTR / Tasks / 보안·모니터링). 머리에 "전체 목록이 아니며 최종 기준은 스펙 원문" 고지. 항목마다 배지와 `a.ref`.
  - 15절: 출처 목록(스펙 페이지, 공식 가이드, SDK 저장소, OTel, OWASP, 블로그), 조회 기준일.
- [ ] **Step 3: 조립.** 조각 15개를 `index.html` 에 삽입한다.
- [ ] **Step 4: 전체 검사.** Run: `python3 tools/check.py index.html`. Expected: `OK`.
- [ ] **Step 5: 절 사이 링크 보강.** 본문에서 다른 절의 개념을 언급하는 곳에 소절 id 링크를 건다(예: 11절 Authentication → `#s9-discovery`). 검사 재실행. Expected: `OK`.

### Task 7: 검증

**Files:**
- Modify: 발견된 문제에 따라 `index.html`, `assets/*`

- [ ] **Step 1: 사실 대조.** 새 검토자가 `index.html` 의 메서드명·필드명·헤더명·오류 코드·MUST/SHOULD 수준을 조사 노트 네 개와 대조해 불일치 목록을 낸다. 불일치를 고친다.
- [ ] **Step 2: 외부 링크 확인.** 페이지의 모든 외부 `href` 에 요청을 보내 2xx·3xx 가 아닌 것을 고치거나 뺀다. (네이버 블로그 링크는 자동 확인이 불가능하므로 제외하고 그 사실을 보고한다.)
- [ ] **Step 3: 브라우저 확인.** 로컬 정적 서버로 열어 1440px·360px, 라이트·다크 네 조합에서 Review Focus 1–3 을 확인한다. 콘솔 오류가 없어야 한다.
- [ ] **Step 4: 전체 검사 재실행.** Expected: `OK`.

### Task 8: 배포 (요청자 결정과 승인 필요)

- [ ] **Step 1: 요청자에게 확인.** 저장소 구조(`glossary` 아래 `/mcp/` 인지 `mcp` 단독인지), 소유 계정, 이름, 공개 여부. GitHub Pages 의 공개 범위 규칙을 공식 문서로 확인해 함께 알린다.
- [ ] **Step 2: 승인 후** git 초기화, 커밋, 저장소 생성, 푸시, Pages 활성화.
- [ ] **Step 3: 공개 URL 이 열리는지 확인.**
