# Infinite Planner: context for Claude

Flight-plan hub for Infinite Flight (Next.js). Converts FlightRadar24/FlightAware KML into `.fpl`,
draws routes from scratch (Route Sketch), and has Discord sign-in, a dashboard, share links, an
admin back office, and live Infinite Flight features (airport/runway/procedure cards).
Production: https://infiniteplanner.gabyu.com. Owner: Gab. GitHub: `gabyu/infinite-planner`.
Product description and feature list: [README.md](README.md). Do not repeat it here.

## Stack and commands
Next.js 14 App Router, React, TypeScript, Tailwind, Radix/shadcn, Leaflet, Supabase (Postgres + Auth
with Discord and Infinite Flight), Vercel. Package manager: **pnpm**.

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
- `content/` guides and FAQ text; `app/help/` the manual (chapter list in `lib/help.ts`, `pnpm test:help`)
- 2026 review: released 2026-12-07 behind `REVIEW_ENABLED`; `app/(planner)/review`, `app/api/review`, `components/review/`, and a dashboard view.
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
- Export saves the plan **before** starting the download (4 s cap): a phone can cancel a request still pending when a download starts. A save with no answer is retried once with `retry: true`, which `POST /api/flight-plans` uses to avoid a duplicate. While a downloaded plan's save is unconfirmed, autosave resends the export, never a draft (`lib/flight-plan-save.ts`, `pnpm test:plan-save`).
- Exported plans are final. Only the generated plan is stored, never the imported KML.
- `scripts/fixtures/aerohub-QR520-YPPH-EGLL.kml` is the partner's own export and is committed on purpose.
- Real tracker KMLs in `test-kml/` and everything `*.local.*` are gitignored on purpose. Never commit them.
- `pnpm-workspace.yaml` and `.claude/` are machine-specific and gitignored, except `.claude/rules/` (versioned).
- The 2026 review video draws the real tracks, including those of FlightRadar24 / FlightAware plans, which members cannot publish on Explore. Gab accepted this on 2026-12-07: the member posts it themselves and the animation is short.
- One commit deleted `components/dashboard/library-overview.tsx` by mistake and it was restored. Check imports before deleting.

## Local-only files (not in git, back up with ~/Dev)
`.env.local`, `STAGING.local.md` (staging setup, includes credentials), `STAGING_CHANGELOG.local.md`,
`PROD_ROLLOUT.local.md`, `PROD_MIGRATIONS*.local.sql`, `RELEASE_*.local.md` (per-feature release notes,
useful history), `test-kml/`. Treat the `.local.md` files as sensitive.

## Status (2027-01-02, confirm with Gab before assuming anything is live)
- Released 2027-01-02: Admin Explore edits the front on screen with one Save (migration `20270101000200` on both).
- Admin Users sign-in column and Explore pin-order fix released to production 2027-01-01 (Gab ran migrations `20270101000000` and `20270101000100` on prod).
- Help manual, Help in the footer and Convert phone fix released to production 2026-12-30; single-column FAQ and automatic ATC warning on 2026-12-31. Still to take: account, dashboard and Infinite Flight app screenshots; statements listed in `copy-review-help.md` unverified.
- Infinite Flight sign-in live since 2026-12-29 (`NEXT_PUBLIC_IF_LOGIN_ENABLED`, migrations on both). Stores only the account link (scope `openid`). The public-name box for Infinite Flight-only pilots was never seen live.
- Released 2026-12-27: publishing on export goes out before the download (iPad check by Gab pending). 2026 review live since 2026-12-07 (`REVIEW_ENABLED`). Prod migration history is incomplete: check the objects, not `list_migrations`.

Older status notes: `STATUS_HISTORY.local.md`.

See also: [RESTORE.md](RESTORE.md).
