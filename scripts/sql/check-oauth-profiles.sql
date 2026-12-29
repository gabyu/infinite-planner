-- Read-only check for 20261229000000_oauth_profiles.sql. All counts must be 0.
SELECT
  -- OAuth accounts without a named profile
  (SELECT count(DISTINCT u.id) FROM auth.users u
   JOIN auth.identities i ON i.user_id = u.id
   LEFT JOIN public.profiles p ON p.id = u.id
   WHERE i.provider IN ('discord', 'custom:infinite-flight') AND p.discord_username IS NULL) AS unnamed_accounts,
  -- Discord accounts whose public name is not their Discord identity's
  (SELECT count(*) FROM public.profiles p
   JOIN auth.identities i ON i.user_id = p.id AND i.provider = 'discord'
   WHERE p.discord_username IS DISTINCT FROM LEFT(COALESCE(
     i.identity_data ->> 'user_name', i.identity_data ->> 'full_name',
     i.identity_data -> 'custom_claims' ->> 'global_name', i.identity_data ->> 'name'), 100)) AS discord_name_drift,
  -- Infinite Flight data we are not allowed to keep (needs 20261229000100 and the `openid` scope only)
  (SELECT count(*) FROM auth.identities i
   WHERE i.provider = 'custom:infinite-flight' AND i.identity_data ?| ARRAY['name', 'preferred_username', 'picture']) AS stored_if_profiles;
