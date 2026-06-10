"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Car, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useUser } from "@/hooks/useUser";
import { DEPARTMENTS } from "@/lib/constants";

export default function LoginPage() {
  const router = useRouter();
  const { login, loadFromStorage } = useUser();
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; department?: string }>({});

  // 이미 로그인된 경우 홈으로
  useEffect(() => {
    if (loadFromStorage()) router.replace("/home");
  }, []);

  function validate() {
    const e: typeof errors = {};
    if (name.trim().length < 2) e.name = "이름은 2자 이상 입력해주세요";
    if (!department) e.department = "학과를 선택해주세요";
    return e;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setLoading(true);
    await login(name.trim(), department);
    router.push("/home");
  }

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-white px-4">
      <div className="w-full max-w-[390px]">
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-blue-200">
            <Car className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">SNUV</h1>
          <p className="text-gray-500 text-sm mt-1">서울대 택시 동승 매칭</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl shadow-gray-100 border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-5">시작하기</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">이름</label>
              <input
                type="text"
                placeholder="홍길동"
                value={name}
                onChange={(e) => { setName(e.target.value); setErrors((v) => ({ ...v, name: undefined })); }}
                className={`w-full h-12 px-4 rounded-xl border text-gray-900 placeholder-gray-400 text-sm outline-none transition-all
                  ${errors.name ? "border-red-400 focus-visible:ring-2 focus-visible:ring-red-400" : "border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500"}`}
              />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">학과</label>
              <select
                value={department}
                onChange={(e) => { setDepartment(e.target.value); setErrors((v) => ({ ...v, department: undefined })); }}
                className={`w-full h-12 px-4 rounded-xl border text-sm outline-none transition-all bg-white appearance-none
                  ${!department ? "text-gray-400" : "text-gray-900"}
                  ${errors.department ? "border-red-400 focus-visible:ring-2 focus-visible:ring-red-400" : "border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500"}`}
              >
                <option value="" disabled>학과 선택</option>
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              {errors.department && <p className="text-xs text-red-500 mt-1">{errors.department}</p>}
            </div>

            <Button type="submit" loading={loading} fullWidth className="mt-2 h-13 rounded-xl">
              시작하기 <ChevronRight className="w-4 h-4" />
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">서울대학교 재학생만 이용 가능합니다</p>
      </div>
    </div>
  );
}
