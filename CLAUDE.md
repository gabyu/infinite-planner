# Infinite Planner: context for Claude

Flight-plan hub for Infinite Flight (Next.js). Converts FlightRadar24/FlightAware KML into `.fpl`,
draws routes from scratch (Route Sketch), and has Discord sign-in, a dashboard, share links, an
admin back office, and live Infinite Flight features (airport/runway/procedure cards).
Production: https://infiniteplanner.gabyu.com. Owner: Gab. GitHub: `gabyu/infinite-planner`.
Product description and feature list: [README.md](README.md). Do not repeat it here.

## Stack and commands
Next.js 14 App Router, React, TypeScript, Tailwind, Radix/shadcn, Leaflet, Supabase (Postgres + Auth
with Discord), Vercel. Package manager: **pnpm**.

```bash
pnpm install
pnpm dev                 # http://localhost:3000 (launch config: .claude/launch.json)
pnpm lint
pnpm check:copy          # copy-review guard, runs before every non-prod build
pnpm check:seo
pnpm test:<name>         # route-phases, runway-choice, runway-wind, weather, procedures, ... (see package.json)
```

## Layout
- `app/` routes (`(planner)/convert`, `sketch`, `dashboard`, `explore`, admin dashboard, API routes)
- `components/` (`ds/` design-system primitives, `dashboard/`, `home/`), `hooks/`, `lib/`
- `supabase/migrations/` 26 SQL files, applied in order; `supabase/bootstrap-first-admin.sql`
- `scripts/` tests and data builders (`build-airport-data.mjs`, `build-airports.mjs`, `build-globe-land.mjs`)
- `content/` guides and FAQ text
- 2026 review: on staging since 2026-12-07 (PR 24, `REVIEW_ENABLED=true`, Gab checked it). Dashboard tab and ready-made images are on `feature/review-tabs`, with 7 PROVISIONAL strings that block a production build until approved. Not released.
- `config/partners.ts` partner allowlist; `lib/partners/` (URL validation, server fetch, AeroHub parser, import log); `app/(planner)/import/` the partner link route
- Design rules: [DESIGN.md](DESIGN.md) and [design-system.md](design-system.md). Follow them for any UI change.
- Database and RLS: [database-schema.md](database-schema.md)
- Copy approvals: `copy-review-*.md`. UI copy is reviewed per page; `check-copy.mjs` fails the build on unapproved markers.
- User-facing changes go in [CHANGELOG.md](CHANGELOG.md).

## Environments and workflow
| | Branch | Database |
|---|---|---|
| Production | `main` | Supabase prod project |
| Staging | `staging` | separate Supabase staging project, `noindex` |

- Feature branches merge into `staging`; `staging` merges into `main` only after verification. Vercel deploys both.
- **Every migration must be applied to both Supabase projects**, staging first, prod just before release.
- Push to GitHub with the explicit URL (`git push https://github.com/gabyu/infinite-planner.git main`)
  as the rollout notes do. A remote `origin` over SSH also exists.
- Never disable Row Level Security: the anon key ships in the browser bundle.

- Partner import (AeroHub Radar, `/import`): rules in `.claude/rules/aerohub.md`, loaded when you work on those files.

## Gotchas
- The service-role key and `IF_API_KEY` are server-only. Never prefix them `NEXT_PUBLIC_`, log them, or bundle them.
- `LIVE_API_ENABLED=false` kills every live Infinite Flight feature; `LIVE_REQUIRES_ROLE` gates live card and procedures to admin/contributor.
- Infinite Flight flies waypoint to waypoint only, so curves are baked into extra waypoints. Plans cap at 250 waypoints.
- Exported plans are final. Only the generated plan is stored, never the imported KML.
- `scripts/fixtures/aerohub-QR520-YPPH-EGLL.kml` is the partner's own export and is committed on purpose.
- Real tracker KMLs in `test-kml/` and everything `*.local.*` are gitignored on purpose. Never commit them.
- `pnpm-workspace.yaml` and `.claude/` are machine-specific and gitignored, except `.claude/rules/` (versioned).
- The 2026 review video draws the real tracks, including those of FlightRadar24 / FlightAware plans, which cannot be published on Explore. Gab accepted this on 2026-12-07: the member posts it themselves and the animation is short.
- One commit deleted `components/dashboard/library-overview.tsx` by mistake and it was restored. Check imports before deleting.

## Local-only files (not in git, back up with ~/Dev)
`.env.local`, `STAGING.local.md` (staging setup, includes credentials), `STAGING_CHANGELOG.local.md`,
`PROD_ROLLOUT.local.md`, `PROD_MIGRATIONS*.local.sql`, `RELEASE_*.local.md` (per-feature release notes,
useful history), `test-kml/`. Treat the `.local.md` files as sensitive.

## Status (2026-12-07, confirm with Gab before assuming anything is live)
- Released to production 2026-12-02: PR 21 (`1aad58b`), the flight time (hours and minutes) in the dashboard Edit details window. Gab validated it on staging. Migration `20261202000000_plan_details_flight_time.sql` is applied on staging and prod.
- Checked on prod 2026-12-02: the airport procedures tables and functions exist.
- Supabase's migration history on prod is incomplete (older migrations were run by hand): check the objects themselves, not `list_migrations`.
- Older status notes: `STATUS_HISTORY.local.md`.
- 2026 review: on staging since 2026-12-07 (PR 24, `REVIEW_ENABLED=true`, Gab checked it). Dashboard tab and ready-made images are on `feature/review-tabs`, with 7 PROVISIONAL strings that block a production build until approved. Not released.

See also: [RESTORE.md](RESTORE.md).
