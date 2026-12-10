# CHEFI: Moving Gastronomy

Sitio web de una sola página para Chefi, la plataforma de contratación para la gastronomía en Colombia. Es nuestra entrada al Diamond Challenge. El sitio está en inglés para los jueces, con algunas frases en español.

## Cómo correrlo

Necesitas Node 20 o más reciente.

```bash
npm install
```

```bash
npm run dev
```

Abre la dirección que aparece en la terminal (normalmente http://localhost:5173).

Para generar la versión final que se publica:

```bash
npm run build
```

El resultado queda en la carpeta `dist/` y funciona en cualquier hosting estático (GitHub Pages, Vercel, Netlify), incluso dentro de una subcarpeta.

## Dónde cambiar cada cosa

| Qué | Dónde |
|---|---|
| Todos los textos, cifras, precios y fuentes | `src/content.ts` |
| Colores y tipografías | `src/index.css` (bloque `@theme`) |
| Logos | `public/logo/` (los SVG son la versión nítida; los PNG `original-*` son los originales del plan de marketing) |
| Ícono de la pestaña | `public/favicon.svg` |
| Imagen para compartir en redes | `public/og.png` |
| Nombres del equipo | `src/sections/Business.tsx`, busca `TEAM PLACEHOLDER` |
| Link de WhatsApp | `src/sections/Business.tsx`, busca `WHATSAPP PLACEHOLDER` |

Después de publicar el sitio, cambia `og:image` y `twitter:image` en `index.html` por la URL completa (por ejemplo `https://tu-sitio.com/og.png`), para que la vista previa funcione en WhatsApp, LinkedIn y otras redes.

## Reglas de honestidad (para los jueces)

- Cada cifra viene de la lista de fuentes del pie de página. Si cambias un número en `content.ts`, cambia también su fuente.
- Las pantallas de la app y los restaurantes ("Fogón Central", "Dulce Masa Pastelería") son ejemplos y están marcados como tales.
- La alianza con el SENA y las escuelas de cocina aparece como algo que estamos buscando, no como un acuerdo cerrado.
- Los COP 450M al año son una proyección, no ingresos reales.
- No hay testimonios, logos de aliados ni cifras de usuarios inventados.

## Detalles divertidos

- Confeti de espátulas al tocar los botones de registro o al dar 5 espátulas.
- Escribe "chef" en cualquier parte de la página, o haz clic 5 veces en el logo: todas las espátulas dan una vuelta.
- En computador, una pequeña espátula sigue al cursor.
- Todas las animaciones se apagan si el sistema tiene activado "reducir movimiento".

## Tecnología

React, Vite, TypeScript, Tailwind CSS y Framer Motion.
