# Architecture

Browser -> bundled ES module reader and newspaper snapshots. Browser -> Vercel /api/feed for RSS and Hacker News. Browser -> /api/brief and /api/ask -> server-side model provider. Publication catalogs, deduplication and chronological ordering are pure modules. Public-fetch guards article/RSS retrieval against private-network destinations.

Newspaper snapshots contain device-specific prepared briefs, avoiding generation during initial display. Hacker News and Substack use on-demand article extraction and briefs. Reading cards support vertical scroll snapping and touch navigation. Local storage persists sources/topics, bookmarks and reactions under mf-prefixed keys. This app does not currently enable cloud profile sync.

Background preparation code is retained with MyFeed-specific OIDC repository identity. The workflow is manual-only until its deployment URL is configured. It publishes prepared snapshots to Git, triggering deployment. No credentials or private profiles belong in snapshots. Original SiddharthTube remains separate.
