# Política de Privacidad

**JEYSISoft ERP Cloud Chrome Extension**

Última actualización: 12 de mayo de 2026

## Recopilación de datos

Esta extensión **NO recopila, almacena ni transmite ningún dato personal o información del usuario**.

## Almacenamiento local

La extensión utiliza exclusivamente `chrome.storage.local` para guardar una única preferencia del usuario: el estado del interruptor ON/OFF. Este dato:

- Se almacena **únicamente** en el navegador del usuario.
- **Nunca** se envía a servidores externos, APIs ni terceros.
- **No** incluye identifiers personales, historial de navegación ni contenido de páginas visitadas.
- Puede ser eliminado por el usuario en cualquier momento desde `chrome://extensions` → "Opciones de la extensión" o desinstalando la extensión.

## Permisos

La extensión solicita los siguientes permisos, cada uno con un propósito específico y limitado:

| Permiso | Propósito |
|---|---|
| `storage` | Guardar el estado ON/OFF del bloqueo de atajos |
| `content_scripts` en `http://*/*, https://*/*` | Interceptar atajos de teclado del navegador en todas las páginas web |
| `commands` (Ctrl+Shift+K/L/D) | Permitir que la extensión capture combinaciones de teclado globales |

## Comunicación con terceros

La extensión **no realiza ninguna comunicación externa**. No hay pings, telemetría, analytics, publicidad ni conexiones a servidores de ningún tipo.

## Cambios en esta política

Si esta política de privacidad cambia en el futuro, se actualizará la fecha de "Última actualización" al inicio del documento.

## Contacto

Si tienes preguntas sobre esta política de privacidad, puedes contactar a través del repositorio del proyecto.
