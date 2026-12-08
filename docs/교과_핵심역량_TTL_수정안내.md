# 교과 핵심역량 TTL 수정 안내 (데이터 정본 관리)

이 문서는 2022 개정 교육과정 11개 교과 및 『도서관과 정보생활』의 핵심역량 정본(TTL 파일)을 직접 수정하고 앱 번들에 반영하는 절차를 정리한 안내서입니다.

---

## 1. 교과별 수정 위치 및 네임스페이스

모든 교과 TTL 파일은 프로젝트 루트 폴더(`DD_elementry/`)에 있으며, 핵심역량 정의는 파일 상단 `ex:Comp_1 ~ ex:Comp_N` 블록에 있습니다.

| 교과 | 파일명 | Subject URI | 네임스페이스 (`@prefix`) | 역량 위치(줄) | 현재 역량 수 |
| :--- | :--- | :--- | :--- | :--- | :---: |
| 국어 | `국어과.ttl` | `ex:Korean` | `https://example.org/curriculum/korean#` | L52 ~ L75 | 6개 |
| 수학 | `수학과.ttl` | `ex:Mathematics` | `https://example.org/curriculum/mathematics#` | L52 ~ L71 | 5개 |
| 통합교과 | `통합교과.ttl` | `ex:IntegratedSubjects` | `https://example.org/curriculum/integrated-subjects#` | L52 ~ L67 | 4개 |
| 사회 | `사회과.ttl` | `ex:SocialStudies` | `https://example.org/curriculum/social-studies#` | L52 ~ L71 | 5개 |
| 과학 | `과학과.ttl` | `ex:Science` | `https://example.org/curriculum/science#` | L52 ~ L71 | 5개 |
| 도덕 | `도덕과.ttl` | `ex:Ethics` | `https://example.org/curriculum/ethics#` | L52 ~ L67 | 4개 |
| 영어 | `영어과.ttl` | `ex:English` | `https://example.org/curriculum/english#` | L52 ~ L67 | 4개 |
| 체육 | `체육과.ttl` | `ex:PhysicalEducation` | `https://example.org/curriculum/physical-education#` | L52 ~ L67 | 4개 |
| 음악 | `음악과.ttl` | `ex:Music` | `https://example.org/curriculum/music#` | L52 ~ L67 | 4개 |
| 미술 | `미술과.ttl` | `ex:Art` | `https://example.org/curriculum/art#` | L52 ~ L67 | 4개 |
| 실과 | `실과.ttl` | `ex:PracticalArts` | `https://example.org/curriculum/practical-arts#` | L52 ~ L71 | 5개 |
| 도서관과 정보생활 | `library_information_life_2022.ttl` | `lil:LibraryInfoLife` | `http://example.org/library-info-life#` | L110, L116 ~ L119 | 4개 |

---

## 2. 수정 형식 (Turtle 구문)

### ① 초등 11개 교과 TTL (`국어과.ttl` 등)
각 역량은 `rdfs:label`(역량 이름)과 `ex:description`(역량 설명)을 쌍으로 두고, 교과 URI에 `ex:developsCompetency`로 연결합니다.

```turtle
ex:Comp_1 a ex:Competency ;
    rdfs:label "역량 이름"@ko ;
    ex:description "역량에 대한 설명 문장"@ko .
ex:Korean ex:developsCompetency ex:Comp_1 .
```

- **주의**: 문자열 안에 큰따옴표(`"`)가 들어가면 `\"`로 이스케이프하고, 문장 끝에 마침표(`.`)와 세미콜론(`;`)을 정확히 유지하세요.
- 역량을 추가할 때는 번호(`ex:Comp_7` 등)를 이어서 만들고, 삭제할 때는 `ex:Comp_N` 블록과 `ex:developsCompetency` 연결 줄을 함께 지웁니다.

### ② 도서관과 정보생활 (`library_information_life_2022.ttl`)
현재 `rdfs:label`만 정의되어 있으며, 필요 시 `lil:description` 또는 `rdfs:comment`를 함께 추가하면 화면에도 설명이 자동 표시됩니다.

```turtle
lil:Comp_InfoLiteracy a lil:Competency ;
    rdfs:label "정보활용역량"@ko ;
    rdfs:comment "정보를 탐색·평가·종합하여 윤리적으로 활용하는 역량"@ko .
```

---

## 3. 수정 후 번들 재생성 (필수)

> ⚠️ `data/ontology-bundle.js` 파일은 **절대 손으로 직접 수정하지 마세요.**

TTL 파일을 저장한 뒤, 프로젝트 폴더에서 PowerShell로 아래 명령을 실행하면 `data/ontology-bundle.js`가 자동으로 다시 생성됩니다.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File build-data.ps1
```

실행 결과에 `완료: TTL 15 개 + 수행동사 DB → data\ontology-bundle.js`가 출력되면 수정한 `.ttl` 파일과 `data/ontology-bundle.js`를 함께 GitHub에 업로드하세요.

---

## 4. 화면 편집(관리자용)과의 우선순위

- **기본값**: TTL 파일(`data/ontology-bundle.js`)의 핵심역량
- **관리자 화면 수정값**: 관리자가 2단계 **"단원 핵심 아이디어 · 교과 핵심역량 보기" → [✏️ 역량 고치기]**에서 저장한 수정값이 있으면 해당 교과는 수정값이 우선 적용됩니다(전체 이용자 공용 · Firestore `dd_elementary_v3_competencies` 및 `localStorage` 병행 저장).
- 편집 화면에서 **[🔄 원래대로 (TTL 기본값)]**을 누르면 수정값이 삭제되고 TTL 정본으로 즉시 복귀합니다.
