"use client";

import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function MatchingPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">상생협력 매칭</h1>
          <p className="text-gray-500 mt-1">원사업자와 수급사업자 간 협력 프로그램을 AI가 매칭합니다</p>
        </div>
        <Button>AI 추천 받기</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>협력 프로그램</CardTitle>
        </CardHeader>
        <p className="text-sm text-gray-500">현재 등록된 프로그램이 없습니다.</p>
      </Card>
    </div>
  );
}
