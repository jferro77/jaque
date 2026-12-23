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

## 6. Gamificación y notificaciones push (Fase 6, opcional)
La racha, la XP, los récords y los logros **no necesitan nada en Supabase**: viajan en `sync_records`
(`tbl` = `xp`, `runs`, `achievements`). Sin este apartado los recordatorios funcionan igual en la app móvil
(notificaciones locales) y en el navegador con la app abierta o instalada; con él, también llegan por **Web Push**
con todo cerrado.

1. **Tabla**: SQL Editor → pega `supabase/migrations/0002_push.sql` → **Run**. Crea `push_subscriptions` (RLS por
   usuario) y un índice para buscar la XP del día.
2. **Claves VAPID** (una vez): en una terminal, `npx web-push generate-vapid-keys`. Guarda las dos.
3. **App**: en `.env.local` añade `VITE_VAPID_PUBLIC_KEY=<clave pública>` y reinicia `npm run dev`.
   Después pega `supabase/migrations/0006_reminders_due.sql` → **Run**: crea la RPC `reminders_due()` (solo
   `service_role`), que la función usa para leerlo todo en una consulta. **Sin ella la función nueva da 500.**
4. **Función**: con la CLI de Supabase (`npx supabase login`, `npx supabase link --project-ref <ref>`):
   ```
   npx supabase secrets set VAPID_PUBLIC_KEY=<pública> VAPID_PRIVATE_KEY=<privada> VAPID_SUBJECT=mailto:tu@correo
   npx supabase secrets set CRON_SECRET=<cadena aleatoria>
   npx supabase functions deploy send-reminders --no-verify-jwt
   ```
   (Código en `supabase/functions/send-reminders/index.ts`.)
5. **Cada hora** (SQL Editor): activa `pg_cron` y `pg_net`, guarda el secreto en Vault
   (`select vault.create_secret('<CRON_SECRET>', 'jaque_cron_secret')`) y programa `jaque-reminders` (`0 * * * *`) con
   `net.http_post` a `…/functions/v1/send-reminders` y la cabecera `x-cron-secret` leída de `vault.decrypted_secrets`.
   La función responde 401 sin esa cabecera. (Las horas de aviso son en punto: basta una vez por hora.)
6. **Probar**: en la app entra con tu cuenta → **Progreso → Recordatorios** → activa y acepta el permiso. En
   Table Editor aparece tu fila en `push_subscriptions`. Pon la hora de "Puzzle del día" en la hora siguiente (o
   ejecuta la función a mano desde Dashboard → Edge Functions → send-reminders → *Test*, con la hora configurada
   igual a la actual) y debe llegar el aviso.

Qué envía (como `src/lib/reminders.ts`): a la hora elegida en la zona horaria del dispositivo, como mucho uno por tipo y
día: racha (si hoy no hay XP), puzzle del día (si no está hecho) y repasos (si hay tarjetas vencidas). Las
suscripciones caducadas (404/410) se borran solas.

## 7. Límites y cuota por usuario (auditoría, recomendado antes de publicar)
Con la clave pública y el registro abierto, cualquiera podría crear una cuenta y llenar la base de datos del plan
gratuito. `0003_limits.sql` limita el tamaño de cada fila y `0004_quota.sql` añade la cuota por usuario.

1. **¿Está aplicada 0003?** En SQL Editor ejecuta:
   ```sql
   select conname from pg_constraint where conname = 'sync_records_data_size';
   ```
   Si no devuelve ninguna fila, pega `supabase/migrations/0003_limits.sql` → **Run** (necesita 0002 aplicada: crea
   restricciones en `push_subscriptions`).
2. **Aplica 0004**: pega `supabase/migrations/0004_quota.sql` → **Run**. Va en una transacción: si falla, no cambia
   nada. Qué hace:
   - solo admite en `sync_records.tbl` los nombres de `SYNC_SPECS` (`src/lib/sync.ts`); si se añade una tabla
     sincronizada, hay que añadirla también a esta restricción (lo comprueba un test de `sync.test.ts`);
   - crea `sync_usage` (filas y bytes por usuario; RLS: cada uno solo lee la suya), mantenida por un trigger;
   - rechaza las escrituras que dejarían a un usuario por encima de **50 000 filas** o **20 MB** de `data`, con el
     mensaje «Cuota de sincronización superada: …» (la app lo muestra en Cuenta como aviso en español);
   - sustituye el trigger de 0003 (que contaba con `count(*)`) y rellena `sync_usage` con los usuarios existentes.
   Si falla con `sync_records_tbl_known`, hay filas con otro `tbl`: míralas con
   `select tbl, count(*) from sync_records group by tbl;`.
3. **Comprobar** (SQL Editor; corre como administrador, así que se hace dentro de una transacción que se deshace):
   ```sql
   -- Uso calculado frente al real: deben coincidir.
   select u.user_id, u.rows, u.bytes,
          (select count(*) from sync_records r where r.user_id = u.user_id) as filas_reales
     from sync_usage u;

   -- a) Un tbl desconocido falla con "violates check constraint sync_records_tbl_known".
   begin;
   insert into sync_records (user_id, tbl, key, data) values ((select id from auth.users limit 1), 'x', 'k', '{}');
   rollback;

   -- b) Un usuario por encima del tope recibe el error de cuota.
   begin;
   update sync_usage set rows = 50000 where user_id = (select id from auth.users limit 1);
   insert into sync_records (user_id, tbl, key, data)
     values ((select id from auth.users limit 1), 'settings', 'prueba-cuota', '{}');
   -- → ERROR: Cuota de sincronización superada: máximo 50 000 registros por cuenta
   rollback;
   ```
   Para el de 20 MB, igual con `update sync_usage set bytes = 20 * 1024 * 1024`.
   Necesitas al menos un usuario en **Authentication → Users** (entra una vez en la app).

## 8. Registro de errores de la app (auditoría E-03, recomendado)
La app envía los errores que no ha podido manejar (pantalla en blanco, promesa rechazada…) a la tabla
`client_errors`: mensaje, pila, pantalla (`v` de la URL) y versión, **como mucho 5 por sesión** y sin datos
personales (sin correo, user_id ni IP; se quitan correos, query de las URL y cadenas tipo clave; ver
`src/lib/errorReport.ts`). Solo en producción (`npm run build`) y con Supabase configurado.

1. **Extensión**: Database → Extensions → activa **pg_cron** (si ya la activaste para los recordatorios, nada).
2. **Aplica 0005**: SQL Editor → pega `supabase/migrations/0005_client_errors.sql` → **Run**. Qué hace:
   - crea `client_errors` con límites de tamaño (mensaje ≤ 500, pila ≤ 4000, pantalla y versión ≤ 40);
   - RLS: `anon` y `authenticated` solo pueden **insertar**; nadie puede leer, editar ni borrar desde la app (se
     consulta en Table Editor o SQL Editor);
   - un trigger descarta las filas por encima de 300 en el último minuto (avalanchas);
   - programa con pg_cron `jaque-client-errors-30d` (cada noche, 03:17 UTC): **borra las filas de más de 30 días**.
3. **Comprobar**:
   ```sql
   select jobname, schedule, command from cron.job where jobname = 'jaque-client-errors-30d';
   select created_at, kind, view, version, left(message, 120) from client_errors order by id desc limit 20;
   ```
   Para forzar uno en producción: en la consola del navegador, `setTimeout(() => { throw new Error('prueba') })`.
   Para quitar el borrado automático: `select cron.unschedule('jaque-client-errors-30d');`.

## 9. Endurecer funciones (Fase 7, recomendado)
SQL Editor → pega `supabase/migrations/0007_harden_functions.sql` → **Run**. Quita el permiso EXECUTE de
`anon`/`authenticated`/PUBLIC a las funciones de trigger (`handle_new_user`, `limit_sync_records`,
`track_sync_usage`, `limit_client_errors`, `touch_updated_at`). Los triggers siguen funcionando (Postgres solo
comprueba EXECUTE al crear el trigger). Comprobar en Advisors → Security que no queda el aviso «security definer
function executable by anon». **Aplicada en producción el 2026-12-15** (sin EXECUTE para anon/authenticated en las 5 funciones; `send-reminders` redesplegada, sin secreto → 401).

## 10. Amigos (Diversión, Fase 7)
SQL Editor → pega `supabase/migrations/0008_friends.sql` → **Run** (va en una transacción). Crea `friend_cards`
(alias, código y cifras de la semana de quien decide compartir) y `friendships`, con RLS: cada uno ve solo su
tarjeta y las de sus amigos. Las amistades se crean y borran con las RPC `add_friend(code)`, `remove_friend(id)` y
`leave_friends()` (solo `authenticated`). Hasta aplicarla, Progreso › «Con tus amigos» dice que el servidor aún no
está preparado; el resto de la app no cambia. Comprobar: en la app, comparte tu semana, copia el código y añádelo
desde otra cuenta; los dos os veis en la clasificación.

### Elo, brillantes y partidas entre amigos
Después, `supabase/migrations/0009_friend_brilliants.sql` (igual: transacción, y solo añade). Quien lo activa
(`friend_cards.share_games`, RPC `share_games(bool)`) publica su Elo estimado, sus brillantes
(`friend_brilliants`) y sus últimas 300 partidas (`friend_games`). RLS: solo tú y tus amigos. El total de brillantes y el
tope de partidas los llevan triggers. **Aplicarla antes de publicar la app nueva**: esta pide las columnas nuevas.

`supabase/migrations/0010_friend_feats.sql` añade los logros del tablón (`friend_feats`) con permiso aparte
(`share_feats`, RPC `share_feats(bool)`). Puede aplicarse antes o después de publicar la app.

## 11. Correos de acceso
Asuntos y textos en `supabase/config.toml` y `supabase/templates/`: español, o inglés si la cuenta usa la app en inglés
(`user_metadata.lang`, que mantiene `syncStore.ts`). Ver cambios y aplicarlos (no toca lo que no está en el fichero):
`npx supabase config diff --remote=<ref>` y `npx supabase config push --remote=<ref>`.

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
- Gamificación: cada XP ganada es un registro propio (`xp`), así que jugar sin conexión en dos dispositivos suma sin
  conflictos; la racha y los congeladores se recalculan a partir de los días con XP y salen iguales en todos.
- Se sincroniza al abrir la app, al entrar, cada minuto con la app visible, al recuperar la conexión y a mano.
- Las partidas importadas no se suben (se vuelven a importar en cada dispositivo); sí las cuentas enlazadas.
- Borrar cuenta llama a la función `delete_account()` (borra el usuario; sus datos se van en cascada).
