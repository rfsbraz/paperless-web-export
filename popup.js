const status = document.getElementById('adapter-status');

function renderCount(count) {
  if (count === 0) {
    status.textContent = 'Site adapters: none bundled yet.';
    return;
  }
  status.textContent = `Site adapters: ${count} bundled.`;
}

const response = await chrome.runtime.sendMessage({ type: 'adapters:list' });
renderCount(Array.isArray(response?.adapters) ? response.adapters.length : 0);
