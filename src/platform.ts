/** Where the game is running: the Android app (Capacitor) or a normal browser. */
import { Capacitor } from '@capacitor/core';

/** True inside the installed Android app (APK). */
export const NATIVE = Capacitor.isNativePlatform();
