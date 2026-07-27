-- 008: Let a school admin read the school they own.
--
-- The only SELECT policy on `schools` was membership-based:
--   id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
-- An admin creating a school has no student profile yet, so RLS filtered out the
-- RETURNING clause of `INSERT INTO schools ...`. The row was created but the API
-- call failed with PGRST116, losing the freshly generated invite code.
--
-- Already folded into 000_full_schema.sql; this file exists for projects that
-- were provisioned before /admin/create-school was implemented.

CREATE POLICY "Admin can view own school"
  ON schools FOR SELECT
  TO authenticated
  USING (admin_user_id = auth.uid());
