# MyFeed

Newspapers (India, World, UPSC, Editorial), Hacker News and Substack in a fullscreen vertical reader.

Live app: https://myfeed-iota.vercel.app/

The browser opens cached or packaged stories immediately and refreshes from the live feed API. Manual refresh opens the latest story; automatic refresh preserves reading position. Settings, saved stories and reactions persist per device. Source and topic settings are independent for each section. Custom HTTPS RSS feeds are supported. Cloud sign-in/profile sync is not enabled.

## Development

Run npm ci, npm run check, npm run build and npm run dev. Browser regression checks: npm run test:browser (requires Playwright WebKit). Credentials belong only in ignored environment files or server-side Vercel Production variables.

## Android

The Android wrapper opens the live production app with a bundled offline fallback. Package com.myfeed.reader, version 1.2, Android 8+. Build the frontend, configure android/local.properties with your SDK, then run Gradle 8.9+ assembleDebug in android. Assets are synced automatically. The debug APK supports sideload installation; it is not a Play Store release. Existing preview bookmarks and preferences migrate into the live app origin on first launch after upgrading. Do not uninstall the old APK before upgrading if you want its data retained.

## Background preparation

The hourly GitHub workflow prepares newspaper briefs through a repository/ref/workflow-verified OIDC endpoint. Missing initial checkpoints bootstrap from the checked-in snapshots. Valid summaries are published to Git and redeployed. Live RSS refresh is independent of the background worker, so an AI-worker failure cannot freeze current headlines.

App updates: fingerprinted web assets prevent stale interfaces; the menu provides Update app. Android 1.2 checks for a new web build on resume without clearing local preferences or bookmarks.
