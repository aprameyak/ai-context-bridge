# Privacy Policy

AI Context Bridge has no server, no accounts, and sends nothing anywhere. Everything it does happens inside your browser.

## What it does

When you click Extract on a supported AI chat page (ChatGPT, Claude, Gemini, Perplexity, or DeepSeek), a content script reads the conversation text out of that page's DOM and copies it, as Markdown, to your system clipboard with `navigator.clipboard.writeText`. A short preview is shown in the popup while it's open; that preview is not saved anywhere.

## What is stored

Nothing. The `storage` permission is declared in the manifest but the extension does not currently read or write anything to it.

## What leaves your device

Nothing. There are no network requests anywhere in this extension — no server, no analytics, no telemetry.

## Page access

The extension only runs its content scripts on the specific AI chat domains listed in its manifest (`host_permissions`). It reads the conversation content on that page to extract it; it does not read or modify anything else on the page, and does not run on any other site.

## Permissions

| Permission | Why |
| --- | --- |
| `activeTab`, `scripting` | Detect which AI provider you're on and extract the conversation |
| `clipboardWrite` | Copy the extracted Markdown to your clipboard |
| `storage` | Declared, not currently used |
| Host permissions (chat.openai.com, claude.ai, gemini.google.com, perplexity.ai, deepseek.com) | Run the extraction content script only on these AI chat sites |

## Changes

Changes to this policy are recorded in the repository history.
