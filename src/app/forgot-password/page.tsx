// Design Ref: §5.3 — Forgot password (send reset email)

"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, KeyRound, ArrowLeft, Check } from "lucide-react";
import { sendPasswordReset, authErrorMessage } from "@/lib/api/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await sendPasswordReset(email.trim());
      setSent(true);
    } catch (err) {
      setError(authErrorMessage(err, "메일 발송에 실패했습니다"));
    } finally {
      setLoading(false);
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
            <KeyRound className="w-8 h-8 text-[#0b1326]" />
          </div>
          <h1 className="text-3xl font-extrabold text-white font-[Manrope] tracking-tight">
            비밀번호 재설정
          </h1>
          <p className="text-slate-400 text-sm mt-2 tracking-wide">
            {sent
              ? "메일함을 확인해 주세요"
              : "가입한 이메일로 재설정 링크를 보내드립니다"}
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 p-3 bg-[#93000a]/20 border border-[#ffb4ab]/20 rounded-2xl text-[#ffb4ab] text-sm text-center">
            {error}
          </div>
        )}

        {sent ? (
          <div className="space-y-4">
            <div className="bg-[#131b2e] rounded-3xl border border-white/5 p-6 text-center">
              <div className="w-12 h-12 bg-[#4be277]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Check className="w-6 h-6 text-[#4be277]" />
              </div>
              <p className="text-sm text-[#dae2fd] leading-relaxed">
                <span className="font-bold">{email}</span> 로<br />
                재설정 링크를 보냈습니다.
              </p>
              <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                메일이 보이지 않으면 스팸함도 확인해 주세요. 링크를 열면 새
                비밀번호를 설정할 수 있습니다.
              </p>
            </div>
            <Link
              href="/login"
              className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-br from-[#4be277] to-[#22c55e] text-[#0b1326] rounded-2xl font-bold text-lg transition-all active:scale-[0.98] shadow-xl shadow-[#4be277]/20"
            >
              로그인으로 돌아가기
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5 font-bold tracking-widest uppercase">
                이메일
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-br from-[#4be277] to-[#22c55e] text-[#0b1326] disabled:opacity-50 rounded-2xl font-bold text-lg transition-all active:scale-[0.98] shadow-xl shadow-[#4be277]/20 mt-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-[#0b1326]/30 border-t-[#0b1326] rounded-full animate-spin" />
              ) : (
                "재설정 링크 보내기"
              )}
            </button>
          </form>
        )}

        {/* Links */}
        <div className="mt-8 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            로그인으로 돌아가기
          </Link>
        </div>
      </div>
    </main>
  );
}
