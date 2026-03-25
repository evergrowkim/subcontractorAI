"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthStore } from "@/stores/auth-store";

export default function Home() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary-900 via-navy-900 to-primary-950">
      <div className="text-center space-y-6 px-4">
        <h1 className="text-5xl font-bold text-white tracking-tight">
          SubcontractAI
        </h1>
        <p className="text-xl text-primary-200 max-w-lg mx-auto">
          하도급거래 공정화를 위한 AI 기반 법률 컴플라이언스 플랫폼
        </p>
        <div className="flex gap-4 justify-center mt-8">
          <a
            href="/login"
            className="px-8 py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors"
          >
            로그인
          </a>
          <a
            href="/register"
            className="px-8 py-3 bg-white/10 text-white rounded-lg font-medium hover:bg-white/20 transition-colors border border-white/20"
          >
            회원가입
          </a>
        </div>
      </div>

      <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl px-4">
        {[
          { title: "계약서 자동검토", desc: "AI가 하도급법 기반으로 계약 조항을 분석합니다" },
          { title: "이행평가 산출", desc: "공정거래협약 이행평가 점수를 자동 계산합니다" },
          { title: "부당행위 탐지", desc: "하도급법 위반 징후를 실시간 모니터링합니다" },
          { title: "상생협력 매칭", desc: "원·수급사업자 협력 프로그램을 AI가 매칭합니다" },
          { title: "MOU 생성/관리", desc: "표준 MOU를 자동 생성하고 전자서명을 관리합니다" },
          { title: "법령/정책 모니터링", desc: "관련 법령 개정과 지원사업을 자동 수집합니다" },
        ].map((item) => (
          <div
            key={item.title}
            className="p-6 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10"
          >
            <h3 className="text-lg font-semibold text-white mb-2">
              {item.title}
            </h3>
            <p className="text-sm text-primary-200">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
