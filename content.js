/**
 * content.js
 *
 * Intercepta atajos de teclado del navegador en todas las páginas.
 * Solo ejecuta preventDefault() para bloquear la acción nativa del
 * navegador (Ctrl+K abre búsqueda, Ctrl+L selecciona la barra, etc.)
 * sin detener la propagación del evento, para que la aplicación web
 * pueda recibir y procesar el atajo.
 *
 * Atajos que Chrome procesa a nivel de navegador (Ctrl+K, Ctrl+L, Ctrl+D)
 * NO pueden ser interceptados aquí porque el navegador los consume antes
 * de que lleguen al content script. Para esos casos se usa la API commands
 * del manifiesto + background.js.
 */

// ────────────────────────────────────────────────────────────────────────────
// CONFIGURACIÓN: agrega o quita atajos libremente en este array.
// Cada entrada es un objeto con las propiedades:
//   key       : string  – event.key a coincidir (ej. "Escape", "F1", "k", "ArrowLeft")
//   ctrlKey   : boolean – opcional, true si se requiere Ctrl pulsado
//   altKey    : boolean – opcional, true si se requiere Alt pulsado
//   shiftKey  : boolean – opcional, true si se requiere Shift pulsado
//   metaKey   : boolean – opcional, true si se requiere Meta (Win/Cmd) pulsado
// ────────────────────────────────────────────────────────────────────────────
const BLOCKED_SHORTCUTS = [
  { key: 'Escape' },
  { key: 'F1' },
  { key: 'F5' },
  { ctrlKey: true, key: 'k' },
  { ctrlKey: true, key: 'd' },
  { ctrlKey: true, key: 'l' },
  { altKey: true, key: 'ArrowLeft' },
  { altKey: true, key: 'ArrowRight' },
];

let enabled = true;

// Lee estado inicial del storage
chrome.storage.local.get('enabled').then((data) => {
  enabled = data.enabled !== false;
});

// Escucha cambios de estado enviados por popup / background
chrome.runtime.onMessage.addListener((message) => {
  if (message.action === 'toggle-state') {
    enabled = message.enabled;
  }

  // Cuando un comando global (Ctrl+Shift+K, Ctrl+Shift+L, Ctrl+Shift+D) es
  // disparado, Chrome ya consumió el keydown original. Enviamos un evento
  // personalizado a la página para que la ERP pueda reaccionar.
  if (message.action === 'global-shortcut-pressed') {
    const keyMap = {
      'block-ctrl-shift-k': { key: 'k', ctrlKey: true, shiftKey: true },
      'block-ctrl-shift-l': { key: 'l', ctrlKey: true, shiftKey: true },
      'block-ctrl-shift-d': { key: 'd', ctrlKey: true, shiftKey: true },
    };
    const detail = keyMap[message.command];
    if (detail) {
      document.dispatchEvent(new CustomEvent('erp-shortcut-blocked', { detail }));
    }
  }
});

// Intercepta keydown con capture: true para ejecutarse antes que cualquier
// otro listener en la página, incluyendo los de la propia ERP.
document.addEventListener(
  'keydown',
  (event) => {
    if (!enabled) return;

    for (const shortcut of BLOCKED_SHORTCUTS) {
      if (matchesShortcut(event, shortcut)) {
        event.preventDefault();
        return;
      }
    }
  },
  { capture: true }
);

function matchesShortcut(event, shortcut) {
  if ('ctrlKey' in shortcut && event.ctrlKey !== shortcut.ctrlKey) return false;
  if ('altKey' in shortcut && event.altKey !== shortcut.altKey) return false;
  if ('shiftKey' in shortcut && event.shiftKey !== shortcut.shiftKey) return false;
  if ('metaKey' in shortcut && event.metaKey !== shortcut.metaKey) return false;

  return event.key.toLowerCase() === shortcut.key.toLowerCase();
}
