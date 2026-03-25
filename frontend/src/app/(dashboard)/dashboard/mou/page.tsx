"use client";

import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function MouPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">MOU 관리</h1>
          <p className="text-gray-500 mt-1">표준 MOU를 생성하고 전자서명을 관리합니다</p>
        </div>
        <Button>새 MOU 생성</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>MOU 목록</CardTitle>
        </CardHeader>
        <p className="text-sm text-gray-500">아직 생성된 MOU가 없습니다.</p>
      </Card>
    </div>
  );
}
