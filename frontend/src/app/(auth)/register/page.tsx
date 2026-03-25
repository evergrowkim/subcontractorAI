"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuthStore } from "@/stores/auth-store";
import { register as registerApi } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();
  const loginStore = useAuthStore((s) => s.login);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await registerApi({
        email,
        password,
        name,
        company_name: companyName || undefined,
      });
      loginStore(res.access_token, {
        id: res.user.id,
        email: res.user.email,
        name: res.user.name,
        role: res.user.role as "admin" | "company_admin" | "user",
        company_id: res.user.company_id,
      });
      router.push("/dashboard");
    } catch {
      setError("회원가입에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <h2 className="text-2xl font-bold text-gray-900 text-center">회원가입</h2>

      {error && (
        <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>
      )}

      <Input
        label="이름"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="홍길동"
        required
      />

      <Input
        label="이메일"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="name@company.com"
        required
      />

      <Input
        label="비밀번호"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="8자 이상 입력하세요"
        minLength={8}
        required
      />

      <Input
        label="기업명 (선택)"
        value={companyName}
        onChange={(e) => setCompanyName(e.target.value)}
        placeholder="(주) 기업명"
      />

      <Button type="submit" className="w-full" loading={loading}>
        회원가입
      </Button>

      <p className="text-center text-sm text-gray-500">
        이미 계정이 있으신가요?{" "}
        <Link href="/login" className="text-primary-600 hover:text-primary-700 font-medium">
          로그인
        </Link>
      </p>
    </form>
  );
}
