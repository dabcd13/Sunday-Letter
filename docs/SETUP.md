# Run and configure Sunday Letter

Make a monthly family magazine with photographs, written stories and voice clips. In the project root, double-click **web/index.html** in Chrome or Edge. Choose **Read sample issue** or **New issue**. On a personal issue, add a story, select a photo and write a caption or attach audio. Microphone recording requires browser permission and a supported secure context. Audio files work without microphone permission.

**Read issue** opens the reading layout. **Download keepsake** saves a self-contained HTML magazine, including its photos and playable audio. Print / PDF provides a paper edition. Local drafts use IndexedDB in the current browser or app. Clearing its storage erases the drafts. The standalone reader export can be opened independently and shared by the editor.

## Family server and invitations

Requires Node.js 22+. Run npm start from this folder and open http://127.0.0.1:4174. In Family sync, enter that address and the editor key printed in your terminal. Save connection, or upload/download your bookshelf manually. A download replaces all local drafts. The server rejects uploads from a stale revision. Export any locally edited issues before replacing the device copy.

For use across devices, host the server on persistent storage behind HTTPS. Set FAMILY_KEY to a long random secret, FAMILY_HOST to the intended listening address, and PORT as needed. Keep the editor key within your editor group. Each installation hosts one family's data. Anyone with server filesystem access can read .family/family.json. A multi-family subscription service would need separate accounts, isolated storage, billing and recovery.

From an issue, **Collect a family story** creates a single-use browser link with a question and optional photo. Send the link to a relative. Reopen the same panel to review their contribution and add it to your local draft. Upload your revised drafts to sync them. **Share issue** creates a read-only snapshot. Copy its link into your message. Revoking a link ends future server access. Exported files and previously downloaded copies remain with recipients. Links rely on the server being reachable. Remote microphone recording requires HTTPS. There is no automatic monthly sending or printing service.

## Android and development

The Android project bundles web/index.html using WebViewAssetLoader. It supports a system photo/audio picker, microphone permission, export through the document picker, and Android printing. Import android/ into Android Studio with SDK 35, JDK 17 and an installed Gradle 8.11.1 distribution. Run gradle -p android :app:assembleDebug to build the debug APK. GitHub Actions includes a build workflow. Play Store release signing, deployment and physical device testing are separate.

Run npm test for the server tests. Edit src/layout.html, src/style.css, src/views.js, src/storyboard.js and src/app.js, then run npm run build to regenerate the standalone web app. No Node dependencies are required.

## Sample imagery

The sample family and captions are fictional. The three editorial photographs are embedded for offline viewing. Original image sources:
- https://images.unsplash.com/photo-1517248135467-4c7edcad34c4
- https://images.unsplash.com/photo-1416879595882-3373a0480b5b
- https://images.unsplash.com/photo-1495474472287-4d71bcdd2085

## AI visual storyteller

In a personal issue with stories, open **AI visual summary**. Pick a writing style and language. **My AI chat** works with an existing free chat account or an offline assistant. Copy the brief, paste it in that assistant, then paste the JSON reply back. Review and edit before saving. Each panel uses the matching original photo when available. The AI receives story titles and written memories. It does not inspect the photos or transcribe voice clips. The approved summary appears in the reader, printable edition, shared snapshots and downloadable keepsake.

For direct generation, pair the app with your own family server. Run Ollama on the same machine, install a local chat model, and set FAMILY_AI_MODEL to its installed model name before starting the server. For example, after installing Ollama run `ollama pull qwen2.5:3b`. In Windows PowerShell run `$env:FAMILY_AI_MODEL="qwen2.5:3b"` followed by `npm start`. Select **Connected model** in the app. Local inference uses your hardware and has no per-request API fee.

Alternatively set FAMILY_AI_URL to a trusted provider's full HTTPS OpenAI-compatible chat completions endpoint, FAMILY_AI_MODEL to its model ID and FAMILY_AI_KEY to your own API credential if required. The key stays on your server. Select a provider and model with a free quota for zero provider charges; hosted providers set their own limits and prices. Every paired editor can use the configured connection. For another assistant or a consumer subscription without API access, use My AI chat. Only the reviewed brief leaves the app for generation; connecting a family server for sync is a separate action.

## Bundled typography

The UI uses Fraunces and DM Sans. The font files and accompanying SIL Open Font Licenses are in [assets/fonts](../assets/fonts/). The build embeds the fonts and their license notices in the standalone app and exported keepsakes.
