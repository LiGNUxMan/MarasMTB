# Instrucciones de arquitectura — MarasMTB

## Alcance
- Trabajar en ramas de desarrollo (actualmente beta); no modificar ni publicar main sin aprobación.
- Mantener GPL-3.0-only, avisos y derechos separados de la identidad visual descritos en README. No introducir datos reales o claves en el repo.
- No reescribir las fórmulas sin documentar fuente, unidades, supuestos y casos límite. Son referencias orientativas, no valores certificados ni asesoramiento profesional.
- Mantener navegación, URL anteriores, contenido y exportaciones existentes. Cada herramienta tiene versión independiente en src/lib/versions.ts: subir únicamente la versión de las herramientas modificadas.

## Arquitectura
- Next.js App Router + TypeScript con exportación estática (GitHub Pages). npm run build produce out/. No introducir Route Handlers dinámicos, Server Actions, escritura del filesystem en runtime ni secretos privados en NEXT_PUBLIC_*.
- src/app/: routing, metadata, composición. src/features/<feature>/: componentes separados por secciones, modelos puros, controladores y servicios específicos. src/components/: UI compartida. src/styles/: tema compartido; estilos exclusivos dentro de cada feature. src/lib/: persistencia, servicios e integraciones.
- Las calculadoras migradas conservan temporalmente controladores DOM/canvas aislados en runtime.js (React compone secciones). Para nuevas funciones, preferir componentes React controlados y modelos independientes; no copiar controladores enteros ni scripts inline. Mantener navegación con enlaces completos hasta reemplazar los controladores imperativos; limpiar listeners globales al desmontar. No añadir CSS duplicado ni logos Base64.
- Centralizar clientes de APIs, validación, timeouts, unidades y errores; no pegar fetch dentro de JSX. Analytics central y opcional.

## Datos locales
- No exigir registro al ciclista. Perfil único versionado en localStorage con múltiples bicicletas con ID, nombre, selección activa y pesos compartidos entre herramientas.
- Validar al leer/importar; migrar datos anteriores. Mantener backup JSON portable; no transmitir perfil ni peso a Firebase o analytics.
- Para GPX o historial personal de gran tamaño, usar IndexedDB (preferentemente Dexie), no cookies/localStorage. Actualmente es una decisión futura, no una base implementada. Diseñar adapters antes de añadir sincronización.
- Exportar e importar por versión de esquema; para archivos grandes usar manifest JSON + ZIP y GPX, sin Base64 innecesario. No publicar exportaciones privadas.

## Catálogo de salidas y administrador
- Salidas compartidas fuera del repo público, en Firestore, con published false por defecto. El visitante solo consulta metadatos publicados; no necesita login. GPX original privado en Firebase Storage, acceso solo con claim admin.
- Firebase Auth email/contraseña para admin, custom claim admin otorgado únicamente por SDK privilegiado. Autorizar cada operación en Security Rules; ocultar un enlace, comparar hash o clave en el cliente no protege información.
- Sin configuración real de Firebase, /admin y /salidas informan que el servicio no está habilitado. No inventar datos, credenciales ni falsos accesos.
- GitHub Secrets son para procesos autorizados de CI, nunca incrustarlos en HTML, JS, NEXT_PUBLIC_* o archivos exportados. No guardar contraseña del admin en GitHub.
- Antes de activar Firebase, desplegar y probar reglas con emulador (admin / autenticado sin rol / visitante), confirmar configuración, costos y privacidad. Publicar trazas GPX requerirá un diseño explícito de consentimiento/visibilidad.

## Calidad
- Ejecutar npm ci, npm run verify, npm run test:smoke. Agregar regresiones a cada corrección: fechas bisiestas, cambio de año, timezone Neuquén; presión dentro de los límites propios; temperatura cero; respuestas ausentes/errores.
- Revisar salida estática y navegación móvil; no desplegar automáticamente beta en el dominio de producción. Documentar límites, cambios y futuras tareas.
