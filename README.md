# MyFeed

Independent print-media reader extracted from SiddharthTube. Sections: Newspapers (India, World, UPSC, Editorial), Hacker News, Substack. Each section has independent source/topic preferences. Saved stories and preferences persist locally. Newspaper snapshots ship with the app so first visits do not wait for AI generation. Other feeds use RSS/API collection and on-demand brief generation. Ask me uses server-side Gemini credentials.

Run `npm install`, `npm run build`, `npm run dev`. Add secrets only to ignored `.env` or Vercel server environments. Never commit credentials.

Deployment: connect this repository to Vercel; build/output settings are in vercel.json. Configure GEMINI_API_KEY, LLM_PROVIDER and GEMINI_MODEL. New production domains need their own OAuth redirect configuration before enabling account sync. This initial extraction stores reading preferences on the device; cloud account sync is not enabled.

The news preparation workflow must be configured with this repository's numeric GitHub ID and the deployed MyFeed URL before scheduled generation is enabled. Checked-in newspaper snapshots are the initial seed, not a live refresh service.
