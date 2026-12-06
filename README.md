# Sunday Letter

A family magazine studio for Android and the browser. Gather photographs, written memories and familiar voices into an issue you can read together or keep as a self-contained file.

© 2026 dabcd13. All rights reserved. See the [copyright and reuse terms](COPYRIGHT.md).

![A family sharing an old garden photograph around the table](docs/media/cover.jpg)

[Download the 12-second tour (MP4)](https://github.com/dabcd13/Sunday-Letter/raw/refs/heads/main/docs/media/tour.mp4) · Browse the family bookshelf and open the sample magazine.

<details>
<summary>Preview a screen from the tour</summary>

![Sample issue open in the Sunday Letter reader](docs/media/preview.jpg)

</details>

![Sunday Letter bookshelf with the fictional December sample issue and its three stories](docs/bookshelf.jpg)

## Open the app

Double-click **web/index.html** in Chrome or Edge. Choose **Read sample issue** to browse the fictional Fernandes family edition. Select **New issue** to start your own. The local browser app opens without an account, installation or API key.

| View | What you can do |
|---|---|
| **Bookshelf** | Browse covers, open an edition or jump directly to a story in the sample. |
| **Issue editor** | Add photos, written stories and voice clips, set the cover details and reorder stories. |
| **AI visual storyteller** | Turn written memories into editable photo panels using a chat assistant of your choice. Optional direct generation supports Ollama or a compatible hosted endpoint. |
| **Reader** | Read photo spreads, listen to contributors and export an offline HTML keepsake or printable edition. |
| **Family server** | Pair devices, receive single-use contributions for review, share a read-only snapshot and revoke a link. |

## Run from source

With Node.js 22 or newer, run these commands in the project folder.

```sh
npm ci
npm run build
npm test
npm start
```

Open **http://127.0.0.1:4174**. The terminal displays the editor key for local server testing. Use a stable private key and HTTPS when hosting for your family. Browser drafts are tied to the app’s location and browser profile. Export a keepsake or sync drafts before changing devices or moving to a new site.

## Publish or extend it

- **First GitHub repo?** Follow the [GitHub Desktop and Pages guide](docs/PUBLISH.md) to publish the source and an optional browser demo.
- **Want sharing, direct AI or Android?** The [setup guide](docs/SETUP.md) covers server settings, generation options, APK builds, credits and storage.
- **Working on the interface?** Edit the source files and run the build. GitHub Actions checks that the generated browser app matches its source and builds a debug APK.

| Path | Contents |
|---|---|
| `src/` | Page layout, editorial views, visual styles, editing flows and AI storyboard UI |
| `assets/` | Offline photographs, typefaces and font license notices |
| `web/index.html` | Generated standalone app used by the browser and bundled in Android |
| `server.mjs`, `ai.mjs` | Family server and model adapters |
| `android/` | Android project, local WebView, microphone access, export and printing |
| `test/` | Family sharing, sync and AI adapter tests |
| `.github/workflows/` | Verification, Android build and manually triggered Pages deployment |
