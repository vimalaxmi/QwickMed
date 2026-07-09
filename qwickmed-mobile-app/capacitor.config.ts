import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.qwickmed.app',
  appName: 'QwickMed',
  webDir: 'www',
  // Server config for development - uncomment and set your IP for live reload
  // server: {
  //   url: 'http://192.168.x.x:3001',
  //   cleartext: true,
  // },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#eff6ff', // Matches bg-blue-50
      showSpinner: true,
      spinnerColor: '#3b82f6',
    },
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#1e40af', // Dark blue to match app theme
    },
    Keyboard: {
      resize: 'body',
      resizeOnFullScreen: true,
    },
  },
};

export default config;
