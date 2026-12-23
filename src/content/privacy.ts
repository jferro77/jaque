/**
 * Texto de la política de privacidad. Lo usan la pantalla «Privacidad» (`?v=privacy`) y, copiado a mano,
 * `public/privacidad.html` (para la ficha de Google Play). `privacy.test.ts` comprueba que coinciden.
 * Región de Supabase: eu-central-1 (Fráncfort), comprobada con `supabase projects list`.
 */
export const PRIVACY_UPDATED = '23 de diciembre de 2026'

export interface PrivacySection {
  title: string
  paragraphs: string[]
  items?: string[]
}

export const PRIVACY_SECTIONS: PrivacySection[] = [
  {
    title: 'En pocas palabras',
    paragraphs: [
      'Jaque funciona sin cuenta: si no inicias sesión, todo tu progreso se guarda solo en tu dispositivo y no nos llega nada de él (solo, si la app falla, un informe de error anónimo). No hay anuncios ni herramientas de analítica o seguimiento, y no vendemos ni cedemos tus datos.',
    ],
  },
  {
    title: 'Qué datos tratamos',
    paragraphs: ['Solo los necesarios para las funciones que tú activas:'],
    items: [
      'Cuenta (opcional): tu correo electrónico, para enviarte el enlace de acceso o identificarte si entras con Google. Con él se crea un perfil con un nombre visible que se saca de la parte del correo antes de la arroba (o del nombre de tu cuenta de Google).',
      'Progreso sincronizado (solo con cuenta): lecciones, puzzles resueltos y su rating, tarjetas de repaso, repertorio de aperturas, errores para repasar, ajustes, XP, racha, récords y logros.',
      'Cuentas de Lichess y Chess.com (opcional): el nombre de usuario que conectas. Tus partidas públicas se descargan de Lichess o Chess.com y se analizan en tu dispositivo; las partidas no se suben a nuestros servidores, solo el nombre de usuario enlazado si tienes cuenta (y tus últimas partidas, si decides compartirlas con tus amigos). Con Lichess, el permiso que das sirve solo para conocer tu usuario y se revoca al momento.',
      'Recordatorios (opcional, con cuenta): si activas los avisos push, guardamos la suscripción de notificaciones de tu navegador, tu zona horaria y las horas a las que quieres los avisos.',
      'Amigos (opcional, con cuenta): al entrar en Amigos aceptas que las personas con las que os añadís vean el nombre que elijas, tu nivel, tus cifras de la semana (XP, días, lecciones y puzzles), tu Elo estimado, tus jugadas brillantes, cuándo subes de Elo (en Jaque, Lichess o Chess.com) o de nivel, tus logros y tus últimas 300 partidas: nombre de usuario y rating de los dos jugadores, fecha, ritmo, resultado, jugadas y, si las has analizado, la nota de cada jugada. Os añadís con un enlace o un código: quien lo tenga puede añadirte, así que compártelo solo con quien quieras. Si ya usabas Amigos antes, solo ven lo que hayas activado. Puedes dejar de compartirlo cuando quieras en Amigos › Privacidad: se borra al momento.',
      'Informes de errores (automático, con o sin cuenta): si la app falla, envía un informe técnico con el mensaje y la pila del error, la pantalla en la que estabas y la versión de la app; como mucho 5 por sesión. No lleva tu correo, ningún identificador tuyo ni datos de tu progreso, y no guardamos tu dirección IP con él.',
    ],
  },
  {
    title: 'Para qué los usamos',
    paragraphs: [
      'Para que puedas entrar en tu cuenta, tener el mismo progreso en todos tus dispositivos, importar y analizar tus partidas y recibir los recordatorios que elijas. Los informes de errores sirven solo para encontrar y arreglar fallos. No usamos los datos para nada más: ni publicidad, ni perfiles comerciales, ni decisiones automatizadas.',
      'La base legal es la ejecución del servicio que pides al crear la cuenta y, para los recordatorios, tu consentimiento, que puedes retirar desactivándolos en Progreso → Recordatorios.',
    ],
  },
  {
    title: 'Dónde se guardan',
    paragraphs: [
      'La cuenta, el progreso sincronizado, las suscripciones de avisos y los informes de errores se guardan en Supabase, en servidores de la Unión Europea (Fráncfort, Alemania). La aplicación web se sirve desde Cloudflare Pages, que, como cualquier servidor web, recibe tu dirección IP al descargarla. Lo que guardas sin cuenta se queda en el almacenamiento de tu navegador o de la app.',
    ],
  },
  {
    title: 'Cuánto tiempo',
    paragraphs: [
      'Mientras tengas la cuenta. Al borrarla se eliminan de inmediato tu perfil, tu progreso sincronizado y tus suscripciones de avisos. Los informes de errores se borran solos a los 30 días. Los datos del dispositivo se quedan en él hasta que los borras desde Cuenta o desinstalas la app.',
    ],
  },
  {
    title: 'Tus derechos',
    paragraphs: [
      'Según el Reglamento General de Protección de Datos (RGPD) puedes acceder a tus datos, rectificarlos, borrarlos, llevártelos a otro servicio, oponerte a su tratamiento o limitarlo. Desde la propia app, en Cuenta → Tus datos:',
      'Para cualquier otra petición, usa el correo de contacto que aparece en la ficha de la app en la tienda. También puedes reclamar ante la autoridad de protección de datos de tu país (en España, la AEPD).',
    ],
    items: [
      'Exportar progreso: descarga un fichero con lo que hay guardado en este dispositivo. Si usas varios dispositivos, sincroniza antes para que esté todo.',
      'Borrar cuenta: elimina tu cuenta y todo tu progreso en la nube y en el dispositivo.',
      'Borrar datos de este dispositivo (sin cuenta): elimina todo lo guardado en él.',
    ],
  },
]
