# Copy review: the 2026 review

Keys are in `lib/copy.ts` (`copy.review`). Every string is marked `// PROVISIONAL`: **production is blocked until you approve them** (`pnpm check:copy` lists them). `{placeholders}` are filled in by the code. The page is `/review`, linked from the dashboard as "{year} review". The strings under `video` are written on the video and the image themselves, in the first person, because a member posts them as their own.

**To decide**
- The video says "flight plans", not "flights": we only know what was exported, never what was flown. Keep, or say "flights"?
- `flightTime` ("flight time entered") appears only when a member filled a flight time in on at least one plan.
- `hubSingleFlight` ("Where I took off") is used when the whole year is one plan.

| Key | Where | Text |
|---|---|---|
| `title` | Page title, browser tab | Your {year} review |
| `intro` | Under the title | Everything you planned this year, as a video and an image to share. |
| `signIn` | Signed out | Your review is built from your exported flight plans. Sign in to see it. |
| `emptyTitle` / `emptyBody` / `emptyAction` | No exported plan this year | Nothing to review yet / Your review is built from the flight plans you export. Export one and it appears here. / Convert a flight |
| `loadError` | Download failed | Couldn't load your review right now. Try again in a moment. |
| `dashboardLink` | Dashboard button | {year} review |
| `makeVideo`, `makeImage`, `saveVideo`, `saveImage`, `share`, `cancel`, `play`, `pause`, `showName` | Buttons and checkbox | Make video, Make image, Save video, Save image, Share, Cancel, Play, Pause, Show my name |
| `recording`, `recordingHint` | While the video is recorded (as long as the video) | Recording, {percent}% / Keep this tab open until it's done. |
| `videoReady`, `imageReady` | After making | Your video is ready ({size} MB). / Your image is ready. |
| `videoUnsupported`, `videoFailed`, `imageFailed`, `tabHidden`, `cancelled`, `encoderFailed` | Problems | see `lib/copy.ts` |
| `video.*` | On the video and the image | My {year}; Flight plans by {name} / Every flight I planned; flight plan(s), airport(s), country/countries, departure(s), arrival(s), nautical miles, flight time entered, {hours} h, {from} to {to}, longest route, {distance} NM, busiest airport, {movements}; My busiest airport, My second airport, My home airport, Where I took off |
