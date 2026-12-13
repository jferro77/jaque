import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'app.jaque',
  appName: 'Jaque',
  webDir: 'dist',
  android: {
    // Fondo de la WebView mientras carga (el del tema oscuro, para que no haya fogonazo blanco).
    backgroundColor: '#151822',
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: false, // lo oculta `initNative()` cuando la app ya ha arrancado
      launchShowDuration: 3000,
      backgroundColor: '#e8b07e', // melocotón del icono (#f3c79a → #dd9a63)
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_jaque',
      iconColor: '#2f43d0',
    },
  },
}

export default config
