document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('toggle');
  const status = document.getElementById('status');

  chrome.storage.local.get('enabled', (data) => {
    const enabled = data.enabled !== false;
    toggle.checked = enabled;
    updateStatus(enabled);
  });

  toggle.addEventListener('change', () => {
    const enabled = toggle.checked;
    chrome.storage.local.set({ enabled });
    updateStatus(enabled);

    chrome.tabs.query({}, (tabs) => {
      for (const tab of tabs) {
        chrome.tabs.sendMessage(tab.id, { action: 'toggle-state', enabled }).catch(() => {});
      }
    });
  });

  function updateStatus(enabled) {
    status.textContent = enabled ? 'Activo' : 'Inactivo';
    status.className = enabled ? 'status-on' : 'status-off';
  }
});
