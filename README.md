# study-note · 히나 스타일 공부노트 스킬

직접 만들어 온 요약노트(SQLD·ADsP 한글 노트, 수리통계 손필기)의 작성 문법을 분석하고, 이를 규칙으로 옮겨 강의 교안을 같은 스타일의 **A4 회독용 공부노트 PDF**로 만드는 Claude 스킬입니다.

- 태블릿(굿노트·삼성노트)에서 펜으로 덧쓰며 여러 번 회독하는 용도
- 암기형(자격증)과 유도형(수식·증명) 두 가지 모드
- A4 세로(1단) / 가로(2단) 선택, 곡선 마인드맵 구조도 옵션

---

## 목차

1. [As-Is: 기존 요약노트](#1-as-is-기존-요약노트)
2. [스타일 분석: 세 노트의 공통 문법](#2-스타일-분석-세-노트의-공통-문법)
3. [스킬 제작 과정](#3-스킬-제작-과정)
4. [스킬 실행 플로우차트](#4-스킬-실행-플로우차트)
5. [To-Be: 스킬로 만든 노트](#5-to-be-스킬로-만든-노트)
6. [레포 구조와 사용법](#6-레포-구조와-사용법)
7. [로드맵](#7-로드맵)

---

## 1. As-Is: 기존 요약노트

### SQLD 요약노트 (한글, A4 세로 3단)

| 전체 페이지 | 확대 |
|---|---|
| <img src="images/as-is/sqld-1.png" width="420"> | <img src="images/as-is/sqld-detail.png" width="420"> |

`개념 | 특징 | 관점 | 단계`처럼 왼쪽에 라벨, 오른쪽에 내용을 두는 구조입니다. 비교는 표로, 핵심은 `**`로 표시합니다.

### ADsP 요약노트 (한글, A4 가로 2단)

<img src="images/as-is/adsp-1.png" width="860">

분석 주제 유형, 데이터 유형 등 분류·비교 내용은 모두 표로 정리하며, 표의 왼쪽 칸이 라벨 역할을 합니다.

### 수리통계 손필기 (굿노트)

| Ch1 첫 페이지 | 유도 과정 확대 |
|---|---|
| <img src="images/as-is/stat-01.png" width="360"> | <img src="images/as-is/stat-detail.png" width="480"> |

회색 형광펜 바 소제목, 식 전개와 그 옆의 한글 메모(`(각각 편미분)`, `(필요없는 상수배 제거)`), `pf)` 증명, `(*)` 각주식 참조를 사용합니다.

---

## 2. 스타일 분석: 세 노트의 공통 문법

과목과 작성 도구는 다르지만 세 노트는 같은 문법을 따릅니다. 이를 그대로 스킬 규칙으로 옮겼습니다.

| 관찰한 스타일 | 근거 | 스킬 규칙 |
|---|---|---|
| 흑백 위주, 강조는 회색 바·밑줄·`**` | 세 노트 공통 | 본문은 흑백 + 회색 한 톤, 그림·도표만 컬러 허용 |
| 위계 고정: 대제목 → 회색 바 소제목 → ①②③ → i) ii) → `-` | 세 노트 공통 | 위계 고정, 최하위 설명은 `-` 불릿 |
| 왼쪽 라벨 / 오른쪽 내용 | SQLD `개념·특징`, ADsP 표 왼쪽 칸 | `.row` 라벨 행 컴포넌트 |
| 기호의 의미 고정: `→` `:` `**` `예)` `cf)` `<note>` `pf)` `∴` `(*)` | 세 노트 공통 | 기호 약속표 |
| 비교·분류는 표 | SQLD 식별자 분류, ADsP 분석 주제 유형 | 비교·분류는 반드시 표 |
| 영어 용어 + 한글 풀이 | 수리통계 `slope : X가 1단위…` | 원어 유지 + 한글 풀이 |
| 식마다 수행한 작업을 한글로 메모 | 수리통계 유도 과정 | 식 아래 `↳` 주석, 단계 생략 금지 |
| 목적에 따른 밀도 차이 (자격증은 조밀, 이론은 여유) | SQLD·ADsP / 수리통계 | 암기형 A / 유도형 B 모드 |

---

## 3. 스킬 제작 과정

As-Is 분석으로 초안을 만든 뒤, 테스트 노트를 생성해 태블릿에서 확인하고 피드백을 반영하는 과정을 반복했습니다.

<img src="images/flow/skill-making-process.png" width="360" alt="스킬 제작 과정 플로우차트">

<details>
<summary>Mermaid 원본</summary>

```mermaid
flowchart TD
    A["As-Is 노트 3종<br/>SQLD · ADsP · 수리통계"] --> B["스타일 분석<br/>위계 · 라벨 구조 · 기호 · 밀도"]
    B --> C["레이아웃 초안<br/>암기형 / 유도형"]
    C --> D["용도 확정<br/>태블릿 회독용"]
    D --> E["Ch1 테스트 노트 생성<br/>A4 세로 · 가로"]
    E --> F{"태블릿에서 검토"}
    F -->|"수정 필요"| G["규칙 반영"]
    G --> E
    F -->|"확정"| H["SKILL.md"]
```

</details>

| 피드백 | 반영 내용 |
|---|---|
| 인쇄용이 아닌 태블릿 회독용 | A4 PDF, 북마크로 단원 이동 |
| 빈칸(백지 복습) 버전 불필요 | 생성하지 않음 |
| 작은 글씨(5–7pt), 넓은 줄 간격 | 본문 7pt, line-height 약 1.9 |
| 점선 박스·회독 기록표·표지·메모 여백 제외 | 모두 제거 |
| 화살표 주석 | `↳` 주석 |
| 가로 모드의 여백 활용 | 가로는 2단 |
| 최하위 설명 불릿화, 원문자 번호 오류 수정 | 최하위 `-` 불릿, 원문자는 같은 계층에서만 연속 |
| 수식과 본문의 글자 크기 통일 | KaTeX `1.02em` |
| 흰 배경, 그림·도표 컬러 허용 | 흰 배경, 의미가 고정된 팔레트 |
| 구조도는 곡선 마인드맵, 선택 옵션 | `map.json`이 있을 때만 1쪽에 구조도 |

---

## 4. 스킬 실행 플로우차트

<img src="images/flow/skill-run-flow.png" width="380" alt="스킬 실행 플로우차트">

<details>
<summary>Mermaid 원본</summary>

```mermaid
flowchart TD
    IN["자료 입력<br/>교안 · 스터디 · 영상 · 코드"] --> Q{"자료 수"}
    Q -->|"1개"| OPT
    Q -->|"여러 개"| S1
    subgraph M["단권화 (NotebookLM 방식)"]
        S1["자료별 읽기 · 전사"] --> S2["뼈대 + 매핑표"]
        S2 --> S3["사용자 확인"]
        S3 --> S4["병합 · 출처 태그"]
    end
    S4 --> OPT["옵션 결정<br/>방향 · 모드 · 구조도"]
    OPT --> W["내용 작성<br/>위계 · 불릿 · 기호 규칙"]
    W --> B["빌드<br/>KaTeX → HTML → PDF"]
    B --> C{"검사<br/>페이지 렌더 확인"}
    C -->|"문제 발견"| B
    C -->|"통과"| OUT["PDF 전달"]
```

</details>

---

## 5. To-Be: 스킬로 만든 노트

### 실제 사용 예: 신용평가 스코어카드 노트

<img src="images/to-be/scorecard-sample.jpg" width="760">

학습 중 실제로 생성한 노트입니다. 이전 버전 스킬로 만들어 소제목 오른쪽의 회독 체크칸(○○○)이 남아 있으며, 현재 버전에서는 제거되었습니다.

- **라벨 행:** `정의 · 이유 · 실무 · 한계 · 관계 · 원문 · 인출 · 응용`
- **출처 태그:** `[S24 ★]` 형식으로 줄 끝에 표기
- **컬러 도표:** Vintage 곡선, Roll Rate 막대. 색의 의미는 노트 전체에서 고정 (위험 = 적갈색, 기준 = 청색, 임계값 = 황색 점선)
- **수식:** 본문과 같은 크기, 아래에 `↳` 주석
- **인출 질문:** 회독 시 스스로 답해 볼 질문

### 예시: 수리통계 Ch1 (1–5절)

수리통계 손필기 Ch1을 스킬로 다시 만든 결과입니다. PDF는 [`examples/ch1-linear-regression/output`](examples/ch1-linear-regression/output)에 있습니다.

**A4 세로 (1단)**

| 1쪽 | 2쪽 |
|---|---|
| <img src="images/to-be/portrait-1.png" width="400"> | <img src="images/to-be/portrait-2.png" width="400"> |

유도 부분 확대: 식 아래 `↳` 주석, `(*)` 각주식 참조, 원문자 번호.

<img src="images/to-be/portrait-detail.png" width="760">

**A4 가로 (2단)**

<img src="images/to-be/landscape-1.png" width="860">

**구조도 옵션 (곡선 마인드맵)**

<img src="images/to-be/mindmap-landscape.png" width="860">

### As-Is와 To-Be 비교

| 항목 | As-Is (손필기) | To-Be (스킬) |
|---|---|---|
| 소제목 | 회색 형광펜 바 | 회색 바 (동일 문법) |
| 식 설명 | 식 옆 한글 메모 | 식 아래 `↳` 주석 |
| 최하위 설명 | 한 줄에 이어서 작성 | `-` 불릿으로 분리 |
| 오기 | 부호 실수 그대로 | 수정 후 `<note>`로 원래 표기 기록 |
| 단원 이동 | 페이지 넘김 | PDF 북마크 |

---

## 6. 레포 구조와 사용법

```
study-note-skill/
├── skill/SKILL.md                  # 스킬 본체 (Claude가 읽는 규칙)
├── scripts/build.js                # content.html → PDF 빌드 (KaTeX + Playwright)
├── examples/ch1-linear-regression/
│   ├── meta.json                   # 제목 · 과목 · 범위 · 파일명 · 흐름
│   ├── content.html                # 노트 본문 (수식은 $...$)
│   ├── map.json                    # 구조도 트리 (선택)
│   └── output/                     # 생성된 PDF
└── images/                         # README 캡처 (as-is / to-be)
```

### 스킬로 사용

`skill/SKILL.md`를 Claude 스킬로 등록합니다. Claude Code에서는 `~/.claude/skills/study-note/SKILL.md`에 두면 됩니다. 이후 교안을 첨부하고 "공부노트로 만들어줘", "가로로", "구조도 넣어줘"와 같이 요청합니다.

### 빌드 스크립트 직접 실행

```bash
npm install
npx playwright install chromium          # 최초 1회
node scripts/build.js examples/ch1-linear-regression            # 세로 + 가로
node scripts/build.js examples/ch1-linear-regression landscape  # 가로만
MAP=0 node scripts/build.js examples/ch1-linear-regression      # 구조도 제외
```

결과는 `<노트 폴더>/output/`에 `{file}_공부노트_세로.pdf` 형식으로 저장됩니다.

---

## 7. 로드맵

- [ ] **단권화 규칙 SKILL.md 반영**: 교안·스터디 자료·강의 영상·코드를 개념 단위로 재배열하고 `[교안 p.12 · 영상 14:20]` 형식의 출처 태그 표기 (설계 완료, 4장 플로우차트의 단권화 단계)
- [ ] **구조도 규칙 SKILL.md 반영**: 곡선 마인드맵 (빌드 스크립트에는 구현됨)
- [ ] 암기형(SQLD·ADsP) To-Be 예시 추가
- [ ] 용어 정리 페이지 (영어 용어 | 한글 풀이 | 처음 나온 위치)
