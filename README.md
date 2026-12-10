# CHEFI: Moving Gastronomy

Chefi es la plataforma de contratación para la gastronomía en Colombia, nuestra entrada al Diamond Challenge. El sitio está en inglés para los jueces, con algunas frases en español.

Tiene dos partes:

- **La app** (la página principal): perfiles estilo LinkedIn para cocineros, meseros y restaurantes, un feed con fotos para compartir platos, tips y turnos (con botón de Me gusta y subida de tu propia foto), foto de perfil, subida de hoja de vida, vacantes con salario, horario y beneficios visibles, postulación en un toque, mensajes, red de contactos, insignias y niveles.
- **Contacto real:** cada perfil muestra el teléfono con botones para **llamar, enviar SMS, WhatsApp y copiar el número**, y en el chat se puede **proponer un encuentro** (día, hora y lugar) que la otra persona confirma. El teléfono de un restaurante es público; el de un cocinero solo lo ven sus contactos y los restaurantes a los que se postuló.
- **Recorridos de prueba:** en la página de bienvenida, "Try as a cook" (Andrea) y "Try as a restaurant" (Fogón Central) entran a cuentas de ejemplo con postulaciones, chats y encuentros ya en marcha.
- **"Get to know Chefi"** (`#about`): la página que cuenta la historia, el problema, los precios y el modelo de negocio.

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
| Pantallas de la app (feed, vacantes, perfil, red, mensajes) | `src/app/Feed.tsx`, `src/app/Shell.tsx`, `src/app/Work.tsx`, `src/app/Social.tsx` |
| Botones de llamar, SMS y WhatsApp | `src/app/kit.tsx` (`Contact`) |
| Datos de ejemplo (8 restaurantes, 9 profesionales, 13 vacantes), filtros, insignias y reglas de privacidad del teléfono | `src/app/logic.ts` |
| Guardado de datos, hojas de vida y fotos | `src/app/store.ts` |
| Fotos de la app (platos, cocinas) y sus créditos | `src/app/photos/`, `src/app/photos.ts`, `CREDITS.md` |
| Todos los textos, cifras, precios y fuentes | `src/content.ts` |
| Colores y tipografías | `src/index.css` (bloque `@theme`) |
| Logos | `public/logo/` (versiones SVG nítidas del logo de la marca) |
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
- Las fotos son de Wikimedia Commons con licencias abiertas (CC0, dominio público, CC BY o CC BY-SA). Cada una tiene su autor y licencia en `CREDITS.md` y en la página `#credits`. Si cambias una foto, actualiza su crédito. Las cuentas de ejemplo de personas usan iniciales, no fotos de gente real.

## Detalles divertidos

- Confeti de espátulas al tocar los botones de registro o al dar 5 espátulas.
- Escribe "chef" en cualquier parte de la página, o haz clic 5 veces en el logo: todas las espátulas dan una vuelta.
- Todas las animaciones se apagan si el sistema tiene activado "reducir movimiento".

## Páginas de la app

| Dirección | Qué muestra |
|---|---|
| `#` | Inicio: feed de la cocina, historias de quién contrata y sugerencias |
| `#jobs` | Vacantes (profesionales) o panel de contratación (restaurantes) |
| `#join-pro`, `#join-restaurant` | Crear perfil (busco trabajo / estoy contratando) |
| `#me` | Editar perfil y subir hoja de vida |
| `#p-<id>`, `#job-<id>` | Perfil público y detalle de vacante |
| `#network`, `#messages`, `#chat-<id>` | Red de contactos y mensajes |
| `#post` | Publicar vacante (restaurantes) |
| `#credits` | Créditos de las fotos (abierto a todos) |
| `#about` (o cualquier sección) | Get to know Chefi |

Para probar las reglas de búsqueda y conteo:

```bash
npm run check
```

## Límite importante antes de lanzar

Los números de las cuentas de ejemplo son ficticios (rango 555): al tocar Llamar o SMS se muestra un aviso en vez de marcar.

Por ahora todo se guarda **en el navegador de cada persona** (localStorage, e IndexedDB para hojas de vida y fotos). Sirve para la demo: puedes crear tu perfil, postularte y luego cambiar a una cuenta de ejemplo (menú de tu foto) para responder como restaurante. Pero dos personas en computadores distintos no se ven entre sí. Para lanzar de verdad hay que conectar un backend (por ejemplo Supabase) cambiando las funciones de `src/app/store.ts`.

## Tecnología

React, Vite, TypeScript, Tailwind CSS y Framer Motion.
