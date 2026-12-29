-- Infinite Flight's data rules allow keeping the link to a pilot's account, not their name or picture.
-- An Infinite Flight-only account now gets "Pilot xxxxxx" and no avatar, and the pilot chooses their own name in the
-- app. Discord accounts are unchanged. Needs the provider's scopes set to `openid` only, or each sign-in stores the
-- name and picture again in auth.identities.

CREATE OR REPLACE FUNCTION public.sync_oauth_profile(p_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  data JSONB;
BEGIN
  SELECT i.identity_data INTO data FROM auth.identities i
  WHERE i.user_id = p_user_id AND i.provider = 'discord' LIMIT 1;

  IF FOUND THEN
    INSERT INTO public.profiles (id, discord_username, avatar_url)
    VALUES (p_user_id,
            LEFT(COALESCE(data ->> 'user_name', data ->> 'full_name',
                          data -> 'custom_claims' ->> 'global_name', data ->> 'name'), 100),
            LEFT(data ->> 'avatar_url', 500))
    ON CONFLICT (id) DO UPDATE
      SET discord_username = EXCLUDED.discord_username,
          avatar_url = EXCLUDED.avatar_url;
    RETURN;
  END IF;

  IF EXISTS (SELECT 1 FROM auth.identities i WHERE i.user_id = p_user_id AND i.provider = 'custom:infinite-flight') THEN
    -- DO NOTHING: a name the pilot chose stays.
    INSERT INTO public.profiles (id, discord_username)
    VALUES (p_user_id, 'Pilot ' || left(replace(p_user_id::TEXT, '-', ''), 6))
    ON CONFLICT (id) DO NOTHING;
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.sync_oauth_profile(UUID) FROM PUBLIC, anon, authenticated;

-- Remove what was stored before. Only test accounts can have it: the sign-in was never on in production.
UPDATE public.profiles p
SET discord_username = 'Pilot ' || left(replace(p.id::TEXT, '-', ''), 6), avatar_url = NULL
WHERE EXISTS (SELECT 1 FROM auth.identities i WHERE i.user_id = p.id AND i.provider = 'custom:infinite-flight')
  AND NOT EXISTS (SELECT 1 FROM auth.identities i WHERE i.user_id = p.id AND i.provider = 'discord');

-- The copy in the user's metadata: only the values that came from Infinite Flight. Before the identities are cleared.
UPDATE auth.users u
SET raw_user_meta_data = u.raw_user_meta_data - ARRAY(
  SELECT claim FROM unnest(ARRAY['name', 'preferred_username', 'picture']) AS claim
  WHERE u.raw_user_meta_data -> claim = i.identity_data -> claim)
FROM auth.identities i
WHERE i.user_id = u.id AND i.provider = 'custom:infinite-flight';

UPDATE auth.identities
SET identity_data = identity_data - ARRAY['name', 'preferred_username', 'picture']
WHERE provider = 'custom:infinite-flight';

-- Rollback: re-run sync_oauth_profile from 20261229000000_oauth_profiles.sql. The removed values come back at the
-- next sign-in if the provider asks for `profile` again.
