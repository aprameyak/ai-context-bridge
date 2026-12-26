// Claude content script. Prompt-injection and extraction plumbing lives in
// content/shared.js (loaded first — see manifest.json).
const { registerApplyMode, registerExtract } = globalThis.ACB;

registerApplyMode('Claude');

registerExtract(
  'Claude',
  () => document.querySelectorAll('[data-testid*="message"], [class*="message"]'),
  (text) => !/^Claude (can|may) make mistakes/i.test(text)
);
