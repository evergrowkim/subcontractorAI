# DoazRag API Reference (SubcontractAI 연동용)

## 인증
모든 API는 JWT Bearer Token 인증 필요.

```bash
# 로그인
POST /auth/login
Content-Type: application/json
{"email": "admin@doaz.com", "password": "doaz1234"}

# 응답
{"access_token": "eyJ...", "user": {"id": "...", "email": "...", "role": "admin"}}

# 이후 요청 헤더
Authorization: Bearer eyJ...
```

## 핵심 엔드포인트

### 1. RAG 질의 (SSE 스트리밍)
```
POST /chat/query
Content-Type: application/json
Authorization: Bearer {token}

{
  "query": "하도급대금 결정 기준은?",
  "thread_id": "unique-thread-id",
  "doc_ids": ["doc-uuid-1", "doc-uuid-2"],  // 선택: 특정 문서 범위 지정
  "response_mode": "normal"  // "concise" | "normal" | "detailed"
}
```

**SSE 이벤트 포맷:**
```
event: progress
data: {"stage": "classifying", "percent": 10}

event: query_type
data: {"query_type": "MULTI_HOP"}

event: progress
data: {"stage": "searching", "percent": 30}

event: sources
data: {"sources": [
  {"filename": "하도급법.pdf", "page_number": 11, "content_preview": "...", "score": 0.85, "doc_id": "..."}
]}

event: progress
data: {"stage": "generating", "percent": 60}

event: token
data: {"content": "하도급"}

event: token
data: {"content": "대금 결정은..."}

event: usage
data: {"input_tokens": 5000, "output_tokens": 500}

event: confidence
data: {"level": "HIGH", "score": 0.92}

event: done
data: {"thread_id": "...", "doc_ids": []}
```

### 2. 법률검토 (계약서 대조)
```
POST /review/execute
Content-Type: application/json
Authorization: Bearer {token}

{
  "target_doc_id": "contract-doc-uuid",
  "law_doc_ids": ["law-doc-uuid-1", "law-doc-uuid-2"],
  "review_type": "compliance"
}
```

**SSE 응답**: 토큰 스트리밍 (검토 결과 마크다운)

### 3. 문서 업로드
```
POST /upload
Content-Type: multipart/form-data
Authorization: Bearer {token}

file: (binary)
doc_type: "general"  // "law" | "contract" | "manual" | "general"
category_id: "uuid"  // 선택
```

**SSE 이벤트:** `status` → `step` (parsing → indexing) → `completed`

### 4. 라이브러리 조회
```
GET /library/?page=1&limit=20&search=하도급&category_id=uuid
Authorization: Bearer {token}
```

**응답:**
```json
{
  "items": [
    {
      "id": "uuid",
      "doc_id": "uuid",
      "filename": "하도급법.pdf",
      "law_name": "하도급거래 공정화에 관한 법률",
      "doc_type": "법률",
      "chunk_count": 89,
      "category_name": "하도급 관련 법률"
    }
  ],
  "total": 46,
  "page": 1,
  "limit": 20
}
```

### 5. 관리자 업로드 (공개 문서)
```
POST /admin/upload
Content-Type: multipart/form-data
Authorization: Bearer {admin_token}

file: (binary)
category_id: "uuid"
doc_type: "contract"  // 선택
```

## 프로덕션 URL
- API: `https://doazrag-production.up.railway.app`
- 프론트엔드: `https://frontend-doaz.vercel.app`

## 로컬 개발 URL
- API: `http://localhost:8000`
- 프론트엔드: `http://localhost:5173`

## CORS
SubcontractAI 도메인을 DoazRag의 CORS 허용 목록에 추가해야 함.
현재 허용: `http://localhost:5173`, `http://localhost:3000`, `https://frontend-doaz.vercel.app`
→ SubcontractAI 프로덕션 URL 추가 필요 (`backend/app.py`의 `_ALWAYS_ALLOWED` 리스트)

## 현재 지원 문서 (프로덕션)
- 안전 주요 법령 및 고시: 19개
- 하도급 관련 법률: 24개 (별표 1 점수배분기준 포함)
- 지원 파일 형식: PDF, XLSX, XLS, CSV
```
