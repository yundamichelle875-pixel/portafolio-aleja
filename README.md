# Aleja Yunda · Portafolio de Desarrolladora de Software

Portafolio personal hecho con **HTML, CSS y JavaScript puro** (sin frameworks ni dependencias).

## Estructura

```
index.html                  Página completa: secciones, SEO, Open Graph, datos estructurados
css/styles.css              Diseño, modo claro/nocturno, responsive, animaciones
js/garden.js                Flores SVG y jardín interactivo de habilidades (datos de cada tecnología)
js/main.js                  Bienvenida con dalia, barra flotante, tema, animaciones y formulario (FormSubmit AJAX)
js/background.js            Fondo interactivo: constelación y pétalos que reaccionan al cursor/toque
assets/img/                 Retrato (aleja-yunda.webp/.png), favicon, ilustraciones de proyectos e imagen para redes
assets/fonts/               Fuentes incluidas (funcionan sin internet)
robots.txt, sitemap.xml     Indexación en buscadores
```

## Cómo ver la página

El formulario **no funciona abriendo el archivo con doble clic** (`file://`). Usa un servidor local:

- **VS Code:** instala la extensión *Live Server* → clic derecho en `index.html` → *Open with Live Server*.
- **Node:** `npx serve .` y abre la URL que aparece.
- **Python:** `python -m http.server 8000` y abre http://localhost:8000

## Datos que debes completar

| Qué | Dónde |
|---|---|
| Enlace del repositorio de cada proyecto | `index.html` → buscar `TODO: reemplaza por la URL exacta del repositorio` |
| Enlace de demo (si existe) | Reemplaza `<span class="link-muted">Demo próximamente</span>` por un `<a class="link-btn link-btn-soft" href="...">Ver demo</a>` |
| Etapa práctica | `index.html` → bloque comentado `ETAPA PRÁCTICA (EDITABLE)` |
| Fechas de formación (opcional) | `index.html` → comentario en la sección Formación |
| Tu retrato | Reemplaza `assets/img/aleja-yunda.webp` y `aleja-yunda.png` (fondo transparente) |
| Capturas reales de proyectos | Reemplaza los `.svg` de `assets/img/proyecto-*` por tus capturas y cambia el `src` |
| Texto de las tecnologías | `js/garden.js` → arreglo `SKILLS` |

## Formulario de contacto (FormSubmit)

1. El formulario ya envía a **yundamichelle875@gmail.com**.
2. Publica la página y, **desde la página publicada**, envía un mensaje de prueba.
3. FormSubmit te enviará un correo de **activación**: ábrelo y confirma.
   Mientras no lo confirmes, el formulario mostrará el mensaje de error (no muestra éxito falso).
4. Envía otro mensaje: debe aparecer *"Gracias por comunicarte conmigo ♡"* y debe llegarte el correo.
5. (Recomendado) En el correo de activación FormSubmit te da un **código aleatorio**. Úsalo en lugar
   de tu correo: `action="https://formsubmit.co/TU_CODIGO"` para no exponer tu dirección a bots.

El envío se hace con `fetch` a `https://formsubmit.co/ajax/...`: no recarga la página ni abre páginas externas.

## Publicar en Vercel → https://alejayunda.vercel.app

1. Sube esta carpeta a un repositorio de GitHub (por ejemplo `portafolio`) en tu cuenta.
2. Entra a **vercel.com** → *Sign up* → *Continue with GitHub*.
3. *Add New… → Project* → elige el repositorio → *Import*.
4. En **Project Name** escribe exactamente **`alejayunda`** (eso define la dirección `alejayunda.vercel.app`).
   *Framework Preset*: **Other**. No hay que configurar comandos de build.
5. Clic en **Deploy**. En segundos queda publicado.
6. Cada vez que subas cambios al repositorio, Vercel actualiza el sitio solo.

Si el nombre `alejayunda` ya estuviera ocupado, Vercel te asignará otro: en ese caso cambia
`https://alejayunda.vercel.app/` por la dirección real en `index.html`, `robots.txt` y `sitemap.xml`.

## Abrir en otro computador

- **Lo ideal:** compartir el enlace `https://alejayunda.vercel.app`; funciona en cualquier computador o celular.
- **Copia local:** copia la carpeta completa (con `css`, `js` y `assets`). Las fuentes están incluidas en
  `assets/fonts`, así que se ve igual incluso sin internet. Ábrela con doble clic en `index.html`.
  El formulario solo envía correos desde la versión publicada (o con Live Server).

## Aparecer en Google

Nadie puede garantizar una posición en Google, pero el sitio ya está preparado (título, descripción,
Open Graph, datos estructurados `Person`, sitemap, robots, HTML semántico). Después de publicar:

1. Entra a **Google Search Console**, agrega tu URL y verifícala.
2. En *Sitemaps* envía `sitemap.xml`.
3. En *Inspección de URL* solicita la indexación de la página principal.
4. Enlaza tu portafolio desde tu perfil de GitHub (campo *Website* y README de perfil) y desde LinkedIn.
   Los enlaces desde perfiles con tu nombre ayudan a que Google relacione "Aleja Yunda" con tu sitio.
5. Indexar suele tardar desde unos días hasta algunas semanas.

## Página de bienvenida

Al abrir el sitio aparece una página de bienvenida: una dalia florece, aparece tu nombre letra por letra
y el botón **Entrar al portafolio** abre el sitio (también funciona con Enter o Esc).
Se muestra siempre al abrir o recargar. Si el enlace trae un ancla (por ejemplo `.../#proyectos`),
al entrar se va directo a esa sección: útil para enviar a reclutadores.

## Fondo

- Aurora de color en movimiento (CSS, en `styles.css` → `AURORA`).
- Constelación de puntos conectados + pétalos que reaccionan al cursor (`js/background.js`).
- Textura de grano sutil. Todo se desactiva con la preferencia de movimiento reducido.
