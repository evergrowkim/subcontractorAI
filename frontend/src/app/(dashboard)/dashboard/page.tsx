"use client";

import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { useAuthStore } from "@/stores/auth-store";

const stats = [
  { label: "검토 완료 계약서", value: "0", change: "-" },
  { label: "이행평가 점수", value: "-", change: "-" },
  { label: "탐지된 알림", value: "0", change: "-" },
  { label: "활성 MOU", value: "0", change: "-" },
];

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          안녕하세요, {user?.name}님
        </h1>
        <p className="text-gray-500 mt-1">하도급 AI 플랫폼 대시보드입니다</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
            <p className="text-xs text-gray-400 mt-1">{stat.change}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>최근 계약서 검토</CardTitle>
          </CardHeader>
          <p className="text-sm text-gray-500">아직 검토된 계약서가 없습니다.</p>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>최근 알림</CardTitle>
          </CardHeader>
          <p className="text-sm text-gray-500">새로운 알림이 없습니다.</p>
        </Card>
      </div>
    </div>
  );
}
