// ChatGPT content script. Prompt-injection and extraction plumbing lives in
// content/shared.js (loaded first — see manifest.json).
const { registerApplyMode, registerExtract } = globalThis.ACB;

registerApplyMode('ChatGPT');

registerExtract('ChatGPT', () => {
  // Primary selector; fall back to broader message-div matching.
  const primary = document.querySelectorAll('[data-message-id]');
  if (primary.length > 0) return primary;
  return document.querySelectorAll('div[class*="message"]');
});
