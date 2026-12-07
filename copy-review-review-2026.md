# Copy review: the 2026 review

**Approved by Gab on 2026-12-07**, with one change: "Flight plans by {name}" became "Custom FPLs by {name}". Keys are in `lib/copy.ts` (`copy.review`). `{placeholders}` are filled in by the code. The page is `/review`, linked from the dashboard as "{year} review". The strings under `video` are written on the video and the image themselves, in the first person, because a member posts them as their own. The member's name is always on the video (no option); airport codes are the 4-letter ICAO codes, in the site's mono font.

| Key | Where | Text |
|---|---|---|
| `title` | Page title, browser tab | Your {year} review |
| `intro` | Under the title | Everything you planned this year, as a video and an image to share. |
| `signIn` | Signed out | Your review is built from your exported flight plans. Sign in to see it. |
| `emptyTitle` / `emptyBody` / `emptyAction` | No exported plan this year | Nothing to review yet / Your review is built from the flight plans you export. Export one and it appears here. / Convert a flight |
| `loadError` | Download failed | Couldn't load your review right now. Try again in a moment. |
| `dashboardLink` | Dashboard button | {year} review |
| `makeVideo`, `makeImage`, `saveVideo`, `saveImage`, `share`, `cancel`, `play`, `pause` | Buttons | Make video, Make image, Save video, Save image, Share, Cancel, Play, Pause |
| `recording`, `recordingHint` | While the video is recorded (as long as the video) | Recording, {percent}% / Keep this tab open until it's done. |
| `videoReady`, `imageReady` | After making | Your video is ready ({size} MB). / Your image is ready. |
| `videoUnsupported`, `videoFailed`, `imageFailed`, `tabHidden`, `cancelled`, `encoderFailed` | Problems | see `lib/copy.ts` |
| `video.*` | On the video and the image | My {year}; Custom FPLs by {name} (Every flight I planned, if an account has no name); flight plan(s), airport(s), country/countries, departure(s), arrival(s), nautical miles, flight time entered, {hours} h, {from} to {to}, longest route, {distance} NM, busiest airport, {movements}; My busiest airport, My second airport, My home airport, Where I took off |

## Approved (added 2026-12-07, approved by Gab with the release)
These were marked `// PROVISIONAL`; the markers are removed. The "Make image" button is gone, replaced by ready-made images beside the video, so `makeImage`, `imageReady`, `imageFailed`, `imageAlt` and `saveImage` were removed.

| Key | Where | Text |
|---|---|---|
| `thanks` | First sentence under the page title, before `intro` | Thank you for planning your flights with Infinite Planner. |
| `stillsHeading` | Title of the ready-made images | Ready-made images |
| `stillStats` | Caption: the stats card | Your year in numbers |
| `stillWorld` | Caption: the map with every flight plan | All your flight plans |
| `stillAirport` | Caption: one image per airport | {airport} (the 4-letter code) |
| `save` | Button under each image | Save |
| `saveStill` | Screen-reader label of that button | Save the image: {label} |
