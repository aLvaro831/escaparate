# Escaparate

Web de mi proyecto de páginas para bares y peluquerías: precio cerrado, pago único y sin cuotas. La portada es un local en 3D que se abre y se recorre con el scroll.

**[Ver la web de muestra](https://alvaro831.github.io/escaparate/)**

![Portada de Escaparate](capturas/inicio.png)

## Qué incluye

- Portada con escena 3D, tarifas, preguntas frecuentes y formulario de presupuesto.
- Dos demos completas de negocios inventados: la peluquería *Atelier* y el bar *La Tasca*.
- Cada demo y sus modelos 3D se descargan solo al abrirla.

![Demo del bar La Tasca](capturas/demo-bar.png)

**Tecnologías:** React, Vite, Tailwind CSS y three.js.

## Ponerlo en marcha

```
npm install
npm run dev
```

Los textos del negocio, los precios y el contacto se cambian en `src/config.js`. Aquí los datos de contacto están vacíos a propósito.

Para publicar una muestra en GitHub Pages, `npm run build:pages` la prepara en `dist` para la carpeta `/escaparate/` y con el formulario desactivado.
