# Release checklist (Mac App Store)

Done by Claude on the Mac unless marked **You**.

1. **You:** in App Store Connect > Apps > "+", create the app record: platform macOS, name Page Summarizer, bundle ID `com.gerriediaz.PageSummarizer` (register it first under Certificates, IDs & Profiles if it isn't listed), SKU anything unique.
2. Project settings: category Productivity, version 1.0 / build 1, App Sandbox on for both targets (the converter enables it), `ITSAppUsesNonExemptEncryption` = NO, minimum macOS set to a release most people have, app icon set (1024px included in the asset catalog), host app window text rewritten as short enable-the-extension instructions.
3. Archive in Release with automatic signing and the personal team, then upload the build to App Store Connect (Xcode Organizer, or `xcodebuild -exportArchive` with `method=app-store-connect`). Xcode creates the Mac App Store distribution certificate and profiles automatically.
4. **You:** in App Store Connect, wait for the build to finish processing, then fill the listing from `LISTING.md`, add the privacy policy and support URLs, upload 3 to 5 screenshots (Mac: 1280x800 or larger, 16:10), answer the privacy and age questionnaires, and paste the review notes with a spend-capped test key.
5. **You:** select the build and press "Add for Review", then "Submit".
6. Review usually takes 1 to 3 days. If rejected, paste me the message and I'll fix and re-upload.
