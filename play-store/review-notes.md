# Play submission review notes

Prepared: signed release AAB, Android 16 / API 36 target, no debug flag, existing public publisher identity/contact, store-description draft, privacy/support pages, source attribution and live feeds. Requested horizontal/vertical gestures are separate and covered by browser tests.

Owner must review:
- Google Play's Developer Program Policy and US export-law declarations shown on Create app. These have NOT been accepted by the agent.
- Current identity/trader declarations and production-access status in the existing personal account. Home showed two apps in Closed testing and zero Production apps. Do not assume previous test uploads waive production-access testing requirements.
- News & Magazine declaration (aggregator, ownership/editorial information), content rating, intended audience and country distribution.
- Data safety: Ask me sends the entered question and recent conversation context to the app backend and Google Gemini. IP/network metadata may be processed in hosting/abuse-prevention logs. Bookmarks/preferences remain on the device. Do not claim no collection/sharing without reviewing actual AI-provider billing/data-use/retention settings and Play's service-provider exceptions.
- Applicability of Google Play's AI-generated-content policies and in-app reporting requirements before public release. A production moderation/reporting workflow has not been declared complete by this preparation.
- This newly generated upload key is private and local. Back up .private/myfeed-upload.p12 together with .private/play-signing.json securely; never commit/upload private signing material. Play App Signing enrollment must be completed in Console.

Debug APK and Play release are signed differently. The debug APK is an upgrade for previous local debug builds. A Play-signed install cannot automatically replace a debug-signed install of the same package; plan preference/bookmark transfer before moving existing testers to Play. Do not uninstall an existing user app without saving its data.

Submission remains a draft until the owner completes the declarations and any account/testing requirements and approves production publication. No submission/approval outcome is guaranteed.

Official references:
https://support.google.com/googleplay/android-developer/answer/11926878
https://support.google.com/googleplay/android-developer/answer/9935326/news
https://support.google.com/googleplay/android-developer/answer/16189314
https://support.google.com/googleplay/android-developer/answer/14151465
https://support.google.com/googleplay/android-developer/answer/9859455
