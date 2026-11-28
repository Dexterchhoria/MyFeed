# MyFeed Android 1.1

Live production wrapper: https://myfeed-iota.vercel.app/. Bundled newspaper snapshots provide offline fallback. Publisher links open in the system browser. VersionCode 2, package com.myfeed.reader, minimum Android 8.0. No AI credentials are embedded.

Install as an update over the old preview APK to preserve data. On first launch, old device preferences/bookmarks/votes are migrated from the preview origin into the live origin. Recent reading preferences are also retained for offline fallback. Native system-bar margins keep controls clear of Android status/navigation bars.

Build npm run build in the repository root, then Gradle 8.9+ assembleDebug in android with JDK 17 and Android SDK 35. Ignored local.properties supplies sdk.dir. The preBuild syncWebAssets task copies the current web build automatically. Debug signing supports sideload testing; Play Store distribution needs a separate release-signing process.
