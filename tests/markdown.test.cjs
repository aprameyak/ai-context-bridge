const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const read = file => readFileSync(resolve(__dirname, '..', file), 'utf8');
const { content_scripts: scripts } = JSON.parse(read('manifest.json'));

// Run each provider with its own extension globals, in manifest load order.
// Only the message listener, selectors and local timestamp are simulated.
function extract(provider, nodes) {
  const file = `content/${provider.toLowerCase()}.js`;
  const entry = scripts.find(entry => entry.js.includes(file));
  assert.ok(entry, `missing manifest entry for ${provider}`);
  const listeners = [];
  const context = vm.createContext({
    chrome: { runtime: { onMessage: { addListener: fn => listeners.push(fn) } } },
    document: { querySelectorAll: selector => nodes.get(selector) || [] },
    Date: class {
      toLocaleString() { return '11/9/2026, 8:05:00 AM'; }
    },
  });
  for (const script of entry.js) {
    vm.runInContext(read(script), context, { filename: script });
  }
  const responses = [];
  for (const listener of listeners) {
    listener({ action: 'extract' }, {}, response => responses.push(response));
  }
  assert.equal(responses.length, 1);
  return responses[0];
}

const selectors = {
  ChatGPT: '[data-message-id]',
  Claude: '[data-testid*="message"], [class*="message"]',
  Gemini: '[data-message], [jsname]',
  Perplexity: '[role="article"], [class*="message"]',
  DeepSeek: '[class*="message"], [data-message]',
};

for (const [provider, selector] of Object.entries(selectors)) {
  test(`${provider}: trimmed messages, separators and timestamp`, () => {
    const messages = [
      { innerText: '  First question  ' },
      { innerText: ' \n ' },
      {},
      { innerText: 'Answer:\n- **one**\n- two  ' },
    ];
    if (provider === 'Claude') messages.push({ innerText: 'Claude can make mistakes.' });
    const result = extract(provider, new Map([[selector, messages]]));
    assert.equal(result.success, true);
    assert.equal(result.provider, provider);
    assert.equal(result.content, [
      `# Conversation from ${provider}`,
      '',
      'First question',
      '',
      '---',
      '',
      'Answer:',
      '- **one**',
      '- two',
      '',
      '---',
      '',
      '*Extracted on 11/9/2026, 8:05:00 AM*',
    ].join('\n'));
  });
}

test('ChatGPT: fallback selector preserves single-message layout', () => {
  const result = extract('ChatGPT', new Map([
    ['div[class*="message"]', [{ innerText: 'Hello' }]],
  ]));
  assert.equal(result.content,
    '# Conversation from ChatGPT\n\nHello\n\n---\n\n*Extracted on 11/9/2026, 8:05:00 AM*');
});

test('Claude: no document for empty or filtered messages', () => {
  const result = extract('Claude', new Map([
    [selectors.Claude, [{ innerText: '  ' }, { innerText: 'Claude may make mistakes.' }]],
  ]));
  assert.equal(result.success, false);
  assert.equal(result.content, undefined);
});
