-- The admin Users list says how each account can sign in: Discord, Infinite Flight or both.
--
-- admin_list_users also returns the providers of the account's auth.identities. Only the provider names leave the auth
-- schema, and only to an admin (is_admin() in the function body). The return type changes, so the function is dropped
-- and re-created; the rest of it is as in 20261017000100_admin_lists_roles.sql. Read-only, no table or policy is
-- touched. The old app code ignores the extra column, and the new code shows a dash without it.

DROP FUNCTION IF EXISTS public.admin_list_users(TEXT, TEXT, TEXT, INTEGER, INTEGER);
CREATE FUNCTION public.admin_list_users(
  p_search TEXT DEFAULT NULL,
  p_sort TEXT DEFAULT 'signed_up',   -- name | signed_up | exported | drafts | shared | last_active
  p_dir TEXT DEFAULT 'desc',         -- asc | desc
  p_limit INTEGER DEFAULT 25,
  p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  discord_username TEXT,
  avatar_url TEXT,
  role TEXT,
  created_at TIMESTAMP WITH TIME ZONE,
  exported_count BIGINT,
  draft_count BIGINT,
  shared_count BIGINT,
  share_downloads BIGINT,
  last_active TIMESTAMP WITH TIME ZONE,
  total_count BIGINT,
  providers TEXT[]
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  WITH stats AS (
    SELECT
      p.id,
      p.discord_username,
      p.avatar_url,
      p.role,
      p.created_at,
      COUNT(f.id) FILTER (WHERE f.status = 'exported') AS exported_count,
      COUNT(f.id) FILTER (WHERE f.status = 'draft') AS draft_count,
      COUNT(f.id) FILTER (WHERE f.share_token IS NOT NULL) AS shared_count,
      COALESCE(SUM(f.share_download_count), 0)::BIGINT AS share_downloads,
      MAX(f.created_at) AS last_active
    FROM public.profiles p
    LEFT JOIN public.flight_plans f ON f.user_id = p.id
    WHERE public.is_admin()
      AND p.discord_username IS NOT NULL
      AND (
        NULLIF(BTRIM(p_search), '') IS NULL
        -- % and _ typed by the admin are literal characters, not wildcards
        OR p.discord_username ILIKE '%' || REPLACE(REPLACE(REPLACE(BTRIM(p_search), '\', '\\'), '%', '\%'), '_', '\_') || '%'
      )
    GROUP BY p.id
  )
  SELECT s.id, s.discord_username, s.avatar_url, s.role, s.created_at, s.exported_count, s.draft_count,
         s.shared_count, s.share_downloads, s.last_active, COUNT(*) OVER () AS total_count,
         ARRAY(SELECT i.provider::TEXT FROM auth.identities i WHERE i.user_id = s.id) AS providers
  FROM stats s
  ORDER BY
    CASE WHEN p_dir = 'asc' THEN (CASE p_sort WHEN 'exported' THEN s.exported_count WHEN 'drafts' THEN s.draft_count WHEN 'shared' THEN s.shared_count END) END ASC NULLS LAST,
    CASE WHEN p_dir <> 'asc' THEN (CASE p_sort WHEN 'exported' THEN s.exported_count WHEN 'drafts' THEN s.draft_count WHEN 'shared' THEN s.shared_count END) END DESC NULLS LAST,
    CASE WHEN p_dir = 'asc' THEN (CASE p_sort WHEN 'name' THEN LOWER(s.discord_username) END) END ASC NULLS LAST,
    CASE WHEN p_dir <> 'asc' THEN (CASE p_sort WHEN 'name' THEN LOWER(s.discord_username) END) END DESC NULLS LAST,
    CASE WHEN p_dir = 'asc' THEN (CASE p_sort WHEN 'last_active' THEN s.last_active WHEN 'signed_up' THEN s.created_at END) END ASC NULLS LAST,
    CASE WHEN p_dir <> 'asc' THEN (CASE p_sort WHEN 'last_active' THEN s.last_active WHEN 'signed_up' THEN s.created_at END) END DESC NULLS LAST,
    s.created_at DESC, s.id
  LIMIT GREATEST(p_limit, 1) OFFSET GREATEST(p_offset, 0);
$$;
REVOKE EXECUTE ON FUNCTION public.admin_list_users(TEXT, TEXT, TEXT, INTEGER, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_users(TEXT, TEXT, TEXT, INTEGER, INTEGER) TO authenticated;

-- Rollback: drop the function, then re-run the admin_list_users part of 20261017000100_admin_lists_roles.sql.
