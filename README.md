# REDM

Portafolio profesional de Rafaella Díaz Miranda, estudiante de Ingeniería Civil Informática. Presenta su formación, enfoque de trabajo, proyectos y stack tecnológico bajo la identidad visual Indigo Tech.

El sitio ofrece diseño adaptable, navegación con sección activa, tema oscuro por defecto y tema claro persistente, detalles accesibles de proyectos, formulario de contacto y efectos de movimiento opcionales. Usa HTML semántico, CSS y JavaScript nativo, incluido Canvas 2D. Los archivos se sirven directamente, sin instalación ni compilación.

## Arquitectura y archivos

| Archivo o carpeta | Responsabilidad |
| --- | --- |
| `index.html` | Contenido, estructura, metadatos, alternativas nativas y aplicación temprana del tema guardado |
| `styles.css` | Tokens, temas, componentes, diseño adaptable y animaciones CSS |
| `main.js` | Tema, navegación, sección activa, diálogo, formulario y año del pie |
| `effects.js` | Partículas, iluminación, profundidad, revelado y control de movimiento |
| `rafaella.jpg` | Retrato y vista previa para compartir |
| `CV_Rafaella_Diaz_Miranda_REDM.pdf` | Currículum enlazado desde el hero |
| `assets/stack/` | SVG locales de tecnologías y aviso MIT incluido |
| `README.md` | Ejecución, mantenimiento, personalización y verificación |
| `.gitignore` | Exclusiones de archivos locales |

### Ejecución local

Abre `index.html` en un navegador. Para probar con un origen HTTP local, ejecuta desde la raíz con Python 3:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Abre `http://127.0.0.1:8000/`. En Windows también puedes usar `py` en lugar de `python`.

### HTML y convenciones

Mantén las anclas del menú en el orden de sus secciones. Si retiras una sección, actualiza los enlaces a su ID.

Usa dos espacios, comillas dobles en atributos HTML y `kebab-case` en clases y nuevos IDs. En JavaScript, usa identificadores en inglés, `camelCase` para funciones y variables y `UPPER_SNAKE_CASE` para constantes de configuración. Escribe los comentarios en español y reserva JSDoc para contratos que necesiten detalles adicionales.

### Sistema de diseño

El índice al comienzo de `styles.css` enumera los bloques de tokens, estilos globales y componentes. `:root` define el tema oscuro y `:root[data-theme="light"]` modifica los valores que cambian en claro.

- `--bg`, `--bg-soft` y `--card` controlan fondo, superficie secundaria y tarjetas.
- `--text` y `--muted` definen texto principal y secundario.
- `--primary`, `--button`, `--button-text`, `--accent`, `--accent-text` y `--emphasis` controlan acciones y puntos de énfasis. `--border`, `--control-border` y `--shadow` complementan las superficies.
- `--font-heading`, `--font-body` y `--font-mono` asignan las familias. `--max`, `--shell-gutter` y `--shell-border-width` controlan el contenedor y la separación de su marco.

Mantén sincronizados estos valores y referencias:

| Contrato | Dónde revisar |
| --- | --- |
| Fondo de ambos temas | `--bg` en CSS y `theme-color` en el marcado oscuro y el script temprano para claro. El botón lee `--bg` al cambiar de tema. |
| Preferencia guardada | Clave `theme` en el script temprano de `index.html` y en `main.js`. |
| Menú móvil | Umbral de **900 px** en la media query de navegación y en `initializeNavigation()`. |
| Movimiento | Clases `fx-*` que activa `effects.js` y que usa `styles.css`. Conserva la regla de movimiento reducido al final. |

### JavaScript y animaciones

`main.js` inicializa cada mejora por separado. Con almacenamiento restringido, el tema elegido dura lo que dura la visita.

`effects.js` separa el ciclo de Canvas, la creación, actualización y dibujo de partículas, la interacción por puntero y el revelado. Ajusta `FINE_PARTICLES` y `COARSE_PARTICLES` para cambiar densidad y distancia de conexión. Los límites `MAX_PIXEL_RATIO`, `MAX_CANVAS_WIDTH` y `MAX_CANVAS_HEIGHT` controlan el coste del dibujo. `POINTER_RADIUS`, `HERO_TILT_DEGREES` y `CARD_TILT_DEGREES` definen el alcance de la repulsión y la amplitud de inclinación. `REVEAL_THRESHOLD` indica qué proporción debe entrar en pantalla para revelar un elemento. Las duraciones y curvas CSS se encuentran en el bloque de efectos.

### Accesibilidad y mejora progresiva

El contenido, los enlaces, el menú móvil y los detalles nativos siguen disponibles con JavaScript desactivado. Con JavaScript, el diálogo comparte el `dl` de cada tarjeta y devuelve el foco al botón al cerrar. Si una tarjeta está incompleta o falla la apertura del diálogo, conserva o recupera el comportamiento nativo donde es posible. El formulario comunica su estado por una región viva. Mantén el enlace de salto, los encabezados, los nombres accesibles y los estilos de foco al editar.

El sitio respeta `prefers-reduced-motion`. Los efectos ambientales se pueden pausar y se detienen cuando el hero sale de pantalla o la pestaña está oculta. La iluminación y profundidad por puntero están pensadas para ratón. El revelado y los efectos CSS pueden funcionar sin Canvas.

### Formulario de contacto

`#contactForm` declara `method="post"` y su endpoint en `action`. Conserva los campos `name`, `email`, `message`, el asunto `_subject` y el honeypot `_gotcha`. La mejora en `main.js` envía los datos con `fetch` y muestra el resultado en `#formStatus`. Mantiene los datos tras un error, los limpia tras el éxito y limita la espera a 12 segundos. El HTML permite enviar de forma nativa cuando la mejora asíncrona no se activa. Al configurar una copia, obtén el endpoint en la sección de integración de tu formulario de Formspree. [Integración HTML de Formspree](https://help.formspree.io/articles/building-your-form/building-an-html-form/)

## Cómo personalizar este portafolio para otra persona

1. **Prepara una carpeta nueva.** Copia `index.html`, `styles.css`, `main.js`, `effects.js`, `README.md` y `assets/stack/` con su aviso de licencia. Puedes copiar `.gitignore`. Excluye el directorio oculto `.git`, el retrato original, el CV y cualquier otro archivo personal que no pertenezca a la nueva persona.
2. **Edita la identidad.** En el hero, reemplaza nombre, profesión, presentación y enlaces. Cambia la marca en cabecera y pie, y el nombre del copyright. En Sobre mí, ajusta la biografía, la formación y la experiencia. Revisa Mi enfoque para reflejar la práctica de la nueva persona.
3. **Añade fotografía y CV públicos.** Guarda ambos en la carpeta nueva y actualiza el `src` del retrato, el `href` del CV y el texto alternativo. Declara las dimensiones reales del retrato para reservar el espacio correcto.
4. **Actualiza el trabajo y las competencias.** Edita las tarjetas destacadas y académicas en #proyectos. En #habilidades, reemplaza categorías y tecnologías según corresponda. Guarda los iconos nuevos en `assets/stack/`, respeta sus licencias y actualiza las rutas relativas.
5. **Actualiza contacto y redes.** Reemplaza GitHub, LinkedIn y todos los `mailto:` del hero, contacto y pie. Revisa también el correo visible y la ubicación del bloque de contacto. En el formulario, ajusta el asunto y el aviso de privacidad si corresponde. Sustituye el `action` por el endpoint del formulario de la nueva persona.
6. **Personaliza el sistema visual.** Edita los tokens de color de ambos temas, las familias tipográficas y `--shell-gutter` para la separación del marco. Los espaciados de cada sección están en su bloque CSS. Actualiza el enlace de Google Fonts si cambias de familias. Revisa el contraste y ajusta los parámetros de movimiento de `effects.js` y las duraciones CSS si corresponde.
7. **Completa favicon y datos para compartir.** Cambia el SVG del favicon o apunta a un fichero local. Actualiza `title`, descripción, URL canónica, `og:title`, `og:description`, `og:site_name`, `og:url`, `og:locale` y la imagen social. Revisa también los campos de imagen de Twitter, los textos alternativos y las dimensiones. Usa URLs públicas absolutas para canonical e imágenes sociales.
8. **Haz una revisión antes de publicar.** Busca en la carpeta el nombre original, la marca, el usuario de redes, el correo, el nombre del PDF, el endpoint anterior y el dominio original. Confirma que reemplazaste todos los datos personales, enlaces, archivos privados, endpoints y URLs de publicación. Actualiza la presentación del README y ejecuta las pruebas de esta guía.

### Ejemplo de proyecto destacado

Añade una tarjeta dentro de `.projects-grid`. Usa identificadores únicos y conserva `summary` y `dl` dentro de `details` para habilitar el diálogo y la lectura nativa.

```html
<article class="profile-card project-card">
  <div class="project-visual" aria-hidden="true">
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" aria-hidden="true" focusable="false">
      <path d="M4 5h16v14H4zM4 9h16"/>
    </svg>
  </div>
  <div class="project-content">
    <div class="project-heading">
      <h3 id="project-title-inventario">Inventario de laboratorio</h3>
    </div>
    <p>Aplicación para registrar equipos y consultar préstamos vigentes.</p>
    <ul class="project-tags" role="list" aria-label="Tecnologías">
      <li>Python</li>
      <li>SQLite</li>
    </ul>
    <details class="project-details">
      <summary aria-labelledby="project-action-inventario project-title-inventario">
        <span id="project-action-inventario">Ver detalles</span>
      </summary>
      <dl>
        <dt>Problemática</dt>
        <dd>El equipo llevaba el registro de préstamos en planillas separadas.</dd>
        <dt>Solución propuesta</dt>
        <dd>Unificar el inventario y el estado de cada préstamo.</dd>
      </dl>
    </details>
  </div>
</article>
```

### Ejemplo de tecnología

Añade un elemento a `.stack-list` dentro de la categoría correspondiente. El texto visible identifica la tecnología, así que el SVG tiene texto alternativo vacío.

```html
<li>
  <img class="stack-logo" src="assets/stack/python.svg" alt="" width="20" height="20" loading="lazy" decoding="async">
  <span>Python</span>
</li>
```

## Pruebas y validaciones

- Ejecuta `node --check main.js`, `node --check effects.js` y `git diff --check`.
- Verifica IDs únicos, anclas, destinos de `aria-controls` y `aria-labelledby`, recursos locales y enlaces en el subdirectorio de publicación.
- Revisa el menú móvil, el indicador de sección, el foco y los seis diálogos. Comprueba también los detalles de proyecto sin JavaScript y el cierre con botón, teclado y fondo.
- Compara claro y oscuro en escritorio y móvil. Prueba recarga del tema, movimiento reducido, pausa y reanudación. Inspecciona el diseño a ambos lados de 560, 640, 700 y 900 px y comprueba el desbordamiento horizontal.
- Simula el éxito y los fallos de contacto con un servidor local o interceptación de red. Usa datos ficticios, bloquea el endpoint real y comprueba la alternativa de envío nativo.
- En una copia de prueba, retira una sección, una parte de la tarjeta, el selector de tema, el Canvas o la región de estado del formulario. Verifica que el resto del sitio siga operativo.

## Despliegue en GitHub Pages

Antes de publicar cambios en `styles.css`, `main.js` o `effects.js`, sustituye el valor de `v` en las tres referencias de `index.html` por un identificador nuevo y común, como el SHA corto del commit que contiene los recursos actualizados. Las URLs nuevas hacen que el navegador solicite los archivos de esa publicación.

Cuando corresponda publicar, en la configuración de **Pages** elige la publicación desde una rama, selecciona la rama que contiene el sitio y la carpeta raíz `/`. `index.html` debe estar en esa raíz. Conserva las rutas de CSS, JavaScript e imágenes como relativas para que funcionen en `https://USUARIO.github.io/REPOSITORIO/`. Comprueba que la URL canónica y la vista previa social usen el destino real. [Configuración de la fuente de publicación en GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Recursos externos, licencias y limitaciones

- Los iconos locales del stack incluyen un aviso MIT con copyright de konpa. Conserva el aviso al copiarlos. [Licencia incluida](assets/stack/LICENSE)
- Inter, JetBrains Mono y Space Grotesk se cargan desde Google Fonts. Cada familia tiene licencia SIL Open Font License 1.1 en el repositorio de Google Fonts. El navegador usa las fuentes de reserva si la carga remota falla. [Inter](https://github.com/google/fonts/blob/main/ofl/inter/OFL.txt) · [JetBrains Mono](https://github.com/google/fonts/blob/main/ofl/jetbrainsmono/OFL.txt) · [Space Grotesk](https://github.com/google/fonts/blob/main/ofl/spacegrotesk/OFL.txt)
- El aviso MIT se refiere al conjunto de iconos indicado. No hay una licencia general otorgada al proyecto. La fotografía, el CV, el favicon y los SVG en línea se deben tratar según sus permisos específicos al preparar una copia.
- La persistencia del tema depende del origen y de la disponibilidad de almacenamiento local. El envío real requiere conectividad y un formulario activo en Formspree. Las pruebas locales pueden validar los estados de interfaz con respuestas simuladas.
