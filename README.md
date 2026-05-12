# ERP Shortcut Blocker

Extensión para Google Chrome (Manifest V3) que desactiva atajos de teclado
del navegador cuando el usuario está trabajando en una aplicación ERP,
evitando ambigüedades con combinaciones como `Ctrl+K`, `F1`, `Escape`, etc.

## Instalación (modo desarrollador)

1. Abre Chrome y ve a `chrome://extensions/`.
2. Activa **"Modo de desarrollador"** (esquina superior derecha).
3. Haz clic en **"Cargar extensión sin empaquetar"**.
4. Selecciona la carpeta donde están estos archivos.
5. La extensión aparecerá en la barra. Abre el popup y activa el toggle.

## Cambiar el dominio objetivo

Edita **`manifest.json`** y busca esta línea:

```json
"matches": ["https://erp.miempresa.com/*"]
```

Reemplaza `https://erp.miempresa.com` por la URL de tu ERP. También
actualiza la línea correspondiente en **`popup.js`** (la misma URL se usa
para notificar a las pestañas cuando cambia el toggle).

Después de editar, vuelve a `chrome://extensions/` y haz clic en el icono
de recarga de la extensión.

## Atajos bloqueados

| Tecla              | Método                  | ¿Funciona siempre? |
|--------------------|-------------------------|--------------------|
| `Escape`           | content script (capture)| ✅ Sí             |
| `F1`               | content script (capture)| ✅ Sí             |
| `F5`               | content script (capture)| ✅ Sí             |
| `Ctrl+K`           | content script (fallo)  | ⚠ No – Chrome lo intercepta a nivel de navegador |
| `Ctrl+L`           | content script (fallo)  | ⚠ No              |
| `Ctrl+D`           | content script (fallo)  | ⚠ No              |
| `Alt+←` / `Alt+→` | content script (capture)| ✅ Sí             |
| `Ctrl+Shift+K/L/D` | Comando global          | ✅ Sí (alternativa)|

## Limitaciones importantes

Chrome **NO permite** que una extensión anule atajos como `Ctrl+K`, `Ctrl+L`
o `Ctrl+D` porque son procesados por el navegador antes de llegar a la página.
Para mitigarlo, la extensión ofrece dos alternativas:

1. **Comandos globales** (`Ctrl+Shift+K/L/D`): se declaran con `"global": true`
   y Chrome los entrega al service worker de la extensión. El content script
   lanza un evento personalizado `erp-shortcut-blocked` en la página. La ERP
   puede escucharlo así:

   ```js
   document.addEventListener('erp-shortcut-blocked', (e) => {
     if (e.detail.key === 'k') {
       // Ctrl+Shift+K fue presionado
     }
   });
   ```

2. **PWA / ventana independiente**: si la ERP se ejecuta como una aplicación
   instalada (modo ventana), Chrome no aplica los atajos de navegador y la
   página recibe todos los eventos de teclado sin interferencia.

## Comandos regulares (no globales)

`Ctrl+K`, `Ctrl+L` y `Ctrl+D` también se declaran como comandos regulares
(sin `"global": true`) por si en el futuro Chrome cambia su comportamiento.

## Persistencia

El estado del toggle (ON/OFF) se guarda en `chrome.storage.local` y persiste
entre sesiones del navegador.

## Archivos del proyecto

```
├── manifest.json   → Configuración MV3, permisos, comandos
├── content.js      → Intercepta keydown en la página ERP
├── background.js   → Service worker, maneja comandos globales
├── popup.html      → Interfaz del popup
├── popup.js        → Lógica del popup
├── popup.css       → Estilos del popup
├── icons/          → Iconos placeholder
└── README.md       → Este archivo
```
