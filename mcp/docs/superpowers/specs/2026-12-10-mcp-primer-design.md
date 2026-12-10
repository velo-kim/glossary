# MCP 개념 정리 페이지 설계

- 작성일: 2026-12-10
- 상태: 승인 대기
- 표기: **[결정]** 은 요청자가 정한 것, **[제안]** 은 작성자(Claude)가 정한 것으로 요청자가 바꿀 수 있음, **[미정]** 은 요청자의 답이 필요한 것

## 1. 의도

MCP(Model Context Protocol) 서버를 직접 붙이거나 만들려는 개발자가 작업 전에 읽는 한국어 기술 문서를 만든다. **[결정]**

읽고 나면 다음이 가능해야 한다.

- 호스트·클라이언트·서버가 어떤 메시지를 어떤 순서로 주고받는지 와이어 수준에서 설명할 수 있다.
- 서버를 새로 만들 때 스펙이 요구하는 것(MUST)과 권장하는 것(SHOULD)을 구분해 구현 범위를 정할 수 있다.
- 인터넷의 구 리비전 자료나 구 리비전 서버를 만났을 때 무엇이 달라졌는지 알아볼 수 있다.

깊이는 전문가 수준이다. **[결정]** 비유 위주의 입문 글이 아니라 메시지 형태, 헤더, 오류 코드, 인가 흐름까지 다룬다.

## 2. 목표, 비목표, 실패 조건

**목표**

- 현재 스펙 리비전 `2026-07-28` 을 본문의 기준으로 삼는다. **[결정: 접근 A]**
- 바뀐 개념마다 구 리비전(`2025-11-25` 이하)과의 차이를 대조한다. **[결정: 접근 A]**
- 소절(예: "Tools", "Streamable HTTP 필수 헤더")마다 해당 공식 스펙 페이지로 가는 출처 링크를 붙이고, 페이지에 조회 기준일(2026-12-10)을 표기한다. 문장마다 링크를 달지는 않는다. **[제안]**
- GitHub Pages 로 서빙한다. **[결정]**

**비목표**

- 특정 SDK 의 API 레퍼런스나 단계별 튜토리얼. 최소 서버 예시와 SDK 지원 현황 표까지만 둔다. **[제안]**
- 특정 호스트 제품(Claude Code 등)의 설정 가이드. **[제안]**
- 회사 내부 시스템, 내부 정책, 내부 MCP 서버에 대한 내용. 공개 스펙에서 확인된 내용만 쓴다. **[제안]**

**실패 조건 (동작하더라도 실패로 보는 것)**

- 구 리비전 내용을 현재 스펙인 것처럼 서술한다. 예: `initialize` 핸드셰이크나 `Mcp-Session-Id` 를 현행으로 설명.
- 공식 출처에서 확인하지 못한 내용을 사실처럼 단정한다. 확인하지 못한 항목은 "미확인"으로 표기한다.
- 스펙 원문의 MUST/SHOULD 수준을 바꿔 옮긴다.

## 3. 제약

- 사실의 근거는 1차 출처만 쓴다: modelcontextprotocol.io, 공식 GitHub 조직, 공식 블로그, 패키지 레지스트리.
- 요청자가 지정한 참고 자료: 네이버 블로그 MCP 시리즈(`https://blog.naver.com/rlaghtjds/224406085347` 및 같은 시리즈 글). **[결정]** 쓰임새는 다음과 같다. **[제안]**
  - 설명 순서, 다루는 주제의 범위, 한국어 용어 선택, 독자가 막히는 지점을 참고한다.
  - 사실 서술이 공식 스펙과 다르면 스펙을 따른다. 블로그가 구 리비전 기준이면 해당 내용은 "이전 리비전" 박스의 소재로 쓴다.
  - 문장이나 그림을 옮겨 쓰지 않는다. 참고 자료 절에 출처로 표기한다.
  - 상태: 2026-12-10 현재 자동 조회 도구가 네이버 블로그 도메인을 거부해 내용을 읽지 못했다. 읽는 방법이 정해지기 전에는 이 자료에 대해 아무것도 가정하지 않는다.
- 작성자의 사전 지식은 `2026-07-28` 이전 리비전에 치우쳐 있으므로, 본문의 모든 와이어 수준 서술은 조사 노트(아래 6절)에서 확인된 것만 쓴다.
- 빌드 도구를 쓰지 않는다. 저장소의 파일이 그대로 서빙된다. **[제안]**
- 외부 CDN·웹폰트·분석 스크립트를 쓰지 않는다. 페이지가 외부 요청 없이 동작한다. **[제안]**
- 개인정보, 인증 정보, 회사 비공개 정보를 페이지나 저장소에 넣지 않는다.

## 4. 접근 방식

| | 내용 | 장점 | 단점 |
|---|---|---|---|
| **A. 최신 기준 + 레거시 대조** | 본문은 `2026-07-28`, 개념마다 "이전 리비전" 박스, 끝에 마이그레이션 표 | 새로 만드는 사람은 올바른 모델로 배우고, 구 자료·구 서버도 해석 가능 | 분량이 가장 김 |
| B. 최신만 | `2026-07-28` 만 서술 | 짧고 깔끔 | 독자의 SDK·상대 서버가 구 리비전이면 문서와 실제가 어긋남 |
| C. 리비전 중립 | 변하지 않는 개념만 | 오래 유효 | 와이어 수준이 빠져 전문가 수준에 못 미침 |

요청자가 **A** 를 선택했다. 이유: 대상 독자가 실제로 서버를 붙이고 만들 사람이라 구 리비전과의 접점을 피할 수 없다.

## 5. 결과물

### 5.1 형태

- 한국어 단일 페이지 `index.html` 하나. CSS 와 JS 는 파일 안에 포함한다. **[제안]**
- 넓은 화면에서는 좌측에 고정 목차, 좁은 화면에서는 접히는 목차. 현재 읽는 절이 목차에 표시된다. **[제안]**
- 라이트·다크 테마를 OS 설정에 따라 적용한다. **[제안]**
- 코드 블록은 JSON 과 HTTP 를 가볍게 구문 강조하고 복사 버튼을 둔다. 구문 강조는 외부 라이브러리 없이 구현한다. **[제안]**
- 시퀀스 다이어그램은 인라인 SVG 로 직접 그린다. **[제안]**
- 기술 용어는 영어 원어를 유지하고(예: tool, resource, transport), 처음 나올 때 한국어 설명을 붙인다. 스펙의 메서드명·필드명·헤더명은 원문 그대로 쓴다. **[제안]**

### 5.2 반복되는 구성 요소

- **규범 표기**: MUST / SHOULD / MAY 를 배지로 구분한다.
- **"이전 리비전" 박스**: 해당 개념이 `2025-11-25` 이하에서 어땠는지, 무엇으로 대체됐는지.
- **출처 링크**: 소절마다 해당 스펙 페이지로 연결한다.
- **Deprecated 표시**: Roots, Sampling, Logging, HTTP+SSE, DCR 등.

### 5.3 목차

1. 개요: MCP 가 푸는 문제, 이 문서의 기준 리비전과 읽는 법
2. 아키텍처: host / client / server, data layer 와 transport layer
3. 메시지 모델: JSON-RPC 2.0, stateless 설계, 요청별 `_meta`, `resultType`
4. 탐색과 협상: `server/discover`, 버전 협상, capability, 캐싱(`ttlMs`, `cacheScope`)
5. 서버 기능: Tools, Resources, Prompts
6. 서버가 입력을 요구할 때: MRTR(`input_required`), Elicitation
7. 변경 알림과 유틸리티: `subscriptions/listen`, pagination, completion, progress, cancellation, 오류 코드
8. Transport: stdio, Streamable HTTP(필수 헤더, 응답 형식, 스트림)
9. 인가: OAuth 2.1, Protected Resource Metadata(RFC 9728), 클라이언트 등록(사전 등록, CIMD, DCR), Resource Indicators(RFC 8707)
10. 확장: 확장 협상 방식, Tasks, MCP Apps, Skills over MCP
11. 보안 **(최우선 절)**: 스펙의 보안 원칙, 신뢰 경계(host / client / server / 인가 서버), 공격별 위협과 완화책(confused deputy, token passthrough, SSRF, 로컬 서버 침해, tool 설명을 통한 prompt injection 등 공식 출처에 있는 것), 사용자 동의와 tool 안전성, 인가 절(9절)과의 연결
12. 모니터링과 관측성 **(최우선 절)**: OpenTelemetry trace context(`_meta` 의 `traceparent`, `tracestate`, `baggage`), 요청별 로그 수준(`io.modelcontextprotocol/logLevel`)과 deprecated 된 Logging 의 대체, progress 와 오류 보고, stdio 의 stderr 로깅, 무엇을 기록하고 무엇을 기록하면 안 되는지(토큰·개인정보), 디버깅 도구(MCP Inspector)
13. 구 리비전 대조와 마이그레이션: 리비전별 변화 표, 하위 호환 규칙, SDK 지원 현황
14. 서버 구현 체크리스트: MUST 항목 중심, 보안·모니터링 항목 포함
15. 참고 자료: 출처 목록

보안과 모니터링은 요청자가 가장 중요하다고 지정한 주제다. **[결정]** 블로그 본문은 읽지 못했고, 요청자가 6편의 핵심이라며 전달한 도식 한 장만 참고한다. 블로그 없이 스펙 기준으로 진행한다. **[결정]**

도식의 내용: 사용자 → AI → MCP Client → MCP Server ↔ 연동 대상(문서, DB, API, 업무 시스템)의 흐름에서 MCP Server 에 "승인 지점(권한 검증)"이 있고, 그 아래 보안 통제 계층 일곱 개가 순서대로 놓인다.

1. Authentication (신원 인증)
2. Authorization (권한 부여)
3. Least Privilege (최소 권한 원칙)
4. Input Validation (입력값 검증)
5. Approval (승인 절차)
6. Audit (감사 로그 관리)
7. Monitoring (지속적 모니터링)

11절은 이 일곱 계층을 뼈대로 구성한다. **[제안]** 계층마다 (a) 스펙이 규정하는 것, (b) 공식 비규범 문서와 외부 지침이 권하는 것, (c) 스펙에 없어서 구현자가 정해야 하는 것을 나눠 적고, 위에 적은 공격별 위협은 해당 계층에 배치한다. 6·7번 계층은 12절로 이어진다. 도식은 옮겨 그리지 않고 같은 구조를 직접 다시 그리며, 일곱 계층 구성의 출처로 블로그를 표기한다. 계층 이름 외에 블로그가 각 계층에서 무엇을 말하는지는 모르므로, 계층별 내용은 전부 공식 출처에서 가져온다. 스펙이 규정하지 않는 운영 관행(예: 게이트웨이, 감사 로그 설계)을 다룰 때는 "스펙 규정"과 "운영 권장"을 구분해 표기하고, 운영 권장에도 출처를 붙인다. **[제안]**

### 5.4 범위를 정한 두 가지 **[제안]**

**구 리비전 대조의 깊이**

- "이전 리비전" 박스와 마이그레이션 표는 `2025-11-25` → `2026-07-28` 한 단계의 전후 대조다. 근거는 `2026-07-28` changelog 와 각 스펙 페이지의 하위 호환 서술이다.
- 그보다 오래된 리비전(`2024-11-05`, `2025-03-26`, `2025-06-18`, `2025-11-25`)은 12절의 리비전 연혁 표에서 리비전당 두세 줄로만 다룬다. 이 표는 각 리비전의 공식 changelog 페이지를 추가로 조회해 쓰며, 조회하지 못한 리비전은 표에서 빼고 그 사실을 적는다.
- 구 리비전에 대한 서술도 현행 서술과 같은 기준을 따른다. 공식 출처에서 확인된 것만 쓴다.

**구현 체크리스트의 성격**

- 스펙의 모든 MUST 를 빠짐없이 옮긴 목록이 아니라, 서버 구현자가 놓치기 쉬운 항목을 고른 목록이다. 페이지에 "전체 목록이 아니며 최종 기준은 스펙 원문"이라고 명시한다.
- 조건별로 묶는다: 모든 서버 / Streamable HTTP 를 쓸 때 / 인가를 쓸 때 / 기능별(Tools, Resources, Prompts) / Tasks 확장을 쓸 때.
- 항목마다 MUST·SHOULD 수준과 출처 링크를 붙인다. 이 목록에 한해 항목 단위로 링크한다.

### 5.5 배포

- 저장소 루트의 `index.html` 을 GitHub Pages 가 브랜치에서 직접 서빙한다. 빌드 워크플로는 두지 않는다. **[제안]**
- Jekyll 처리를 끄기 위해 `.nojekyll` 을 둔다. **[제안]**
- 이 설계 문서와 구현 계획(`docs/`)은 저장소에 두되 페이지에서 링크하지 않는다. **[제안]**
- **[미정]** 저장소 이름, 소유 계정(개인 계정 또는 조직), 공개 여부.
  - 참고: GitHub Pages 사이트는 저장소가 비공개여도 기본적으로 인터넷에 공개된다. 접근 제한은 Enterprise Cloud 조직에서만 가능하다. 이 사실은 계획 단계에서 GitHub 공식 문서로 다시 확인한다.
- **[미정]** 상위 폴더 `glossary` 가 여러 주제를 담을 사이트인지 여부. 그렇다면 저장소를 `glossary` 로 잡고 이 페이지를 `/mcp/` 경로에 두는 편이 맞고, 아니라면 `mcp` 폴더 자체가 저장소가 된다.

저장소 생성, 푸시, Pages 활성화는 외부에 공개되는 작업이므로 위 미정 항목이 정해지고 요청자가 명시적으로 승인한 뒤에만 수행한다.

## 6. 조사 노트

본문 근거는 2026-12-10 에 공식 스펙에서 수집하는 조사 노트 세 개다. 이 문서 작성 시점에 수집이 진행 중이며, 완성 여부 확인이 구현 계획의 첫 단계다. 노트와 원문 사본은 세션 임시 폴더(`/private/tmp/claude-501/s/814630607830/scratchpad/research/`)에 있다. 임시 폴더는 지워질 수 있으므로, 없으면 같은 출처에서 다시 수집한다. 노트는 소절 단위로 출처 URL 을 기록한다.

- `01-base-and-server-features.md`: 기본 프로토콜, `server/discover`, Tools / Resources / Prompts, 유틸리티, 오류 코드
- `02-mrtr-subscriptions-extensions-security.md`: MRTR, Elicitation, deprecated 항목, `subscriptions/listen`, Tasks 와 확장, 보안
- `03-sdk-auth-compat.md`: SDK 별 `2026-07-28` 지원 현황, 최소 서버 예시, 인가 세부, 하위 호환 규칙

- `04-observability-opsec.md`: trace context, OpenTelemetry MCP 규약, Logging, 디버깅 도구, SDK 관측성 훅, 운영 보안(공식 튜토리얼, OWASP)

네 노트 모두 2026-12-10 에 수집이 끝났다.

보안·모니터링 절(11·12절)을 쓸 때 지켜야 할 조사 결과:

- 서술을 세 층으로 구분해 표기한다: **스펙 규정**(규범), **공식 비규범 문서**(Local Server Security 가이드, Debugging 가이드), **외부 지침**(OWASP MCP Top 10, OWASP MCP Security Cheat Sheet, OpenTelemetry 규약).
- 스펙이 보안·감사에 대해 요구하는 것은 적다. tool annotation 은 신뢰할 수 없는 값이고, 클라이언트는 tool 사용을 감사 목적으로 기록해야 한다(SHOULD). 감사 로그의 스키마·보존·무결성, 게이트웨이 역할, tool 정의 고정(pinning)은 스펙에 없다.
- tool poisoning, tool shadowing, rug pull 은 스펙의 보안 모범 사례 페이지가 아니라 공식 Local Server Security 가이드에 있다. prompt injection 은 OWASP 쪽 출처를 쓴다.
- OWASP MCP Top 10 은 2025 판이며 아직 beta 다. 페이지에 그 상태를 적는다.
- trace context 에 대해 스펙이 규정하는 것은 값 형식(W3C Trace Context, W3C Baggage)뿐이다. 누가 넣고 누가 읽는지는 OpenTelemetry 규약이 정한다.
- OpenTelemetry 의 MCP 규약은 전부 Development 상태이고, 구 리비전(`initialize`, 세션, `ping`)을 기준으로 쓰여 있다. `2026-07-28` 과 어긋나는 부분(예: `mcp.session.id`, 세션 지속 시간 메트릭)을 페이지에 명시한다.
- Logging 은 deprecated 이고 `notifications/message` 는 요청이 `io.modelcontextprotocol/logLevel` 을 실었을 때 그 요청의 응답 스트림으로만 전달된다. 스펙이 제시하는 이전 경로는 stderr 와 OpenTelemetry 다.
- Streamable HTTP 의 `Mcp-Method`·`Mcp-Name` 헤더는 본문을 파싱하지 않고도 중간 장비가 요청을 식별하게 해 주므로, 게이트웨이·관측 지점으로 다룬다.
- MRTR 의 `requestState` 는 서버 입장에서 공격자가 조작할 수 있는 입력이다. 인가나 로직에 영향을 주면 무결성 보호가 MUST 다.
- NIST·CISA 의 MCP 전용 지침은 찾지 못했다. 검색 한 번의 결과이므로 "없다"고 쓰지 않고 다루지 않는다.

스펙 자체의 불일치 두 건은 한쪽으로 정리하지 않고 그대로 적는다: 서버 측 구독 종료(구독 페이지 SHOULD 대 취소 페이지 MUST), Tasks `tasks/update` 예시와 스키마의 필드명 차이.

스펙의 기능별 요청 예시는 `_meta` 를 생략한 것이다. 페이지에는 필수 `_meta` 키를 포함한 완전한 요청을 최소 한 번 보이고, 이후 예시는 생략했음을 밝힌다.

이미 확인된 핵심 사실 (출처: `2026-07-28` changelog, transports, authorization 페이지):

- `initialize` 핸드셰이크와 프로토콜 수준 세션(`Mcp-Session-Id`)이 제거됐다. 요청마다 `_meta` 에 `io.modelcontextprotocol/protocolVersion` 과 `io.modelcontextprotocol/clientCapabilities` 를 싣는다.
- 서버는 `server/discover` 를 반드시 구현한다.
- 서버가 클라이언트에 보내던 요청(`roots/list`, `sampling/createMessage`, `elicitation/create`)은 MRTR 로 대체됐다. 서버가 `resultType: "input_required"` 결과를 반환하고 클라이언트가 `inputResponses` 를 실어 재시도한다.
- HTTP GET 스트림과 `resources/subscribe` 는 `subscriptions/listen` 으로 대체됐다. SSE 재개(`Last-Event-ID`)는 제거됐다.
- Roots, Sampling, Logging, HTTP+SSE, DCR 은 deprecated 다. DCR 의 대체는 Client ID Metadata Documents 다.
- Streamable HTTP POST 에는 `MCP-Protocol-Version`, `Mcp-Method` 가 필수이고, `tools/call`·`resources/read`·`prompts/get` 에는 `Mcp-Name` 도 필수다.
- Tasks 는 공식 확장 `io.modelcontextprotocol/tasks` 로 옮겨졌다.

## 7. 검증

- 본문의 모든 메서드명, 필드명, 헤더명, 오류 코드를 조사 노트와 대조한다.
- 본문의 JSON 예시가 모두 유효한 JSON 인지 스크립트로 확인한다.
- 페이지 안 앵커 링크가 모두 존재하는 id 를 가리키는지, 외부 링크가 응답하는지 확인한다.
- 브라우저에서 넓은 화면·좁은 화면, 라이트·다크를 각각 열어 목차·코드 블록·다이어그램이 깨지지 않는지 확인한다.
- 배포 후 공개 URL 이 열리는지 확인한다.

## 8. 구현자에게 맡기는 것

- 시각 디자인 세부(색, 서체, 간격). 단, 시스템 서체만 쓰고 긴 글 읽기에 맞춘다.
- 각 절의 문단 구성과 예시 선택. 예시는 조사 노트의 스펙 원문 예시를 우선한다.
- 다이어그램을 어느 흐름에 넣을지. 최소한 요청 한 건의 흐름, MRTR 왕복, OAuth 인가 흐름 세 가지는 넣는다.
- 조사 노트에서 "not found" 로 남은 항목의 처리: 추가 조사하거나, 페이지에 "미확인"으로 표기하거나, 뺀다.
