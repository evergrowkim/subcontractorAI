"use client";

import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function ContractsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">계약서 자동검토</h1>
          <p className="text-gray-500 mt-1">계약서를 업로드하고 AI로 법률 리스크를 분석합니다</p>
        </div>
        <Button>계약서 업로드</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>계약서 목록</CardTitle>
        </CardHeader>
        <p className="text-sm text-gray-500">아직 업로드된 계약서가 없습니다. 계약서를 업로드하여 AI 검토를 시작하세요.</p>
      </Card>
    </div>
  );
}
