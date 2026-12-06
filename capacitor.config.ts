/**
 * Capacitor: wraps the built web game (dist/) into the Android app (APK).
 * The APK is built by GitHub Actions (.github/workflows/android.yml).
 */
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.silip.game',
  appName: 'SILIP: Lente ng Kapuluan',
  webDir: 'dist',
  android: {
    // Game files ship inside the APK; nothing is loaded from the internet.
    allowMixedContent: false,
    backgroundColor: '#000000',
  },
};

export default config;
