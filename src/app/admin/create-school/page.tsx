// Design Ref: §5.3 — Admin school creation (invite code issuing)

"use client";

import { useState } from "react";
import Link from "next/link";
import { School, Ticket, Copy, Check, ArrowLeft, Sparkles } from "lucide-react";
import { createSchool } from "@/lib/api/profiles";
import { useAuth } from "@/components/providers/AuthProvider";

export default function CreateSchoolPage() {
  const { user } = useAuth();

  const [name, setName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { school, inviteCode: code } = await createSchool(name.trim());
      setSchoolName(school.name);
      setInviteCode(code);
    } catch (err: unknown) {
      console.error("School creation error:", err);
      const msg =
        err && typeof err === "object" && "message" in err
          ? (err as { message: string }).message
          : "";
      if (msg.includes("duplicate key")) {
        setError("초대코드가 중복되었습니다. 다시 시도해 주세요");
      } else {
        setError(msg || "학교 생성에 실패했습니다");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("복사에 실패했습니다. 코드를 직접 적어두세요");
    }
  };

  const inputClass =
    "w-full bg-[#131b2e] border border-white/5 rounded-2xl py-3.5 pl-11 pr-4 text-sm text-[#dae2fd] placeholder:text-slate-600 focus:outline-none focus:border-[#4be277]/50 focus:shadow-[0_0_0_3px_rgba(75,226,119,0.1)] transition-all";

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#0b1326]">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-gradient-to-br from-[#4be277] to-[#22c55e] rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg shadow-[#4be277]/20">
            <School className="w-8 h-8 text-[#0b1326]" />
          </div>
          <h1 className="text-3xl font-extrabold text-white font-[Manrope] tracking-tight">
            학교 만들기
          </h1>
          <p className="text-slate-400 text-sm mt-2 tracking-wide">
            {inviteCode
              ? "초대코드가 발급되었습니다"
              : "학교를 만들고 학생 초대코드를 받으세요"}
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 p-3 bg-[#93000a]/20 border border-[#ffb4ab]/20 rounded-2xl text-[#ffb4ab] text-sm text-center">
            {error}
          </div>
        )}

        {inviteCode ? (
          <div className="space-y-4">
            {/* Invite code card */}
            <div className="bg-[#131b2e] rounded-3xl border border-white/5 p-6 relative overflow-hidden">
              <div className="absolute -right-6 -top-6 opacity-5">
                <Sparkles className="w-32 h-32 text-[#4be277]" />
              </div>
              <p className="text-xs text-slate-400 font-bold tracking-widest uppercase">
                {schoolName}
              </p>
              <p className="text-4xl font-extrabold text-[#4be277] font-[Manrope] tracking-[0.25em] mt-3 mb-5">
                {inviteCode}
              </p>
              <button
                onClick={handleCopy}
                className="w-full flex items-center justify-center gap-2 py-3 bg-[#0b1326] border border-white/5 hover:bg-[#171f33] rounded-2xl text-sm font-bold text-[#dae2fd] transition-all active:scale-[0.98]"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#4be277]" />
                    복사됨
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    코드 복사
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed px-1">
              학생들에게 이 코드를 알려주세요. 회원가입 2단계에서 코드를 입력하면
              이 학교에 배정되고, 랭킹은 학교 단위로 집계됩니다.
            </p>

            <Link
              href="/signup"
              className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-br from-[#4be277] to-[#22c55e] text-[#0b1326] rounded-2xl font-bold text-lg transition-all active:scale-[0.98] shadow-xl shadow-[#4be277]/20"
            >
              <Ticket className="w-4 h-4" />내 프로필 등록하기
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5 font-bold tracking-widest uppercase">
                학교 이름
              </label>
              <div className="relative">
                <School className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="예: 한빛고등학교"
                  className={inputClass}
                  required
                />
              </div>
              <p className="text-xs text-slate-600 mt-1.5 ml-1">
                {user?.email
                  ? `${user.email} 계정이 이 학교의 관리자가 됩니다`
                  : "로그인한 계정이 이 학교의 관리자가 됩니다"}
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-br from-[#4be277] to-[#22c55e] text-[#0b1326] disabled:opacity-50 rounded-2xl font-bold text-lg transition-all active:scale-[0.98] shadow-xl shadow-[#4be277]/20 mt-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-[#0b1326]/30 border-t-[#0b1326] rounded-full animate-spin" />
              ) : (
                "학교 만들기"
              )}
            </button>
          </form>
        )}

        {/* Links */}
        <div className="mt-8 text-center">
          <Link
            href="/signup"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            회원가입으로 돌아가기
          </Link>
        </div>
      </div>
    </main>
  );
}
