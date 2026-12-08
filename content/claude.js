chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'applyMode') {
    try {
      const modePrompt = request.prompt;
      const textareas = document.querySelectorAll(
        'textarea, [contenteditable="true"], [role="textbox"]'
      );
      let injected = false;

      for (let textarea of textareas) {
        // Only visible, editable, empty-or-short inputs: hidden elements,
        // disabled composers, and inputs already holding a drafted message
        // must never be overwritten.
        if (textarea.offsetParent === null) continue;
        if (
          textarea.disabled ||
          textarea.getAttribute('aria-disabled') === 'true'
        ) {
          continue;
        }
        if (textarea.innerText?.length >= 100) continue;

        const fullPrompt = `${modePrompt}\n\n---\n\nPlease keep this behavior mode active for our conversation.`;

        if (textarea.tagName === 'TEXTAREA') {
          textarea.value = fullPrompt;
          textarea.dispatchEvent(new Event('input', { bubbles: true }));
          textarea.dispatchEvent(new Event('change', { bubbles: true }));
        } else {
          textarea.innerText = fullPrompt;
          textarea.textContent = fullPrompt;
          textarea.dispatchEvent(new Event('input', { bubbles: true }));
        }

        injected = true;
        break;
      }

      if (injected) {
        sendResponse({ success: true, message: 'Mode injected into Claude' });
      } else {
        throw new Error('Could not find an editable input field');
      }
    } catch (err) {
      sendResponse({ success: false, error: err.message });
    }
  } else if (request.action === 'extract') {
    try {
      const messages = [];
      
      // Claude-specific selectors
      const messageElements = document.querySelectorAll('[data-testid*="message"], [class*="message"]');
      
      messageElements.forEach((el) => {
        const text = el.innerText?.trim();
        if (text && text.length > 0 && !text.includes('Claude')) {
          messages.push(text);
        }
      });
      
      if (messages.length === 0) {
        sendResponse({
          success: false,
          error: 'No messages found. Make sure the conversation is loaded.'
        });
        return;
      }
      
      const content = `# Conversation from Claude\n\n${messages.join('\n\n---\n\n')}\n\n---\n\n*Extracted on ${new Date().toLocaleString()}*`;
      
      sendResponse({
        success: true,
        content: content,
        provider: 'Claude'
      });
    } catch (err) {
      sendResponse({
        success: false,
        error: err.message
      });
    }
  }
});
