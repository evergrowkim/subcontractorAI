export interface User {
  id: string;
  email: string;
  name: string;
  role: "admin" | "company_admin" | "user";
  company_id: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Company {
  id: string;
  name: string;
  business_number: string;
  company_type: "원사업자" | "수급사업자";
  industry: string | null;
  region: string | null;
  employee_count: number | null;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface ContractReviewItem {
  id: string;
  clause: string;
  status: "compliant" | "violation" | "warning" | "not_applicable";
  finding: string;
  law_reference: string;
  recommendation: string;
}

export interface ContractReview {
  id: string;
  contract_id: string;
  compliance_score: number;
  summary: string;
  items: ContractReviewItem[];
  status: "pending" | "completed" | "approved" | "rejected";
  created_at: string;
}
