export interface TokenResponse {
  access_token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    company_id: string | null;
    is_active: boolean;
    created_at: string;
  };
}

export interface ErrorResponse {
  detail: string;
  code?: string;
}

export interface SSEProgressEvent {
  stage: string;
  percent: number;
}

export interface SSETokenEvent {
  content: string;
}

export interface SSEResultEvent {
  compliance_score: number;
  summary: string;
  items: Array<{
    id: string;
    clause: string;
    status: string;
    finding: string;
    law_reference: string;
    recommendation: string;
  }>;
}
