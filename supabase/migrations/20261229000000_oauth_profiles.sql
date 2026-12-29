-- A profile for every OAuth account: Discord, Infinite Flight, or both.
--
-- profiles.discord_username / avatar_url are the PUBLIC name and avatar of the account. The column name is kept so
-- the functions that already read it don't change. They are read from auth.identities, never from
-- raw_user_meta_data: Supabase overwrites that with whichever provider signed in last, which would rename a Discord
-- pilot who used the Infinite Flight button. A Discord identity always wins.
--
-- Additive, safe to run before the matching app code. role and must_change_password are never touched.

CREATE OR REPLACE FUNCTION public.sync_oauth_profile(p_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  data JSONB;
  public_name TEXT;
  public_avatar TEXT;
BEGIN
  SELECT i.identity_data INTO data FROM auth.identities i
  WHERE i.user_id = p_user_id AND i.provider = 'discord' LIMIT 1;

  IF FOUND THEN
    public_name := COALESCE(data ->> 'user_name', data ->> 'full_name',
                            data -> 'custom_claims' ->> 'global_name', data ->> 'name');
    public_avatar := data ->> 'avatar_url';
  ELSE
    SELECT i.identity_data INTO data FROM auth.identities i
    WHERE i.user_id = p_user_id AND i.provider = 'custom:infinite-flight' LIMIT 1;
    IF NOT FOUND THEN
      RETURN;
    END IF;
    public_name := COALESCE(NULLIF(btrim(data ->> 'name'), ''), NULLIF(btrim(data ->> 'preferred_username'), ''),
                            'Pilot ' || left(replace(p_user_id::TEXT, '-', ''), 6));
    public_avatar := COALESCE(data ->> 'picture', data ->> 'avatar_url');
  END IF;

  INSERT INTO public.profiles (id, discord_username, avatar_url)
  VALUES (p_user_id, LEFT(public_name, 100), LEFT(public_avatar, 500))
  ON CONFLICT (id) DO UPDATE
    SET discord_username = EXCLUDED.discord_username,
        avatar_url = EXCLUDED.avatar_url;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.sync_oauth_profile(UUID) FROM PUBLIC, anon, authenticated;

-- One trigger function for both tables. A failure here must never block a sign-in.
CREATE OR REPLACE FUNCTION public.handle_oauth_profile()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  account UUID;
BEGIN
  IF TG_TABLE_NAME = 'identities' THEN
    account := NEW.user_id;
  ELSE
    account := NEW.id;
  END IF;
  PERFORM public.sync_oauth_profile(account);
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'handle_oauth_profile failed for %: %', account, SQLERRM;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_oauth_profile() FROM PUBLIC, anon, authenticated;

-- The identity row is written after the user row on a first sign-in: this is the trigger that creates the profile.
DROP TRIGGER IF EXISTS on_auth_identity_changed_profile ON auth.identities;
CREATE TRIGGER on_auth_identity_changed_profile
  AFTER INSERT OR UPDATE OF identity_data ON auth.identities
  FOR EACH ROW EXECUTE FUNCTION public.handle_oauth_profile();

DROP TRIGGER IF EXISTS on_auth_user_created_profile ON auth.users;
CREATE TRIGGER on_auth_user_created_profile
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_oauth_profile();

DROP TRIGGER IF EXISTS on_auth_user_updated_profile ON auth.users;
CREATE TRIGGER on_auth_user_updated_profile
  AFTER UPDATE OF raw_user_meta_data, raw_app_meta_data ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_oauth_profile();

DROP FUNCTION IF EXISTS public.handle_discord_user();

-- Accounts that signed in before this migration.
SELECT public.sync_oauth_profile(i.user_id)
FROM auth.identities i
WHERE i.provider IN ('discord', 'custom:infinite-flight');

-- Rollback: DROP TRIGGER on_auth_identity_changed_profile ON auth.identities; re-run
-- 20261006000000_link_discord_profile.sql (function) then 20261002000000's two CREATE TRIGGER statements and
-- 20261006000100_discord_profile_on_link.sql; DROP FUNCTION public.handle_oauth_profile(),
-- public.sync_oauth_profile(UUID). The profiles rows can stay.
