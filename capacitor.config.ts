import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'app.jaque',
  appName: 'Jaque',
  webDir: 'dist',
  android: {
    // Colores del tema (cobalto) mientras carga la WebView.
    backgroundColor: '#f2f3f8',
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: false, // lo oculta `initNative()` cuando la app ya ha arrancado
      launchShowDuration: 3000,
      backgroundColor: '#e8790f',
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
