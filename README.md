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

- **Horarios para cualquier año y ubicación:** adaptar el calendario para que funcione en cualquier año y permitir seleccionar distintas localidades, en lugar de limitarse a Neuquén Capital.
- **Próxima salida:** desarrollar una herramienta que reúna información útil para preparar una salida. Su alcance y funcionamiento todavía están en etapa de exploración.
- **Calculadora de presión — Peso del sistema:** ajustar el cuadro de entrada y quitar la «L» blanca que aparece actualmente.
- **Google Analytics 4 — Seguimiento de todas las páginas:** revisar y completar la implementación de Analytics en cada página del portal para registrar las visitas de cada herramienta y poder comparar cuáles son las más utilizadas. Más adelante también se podrán evaluar eventos de interacción con las calculadoras.

La hoja de ruta puede cambiar a medida que el proyecto avance y aparezcan nuevas ideas.

## Tecnologías y servicios

El portal está desarrollado con tecnologías web estándar:

- HTML
- CSS
- JavaScript

Se publica como sitio estático mediante GitHub Pages y utiliza servicios externos para algunas funciones, como Open-Meteo para datos meteorológicos y BigDataCloud para la geolocalización inversa. El portal también utiliza Google Analytics 4 para obtener estadísticas generales de uso.

La disponibilidad y precisión de los datos externos dependen de los respectivos proveedores.

## Estructura del repositorio

| Archivo | Descripción |
|---|---|
| `index.html` | Página principal del portal. |
| `marasmtb-horarios.html` | Herramienta de horarios y luz solar. |
| `marasmtb-hidratacion.html` | Herramienta de hidratación y nutrición. |
| `marasmtb-presion.html` | Calculadora de presión de neumáticos. |
| `marasmtb-viento.html` | Herramienta de viento y pendiente equivalente. |
| `marasmtb-theme.css` | Estilos compartidos del portal. |
| `marasmtb-export.js` | Funciones compartidas de exportación. |

El repositorio también contiene recursos gráficos, favicons y elementos de identidad visual.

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
