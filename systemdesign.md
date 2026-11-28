# MyFeed refresh and interface repairs

## Problems

The preview APK blocked every API call with HTTP 503. The web frontend always fetched packaged newspaper JSON and never requested a live update when that file existed. The background worker used an unowned placeholder hostname, was manual-only, and required a checkpoint that had not been seeded. Missing AI briefs hid entire cards. Repeated CSS overrides produced inconsistent type sizes, navigation spacing and text overflow. Reactions did not clear their mutually exclusive state; removing bookmarks did not refresh the saved view. Search used punctuation-sensitive splitting. Most failures were not covered by the original happy-path browser check.

## Implemented solutions

The Android app now opens the verified live origin, with bundled offline fallback, safe-area margins, persistent DOM storage, and preview-to-live preference/bookmark migration. Source code and APK contain no model credentials. The frontend paints cached/prepared data, then calls live APIs on launch, manual refresh, reconnect, return after five minutes, and a five-minute foreground interval. Requests use cancellation/generation guards and a timeout. Old successful data remains readable when a publisher or connection fails. Offline labels do not imply that data just refreshed.

Live responses are deduplicated and ordered by publication time; same-layout prepared explanations are preserved when merging. Newspaper RSS returns a fast preview and finishes remaining publishers when necessary. Empty failed responses keep existing stories. The preparation worker uses the actual production URL, bootstraps missing checkpoints, runs hourly, and publishes validated formats independently of live news collection.

Headlines and original links remain accessible when AI cannot produce a brief. No headline is relabeled as an AI explanation and no filler explanation is invented. Entity decoding preserves Hindi/Japanese. One CSS layout defines responsive reading type, joined headline/explanation boxes, 44px controls, safe areas, dialog overflow and short landscape screens. Search uses normalized multiword matching. Reactions are mutually exclusive; bookmark removal updates the saved view immediately. Source/topic/RSS settings remain section-specific.

## Verification and limits

Unit checks cover source extraction, AI input/output validation, merging, deduplication, normalized search, storage failures, device layouts and section isolation. WebKit fixtures cover small/regular phones, landscape, tablet, laptop and large desktop, including manual live refresh, offline fallback, reactions, bookmarks and persistence. Production smoke checks cover all feed modes and a real Ask me request. Android builds and signatures are verified separately. Publisher access can still limit excerpts; original article links remain usable. Cloud account sync remains outside this repair.
