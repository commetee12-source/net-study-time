// Design Ref: §5.3 — Reset password (set new password from recovery link)

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, KeyRound, Check } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { updatePassword, authErrorMessage } from "@/lib/api/auth";

export default function ResetPasswordPage() {
  const router = useRouter();

  // 복구 링크의 세션이 준비됐는지 여부.
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    let settled = false;

    // 재설정 링크로 들어오면 supabase-js가 URL 토큰을 파싱해
    // PASSWORD_RECOVERY 이벤트와 함께 세션을 세운다.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) {
        settled = true;
        setReady(true);
        setChecking(false);
      }
    });

    // 이미 세션이 세워진 뒤에 마운트된 경우를 대비한 폴백.
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (settled) return;
      setReady(!!session);
      setChecking(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("비밀번호가 일치하지 않습니다");
      return;
    }
    setLoading(true);
    try {
      await updatePassword(password);
      setDone(true);
      // 새 비밀번호로 다시 로그인하도록 세션을 정리한다.
      await supabase.auth.signOut();
      setTimeout(() => router.replace("/login"), 1800);
    } catch (err) {
      setError(authErrorMessage(err, "비밀번호 변경에 실패했습니다"));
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
            새 비밀번호 설정
          </h1>
          <p className="text-slate-400 text-sm mt-2 tracking-wide">
            사용할 새 비밀번호를 입력하세요
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 p-3 bg-[#93000a]/20 border border-[#ffb4ab]/20 rounded-2xl text-[#ffb4ab] text-sm text-center">
            {error}
          </div>
        )}

        {checking ? (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-2 border-[#4be277]/30 border-t-[#4be277] rounded-full animate-spin" />
          </div>
        ) : done ? (
          <div className="bg-[#131b2e] rounded-3xl border border-white/5 p-6 text-center">
            <div className="w-12 h-12 bg-[#4be277]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Check className="w-6 h-6 text-[#4be277]" />
            </div>
            <p className="text-sm text-[#dae2fd]">
              비밀번호가 변경되었습니다.
            </p>
            <p className="text-xs text-slate-500 mt-2">
              로그인 화면으로 이동합니다…
            </p>
          </div>
        ) : ready ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5 font-bold tracking-widest uppercase">
                새 비밀번호
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="6자 이상"
                  minLength={6}
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5 font-bold tracking-widest uppercase">
                새 비밀번호 확인
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="다시 입력"
                  minLength={6}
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
                "비밀번호 변경"
              )}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="bg-[#131b2e] rounded-3xl border border-white/5 p-6 text-center">
              <p className="text-sm text-[#dae2fd] leading-relaxed">
                링크가 유효하지 않거나 만료되었습니다.
              </p>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                재설정 링크는 일정 시간이 지나면 만료됩니다. 다시 요청해 주세요.
              </p>
            </div>
            <Link
              href="/forgot-password"
              className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-br from-[#4be277] to-[#22c55e] text-[#0b1326] rounded-2xl font-bold text-lg transition-all active:scale-[0.98] shadow-xl shadow-[#4be277]/20"
            >
              재설정 링크 다시 받기
            </Link>
          </div>
        )}

        {/* Links */}
        <div className="mt-8 text-center">
          <Link
            href="/login"
            className="text-sm text-slate-500 hover:text-slate-300 transition-colors"
          >
            로그인으로 돌아가기
          </Link>
        </div>
      </div>
    </main>
  );
}
