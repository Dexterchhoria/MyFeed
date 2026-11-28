# MyFeed Android 1.2

Live production wrapper: https://myfeed-iota.vercel.app/. Bundled newspaper snapshots provide offline fallback. Publisher links open in the system browser. VersionCode 3, package com.myfeed.reader, minimum Android 8.0. No AI credentials are embedded.

Install as an update over the old preview APK to preserve data. On first launch, old device preferences/bookmarks/votes are migrated from the preview origin into the live origin. Recent reading preferences are also retained for offline fallback. Native system-bar margins keep controls clear of Android status/navigation bars.

Build npm run build in the repository root, then Gradle 8.9+ assembleDebug in android with JDK 17 and Android SDK 35. Ignored local.properties supplies sdk.dir. The preBuild syncWebAssets task copies the current web build automatically. Debug signing supports sideload testing; Play Store distribution needs a separate release-signing process.

App updates: fingerprinted web assets prevent stale interfaces; the menu provides Update app. Android 1.2 checks for a new web build on resume without clearing local preferences or bookmarks.

Version 1.3 (code 4) adds right/left newspaper feed swipes and targets API 36. Signed Play release builds use ignored local .private/play-signing.json and a private upload key. Production store declarations must still be reviewed in Console; no Play publication has occurred.
