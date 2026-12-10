# Configurar cuentas y sincronización (Supabase)

Sin este paso la app funciona en **modo local**: todo el progreso se guarda en el navegador y la
pestaña "Cuenta" lo indica. Lichess, Chess.com y exportar/importar funcionan igualmente.

## 1. Crear el proyecto (gratis)
1. Entra en <https://supabase.com> → **Start your project** → inicia sesión (GitHub o correo).
2. **New project**: nombre `jaque`, una contraseña de base de datos (guárdala), región **West EU** (o la más cercana),
   plan **Free**. Espera ~2 minutos.

## 2. Crear las tablas
1. Menú izquierdo → **SQL Editor** → **New query**.
2. Pega el contenido de `supabase/migrations/0001_init.sql` y pulsa **Run**. Debe terminar con "Success".
3. Comprueba en **Table Editor** que existen `profiles` y `sync_records` (con el candado de RLS activado).

## 3. Claves en la app
1. **Project Settings → API** (o "API Keys").
2. Copia `.env.example` como `.env.local` en la raíz del proyecto y rellena:
   - `VITE_SUPABASE_URL` = *Project URL*
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = clave **publishable** (o la *anon public* en proyectos antiguos).
   - **Nunca** uses la `service_role`/secret key en la app.
3. Reinicia `npm run dev`. En el despliegue (Fase 8) se ponen las mismas dos variables en Cloudflare/Vercel.

## 4. Inicio de sesión
**Authentication → URL Configuration**
- *Site URL*: la URL de producción (de momento `http://localhost:5173`).
- *Redirect URLs*: añade `http://localhost:5173/**` y, más adelante, la de producción (`https://tu-dominio/**`).

**Correo (enlace mágico)**: viene activado (Authentication → Providers → Email). El plan gratis envía pocos
correos por hora; para producción conviene configurar un SMTP propio (Authentication → Emails → SMTP), p. ej.
Resend o Brevo, que tienen plan gratis.

**Google (opcional)**:
1. <https://console.cloud.google.com> → crea un proyecto → **APIs y servicios → Pantalla de consentimiento OAuth**
   (tipo *Externo*, nombre "Jaque", tu correo).
2. **Credenciales → Crear credenciales → ID de cliente OAuth** → *Aplicación web*. En *URI de redirección
   autorizados* pon `https://<tu-proyecto>.supabase.co/auth/v1/callback` (aparece en Supabase al activar Google).
3. En Supabase → Authentication → Providers → **Google**: activa y pega *Client ID* y *Client Secret*.

## 5. Comprobar la sincronización
1. Abre la app en dos navegadores (o PC y móvil en la misma red con `npm run dev -- --host`, añadiendo esa URL a
   *Redirect URLs*).
2. Entra con la misma cuenta en ambos (pestaña **Cuenta**).
3. Resuelve un puzzle o completa una lección en uno; en el otro pulsa "Sincronizar ahora" (o espera ≤ 1 minuto,
   o vuelve a la pestaña): el rating, los repasos y las lecciones coinciden.

## Lichess y Chess.com
No hace falta registrar nada:
- **Lichess** usa OAuth con PKCE sin secreto ni registro previo (el `client_id` es libre: `jaque-app`). Solo se
  usa el token para saber tu usuario y se revoca al momento; las partidas son públicas.
  La `redirect_uri` es la propia app (`…/?lichess=callback`), así que funciona en localhost y en producción.
- **Chess.com** usa la API pública por nombre de usuario (sin login).

## Cómo funciona (resumen técnico)
- Todo se guarda primero en IndexedDB (Dexie). `src/lib/sync.ts` sube los registros cambiados y baja los nuevos a
  la tabla `sync_records` (una fila por registro: `tbl`, `key`, `data` jsonb). RLS: cada usuario solo ve sus filas.
- Conflictos: si el registro cambió en los dos lados, gana el modificado más tarde. Los intentos de puzzle no
  chocan nunca (cada uno es un registro). El rating de puzzles es un único registro: si juegas sin conexión en
  dos dispositivos a la vez, se queda el del último que jugó.
- Se sincroniza al abrir la app, al entrar, cada minuto con la app visible, al recuperar la conexión y a mano.
- Las partidas importadas no se suben (se vuelven a importar en cada dispositivo); sí las cuentas enlazadas.
- Borrar cuenta llama a la función `delete_account()` (borra el usuario; sus datos se van en cascada).
