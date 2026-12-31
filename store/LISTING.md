# App Store listing (draft)

- **Name:** Page Summarizer
- **Subtitle (30 chars max):** Summaries with your own AI
- **Primary category:** Productivity
- **Price:** Free
- **Keywords (100 chars max):** summarize,summary,tldr,article,webpage,AI,Claude,OpenAI,Gemini,explain,reader
- **Support URL:** https://pronouncedjerry.github.io/page-summarizer/
- **Privacy policy URL:** https://pronouncedjerry.github.io/page-summarizer/privacy/
- **Marketing URL (optional):** https://github.com/pronouncedJerry/page-summarizer

## Promotional text (170 chars)
One click for a short summary of any page. Ask follow-up questions. Add your own "Explain like I'm…" sections. Works with Claude, OpenAI, Gemini or your own server.

## Description
Page Summarizer gives you the point of any web page in a few seconds.

Click the toolbar button and get 3 to 5 plain bullet points, more for dense pages. Below them, collapsible explanations in the style you choose. Ask a follow-up question in the box underneath, and highlight text first if you want the answer to focus on that passage.

BRING YOUR OWN AI
Use your own account with Anthropic (Claude), OpenAI or Google Gemini, or point it at any OpenAI-compatible server, including models running on your own computer. You pay your provider directly. There is no subscription and no account with us.

MAKE THE EXPLANATIONS YOURS
"Explain like I'm 5" comes built in. Edit it, or add as many of your own as you like: "Explain like I'm a lawyer", "What are the risks?", "Translate the key points to Spanish". Reorder or delete them any time.

PRIVATE BY DESIGN
Nothing goes through our servers, because there aren't any. Your keys and settings stay on your Mac. A page is sent to your chosen provider only when you click the button. Summaries are remembered per page until you quit Safari, so reopening the popup is instant, and the refresh button redoes it.

REQUIREMENTS
An API key from a supported provider (or a local model server). Safari on macOS.

## What's New (1.0)
First release.

## App Review notes (paste into App Store Connect)
Page Summarizer is a Safari extension. To enable it: Safari > Settings > Extensions > tick Page Summarizer, then allow it on websites.
It needs an AI provider API key, which the reviewer must enter in the extension's Settings (gear icon in the popup). A dedicated, spend-capped test key for Anthropic is provided in the "Sign-in information" notes field. Steps: open any article in Safari, click the sparkles toolbar button; you should see bullet points and a collapsed "Explain like I'm 5" section; type a question in the box below to test follow-ups.
The extension requests access to all websites so it can read the page the user chooses to summarize, only when the toolbar button is clicked. Page text is sent only to the provider the user selected, after the user accepts a consent note in Settings. The app has no developer servers.

## Age rating and privacy answers (confirm in App Store Connect)
- **App Privacy label:** recommended "Data Not Collected". The developer never receives user data; page content goes straight from the user's browser to the provider the user chose, with the user's own key, after an explicit consent step. (If you want to be conservative, declare "User Content", not linked to identity, used for App Functionality.)
- **Age rating:** answer the questionnaire honestly. Web content is unrestricted and the app produces AI-generated text, so expect a 12+ or higher result.
- **Encryption:** the app only uses standard HTTPS, so it qualifies for the export exemption (`ITSAppUsesNonExemptEncryption = NO`).
- **Test key:** create a dedicated key with a low spend limit for review. Put it only in App Store Connect's review notes, never in a repo. Revoke it after approval.
