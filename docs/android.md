# App Android (Capacitor)

El proyecto Android ya está generado en `android/` (Capacitor 9, `appId` **app.jaque**, nombre **Jaque**):

- **Plugins**: `@capacitor/local-notifications` (recordatorios de 7 días aunque la app esté cerrada),
  `@capacitor/splash-screen` (se oculta al arrancar, en `src/lib/native.ts`) y `@capacitor/app` (deep links).
- **Iconos y splash**: generados desde el logo con `node scripts/make-icons.ts` (crea `assets/`) y
  `npx capacitor-assets generate --android` (iconos adaptativos, redondos y splash claro/oscuro en `res/`).
  El icono de las notificaciones es `res/drawable-*/ic_stat_jaque.png` (silueta blanca), configurado en
  `capacitor.config.ts`.
- **Permisos** (`AndroidManifest.xml`): `POST_NOTIFICATIONS` (Android 13+; la app lo pide al activar los
  recordatorios) y `RECEIVE_BOOT_COMPLETED` (los avisos sobreviven a un reinicio). **No** pide
  `SCHEDULE_EXACT_ALARM`: Google Play solo lo admite en apps de alarmas o calendario. El plugin de notificaciones lo
  declara, así que el manifiesto lo quita con `tools:node="remove"`; `notify.ts` programa con `allowWhileIdle` e
  `isExactNotification: false` (alarma inexacta: puede llegar unos minutos tarde, de sobra para un recordatorio).
- **Inicio de sesión**: en la app, Lichess y Supabase vuelven por el deep link `app.jaque://auth/…`
  (intent-filter en el manifiesto). `initNative()` recarga la WebView con esa query/hash y el código web la procesa
  igual que en el navegador.

## Qué hay en este PC y qué falta
- Android Studio y el SDK (`%LOCALAPPDATA%\Android\Sdk`) **sí** están instalados.
- Falta **JDK 21**: los plugins de Capacitor 9 compilan con *toolchain* Java 21 y Android Studio solo trae el 25,
  así que `gradlew assembleDebug` falla con «Cannot find a Java installation … languageVersion=21».

## Pasos para el usuario
1. Instala JDK 21 (gratis), por ejemplo:
   ```powershell
   winget install EclipseAdoptium.Temurin.21.JDK
   ```
   (Gradle lo detecta solo. Si no, en `android/gradle.properties` añade
   `org.gradle.java.installations.paths=C:/Program Files/Eclipse Adoptium/jdk-21…` con la ruta real.)
2. Cada vez que cambie la web, compila y copia a Android:
   ```powershell
   npm run build
   ```
   ```powershell
   npx cap sync android
   ```
   Con un `.env.local` con las claves de Supabase la app nativa tendrá cuentas; sin él funciona en modo local.
3. Abre el proyecto en Android Studio:
   ```powershell
   npx cap open android
   ```
   Espera a que termine *Gradle sync* y pulsa **Run** con un móvil conectado (activa *Depuración USB* en
   Opciones de desarrollador) o con un emulador (*Device Manager*).
   Sin Android Studio: `cd android; .\gradlew.bat assembleDebug` → `android/app/build/outputs/apk/debug/app-debug.apk`.
4. En Supabase → Authentication → URL Configuration → *Redirect URLs*, añade `app.jaque://auth/**`.
5. Prueba en el móvil:
   - Cuenta › Recordatorios: activar → Android pide permiso de notificaciones → llega el aviso a la hora elegida.
   - Conectar Lichess: se abre el navegador, autorizas y vuelve a la app con la cuenta conectada.
     (Si Lichess rechazara la `redirect_uri` con esquema propio, conecta con Chess.com o desde la web.)
   - Entrar con el enlace del correo **desde el móvil**: el enlace abre la app.

## Publicar en Google Play (opcional, 25 $ una vez)
1. Crea la cuenta de desarrollador en <https://play.google.com/console>.
2. Sube `versionCode`/`versionName` en `android/app/build.gradle` en cada versión.
3. Android Studio → **Build → Generate Signed App Bundle** → crea una *keystore* (guárdala fuera del repositorio
   con su contraseña: sin ella no podrás actualizar la app) → genera el `.aab`.
4. En Play Console: crea la app, rellena la ficha (descripción en español, capturas, icono 512 px =
   `public/pwa-512.png`), la política de privacidad (URL de la web) y la clasificación de contenido, y sube el
   `.aab` a *Prueba interna* antes de producción.

## iOS
No configurado: exige un Mac y la cuenta de Apple (99 $/año). Alternativa gratis: instalar la PWA desde Safari
(«Compartir → Añadir a pantalla de inicio»; notificaciones push desde iOS 16.4).
