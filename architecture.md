# Architecture

Browser / Android WebView -> static ES-module reader -> immediate device cache or packaged snapshot -> live /api/feed -> publisher RSS / Hacker News Firebase. Fresh and cached items are normalized, deduplicated and sorted newest first. API failures preserve existing stories. Section-specific sources, topics, bookmarks and votes use mf-prefixed device storage. Search, dialogs, reaction and bookmark state are handled in the reader controller.

Reader -> bounded /api/brief requests -> safe article extraction -> server-side Gemini -> validated source-grounded text. Ask me -> /api/ask -> server-side Gemini. No model key is delivered to browser or Android assets. Sparse stories retain headline and original link while the brief is unavailable.

GitHub hourly workflow -> exact repository/ref/workflow OIDC validation -> /api/prepare-news -> public article extraction and multi-layout briefs -> bounded checkpoint branch -> checked-in snapshots -> Git-connected Vercel deployment. Snapshots are first-paint/offline data, never the sole refresh mechanism. The worker can bootstrap its checkpoint from existing validated snapshots.

Android com.myfeed.reader opens https://myfeed-iota.vercel.app/, falls back to bundled snapshots if navigation fails, opens publisher links externally, and migrates old preview settings to the live origin. A native layout supplies system-bar insets. DOM storage persists device state; there is no JavaScript/native bridge. The original SiddharthTube repository/app is separate and unchanged.
