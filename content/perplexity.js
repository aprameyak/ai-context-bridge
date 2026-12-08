// Perplexity content script. Prompt-injection and extraction plumbing lives
// in content/shared.js (loaded first — see manifest.json).
const { registerApplyMode, registerExtract } = globalThis.ACB;

registerApplyMode('Perplexity');

registerExtract('Perplexity', () =>
  document.querySelectorAll('[role="article"], [class*="message"]')
);
