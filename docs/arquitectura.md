# Arquitectura beta

## Para quienes salen a rodar

La página recuerda los datos ingresados en este navegador, como el peso y las bicicletas nombradas. Elegir una bicicleta actualiza la información que usan presión y viento. No hay que crear una cuenta. Cada navegador tiene su propio perfil y los datos no se guardan en el servidor. Si se cambia de equipo, navegador o se borran los datos, usar Exportar perfil / Importar perfil permite recuperar la configuración. Varias personas que compartan el mismo navegador no están aisladas: deben usar distintos perfiles de navegador.

La página de salidas funciona de otra manera: un administrador crea una salida con sus datos. Se guarda como borrador hasta publicar; los visitantes pueden ver fecha, hora, descripción, kilómetros y desnivel. Los GPX originales se mantienen privados; los metadatos publicados son públicos. No cargar datos personales en la descripción pública. Las métricas del GPX son aproximadas (elevación sin suavizado).

## Decisiones técnicas

- Next.js exportado como archivos estáticos, conservando GitHub Pages; no necesita un servidor Node en producción. Los cambios de salidas se consultan en Firebase sin volver a compilar ni commitear datos. No se cambia el despliegue existente de main.
- React reutiliza composición, footer, logos, navegación y perfil; CSS común y generación de imágenes están centralizados. Los controladores DOM/canvas existentes se extraen a features para conservar funcionalidad. Se deben migrar gradualmente a React declarativo; la lógica aún no es completamente React. La navegación usa enlaces HTML completos.
- Perfiles locales con versiones de esquema, bicicletas identificadas por ID, peso y preferencias compartidas. localStorage no es una sesión de autenticación ni cifrado: otros scripts del mismo origen pueden acceder; evitar incluir tokens o secretos.
- IndexedDB sería útil para historial GPX de cada ciclista. No es una base compartida, por lo que no sustituye Firestore para salidas publicadas por el grupo.
- Calendario: zona de Neuquén (IANA America/Argentina/Salta), SunCalc con coordenadas de referencia de Neuquén, no un año fijo. Los horarios de partida conservan la regla local original. Fechas entre 1900–2100. Horarios orientativos, no garantía de visibilidad.
- Presión: resultado entero y márgenes dentro de topes internos del modelo; comprobar límites reales del equipo.
- Viento: 0 °C ya no se reemplaza por valor predeterminado; datos meteorológicos validados, timeouts. El modelo continúa siendo de viento frontal, no proyecta todavía el azimut de GPX.
- Versiones independientes en src/lib/versions.ts. URLs HTML viejas redirigen a su herramienta. El dominio personalizado se copia desde public/CNAME; beta no cambia configuración de Pages.

## Activación del administrador (requiere titular del proyecto)

1. Crear proyecto Firebase y su app Web. Activar Firebase Authentication (Email/Password), Firestore y Storage. Revisar límites y facturación de Storage antes de activarlo. Crear un usuario administrador en consola y asignar contraseña aleatoria larga con gestor de contraseñas.
2. Desde entorno privilegiado y privado con Firebase Admin SDK y credenciales de cuenta de servicio, asignar custom claim admin: true al UID (conservar otros claims). Ejemplo conceptual: await getAuth().setCustomUserClaims(uid, { ...existingClaims, admin: true });. No ejecutar desde navegador. Cerrar y abrir sesión para renovar token.
3. Seleccionar proyecto explícitamente al desplegar firebase deploy --only firestore:rules,storage --project <project-id> con Firebase CLI. Probar primero en emulador: anónimo solo lee publicados, rol no admin no escribe/lee borradores, admin sí, GPX privado incluso si salida publicada. No usar reglas de prueba abiertas.
4. Copiar .env.example a .env.local y completar configuración web pública (API key, authDomain, projectId, storageBucket y appId). Configurar dominios autorizados de Auth. Nunca poner contraseña ni cuenta de servicio en NEXT_PUBLIC, repo o build. Las Security Rules son el control real, no la API key.
5. Compilar con variables públicas del proyecto. El workflow beta verifica y guarda un artefacto sin publicar. Para activar Pages, decidir con el titular la rama o entorno de preview y el mecanismo de despliegue; no reemplazar main accidentalmente.
6. Visitar /admin/ e iniciar sesión. Crear, editar, guardar borrador, publicar/despublicar y eliminar. Visitantes usan /salidas/; GPX privado en Storage. No hay link al original. Diseñar acceso a GPX explícitamente si se solicita.
7. Configuración real, integración y pruebas de reglas pendientes hasta contar con proyecto Firebase; sin configuración el admin queda deshabilitado.

Referencias:
- https://nextjs.org/docs/app/guides/static-exports
- https://firebase.google.com/docs/auth/admin/custom-claims
- https://firebase.google.com/docs/firestore/security/rules-conditions
- https://firebase.google.com/docs/storage/security
- https://firebase.google.com/docs/projects/api-keys
- https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
