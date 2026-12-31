# Page Summarizer

A Safari extension for macOS. Click the toolbar button for a short bullet summary of the page, collapsed "Explain like I'm…" sections you write yourself, and a follow-up question box. Bring your own key for Claude, OpenAI, Gemini, or any OpenAI-compatible server.

- Mac App Store: coming soon <!-- replace with the App Store link once the listing is live -->
- [Privacy policy](https://pronouncedjerry.github.io/page-summarizer/privacy/) and [support page](https://pronouncedjerry.github.io/page-summarizer/)
- Source of the extension: `extension/` (Manifest V3 web extension, no build step, no dependencies)
- App Store listing text and release checklist: `store/`

## How it works
Pressing the icon reads the current page (only then), sends it with your instructions to the provider you chose in Settings, and shows the result. Results are cached per page in Safari's session storage until you quit Safari. Keys and settings stay in the browser on your Mac. There is no server.

## Build for Safari
Requires Xcode and an Apple developer team for a build that survives Safari restarts.

```bash
xcrun safari-web-extension-converter extension --project-location ~/PageSummarizer --app-name "Page Summarizer" --bundle-identifier com.gerriediaz.PageSummarizer --macos-only
```

Then open the generated project, set the signing team on both targets, and make sure the app target's bundle ID is exactly `com.gerriediaz.PageSummarizer` (the converter may write `...Page-Summarizer`, which breaks the extension's prefix). Xcode 27 projects use `project.xcproj`.

## Settings
Open the ⚙ button in the popup: choose a provider, paste a key, optionally load the model list, edit the explanation sections, and accept the privacy note.

## Support
Open an issue in this repository.

## License
Not yet chosen.
