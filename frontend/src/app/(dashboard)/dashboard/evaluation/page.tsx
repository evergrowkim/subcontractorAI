"use client";

import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function EvaluationPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">이행평가 산출</h1>
          <p className="text-gray-500 mt-1">공정거래협약 이행평가 점수를 자동으로 계산합니다</p>
        </div>
        <Button>새 평가 시작</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>평가 이력</CardTitle>
        </CardHeader>
        <p className="text-sm text-gray-500">아직 이행평가 이력이 없습니다.</p>
      </Card>
    </div>
  );
}
