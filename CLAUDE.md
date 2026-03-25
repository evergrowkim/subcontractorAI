# SubcontractAI — 하도급 AI 플랫폼

## 프로젝트 개요
하도급거래 공정화를 위한 AI 기반 법률 컴플라이언스 플랫폼.
계약서 자동 검토, 이행평가 산출, 상생협력 매칭 등 6개 핵심 모듈.

## 연관 프로젝트 (RAG 엔진)
- **DoazRag**: 법률 RAG 엔진 (별도 레포)
  - 로컬 코드: `~/Projects/DoazRag`
  - 프로덕션 API: `https://doazrag-production.up.railway.app`
  - 로컬 API: `http://localhost:8000`
  - 주요 엔드포인트:
    - `POST /chat/query` — SSE 스트리밍 RAG 질의 (법률/일반 문서)
    - `POST /review/execute` — 법률검토 엔진 (계약서 vs 법률 대조)
    - `POST /upload` — 문서 업로드 (PDF, Excel, CSV)
    - `GET /library/` — 문서 목록 조회
  - 인증: JWT Bearer Token (`POST /auth/login`)
  - CORS: SubcontractAI 도메인을 DoazRag의 `ALLOWED_ORIGINS`에 추가 필요
  - DB: PostgreSQL (Railway) + Qdrant Cloud (벡터)
  - 지원 문서: 법률(46개 하도급 관련), PDF, Excel, CSV

## 기술 스택
- **Frontend**: Next.js 14 (App Router) + Tailwind CSS 3.4 + Zustand + Framer Motion
- **Backend**: FastAPI + SQLAlchemy + Alembic (마이그레이션)
- **Database**: PostgreSQL 15 (자체 DB, DoazRag DB와 별도)
- **AI**: Claude Sonnet 4 (Anthropic API) — 계약서 분석, 리스크 판단
- **RAG**: DoazRag API 호출 (법률 검색, 조문 조회)

## 6대 핵심 모듈
1. **M1 계약서 자동검토**: 계약서 업로드 → AI 조항별 리스크 분석 → 법무팀 승인 워크플로우
2. **M2 이행평가 산출**: 공정거래협약 이행평가 점수 자동 계산 (Rule-as-Code)
3. **M3 부당행위 탐지**: 실시간 하도급법 위반 징후 모니터링 + 알림
4. **M4 상생협력 매칭**: 원사업자-수급사업자 협력 프로그램 매칭
5. **M5 MOU 생성/관리**: 표준 MOU 템플릿 기반 문서 생성 + 전자서명
6. **M6 법령/정책 모니터링**: 관련 법령 개정, 정부 지원사업 크롤링

## 개발 명세서
→ `/docs/spec.md` 참조 (전체 상세 명세, 와이어프레임, API 설계)

## RAG 엔진 연동 주의사항
- DoazRag의 현재 API 포맷과 SubcontractAI 명세서의 API 포맷이 다름
- 권장: SubcontractAI 백엔드에 **RAG 어댑터 레이어** 구현
  - DoazRag `/chat/query` SSE → SubcontractAI 내부 포맷 변환
  - DoazRag `/review/execute` → 계약서 분석 결과 구조화
- DoazRag에 `/api/v1/rag/*` 래퍼 추가는 선택사항 (어댑터만으로 충분)

## 배포 구조
```
[Vercel] SubcontractAI Frontend (Next.js)
    │
    ▼
[Railway 서비스 1] SubcontractAI Backend (FastAPI)
    │
    ├── PostgreSQL (자체 DB)
    │
    └── HTTP API ──→ [Railway 서비스 2] DoazRag Backend (기존)
                          │
                          ├── Qdrant Cloud (벡터 DB)
                          └── PostgreSQL (법률 문서 DB)
```

## 로컬 개발 시작
```bash
cd ~/Projects/SubcontractAI

# 1. 백엔드 설정
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # RAG_ENGINE_URL=http://localhost:8000 설정

# 2. DoazRag 백엔드도 함께 실행 필요
cd ~/Projects/DoazRag && cd backend && uvicorn app:app --port 8000

# 3. 프론트엔드 설정
cd ~/Projects/SubcontractAI/frontend
npm install && npm run dev  # → localhost:3000

# 4. SubcontractAI 백엔드 실행
cd ~/Projects/SubcontractAI/backend
uvicorn app:app --port 8001  # DoazRag과 포트 분리
```

## 현재 스프린트
아직 시작 전 — Sprint 0에서 프로젝트 초기화 예정
```
