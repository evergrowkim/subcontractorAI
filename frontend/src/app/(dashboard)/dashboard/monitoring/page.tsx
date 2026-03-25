"use client";

import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function MonitoringPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">법령/정책 모니터링</h1>
          <p className="text-gray-500 mt-1">관련 법령 개정과 정부 지원사업을 자동으로 수집합니다</p>
        </div>
        <Button variant="outline">구독 관리</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>최신 법령 개정</CardTitle>
          </CardHeader>
          <p className="text-sm text-gray-500">수집된 법령 개정 정보가 없습니다.</p>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>정부 지원사업</CardTitle>
          </CardHeader>
          <p className="text-sm text-gray-500">수집된 지원사업 정보가 없습니다.</p>
        </Card>
      </div>
    </div>
  );
}
