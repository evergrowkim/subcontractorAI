export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001/api/v1";

export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "SubcontractAI";

export const NAV_ITEMS = [
  { name: "대시보드", href: "/dashboard", icon: "home" },
  { name: "계약서 검토", href: "/dashboard/contracts", icon: "document" },
  { name: "이행평가", href: "/dashboard/evaluation", icon: "chart" },
  { name: "부당행위 탐지", href: "/dashboard/detection", icon: "alert" },
  { name: "상생협력 매칭", href: "/dashboard/matching", icon: "handshake" },
  { name: "MOU 관리", href: "/dashboard/mou", icon: "file" },
  { name: "법령 모니터링", href: "/dashboard/monitoring", icon: "eye" },
] as const;
