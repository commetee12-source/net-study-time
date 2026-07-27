-- 007: Harden RPC functions
-- Fixes the Supabase database linter warnings:
--   0011 function_search_path_mutable
--   0028 anon_security_definer_function_executable
--
-- Already folded into 000_full_schema.sql; this file exists for projects that
-- were provisioned before the hardening.

-- ============================================
-- generate_invite_code: pin search_path
-- ============================================
CREATE OR REPLACE FUNCTION public.generate_invite_code()
RETURNS TEXT
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
  code TEXT;
  exists_check BOOLEAN;
BEGIN
  LOOP
    code := upper(substr(md5(random()::text), 1, 6));
    SELECT EXISTS(SELECT 1 FROM schools WHERE invite_code = code) INTO exists_check;
    EXIT WHEN NOT exists_check;
  END LOOP;
  RETURN code;
END;
$$;

-- ============================================
-- join_school_by_invite: pin search_path + require caller == p_user_id
-- ============================================
CREATE OR REPLACE FUNCTION public.join_school_by_invite(
  p_invite_code TEXT,
  p_user_id UUID,
  p_student_id TEXT,
  p_display_name TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_school_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- A caller may only create a profile for themselves.
  IF p_user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'Cannot create a profile for another user';
  END IF;

  SELECT id INTO v_school_id
  FROM schools
  WHERE invite_code = upper(p_invite_code);

  IF v_school_id IS NULL THEN
    RAISE EXCEPTION 'Invalid invite code';
  END IF;

  INSERT INTO profiles (id, school_id, student_id, display_name)
  VALUES (p_user_id, v_school_id, p_student_id, p_display_name);

  RETURN v_school_id;
END;
$$;

-- ============================================
-- get_ranking: pin search_path + restrict to the caller's own school
-- ============================================
CREATE OR REPLACE FUNCTION public.get_ranking(
  p_school_id UUID,
  p_period TEXT,
  p_limit INTEGER DEFAULT 50
)
RETURNS TABLE (
  rank BIGINT,
  user_id UUID,
  student_id TEXT,
  display_name TEXT,
  net_study_seconds BIGINT,
  focus_rate NUMERIC
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Only members of the school may read its ranking.
  IF NOT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND school_id = p_school_id
  ) THEN
    RAISE EXCEPTION 'Not a member of this school';
  END IF;

  RETURN QUERY
  SELECT
    RANK() OVER (ORDER BY SUM(s.net_study_seconds) DESC)::BIGINT,
    s.user_id,
    p.student_id,
    p.display_name,
    SUM(s.net_study_seconds)::BIGINT,
    ROUND(AVG(s.focus_rate), 1)
  FROM study_sessions s
  JOIN profiles p ON s.user_id = p.id
  WHERE s.school_id = p_school_id
    AND s.status = 'completed'
    AND s.started_at >= CASE p_period
      WHEN 'daily' THEN (now() AT TIME ZONE 'Asia/Seoul')::date::timestamptz
      WHEN 'weekly' THEN date_trunc('week', now() AT TIME ZONE 'Asia/Seoul')::timestamptz
      WHEN 'monthly' THEN date_trunc('month', now() AT TIME ZONE 'Asia/Seoul')::timestamptz
    END
  GROUP BY s.user_id, p.student_id, p.display_name
  ORDER BY SUM(s.net_study_seconds) DESC
  LIMIT p_limit;
END;
$$;

-- ============================================
-- Execute privileges: signed-in users only
-- ============================================
REVOKE EXECUTE ON FUNCTION public.generate_invite_code() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.join_school_by_invite(TEXT, UUID, TEXT, TEXT) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_ranking(UUID, TEXT, INTEGER) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.generate_invite_code() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.join_school_by_invite(TEXT, UUID, TEXT, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_ranking(UUID, TEXT, INTEGER) TO authenticated, service_role;
