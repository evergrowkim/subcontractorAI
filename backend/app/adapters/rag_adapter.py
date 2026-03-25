"""
DoazRag RAG 엔진 어댑터.

DoazRag API와 SubcontractAI 간의 인증, SSE 스트림 소비, 포맷 변환을 담당한다.

DoazRag SSE 이벤트 포맷:
  - /chat/query: progress → query_type → sources → token* → usage → confidence → done
  - /review/execute: progress → token* → result → done
  - /upload: status* → complete
"""

from __future__ import annotations

import json
from dataclasses import dataclass
from typing import Any, AsyncGenerator

import httpx
from httpx_sse import aconnect_sse
from loguru import logger

from app.config import get_settings


@dataclass
class RAGEvent:
    type: str  # progress, token, sources, confidence, result, done, error
    data: dict[str, Any]


class RAGAdapter:
    """DoazRag API 연동 어댑터"""

    def __init__(self) -> None:
        self._settings = get_settings()
        self._token: str | None = None
        self._client = httpx.AsyncClient(
            base_url=self._settings.RAG_ENGINE_URL,
            timeout=httpx.Timeout(30.0, read=120.0),
        )

    @property
    def base_url(self) -> str:
        return self._settings.RAG_ENGINE_URL

    async def _ensure_auth(self) -> str:
        """DoazRag JWT 토큰 획득 (캐싱). 만료 시 자동 갱신."""
        if self._token:
            return self._token

        if not self._settings.RAG_SERVICE_EMAIL:
            raise RuntimeError("RAG_SERVICE_EMAIL이 설정되지 않았습니다")

        response = await self._client.post(
            "/auth/login",
            json={
                "email": self._settings.RAG_SERVICE_EMAIL,
                "password": self._settings.RAG_SERVICE_PASSWORD,
            },
        )
        response.raise_for_status()
        data = response.json()
        self._token = data["access_token"]
        logger.info("DoazRag 인증 성공")
        return self._token

    def _auth_headers(self, token: str) -> dict[str, str]:
        return {"Authorization": f"Bearer {token}"}

    async def query(
        self,
        query: str,
        doc_ids: list[str] | None = None,
        response_mode: str = "normal",
        thread_id: str | None = None,
    ) -> AsyncGenerator[RAGEvent, None]:
        """DoazRag /chat/query SSE 스트림을 소비하고 내부 이벤트로 변환."""
        token = await self._ensure_auth()
        body = {
            "query": query,
            "response_mode": response_mode,
        }
        if doc_ids:
            body["doc_ids"] = doc_ids
        if thread_id:
            body["thread_id"] = thread_id

        async with aconnect_sse(
            self._client,
            "POST",
            "/chat/query",
            json=body,
            headers=self._auth_headers(token),
        ) as event_source:
            async for sse in event_source.aiter_sse():
                try:
                    data = json.loads(sse.data) if sse.data else {}
                    yield RAGEvent(type=sse.event or "message", data=data)
                except json.JSONDecodeError:
                    logger.warning(f"SSE JSON 파싱 실패: {sse.data}")

    async def review(
        self,
        target_doc_id: str,
        law_doc_ids: list[str],
        review_depth: str = "standard",
    ) -> AsyncGenerator[RAGEvent, None]:
        """DoazRag /review/execute SSE 스트림을 소비하고 내부 이벤트로 변환."""
        token = await self._ensure_auth()
        body = {
            "target_doc_id": target_doc_id,
            "law_doc_ids": law_doc_ids,
            "review_depth": review_depth,
        }

        async with aconnect_sse(
            self._client,
            "POST",
            "/review/execute",
            json=body,
            headers=self._auth_headers(token),
        ) as event_source:
            async for sse in event_source.aiter_sse():
                try:
                    data = json.loads(sse.data) if sse.data else {}
                    yield RAGEvent(type=sse.event or "message", data=data)
                except json.JSONDecodeError:
                    logger.warning(f"SSE JSON 파싱 실패: {sse.data}")

    async def get_library(
        self,
        page: int = 1,
        limit: int = 20,
        search: str | None = None,
    ) -> dict[str, Any]:
        """DoazRag /library/ JSON 응답 반환."""
        token = await self._ensure_auth()
        params: dict[str, Any] = {"page": page, "limit": limit}
        if search:
            params["search"] = search

        response = await self._client.get(
            "/library/",
            params=params,
            headers=self._auth_headers(token),
        )
        response.raise_for_status()
        return response.json()

    async def close(self) -> None:
        await self._client.aclose()


# 싱글톤 인스턴스
_adapter: RAGAdapter | None = None


def get_rag_adapter() -> RAGAdapter:
    global _adapter
    if _adapter is None:
        _adapter = RAGAdapter()
    return _adapter
