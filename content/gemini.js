// Gemini content script. Prompt-injection and extraction plumbing lives in
// content/shared.js (loaded first — see manifest.json).
const { registerApplyMode, registerExtract } = globalThis.ACB;

registerApplyMode('Gemini');

registerExtract('Gemini', () => document.querySelectorAll('[data-message], [jsname]'));
