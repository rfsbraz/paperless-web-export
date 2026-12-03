import { registry } from './src/adapters/index.js';

export function handleMessage(message) {
  if (message?.type === 'adapters:list') {
    return {
      adapters: registry.list().map(adapter => ({ id: adapter.id, name: adapter.name }))
    };
  }
  if (message?.type === 'adapters:detect') {
    return { candidates: registry.detect(message.url) };
  }
  return undefined;
}

if (globalThis.chrome?.runtime?.onMessage) {
  chrome.runtime.onMessage.addListener((message, _sender, reply) => {
    const response = handleMessage(message);
    if (response === undefined) {
      return undefined;
    }
    reply(response);
    return undefined;
  });
}
