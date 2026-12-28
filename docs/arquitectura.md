# Arquitectura beta

## Para quienes salen a rodar

La página recuerda los datos ingresados en este navegador, como el peso y las bicicletas nombradas. Elegir una bicicleta actualiza la información que usan presión y viento. No hay que crear una cuenta. Cada navegador tiene su propio perfil y los datos no se guardan en el servidor. Si se cambia de equipo, navegador o se borran los datos, usar Exportar perfil / Importar perfil permite recuperar la configuración. Varias personas que compartan el mismo navegador no están aisladas: deben usar distintos perfiles de navegador.

## Fichas de salidas

En `/admin/` cada salida nueva comienza mañana a las 18:00 de Neuquén. El lugar indica el destino. Para salir desde otro punto, activá **Punto de encuentro especial** y completá la dirección. La tolerancia de 10 minutos y la lista de elementos para llevar son comunes a todas las fichas.

Elegí GVL o MTB y una dificultad de una a cinco bicis o Extrema. Las fichas anteriores siguen visibles y requieren seleccionar ambos datos al editarlas. Un GPX opcional permite estimar kilómetros y desnivel positivo sin suavizado. Podés corregir ambos valores. En Spark se procesa el archivo en el navegador y solo se guardan los dos valores calculados.

**Consultar pronóstico** usa [Open-Meteo](https://open-meteo.com/en/docs) para Neuquén Capital, incluso si cambia el destino. Se consulta la hora local en punto anterior o igual a la salida. Por ejemplo, para las 18:30 se usa el dato de las 18:00. Se guarda la estimación disponible al preparar la ficha. Para actualizarla, volvé a consultar antes de publicar. Se puede cargar el clima manualmente u omitirlo.

En Spark la ficha guarda el enlace HTTPS directo a una imagen pública. Evitá enlaces privados, con credenciales o con vencimiento. Cada navegador carga la foto desde su sitio de origen. **Copiar texto** excluye la foto y el GPX.

Con `npm run dev` y sin Firebase, `/salidas/` enlaza a una vista local de preparación en `/admin/`. Los cambios se pierden al salir. En la exportación de producción sin Firebase, la administración queda deshabilitada.

## Decisiones técnicas

- Next.js se exporta como archivos estáticos en GitHub Pages. Los cambios de salidas se consultan en Firebase sin volver a compilar ni guardar fichas en el repositorio.
- React reutiliza composición, footer, logos, navegación y perfil; CSS común y generación de imágenes están centralizados. Los controladores DOM/canvas existentes se extraen a features para conservar funcionalidad. Se deben migrar gradualmente a React declarativo; la lógica aún no es completamente React. La navegación usa enlaces HTML completos.
- Perfiles locales con versiones de esquema, bicicletas identificadas por ID, peso y preferencias compartidas. localStorage no es una sesión de autenticación ni cifrado: otros scripts del mismo origen pueden acceder; evitar incluir tokens o secretos.
- IndexedDB sería útil para historial GPX de cada ciclista. No es una base compartida, por lo que no sustituye Firestore para salidas publicadas por el grupo.
- Calendario: zona de Neuquén (IANA America/Argentina/Salta), SunCalc con coordenadas de referencia de Neuquén, no un año fijo. Los horarios de partida conservan la regla local original. Fechas entre 1900–2100. Horarios orientativos, no garantía de visibilidad.
- Presión: resultado entero y márgenes dentro de topes internos del modelo; comprobar límites reales del equipo.
- Viento: 0 °C ya no se reemplaza por valor predeterminado; datos meteorológicos validados, timeouts. El modelo continúa siendo de viento frontal, no proyecta todavía el azimut de GPX.
- Versiones independientes en src/lib/versions.ts. URLs HTML viejas redirigen a su herramienta. El dominio personalizado se copia desde public/CNAME; beta no cambia configuración de Pages.

## Activación del administrador (requiere titular del proyecto)

1. Crear el proyecto Firebase y su app web. Activar Firebase Authentication (correo y contraseña) y Firestore. Crear un usuario administrador en consola y asignar contraseña aleatoria larga con gestor de contraseñas.
2. Desde entorno privilegiado y privado con Firebase Admin SDK y credenciales de cuenta de servicio, asignar custom claim admin: true al UID (conservar otros claims). Ejemplo conceptual: await getAuth().setCustomUserClaims(uid, { ...existingClaims, admin: true });. No ejecutar desde navegador. Cerrar y abrir sesión para renovar token.
3. Probar las reglas con el emulador. Solo un administrador puede leer borradores y escribir. Los demás usuarios solo pueden consultar salidas publicadas. Publicar `firestore.rules` en la consola o con `firebase deploy --only firestore:rules --project <project-id>`.
4. Copiar `.env.example` a `.env.local` y completar la configuración web pública de API key, authDomain, projectId y appId. Dejar `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` vacío en Spark. Configurar dominios autorizados de Auth. Nunca poner contraseña ni cuenta de servicio en NEXT_PUBLIC, repo o build.
5. Compilar con variables públicas del proyecto. El workflow de Pages genera el sitio estático, verifica sus rutas y publica únicamente desde `main` tras superar las pruebas. En `beta` solo guarda un artefacto de verificación.
6. Visitar `/admin/` e iniciar sesión. Verificar la creación, edición, publicación y eliminación. Los visitantes usan `/salidas/`.

### Publicación programada

- Un borrador tiene `published: false` y carece de `publishAt` o lo tiene en null. **Publicar ahora** activa `published` y registra la hora del servidor. Las fichas anteriores siguen siendo compatibles.
- Al programar, la ficha conserva `published: false` y recibe el instante `publishAt` en hora de Neuquén (UTC−3). Una escritura atómica guarda también en `rideReleases` solo la hora y el ID aleatorio como clave del documento. Ambos son públicos. Las reglas de Firestore comparan la hora del servidor con la de publicación para autorizar la lectura individual de la ficha.
- El calendario escucha las publicaciones inmediatas y los horarios. Al vencer el plazo, hace una lectura nueva por ID con Firestore Lite. La hora del dispositivo determina cuándo se intenta la lectura. Un reloj atrasado o una pestaña suspendida pueden demorarla. Editar una salida ya visible la incorpora al listado inmediato y conserva su hora. Retirar o eliminar una salida borra también su aviso.
- Para probar las reglas, iniciá un emulador desechable con el proyecto `demo-maras`, `firestore.rules` y puerto local 18086. Ejecutá `node tests/firestore-emulator.mjs`. La prueba usa datos ficticios y comprueba los tres roles, el bloqueo previo, la aparición automática y el retiro.

### Storage opcional

Solo configurar el bucket si se decide activar [Blaze y Cloud Storage](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024?hl=es-419). Con el bucket configurado se habilitan la carga de fotos hasta 5 MB y el guardado del GPX privado. Antes de activarlo, probar y desplegar `storage.rules`, habilitar las [consultas de Storage a Firestore](https://firebase.google.com/docs/storage/security/rules-conditions) y configurar CORS para los orígenes del sitio que usan `getBlob`. Comprobar que los visitantes solo accedan a la foto vigente de una salida publicada y que el GPX permanezca privado.

Referencias:
- https://nextjs.org/docs/app/guides/static-exports
- https://firebase.google.com/docs/auth/admin/custom-claims
- https://firebase.google.com/docs/firestore/security/rules-conditions
- https://firebase.google.com/docs/storage/security
- https://firebase.google.com/docs/projects/api-keys
- https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
