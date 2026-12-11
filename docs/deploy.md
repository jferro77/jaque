# Publicar la web (gratis)

La app es estática (Vite + PWA): `npm run build` deja todo en `dist/`. No hay servidor propio; las cuentas van
contra Supabase desde el navegador. Elige **una** de las dos opciones. Ya está todo configurado en el repositorio:

| Fichero | Para qué |
|---|---|
| `.node-version` | Node 24 en el servidor de build (los scripts `.ts` se ejecutan con `node` directamente) |
| `public/_headers` | Cabeceras de caché en Cloudflare Pages |
| `wrangler.toml` | Proyecto `jaque` de Cloudflare Pages (salida `dist`) |
| `vercel.json` | Build, salida y cabeceras en Vercel |

No hace falta ninguna regla de reescritura: la app vive en una sola URL (`/`).

## 0. Subir el código a GitHub (si no lo está)
1. Crea un repositorio vacío en <https://github.com/new> (puede ser privado).
2. En la carpeta del proyecto:
   ```powershell
   git remote add origin https://github.com/<tu-usuario>/jaque.git
   ```
   ```powershell
   git push -u origin main
   ```
`public/data/` (puzzles y aperturas) ya está en git; el motor (`public/engine/`) se copia solo al compilar.

## Opción A — Cloudflare Pages (recomendada: ancho de banda ilimitado)
1. Crea una cuenta gratis en <https://dash.cloudflare.com/sign-up>.
2. **Workers & Pages → Create → Pages → Connect to Git** y elige el repositorio.
3. Ajustes del build:
   - *Framework preset*: **Vite** (o ninguno)
   - *Build command*: `npm run build`
   - *Build output directory*: `dist`
4. **Environment variables** (Production y Preview):
   - `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` (las mismas de tu `.env.local`)
   - `VITE_VAPID_PUBLIC_KEY` solo si configuraste Web Push
   - `NODE_VERSION` = `24` (por si el panel no lee `.node-version`)
5. **Save and Deploy**. La URL será `https://jaque.pages.dev` (o el nombre que haya libre).

Alternativa sin conectar GitHub: `npm run build` y luego `npx wrangler pages deploy` (te pide iniciar sesión).

## Opción B — Vercel
1. Crea una cuenta gratis en <https://vercel.com/signup> (con GitHub).
2. **Add New → Project** → importa el repositorio. Detecta Vite y `vercel.json`; no cambies nada.
3. **Environment Variables**: las mismas `VITE_…` de arriba.
4. **Deploy**. La URL será `https://jaque-<algo>.vercel.app`.

## 1. Después del primer despliegue (Supabase)
En Supabase → **Authentication → URL Configuration**:
- *Site URL*: tu URL de producción (p. ej. `https://jaque.pages.dev`).
- *Redirect URLs*: añade `https://jaque.pages.dev/**` (y las de previsualización si las usas,
  p. ej. `https://*.jaque.pages.dev/**`). Para la app Android añade también `app.jaque://auth/**`.

Lichess no necesita nada: la `redirect_uri` es la propia página.

## 2. Comprobar
- Abre la URL en el móvil: debe ofrecer «Instalar» / «Añadir a pantalla de inicio».
- Entra con tu correo y comprueba que el progreso se sincroniza con otro dispositivo.
- Desconecta la red y recarga: la app, las lecciones y el motor deben seguir funcionando.

## Actualizaciones
Cada `git push` a `main` vuelve a desplegar. La PWA se actualiza sola (`registerType: 'autoUpdate'`) la siguiente
vez que se abre.
