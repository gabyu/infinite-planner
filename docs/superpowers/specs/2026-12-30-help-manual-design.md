# Help manual: design

Status: approved by Gab on 2026-12-30 (structure A and the choices for points 2 to 6).

## Intent

The current `/help` predates most of the application. It should become an illustrated manual that a pilot
discovering the site can follow: what each function does, why an account helps, and what to do on their
device. Each chapter is written so it can later be turned into a video voice-over script.

## Goals

- A contents page at `/help` and one sub-page per chapter, each with its own shareable address.
- Screenshots in every task chapter.
- One guide per device family: Desktop (Windows, macOS, Linux share it), iOS, Android. Phones and tablets are not separated.
- English, like the rest of the site.

## Non-goals

- Making the videos or writing the voice-over scripts (a later request).
- Changing any feature of the application.
- Translations, search inside the help, an external documentation tool.

## Rules on content

1. Document only what an ordinary member sees. Admin and contributor features are left out. This covers live
   airport cards and procedures when `LIVE_REQUIRES_ROLE` restricts them.
2. The Explore chapter follows the launch switch (`getLibraryLaunched()`): until it is on, the page returns 404,
   is not listed in the contents, and no other chapter links to it or tells the reader to use Explore.
3. AeroHub Radar is never mentioned (`.claude/rules/aerohub.md`).
4. "Import" means importing a KML flight. Copying a plan from Explore belongs to the Explore chapter; the TXT
   import of waypoint names belongs to the Editor chapter.
5. Every statement is checked against the running application or the code. Text from the old page is not reused
   without that check. Anything that cannot be checked (the Infinite Flight app, third-party sites) is either
   confirmed by Gab or marked in the copy review file.
6. No screenshots of FlightRadar24 or FlightAware: their download steps are described in text.

## Pages

| Address | Content |
|---|---|
| `/help` | Contents: the chapters and the three device guides |
| `/help/getting-started` | What the site does; the two ways to a plan (import or draw) |
| `/help/account` | Signed out versus signed in (table); Discord and Infinite Flight sign-in; connecting both; public name |
| `/help/import` | KML from FlightRadar24 or FlightAware, airports, the import itself |
| `/help/sketch` | Line, Pen and Selection tools, airports, undo and redo (desktop only) |
| `/help/editor` | Waypoints, names, TXT import, runways, export without arrival, 250 waypoint limit, export |
| `/help/explore` | Search, download, copy, like, publish, report |
| `/help/dashboard` | My flights, drafts, exported plans are final, duplicate, edit details, yearly review |
| `/help/faq` | The existing questions plus troubleshooting |
| `/help/devices/desktop` | KML, plan, export, transfer the `.fpl` to a phone or tablet, open in Infinite Flight, problems |
| `/help/devices/ios` | Same steps on iPhone and iPad |
| `/help/devices/android` | Same steps on Android |

The three device guides share one skeleton: get the KML, create the plan, export, open in Infinite Flight,
fix problems. iOS and Android say that drawing needs a computer.

## Approaches considered

- **A. Contents page and sub-pages (chosen).** Shareable chapters, room for screenshots and later one video per page.
- B. One long page, as today. Faster, but very long once illustrated.
- An external documentation tool was ruled out: another design, another service, uncertain access from mainland China.

## How it is built (builder's calls)

- Plain Next.js pages with a few shared components (layout with contents and previous / next, numbered steps,
  screenshot with alt text and size). No new dependency.
- Screenshots: WebP under `public/images/help/<chapter>/`, light theme, demo account only.
- `lib/seo.ts`: one `PAGES` entry per page, so the sitemap and `/llms.txt` follow. The FAQ structured data moves to `/help/faq`.
- Redirects: `/faq` goes to `/help/faq`, `/how-it-works` to `/help`.
- The three existing YouTube videos move to their device guides unchanged until new ones exist. They do not load in mainland China.
- Text is submitted to Gab in `copy-review-help.md`; nothing reaches `main` before approval.

## Screenshots

| What | Who |
|---|---|
| Site on a computer | Claude |
| Site on iOS (Simulator, Safari) | Claude |
| Site on Android (browser emulation) | Claude |
| Infinite Flight app: opening the `.fpl` on iOS and Android | Gab |

Signed-in captures are taken on staging with a demo account. Gab signs in; Claude never types credentials.
Until Gab's captures arrive, those steps are text only.

## Release

Branch `feat/help-manual` from `main`, then `staging`, then `main` after Gab's check. No migration.
