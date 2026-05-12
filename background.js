/**
 * background.js – Service Worker
 *
 * Maneja los comandos globales declarados en manifest.json.
 *
 * ─── LIMITACIONES CONOCIDAS ──────────────────────────────────────────────────
 * Chrome NO permite declarar como "global": true combinaciones que entren en
 * conflicto con atajos nativos del navegador (Ctrl+K, Ctrl+L, Ctrl+D, etc.).
 * La API commands con "global" solo acepta Ctrl+Shift+[A-Z0-9] en Windows/Linux
 * y Command+Shift+[A-Z0-9] en Mac.
 *
 * Solo se usan comandos GLOBALES (Ctrl+Shift+K, Ctrl+Shift+L, Ctrl+Shift+D)
 * porque son los únicos que Chrome entrega al service worker. Cuando se
 * disparan, la extensión notifica al content script, que lanza un evento
 * personalizado 'erp-shortcut-blocked' en la página.
 *
 * ─── RECOMENDACIÓN ──────────────────────────────────────────────────────────
 * Si la ERP necesita Ctrl+K (u original), la opción más robusta es ejecutarla
 * como aplicación instalada (PWA) o en modo ventana sin decoraciones, donde
 * Chrome no intercepta esos atajos. O bien migrar la funcionalidad de la ERP
 * a usar Ctrl+Shift+K y delegar en el evento personalizado de esta extensión.
 * ────────────────────────────────────────────────────────────────────────────
 */

// Actualiza el badge (ON/OFF) al arrancar o cuando cambia el estado
function updateBadge(enabled) {
  chrome.action.setBadgeText({ text: enabled ? 'ON' : 'OFF' });
  chrome.action.setBadgeBackgroundColor({ color: enabled ? '#4CAF50' : '#F44336' });
}

// Estado inicial al instalar la extensión
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get('enabled', (data) => {
    const state = data.enabled !== false;
    chrome.storage.local.set({ enabled: state });
    updateBadge(state);
  });
});

// Reacciona a cambios en storage (cuando el popup cambia el toggle)
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.enabled) {
    updateBadge(changes.enabled.newValue !== false);
  }
});

// Maneja comandos globales (Ctrl+Shift+K, Ctrl+Shift+L, Ctrl+Shift+D)
chrome.commands.onCommand.addListener((command) => {
  chrome.storage.local.get('enabled', (data) => {
    if (data.enabled === false) return;

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'global-shortcut-pressed', command }).catch(() => {});
      }
    });
  });
});
