// Design Ref: §4.2 Auth Flow — signUp, signIn, signOut, getSession

import { supabase } from "@/lib/supabase";

// Supabase Auth의 영문 에러 메시지를 한국어로 매핑한다.
// 매핑에 없는 메시지는 원문을 그대로 노출한다.
export function authErrorMessage(err: unknown, fallback: string): string {
  const raw =
    err && typeof err === "object" && "message" in err
      ? String((err as { message: string }).message)
      : "";
  const m = raw.toLowerCase();

  if (m.includes("already registered") || m.includes("already been registered"))
    return "이미 가입된 이메일입니다. 로그인해 주세요";
  if (m.includes("invalid login credentials"))
    return "이메일 또는 비밀번호가 올바르지 않습니다";
  if (m.includes("email not confirmed"))
    return "이메일 인증이 완료되지 않았습니다";
  if (m.includes("password should be at least"))
    return "비밀번호는 6자 이상이어야 합니다";
  if (m.includes("unable to validate email") || m.includes("invalid email"))
    return "올바른 이메일 형식이 아닙니다";
  if (m.includes("for security purposes") || m.includes("rate limit"))
    return "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요";
  if (m.includes("network") || m.includes("fetch"))
    return "네트워크 오류입니다. 연결을 확인해 주세요";

  return raw || fallback;
}

export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
}

// 비밀번호 재설정 메일 발송. 링크는 /reset-password 로 돌아온다.
export async function sendPasswordReset(email: string) {
  const redirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}/reset-password`
      : undefined;
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo,
  });
  if (error) throw error;
}

// 재설정 링크로 돌아온 세션에서 새 비밀번호를 저장한다.
export async function updatePassword(newPassword: string) {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export function onAuthStateChange(
  callback: (event: string, session: unknown) => void
) {
  return supabase.auth.onAuthStateChange(callback);
}
