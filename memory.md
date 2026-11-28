# MyFeed memory

Separate print-media app: Newspapers (India/World/UPSC/Editorial), Hacker News, Substack. Production: https://myfeed-iota.vercel.app/. Original SiddharthTube is unchanged. Google cloud profile sync is not enabled in MyFeed; preferences/bookmarks/reactions persist on the device.

2026-11-28 repair: static-only newspaper refresh and API-disabled preview were the cause of stale news. Live APIs now run independently of prepared snapshots, with initial cache paint, manual/foreground/reconnect refresh, stale-request cancellation, failure fallback, and truthful sync state. Server-side Gemini Production variables were uploaded under the user's existing approval; Ask me returned a real answer in a production smoke test. Credentials never belong in Git, frontend assets or APK.

Reader CSS was consolidated; joined headline/brief layout, responsive fonts, compact region navigation, safe-area handling, dialogs, normalized search, mutually exclusive reactions, and bookmark removal were fixed. Short source stories retain original headlines/links when AI is unavailable. No invented filler is added. Independent section filters and custom named HTTPS RSS feeds are supported.

The hourly background workflow now uses the real production URL and bootstraps a missing checkpoint from snapshots. Browser regressions cover six layouts and refresh/offline/search/actions/settings/bookmark flows. Android v1.1 (versionCode 2) opens the live site with bundled offline fallback; old preview preferences and bookmarks migrate when installed as an update. APKs are debug-signed sideload builds, not Play Store releases.

Reader header update: navigation starts at top:0 with safe-area padding. Scroll-down hides it; scroll-up reveals it, including nested article scrolling and touch intent. Hidden navigation is inert; listeners are removed when reader views change. Six-layout browser checks cover top alignment and direction changes.

Android v1.2/versionCode 3: APK bundles directional header. Web builds fingerprint JS/CSS and expose version.json. Menu includes Update app; foreground checks notify of new builds. Native launches use a fresh URL and resume checks reload an outdated build without clearing device storage.

Play preparation: user requested Play Store launch; account is an existing personal account with Billfold/HydrateMe in Closed testing, zero Production apps observed. Public developer name/email were read from the verified public developer profile. MyFeed create form is filled, package availability confirmed, but policy/export attestations have NOT been accepted. Signed upload-key release material remains local under ignored .private. Android target upgraded to API 36 / AGP 8.13, app v1.3 versionCode4. Right swipe cycles India/World/UPSC/Editorial; left reverses; vertical swipes remain article navigation. Store/privacy/support materials are drafts for owner review; production eligibility and AI reporting/data-safety declarations still need review.
