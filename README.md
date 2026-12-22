# MarasMTB XCM — Portal de herramientas

**Todo para salir a rodar mejor.**

Portal web de herramientas y recursos de MarasMTB XCM, pensado para acompañar la planificación y el desarrollo de las salidas en bicicleta.

🌐 **Portal:** https://marasmtb.com.ar  
📦 **Repositorio:** https://github.com/LiGNUxMan/MarasMTB

> **SITIO BETA · EN DESARROLLO**
>
> MarasMTB es un proyecto en evolución. Las herramientas pueden cambiar, mejorar o incorporar nuevas funciones. Toda idea, contribución, sugerencia o aviso de error es bienvenido.

## Herramientas disponibles

### Horarios de salida y luz solar

Consulta un calendario de horarios de salida, puesta de sol y final del crepúsculo civil para Neuquén Capital.

### Hidratación y nutrición

Calculadora orientativa para planificar la hidratación y el aporte de carbohidratos de acuerdo con la duración y las características de una salida.

### Presión de neumáticos

Calculadora de referencia que considera la modalidad, el peso del sistema, las cubiertas y el terreno para estimar la presión de los neumáticos.

### Viento de frente vs. pendiente

Consulta las condiciones actuales del viento según la ubicación y compara el esfuerzo del viento de frente con el de una pendiente equivalente, según la velocidad de marcha.

## Hoja de ruta

Estas son las próximas mejoras que tenemos en mente. Todavía no están disponibles:

- **Horarios para distintas ubicaciones:** en beta se corrigió el calendario para cualquier año entre 1900 y 2100. La ubicación continúa siendo Neuquén Capital.
- **Próxima salida:** beta incluye catálogo y administrador; falta configurar Firebase y probar su integración real.
- **Google Analytics 4:** beta centraliza la integración en el layout; activar de forma opcional según configuración y política de privacidad.

La hoja de ruta puede cambiar a medida que el proyecto avance y aparezcan nuevas ideas.

## Arquitectura beta (Next.js)

El portal migra a Next.js + TypeScript manteniendo la posibilidad de publicarse como sitio estático en GitHub Pages. Código, estilos y componentes se reutilizan entre herramientas. Cada herramienta conserva su versión (src/lib/versions.ts).

### Tu perfil, sin registro

El navegador recuerda tu peso y tus bicicletas; elegí la bicicleta activa desde **Mi perfil y bicicletas** y las calculadoras de presión y viento reutilizarán esos valores. No se crea una cuenta ni se envían los datos a Firebase. En el mismo navegador podés volver a usarlos; para otro equipo o como copia de seguridad exportá e importá el perfil JSON. Si borrás los datos de navegación, podrías perder la configuración.

### Salidas del grupo

Administración crea borradores y publica salidas cuando estén listas. Firebase es opcional: requiere configuración del titular. Los datos publicados se consultan sin login y sin nuevos commits; los GPX originales quedan en almacenamiento privado para el administrador. No hay contraseña incluida en el frontend ni secretos en Git.

### Ejecutar y verificar

- Node.js 24 y npm: npm ci
- Desarrollo: npm run dev
- Tests y compilación estática: npm run verify
- Smoke test del sitio exportado: npm run test:smoke
- Build: carpeta out/ (incluye enlaces antiguos, CNAME y .nojekyll).

### Estructura

- src/app/: páginas y layout.
- src/features/: secciones y lógica de cada herramienta.
- src/components/, src/styles/: componentes y estilos compartidos.
- src/lib/: preferencias, exportación e integraciones.
- public/: recursos gráficos existentes.
- tests/: regresiones automatizadas.
- AGENTS.md: instrucciones para colaboradores y agentes de código.
- [Arquitectura y configuración de Firebase](docs/arquitectura.md).

Las APIs meteorológicas continúan utilizando Open-Meteo y BigDataCloud. Analytics queda centralizado y sólo se habilita con NEXT_PUBLIC_GA_ID.

## Contribuciones, ideas y sugerencias

¡Son bienvenidas!

Si encontrás un error, tenés una propuesta o querés aportar una mejora, podés abrir un [Issue](https://github.com/LiGNUxMan/MarasMTB/issues). También podés proponer cambios mediante un Pull Request.

Antes de enviar una contribución, tené en cuenta que el código se distribuye bajo GPL-3.0-only y que los recursos de marca e identidad visual tienen condiciones distintas.

## Licencia del código

El código fuente de este proyecto —incluidos los archivos HTML, CSS y JavaScript— se distribuye bajo los términos de la **GNU General Public License v3.0, únicamente esta versión (GPL-3.0-only)**. Consultá el archivo [LICENSE](LICENSE) para leer el texto completo.

**La licencia GPL no se aplica a la identidad visual de MarasMTB.** El nombre, el logotipo, los elementos gráficos de marca, las imágenes, los favicons y demás recursos visuales propios están reservados y no quedan autorizados para su reutilización por la licencia del código. Su uso requiere autorización expresa de sus titulares.

Los servicios y recursos de terceros conservan sus propias condiciones de uso y licencias.

## Aviso importante

Las herramientas ofrecen estimaciones y referencias para ayudar a planificar una salida. No reemplazan el criterio personal, la evaluación de las condiciones reales ni las recomendaciones de profesionales cuando correspondan. Verificá siempre la información y adaptá las decisiones a tu situación y al entorno.

---

**MarasMTB XCM**  
Un proyecto en movimiento. No seguimos caminos… los inventamos.
