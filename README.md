# Sorteo - Academia de Informática

Frontend estático para Vercel con una función serverless que comunica el formulario con Google Apps Script y Google Sheets.

## Estructura

- `index.html`: formulario y pantallas de estado.
- `css/styles.css`: identidad visual.
- `js/app.js`: validación e interacción del formulario.
- `api/registrar.js`: intermediario privado entre Vercel y Apps Script.

## Variables de entorno en Vercel

Configurar en Project Settings → Environment Variables:

- `APPS_SCRIPT_URL`: URL de implementación de la aplicación web de Google Apps Script terminada en `/exec`.
- `API_SECRET`: el mismo valor guardado en las propiedades del script de Apps Script con el nombre `API_SECRET`.

No guardar secretos en archivos del repositorio.

## Publicación

Importar este repositorio en Vercel. No requiere comando de build para este proyecto estático con función serverless.

## Importante

Antes de usar en producción, verificar que la implementación de Apps Script esté publicada como aplicación web, ejecutándose como el propietario y accesible para solicitudes externas. Probar una inscripción controlada y confirmar el registro en la hoja.
