// Shared helpers for AI Context Bridge content scripts.
//
// Loaded before every provider script (see manifest.json content_scripts),
// in the extension's isolated world, so provider scripts can use the
// globals defined here directly. Keeping the prompt-injection and
// extraction plumbing in one place means new providers only need to
// declare their DOM selectors.

(function () {
  'use strict';

  const PROMPT_SELECTOR = 'textarea, [contenteditable="true"], [role="textbox"]';
  const MAX_DRAFT_LENGTH = 100;

  /**
   * Find a visible, editable composer that is empty or holds only a short
   * draft. Hidden elements (offsetParent === null), disabled composers,
   * and inputs already holding a drafted message must never be overwritten.
   */
  function findPromptTarget() {
    const candidates = document.querySelectorAll(PROMPT_SELECTOR);
    for (const el of candidates) {
      if (el.offsetParent === null) continue;
      if (el.disabled || el.getAttribute('aria-disabled') === 'true') continue;
      const draft = (el.innerText || el.value || '').trim();
      if (draft.length >= MAX_DRAFT_LENGTH) continue;
      return el;
    }
    return null;
  }

  /** Set prompt text uniformly on a <textarea> or contenteditable element. */
  function injectPrompt(target, prompt) {
    const fullPrompt = `${prompt}\n\n---\n\nPlease keep this behavior mode active for our conversation.`;
    if (target.tagName === 'TEXTAREA') {
      target.value = fullPrompt;
      target.dispatchEvent(new Event('input', { bubbles: true }));
      target.dispatchEvent(new Event('change', { bubbles: true }));
    } else {
      target.innerText = fullPrompt;
      target.textContent = fullPrompt;
      target.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  /** Register the generic applyMode listener for one provider. */
  function registerApplyMode(providerName) {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action !== 'applyMode') return;
      try {
        const target = findPromptTarget();
        if (!target) {
          sendResponse({
            success: false,
            error: 'Could not find an editable input field',
          });
          return;
        }
        injectPrompt(target, request.prompt);
        sendResponse({
          success: true,
          message: `Mode injected into ${providerName}`,
        });
      } catch (err) {
        sendResponse({ success: false, error: err.message });
      }
    });
  }

  /** Build the shared markdown conversation document. */
  function formatConversation(providerName, messages) {
    return `# Conversation from ${providerName}\n\n${messages.join('\n\n---\n\n')}\n\n---\n\n*Extracted on ${new Date().toLocaleString()}*`;
  }

  /**
   * Register the generic extract listener for one provider.
   * getMessageElements() returns the provider's message elements;
   * shouldInclude(text) optionally filters extracted strings.
   */
  function registerExtract(providerName, getMessageElements, shouldInclude) {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action !== 'extract') return;
      try {
        const messages = [];
        for (const el of getMessageElements()) {
          const text = el.innerText?.trim();
          if (!text || text.length === 0) continue;
          if (shouldInclude && !shouldInclude(text)) continue;
          messages.push(text);
        }
        if (messages.length === 0) {
          sendResponse({
            success: false,
            error: 'No messages found. Make sure the conversation is loaded.',
          });
          return;
        }
        sendResponse({
          success: true,
          content: formatConversation(providerName, messages),
          provider: providerName,
        });
      } catch (err) {
        sendResponse({ success: false, error: err.message });
      }
    });
  }

  globalThis.ACB = {
    findPromptTarget,
    injectPrompt,
    registerApplyMode,
    registerExtract,
    formatConversation,
  };
})();
