# Ferretería Cacique — Demo

Demo del sitio de Ferretería Cacique (Mar del Plata, Argentina).
Muestra la tienda, las ofertas, la sección de Milwaukee, la historia de 60 años y la sucursal con su mapa.

Hecho con HTML, CSS y JavaScript simple. No usa frameworks ni requiere instalación.

## Cómo abrirlo

Abrí `index.html` en el navegador. También podés servir la carpeta con un servidor local, por ejemplo:

```bash
npx serve .
```

## Flujo de los archivos

1. **`index.html`**: tiene el contenido y la estructura de la página: navbar, carrusel, marquee de marcas, ofertas, Milwaukee, 60 años, sucursal y footer. Cada sección tiene un `id` para enlazarla desde el menú.
2. **`styles.css`**: da los colores, las fuentes y el diseño. Usa variables al inicio del archivo y tamaños distintos para celular, tablet y escritorio.
3. **`script.js`**: agrega la interacción: carrusel con bucle infinito, menú móvil, link activo, animaciones de aparición, botón de WhatsApp y botón "volver arriba".

El navegador carga `index.html`, que llama a `styles.css` y a `script.js`.

## Antes de publicar

- En `script.js`, cambiá `WHATSAPP_NUMBER` por el número real de WhatsApp.
- En `index.html`, cambiá el link de Instagram por el real.
- Los precios y el botón "Ver catálogo" son de ejemplo.

## Carpetas

- `assets/`: imágenes optimizadas que usa la página.
- `brand/`, `varias/`, `tools/`, `marcas/`: imágenes originales.
