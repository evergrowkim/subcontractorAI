"use client";

import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function DetectionPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">부당행위 탐지</h1>
          <p className="text-gray-500 mt-1">하도급법 위반 징후를 실시간으로 모니터링합니다</p>
        </div>
        <Button>수동 스캔</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>탐지 알림</CardTitle>
        </CardHeader>
        <p className="text-sm text-gray-500">현재 탐지된 알림이 없습니다.</p>
      </Card>
    </div>
  );
}
