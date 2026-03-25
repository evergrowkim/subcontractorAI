# SubcontractAI 개발 명세서

> 하도급거래 공정화를 위한 AI 기반 법률 컴플라이언스 플랫폼

---

## 1. 프로젝트 개요 및 목적

### 1.1 배경
하도급거래에서 원사업자와 수급사업자 간 불공정 관행이 지속되고 있다.
공정거래위원회의 하도급법 강화에도 불구하고, 기업들의 법률 컴플라이언스 역량 부족으로 위반 사례가 반복된다.

### 1.2 목적
- 계약서 작성 시점부터 AI가 법률 리스크를 사전 탐지
- 이행평가 점수를 자동 산출하여 공정거래협약 준수 지원
- 부당행위 징후를 실시간 모니터링하여 선제적 대응
- 원·수급사업자 간 상생협력 프로그램 매칭으로 공정거래 생태계 구축

### 1.3 대상 사용자
| 역할 | 설명 |
|------|------|
| admin | 시스템 관리자 (전체 관리 권한) |
| company_admin | 기업 관리자 (소속 기업 데이터 관리) |
| user | 일반 사용자 (담당 업무 수행) |

### 1.4 기술 스택
- **Frontend**: Next.js 14 (App Router) + Tailwind CSS 3.4 + Zustand + Framer Motion
- **Backend**: FastAPI + SQLAlchemy 2.0 (async) + Alembic
- **Database**: PostgreSQL 15
- **AI**: Claude Sonnet 4 (Anthropic API)
- **RAG**: DoazRag API (법률 검색, 조문 조회, 계약서 대조)

---

## 2. 시스템 아키텍처

### 2.1 전체 구조도

```
┌─────────────────────────────────────────────────┐
│                   사용자 (브라우저)                 │
└────────────────────┬────────────────────────────┘
                     │ HTTPS
                     ▼
┌─────────────────────────────────────────────────┐
│         [Vercel] Frontend (Next.js 14)          │
│  - App Router, SSR/CSR                          │
│  - Zustand 상태관리                               │
│  - Tailwind CSS UI                              │
└────────────────────┬────────────────────────────┘
                     │ REST API (JSON + SSE)
                     ▼
┌─────────────────────────────────────────────────┐
│  [Railway 서비스 1] Backend (FastAPI)             │
│                                                 │
│  ├── API v1 (인증, 6개 모듈 엔드포인트)             │
│  ├── Services (비즈니스 로직)                      │
│  ├── Adapters                                   │
│  │   ├── RAG Adapter (DoazRag 연동)              │
│  │   └── AI Adapter (Anthropic Claude)          │
│  └── Models (SQLAlchemy ORM)                    │
│                                                 │
│  ┌──────────┐                                   │
│  │PostgreSQL│ (자체 DB)                           │
│  │  15      │                                   │
│  └──────────┘                                   │
└────────────────────┬────────────────────────────┘
                     │ HTTP API (SSE)
                     ▼
┌─────────────────────────────────────────────────┐
│  [Railway 서비스 2] DoazRag (기존 프로덕션)        │
│                                                 │
│  ├── /chat/query    (RAG 질의, SSE 스트리밍)      │
│  ├── /review/execute (법률검토, SSE)              │
│  ├── /upload        (문서 업로드)                  │
│  └── /library/      (문서 목록)                   │
│                                                 │
│  ┌──────────┐  ┌──────────────┐                 │
│  │PostgreSQL│  │ Qdrant Cloud │                 │
│  │ (법률 DB) │  │ (벡터 DB)     │                 │
│  └──────────┘  └──────────────┘                 │
└─────────────────────────────────────────────────┘
```

### 2.2 프론트엔드 아키텍처

```
Next.js 14 App Router
├── Route Groups
│   ├── (auth)      → 로그인, 회원가입
│   └── (dashboard) → 대시보드 쉘 (사이드바 + 헤더)
│       ├── contracts/   → M1
│       ├── evaluation/  → M2
│       ├── detection/   → M3
│       ├── matching/    → M4
│       ├── mou/         → M5
│       └── monitoring/  → M6
├── State: Zustand (auth, UI)
├── API Client: fetch wrapper + SSE 스트림 헬퍼
└── Styling: Tailwind CSS + Framer Motion
```

### 2.3 백엔드 아키텍처

```
FastAPI Application
├── API Layer (api/v1/)
│   ├── auth.py        → 인증/인가
│   ├── contracts.py   → M1 계약서
│   ├── evaluation.py  → M2 이행평가
│   ├── detection.py   → M3 부당행위
│   ├── matching.py    → M4 상생협력
│   ├── mou.py         → M5 MOU
│   └── monitoring.py  → M6 법령모니터링
├── Service Layer (services/)
│   └── 각 모듈별 비즈니스 로직
├── Adapter Layer (adapters/)
│   ├── rag_adapter.py   → DoazRag SSE 연동
│   └── ai_adapter.py    → Claude API 호출
├── Data Layer (models/ + schemas/)
│   ├── SQLAlchemy 2.0 async ORM
│   └── Pydantic v2 스키마
└── Database
    ├── PostgreSQL 15 (asyncpg)
    └── Alembic 마이그레이션
```

### 2.4 DoazRag 연동 아키텍처

SubcontractAI 백엔드는 DoazRag API를 직접 호출하지 않고 **어댑터 레이어**를 통해 연동한다.

```
SubcontractAI Backend
    │
    ├── RAGAdapter.query()
    │   └── POST DoazRag /chat/query (SSE)
    │       이벤트: progress → query_type → sources → token* → usage → confidence → done
    │
    ├── RAGAdapter.review()
    │   └── POST DoazRag /review/execute (SSE)
    │       이벤트: progress → token* → result → done
    │
    ├── RAGAdapter.upload()
    │   └── POST DoazRag /upload (SSE, multipart)
    │       이벤트: status* → complete
    │
    └── RAGAdapter.get_library()
        └── GET DoazRag /library/ (JSON)
```

**인증 흐름**: 서비스 계정으로 DoazRag JWT 토큰 획득 → 캐싱 → 만료 시 자동 갱신

---

## 3. 6개 핵심 모듈 상세

### 3.1 M1 계약서 자동검토

**목적**: 하도급 계약서를 AI가 자동으로 검토하여 법률 리스크를 사전에 식별한다.

**주요 기능**:
- 계약서 PDF 업로드
- AI 조항별 리스크 분석 (하도급법 대조)
- 위험 등급 분류 (위반/경고/적합/해당없음)
- 컴플라이언스 점수 산출 (0~100)
- 법무팀 승인 워크플로우 (검토요청 → 검토중 → 승인/반려)
- 수정 권고사항 생성

**사용자 스토리**:
1. 담당자가 계약서 PDF를 업로드한다
2. 시스템이 계약서를 파싱하고 DoazRag를 통해 관련 법령을 검색한다
3. Claude AI가 계약 조항을 법률과 대조하여 리스크를 분석한다
4. 분석 결과가 조항별로 표시된다 (위반/경고/적합 뱃지)
5. 법무팀이 검토 결과를 확인하고 승인 또는 반려한다

**UI 흐름**:
```
[계약서 목록] → [업로드] → [분석 진행 (SSE 프로그레스)]
                              ↓
                       [분석 결과 대시보드]
                       ├── 컴플라이언스 점수 (원형 차트)
                       ├── 조항별 분석 결과 (아코디언)
                       │   ├── 조항 텍스트
                       │   ├── 관련 법령 (출처 링크)
                       │   ├── 리스크 등급 (뱃지)
                       │   └── 수정 권고사항
                       └── [승인 요청] 버튼
```

### 3.2 M2 이행평가 산출

**목적**: 공정거래협약 이행평가 점수를 Rule-as-Code로 자동 계산한다.

**주요 기능**:
- 이행평가 기준표 관리 (점수배분기준)
- 항목별 자가진단 입력
- AI 보조 증빙자료 분석
- 점수 자동 산출 및 등급 판정
- 과거 평가 이력 비교

**사용자 스토리**:
1. 기업 관리자가 이행평가를 시작한다
2. 시스템이 평가 기준표(별표 1)를 로드한다
3. 항목별로 자가진단 점수를 입력한다
4. AI가 증빙자료를 분석하여 점수 적정성을 검증한다
5. 최종 점수와 등급이 산출된다

**UI 흐름**:
```
[평가 목록] → [새 평가 시작]
                ↓
         [평가 기준 항목 (스텝 폼)]
         ├── 1단계: 서면계약 이행 (배점: 20점)
         ├── 2단계: 대금지급 이행 (배점: 25점)
         ├── 3단계: 기술자료 보호 (배점: 15점)
         ├── ...
         └── 최종 결과 (점수 + 등급 + 개선사항)
```

### 3.3 M3 부당행위 탐지

**목적**: 하도급법 위반 징후를 실시간으로 모니터링하고 알림을 발생시킨다.

**주요 기능**:
- 거래 데이터 기반 위반 징후 탐지
- 탐지 규칙 관리 (부당한 하도급대금 결정, 부당감액, 부당반품 등)
- 알림 발생 및 이력 관리
- 위반 유형별 통계 대시보드
- 수동 스캔 기능

**사용자 스토리**:
1. 시스템이 거래 데이터를 주기적으로 스캔한다
2. 하도급법 위반 징후가 감지되면 알림을 발생시킨다
3. 담당자가 알림을 확인하고 조치를 취한다
4. 조치 결과를 기록하여 이력을 관리한다

**UI 흐름**:
```
[탐지 대시보드]
├── 알림 카운트 (위험/경고/정보)
├── 최근 알림 목록 (타임라인)
├── 위반 유형별 차트
└── [수동 스캔] 버튼

[알림 상세]
├── 탐지 내용
├── 관련 법령 조항
├── 근거 데이터
└── 조치 기록
```

### 3.4 M4 상생협력 매칭

**목적**: 원사업자와 수급사업자 간 상생협력 프로그램을 AI가 매칭한다.

**주요 기능**:
- 상생협력 프로그램 등록 및 관리
- AI 기반 매칭 추천 (기업 규모, 업종, 지역, 필요 역량)
- 매칭 신청 및 승인 프로세스
- 협력 이력 관리

**사용자 스토리**:
1. 원사업자가 상생협력 프로그램을 등록한다
2. 수급사업자가 매칭 추천을 요청한다
3. AI가 적합한 프로그램을 분석하여 추천한다
4. 수급사업자가 프로그램에 신청한다
5. 원사업자가 승인/반려 처리한다

**UI 흐름**:
```
[프로그램 목록] → [AI 추천 받기]
                    ↓
             [추천 결과 카드 목록]
             ├── 프로그램명
             ├── 원사업자 정보
             ├── 매칭 점수
             ├── 혜택 요약
             └── [신청하기] 버튼
```

### 3.5 M5 MOU 생성/관리

**목적**: 표준 MOU 템플릿 기반으로 문서를 생성하고 전자서명을 관리한다.

**주요 기능**:
- 표준 MOU 템플릿 관리
- 템플릿 변수 자동 채움 (기업 정보, 날짜 등)
- MOU 문서 생성 (PDF)
- 전자서명 워크플로우 (서명요청 → 서명완료)
- 문서 이력 관리

**사용자 스토리**:
1. 담당자가 MOU 템플릿을 선택한다
2. 필수 정보를 입력하면 AI가 MOU 초안을 생성한다
3. 관련 담당자에게 서명을 요청한다
4. 서명 완료 후 최종 MOU가 확정된다

**UI 흐름**:
```
[MOU 목록] → [새 MOU 생성]
               ├── 템플릿 선택
               ├── 정보 입력 (폼)
               ├── 미리보기
               └── [서명 요청] 버튼

[서명 페이지]
├── MOU 문서 뷰어
├── 서명 패드
└── [서명 완료] 버튼
```

### 3.6 M6 법령/정책 모니터링

**목적**: 하도급 관련 법령 개정 및 정부 지원사업을 자동으로 크롤링하여 알린다.

**주요 기능**:
- 법령 개정 자동 크롤링 (국가법령정보센터)
- 정부 지원사업 크롤링 (중소벤처기업부 등)
- 키워드 기반 구독 알림
- 변경 요약 AI 생성
- 관련 영향 분석

**사용자 스토리**:
1. 사용자가 관심 키워드를 구독한다
2. 시스템이 관련 법령 개정/지원사업을 자동 수집한다
3. AI가 변경 내용을 요약하고 영향을 분석한다
4. 사용자에게 알림을 발송한다

**UI 흐름**:
```
[모니터링 대시보드]
├── 최신 법령 개정 (타임라인)
├── 정부 지원사업 (카드 그리드)
├── 내 구독 키워드 관리
└── 알림 설정
```

---

## 4. API 설계 (RESTful)

모든 API는 `/api/v1` 접두사를 사용한다. 인증이 필요한 엔드포인트는 `Authorization: Bearer {token}` 헤더가 필요하다.

### 4.1 인증 (Auth)

| Method | Path | 설명 | 인증 |
|--------|------|------|------|
| POST | /auth/register | 회원가입 | - |
| POST | /auth/login | 로그인 (JWT 발급) | - |
| GET | /auth/me | 현재 사용자 정보 | O |
| POST | /auth/refresh | 토큰 갱신 | O |

**POST /auth/register**
```json
// Request
{ "email": "string", "password": "string", "name": "string", "company_name": "string" }
// Response 201
{ "access_token": "string", "user": { "id": "uuid", "email": "string", "name": "string", "role": "user" } }
```

**POST /auth/login**
```json
// Request
{ "email": "string", "password": "string" }
// Response 200
{ "access_token": "string", "user": { "id": "uuid", "email": "string", "name": "string", "role": "string" } }
```

### 4.2 M1 계약서 자동검토 (Contracts)

| Method | Path | 설명 | 인증 |
|--------|------|------|------|
| POST | /contracts/upload | 계약서 업로드 | O |
| GET | /contracts/ | 계약서 목록 | O |
| GET | /contracts/{id} | 계약서 상세 | O |
| POST | /contracts/{id}/review | AI 검토 실행 (SSE) | O |
| GET | /contracts/{id}/reviews | 검토 이력 | O |
| GET | /contracts/{id}/reviews/{rid} | 검토 상세 | O |
| PATCH | /contracts/{id}/reviews/{rid}/approve | 승인/반려 | O (company_admin+) |

**POST /contracts/{id}/review** (SSE 스트리밍 응답)
```
event: progress
data: {"stage": "analyzing", "percent": 10}

event: progress
data: {"stage": "matching_laws", "percent": 40}

event: progress
data: {"stage": "generating_report", "percent": 70}

event: result
data: {
  "compliance_score": 78,
  "summary": "전체적으로 양호하나 대금지급 조항에 주의 필요",
  "items": [
    {
      "id": "uuid",
      "clause": "제5조 (하도급대금의 결정)",
      "status": "warning",
      "finding": "하도급대금이 시장 평균 대비 20% 이상 낮게 책정됨",
      "law_reference": "하도급법 제4조",
      "recommendation": "시장 평균 단가를 반영하여 재산정 필요"
    }
  ]
}

event: done
data: {"review_id": "uuid"}
```

### 4.3 M2 이행평가 산출 (Evaluation)

| Method | Path | 설명 | 인증 |
|--------|------|------|------|
| POST | /evaluation/calculate | 평가 점수 산출 | O |
| GET | /evaluation/history | 평가 이력 | O |
| GET | /evaluation/{id} | 평가 상세 | O |
| GET | /evaluation/criteria | 평가 기준표 | O |

**POST /evaluation/calculate**
```json
// Request
{
  "criteria_scores": [
    { "criteria_id": "uuid", "score": 18, "evidence": "string" },
    { "criteria_id": "uuid", "score": 22, "evidence": "string" }
  ]
}
// Response 201
{
  "id": "uuid",
  "total_score": 82.5,
  "grade": "우수",
  "breakdown": [
    { "category": "서면계약 이행", "max_score": 20, "score": 18, "feedback": "..." }
  ]
}
```

### 4.4 M3 부당행위 탐지 (Detection)

| Method | Path | 설명 | 인증 |
|--------|------|------|------|
| GET | /detection/alerts | 알림 목록 | O |
| GET | /detection/alerts/{id} | 알림 상세 | O |
| PATCH | /detection/alerts/{id} | 알림 상태 업데이트 | O |
| POST | /detection/scan | 수동 스캔 실행 | O (company_admin+) |
| GET | /detection/rules | 탐지 규칙 목록 | O |

### 4.5 M4 상생협력 매칭 (Matching)

| Method | Path | 설명 | 인증 |
|--------|------|------|------|
| GET | /matching/programs | 프로그램 목록 | O |
| POST | /matching/programs | 프로그램 등록 | O (company_admin+) |
| POST | /matching/recommend | AI 매칭 추천 | O |
| GET | /matching/applications | 신청 목록 | O |
| POST | /matching/apply | 프로그램 신청 | O |
| PATCH | /matching/applications/{id} | 신청 승인/반려 | O (company_admin+) |

### 4.6 M5 MOU 관리 (MOU)

| Method | Path | 설명 | 인증 |
|--------|------|------|------|
| GET | /mou/templates | 템플릿 목록 | O |
| POST | /mou/generate | MOU 생성 | O |
| GET | /mou/ | MOU 목록 | O |
| GET | /mou/{id} | MOU 상세 | O |
| PATCH | /mou/{id}/sign | 전자서명 | O |

### 4.7 M6 법령/정책 모니터링 (Monitoring)

| Method | Path | 설명 | 인증 |
|--------|------|------|------|
| GET | /monitoring/laws | 법령 개정 피드 | O |
| GET | /monitoring/policies | 정책/지원사업 피드 | O |
| GET | /monitoring/alerts | 내 알림 | O |
| POST | /monitoring/subscribe | 구독 등록 | O |
| DELETE | /monitoring/subscribe/{id} | 구독 해제 | O |

### 4.8 RAG 프록시 (DoazRag 연동)

| Method | Path | 설명 | 인증 |
|--------|------|------|------|
| POST | /rag/query | RAG 질의 (SSE) | O |
| GET | /rag/library | 문서 목록 | O |

---

## 5. DB 스키마 설계

### 5.1 ERD 개요

```
users ──┐
        │ 1:N
companies ──── company_members
        │
        ├── contracts ──── contract_reviews ──── review_items
        │                                  └──── review_approvals
        │
        ├── evaluations ──── evaluation_scores
        │
        ├── detection_alerts
        │
        ├── cooperation_programs ──── match_applications
        │
        ├── mou_templates ──── mous ──── mou_signatures
        │
        ├── monitoring_subscriptions
        │
        └── notifications
            audit_logs
```

### 5.2 테이블 정의

#### Core 테이블

**users**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | 사용자 ID |
| email | VARCHAR(255) UNIQUE | 이메일 |
| name | VARCHAR(100) | 이름 |
| password_hash | VARCHAR(255) | 비밀번호 해시 |
| role | VARCHAR(20) | admin / company_admin / user |
| company_id | UUID (FK → companies) | 소속 기업 |
| is_active | BOOLEAN | 활성 여부 |
| created_at | TIMESTAMPTZ | 생성일시 |
| updated_at | TIMESTAMPTZ | 수정일시 |

**companies**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | 기업 ID |
| name | VARCHAR(200) | 기업명 |
| business_number | VARCHAR(20) UNIQUE | 사업자등록번호 |
| company_type | VARCHAR(20) | 원사업자 / 수급사업자 |
| industry | VARCHAR(100) | 업종 |
| region | VARCHAR(100) | 지역 |
| employee_count | INTEGER | 종업원 수 |
| created_at | TIMESTAMPTZ | 생성일시 |
| updated_at | TIMESTAMPTZ | 수정일시 |

**company_members**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| company_id | UUID (FK) | 기업 |
| user_id | UUID (FK) | 사용자 |
| role | VARCHAR(20) | 기업 내 역할 |
| joined_at | TIMESTAMPTZ | 가입일시 |

#### M1: 계약서 검토

**contracts**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| company_id | UUID (FK) | 소속 기업 |
| uploaded_by | UUID (FK → users) | 업로더 |
| title | VARCHAR(300) | 계약서 제목 |
| filename | VARCHAR(500) | 원본 파일명 |
| file_path | VARCHAR(1000) | 저장 경로 |
| file_size | BIGINT | 파일 크기 |
| rag_doc_id | VARCHAR(255) | DoazRag 문서 ID |
| status | VARCHAR(20) | draft / uploaded / reviewing / reviewed |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

**contract_reviews**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| contract_id | UUID (FK) | 대상 계약서 |
| reviewed_by | UUID (FK → users) | 검토 요청자 |
| compliance_score | REAL | 컴플라이언스 점수 (0~100) |
| summary | TEXT | AI 검토 요약 |
| law_doc_ids | TEXT[] | 대조한 법률 문서 IDs |
| status | VARCHAR(20) | pending / completed / approved / rejected |
| rag_review_id | VARCHAR(255) | DoazRag 리뷰 ID |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

**review_items**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| review_id | UUID (FK) | 소속 검토 |
| clause | TEXT | 계약 조항 텍스트 |
| status | VARCHAR(20) | compliant / violation / warning / not_applicable |
| finding | TEXT | AI 분석 결과 |
| law_reference | VARCHAR(255) | 관련 법령 조항 |
| recommendation | TEXT | 수정 권고사항 |
| sort_order | INTEGER | 정렬 순서 |

**review_approvals**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| review_id | UUID (FK) | 대상 검토 |
| approved_by | UUID (FK → users) | 승인자 |
| decision | VARCHAR(20) | approved / rejected |
| comment | TEXT | 코멘트 |
| decided_at | TIMESTAMPTZ | 결정일시 |

#### M2: 이행평가

**evaluation_criteria**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| category | VARCHAR(100) | 평가 분류 |
| name | VARCHAR(300) | 평가 항목명 |
| description | TEXT | 설명 |
| max_score | REAL | 배점 |
| sort_order | INTEGER | 정렬 순서 |

**evaluations**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| company_id | UUID (FK) | 대상 기업 |
| evaluated_by | UUID (FK → users) | 평가자 |
| total_score | REAL | 총점 |
| grade | VARCHAR(20) | 등급 |
| year | INTEGER | 평가 연도 |
| status | VARCHAR(20) | draft / completed |
| created_at | TIMESTAMPTZ | |

**evaluation_scores**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| evaluation_id | UUID (FK) | 소속 평가 |
| criteria_id | UUID (FK) | 평가 항목 |
| score | REAL | 획득 점수 |
| evidence | TEXT | 증빙 설명 |
| ai_feedback | TEXT | AI 피드백 |

#### M3: 부당행위 탐지

**detection_rules**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| name | VARCHAR(200) | 규칙명 |
| description | TEXT | 설명 |
| violation_type | VARCHAR(50) | 위반 유형 |
| law_reference | VARCHAR(255) | 관련 법령 |
| severity | VARCHAR(20) | high / medium / low |
| is_active | BOOLEAN | 활성 여부 |

**detection_alerts**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| company_id | UUID (FK) | 대상 기업 |
| rule_id | UUID (FK) | 적용 규칙 |
| severity | VARCHAR(20) | high / medium / low |
| title | VARCHAR(300) | 알림 제목 |
| description | TEXT | 알림 내용 |
| evidence_data | JSONB | 근거 데이터 |
| status | VARCHAR(20) | new / acknowledged / resolved / dismissed |
| resolved_by | UUID (FK → users) | 처리자 |
| resolved_at | TIMESTAMPTZ | 처리일시 |
| created_at | TIMESTAMPTZ | |

#### M4: 상생협력 매칭

**cooperation_programs**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| company_id | UUID (FK) | 등록 기업 (원사업자) |
| title | VARCHAR(300) | 프로그램명 |
| description | TEXT | 설명 |
| category | VARCHAR(100) | 분류 |
| requirements | JSONB | 참여 조건 |
| benefits | TEXT | 혜택 |
| max_participants | INTEGER | 최대 참여사 수 |
| deadline | DATE | 마감일 |
| status | VARCHAR(20) | open / closed / completed |
| created_at | TIMESTAMPTZ | |

**match_applications**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| program_id | UUID (FK) | 대상 프로그램 |
| applicant_company_id | UUID (FK) | 신청 기업 |
| applied_by | UUID (FK → users) | 신청자 |
| match_score | REAL | AI 매칭 점수 |
| status | VARCHAR(20) | pending / approved / rejected |
| created_at | TIMESTAMPTZ | |

#### M5: MOU

**mou_templates**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| name | VARCHAR(200) | 템플릿명 |
| description | TEXT | 설명 |
| content_template | TEXT | 템플릿 내용 (Mustache/Jinja) |
| variables | JSONB | 필수 변수 목록 |
| is_active | BOOLEAN | 활성 여부 |

**mous**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| template_id | UUID (FK) | 사용 템플릿 |
| created_by | UUID (FK → users) | 생성자 |
| title | VARCHAR(300) | MOU 제목 |
| content | TEXT | 생성된 MOU 내용 |
| variables_data | JSONB | 입력된 변수 값 |
| status | VARCHAR(20) | draft / pending_signature / signed / expired |
| signed_at | TIMESTAMPTZ | 서명 완료일 |
| expires_at | TIMESTAMPTZ | 만료일 |
| created_at | TIMESTAMPTZ | |

**mou_signatures**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| mou_id | UUID (FK) | 대상 MOU |
| signer_id | UUID (FK → users) | 서명자 |
| signer_role | VARCHAR(100) | 서명 역할 |
| signature_data | TEXT | 서명 데이터 (Base64) |
| signed_at | TIMESTAMPTZ | 서명일시 |
| ip_address | VARCHAR(45) | 서명 IP |

#### M6: 법령/정책 모니터링

**law_updates**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| title | VARCHAR(500) | 법령명 |
| law_name | VARCHAR(300) | 관련 법률 |
| change_type | VARCHAR(50) | 제정 / 개정 / 폐지 |
| summary | TEXT | AI 요약 |
| source_url | VARCHAR(1000) | 원문 URL |
| published_at | DATE | 게시일 |
| created_at | TIMESTAMPTZ | |

**policy_updates**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| title | VARCHAR(500) | 정책/사업명 |
| organization | VARCHAR(200) | 주관기관 |
| category | VARCHAR(100) | 분류 |
| summary | TEXT | AI 요약 |
| source_url | VARCHAR(1000) | 원문 URL |
| deadline | DATE | 마감일 |
| published_at | DATE | 게시일 |
| created_at | TIMESTAMPTZ | |

**monitoring_subscriptions**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| user_id | UUID (FK) | 구독자 |
| keyword | VARCHAR(200) | 구독 키워드 |
| category | VARCHAR(50) | law / policy / all |
| is_active | BOOLEAN | 활성 여부 |
| created_at | TIMESTAMPTZ | |

#### Shared 테이블

**notifications**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| user_id | UUID (FK) | 수신자 |
| type | VARCHAR(50) | 알림 유형 |
| title | VARCHAR(300) | 제목 |
| message | TEXT | 내용 |
| link | VARCHAR(500) | 연결 URL |
| is_read | BOOLEAN | 읽음 여부 |
| created_at | TIMESTAMPTZ | |

**audit_logs**
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| user_id | UUID (FK) | 행위자 |
| action | VARCHAR(100) | 행위 |
| resource_type | VARCHAR(50) | 대상 리소스 유형 |
| resource_id | UUID | 대상 리소스 ID |
| details | JSONB | 상세 정보 |
| ip_address | VARCHAR(45) | IP |
| created_at | TIMESTAMPTZ | |

---

## 6. 프론트엔드 페이지 구조

### 6.1 라우트 맵

```
/                           → 랜딩 (비로그인: 소개, 로그인: 대시보드 리다이렉트)
/login                      → 로그인
/register                   → 회원가입

/dashboard                  → 대시보드 (통계 개요)

/contracts                  → M1: 계약서 목록
/contracts/upload           → M1: 계약서 업로드
/contracts/[id]             → M1: 계약서 상세
/contracts/[id]/review      → M1: AI 검토 결과

/evaluation                 → M2: 이행평가 목록
/evaluation/new             → M2: 새 평가 시작
/evaluation/[id]            → M2: 평가 결과 상세

/detection                  → M3: 부당행위 탐지 대시보드
/detection/[id]             → M3: 알림 상세

/matching                   → M4: 상생협력 프로그램 목록
/matching/recommend         → M4: AI 추천
/matching/[id]              → M4: 프로그램 상세

/mou                        → M5: MOU 목록
/mou/new                    → M5: MOU 생성
/mou/[id]                   → M5: MOU 상세/서명

/monitoring                 → M6: 법령/정책 모니터링 피드

/settings                   → 사용자 설정
/settings/company           → 기업 설정 (company_admin)
/admin                      → 관리자 대시보드 (admin)
```

### 6.2 공통 레이아웃

- **AuthLayout** `(auth)`: 중앙 정렬 카드, 로고 + 폼
- **DashboardLayout** `(dashboard)`: 좌측 사이드바 + 상단 헤더 + 메인 콘텐츠
  - 사이드바: 네비게이션 (6개 모듈 + 설정)
  - 헤더: 검색, 알림 뱃지, 사용자 메뉴
  - 모바일: 사이드바 오버레이 (햄버거 토글)

---

## 7. 인증/인가 (JWT + RBAC)

### 7.1 인증 흐름

```
1. 사용자 → POST /auth/login (email, password)
2. 서버 → 비밀번호 검증 → JWT 토큰 발급 (HS256)
3. 클라이언트 → localStorage에 토큰 저장
4. 이후 요청 → Authorization: Bearer {token} 헤더 포함
5. 서버 → JWT 검증 → 사용자 정보 추출 → 요청 처리
```

### 7.2 JWT 페이로드

```json
{
  "sub": "user-uuid",
  "email": "user@company.com",
  "role": "company_admin",
  "company_id": "company-uuid",
  "iat": 1711234567,
  "exp": 1711320967
}
```

### 7.3 RBAC 권한 매트릭스

| 리소스 | user | company_admin | admin |
|--------|------|---------------|-------|
| 자기 데이터 CRUD | O | O | O |
| 기업 데이터 조회 | 소속 기업만 | 소속 기업 | 전체 |
| 계약서 업로드 | O | O | O |
| AI 검토 실행 | O | O | O |
| 검토 승인/반려 | X | O | O |
| 이행평가 실행 | O | O | O |
| 탐지 규칙 관리 | X | X | O |
| 프로그램 등록 | X | O | O |
| MOU 템플릿 관리 | X | X | O |
| 시스템 설정 | X | X | O |

---

## 8. DoazRag 어댑터 설계

### 8.1 어댑터 구조

```python
class RAGAdapter:
    """DoazRag API 연동 어댑터"""

    # 인증
    async def authenticate() -> str       # JWT 토큰 획득 (캐싱)

    # RAG 질의
    async def query(                      # SSE 스트림 반환
        query: str,
        doc_ids: list[str] | None,
        response_mode: str = "normal"
    ) -> AsyncGenerator[RAGEvent]

    # 법률 검토
    async def review(                     # SSE 스트림 반환
        target_doc_id: str,
        law_doc_ids: list[str],
        review_depth: str = "standard"
    ) -> AsyncGenerator[ReviewEvent]

    # 문서 업로드
    async def upload(                     # SSE 스트림 반환
        file: UploadFile,
        doc_type: str = "contract"
    ) -> AsyncGenerator[UploadEvent]

    # 라이브러리
    async def get_library(                # JSON 응답
        page: int, limit: int,
        search: str | None
    ) -> LibraryResponse
```

### 8.2 이벤트 포맷 변환

| DoazRag 이벤트 | SubcontractAI 내부 포맷 |
|----------------|------------------------|
| `progress` | `{"type": "progress", "stage": str, "percent": int}` |
| `token` | `{"type": "token", "content": str}` |
| `sources` | `{"type": "sources", "items": [...]}` |
| `confidence` | `{"type": "confidence", "level": str, "score": float}` |
| `result` | `{"type": "result", "data": {...}}` |
| `done` | `{"type": "done", "id": str}` |

### 8.3 에러 처리

- DoazRag 연결 실패 → 재시도 (최대 3회, 지수 백오프)
- 토큰 만료 → 자동 재인증
- Rate Limit (429) → 큐잉 후 재시도
- 5xx 에러 → 사용자에게 서비스 일시 불가 알림

---

## 9. 스프린트 계획

### Sprint 0: 프로젝트 초기화 (현재)
- Git 저장소 초기화
- 개발 명세서 작성
- 백엔드/프론트엔드 스캐폴딩
- Docker Compose 설정
- CI/CD 기초

### Sprint 1: 인증 + M1 계약서 자동검토
- 회원가입/로그인 (JWT)
- 기업 등록 및 관리
- 계약서 업로드 + DoazRag 연동
- AI 계약서 검토 (SSE 스트리밍)
- 검토 결과 대시보드
- 법무팀 승인 워크플로우

### Sprint 2: M2 이행평가 + M3 부당행위 탐지
- 이행평가 기준표 (별표 1) 데이터 입력
- 자가진단 폼 + 점수 산출 엔진
- 부당행위 탐지 규칙 엔진
- 알림 시스템 기초
- 대시보드 통계

### Sprint 3: M4 상생협력 매칭 + M5 MOU
- 상생협력 프로그램 CRUD
- AI 매칭 추천 알고리즘
- MOU 템플릿 관리
- MOU 생성 + PDF 출력
- 전자서명 기초

### Sprint 4: M6 법령 모니터링 + 알림 통합
- 법령 크롤러 (국가법령정보센터)
- 정책/지원사업 크롤러
- AI 요약 생성
- 구독 알림 시스템
- 통합 알림 센터

### Sprint 5: 관리자 + 분석
- 관리자 대시보드
- 사용 통계 및 분석
- 감사 로그
- 기업별 리포트 생성

### Sprint 6: 품질 + 배포
- 통합 테스트
- 성능 최적화
- 보안 감사
- 프로덕션 배포 (Vercel + Railway)
- 사용자 매뉴얼
