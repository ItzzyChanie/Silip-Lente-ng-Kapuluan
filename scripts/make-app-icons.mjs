/**
 * Builds the square source images for the Android app icon from the game logo
 * (public/silip-logo.png), then `npx capacitor-assets generate --android`
 * turns them into every launcher icon size. Run: node scripts/make-app-icons.mjs
 */
import sharp from 'sharp';

const LOGO = 'public/silip-logo.png';
const SIZE = 1024;

// The logo's own sky blue (top-left pixel) fills the rest of the square.
const { data } = await sharp(LOGO).extract({ left: 2, top: 2, width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true });
const background = { r: data[0], g: data[1], b: data[2], alpha: 1 };

/** Logo scaled to `width`, centered, standing on the bottom edge of a blue square. */
async function square(width, out) {
  const logo = await sharp(LOGO).resize({ width }).toBuffer();
  const { height } = await sharp(logo).metadata();
  await sharp({ create: { width: SIZE, height: SIZE, channels: 4, background } })
    .composite([{ input: logo, left: Math.round((SIZE - width) / 2), top: SIZE - height }])
    .png()
    .toFile(out);
}

// Legacy square icon: the character fills the width.
await square(SIZE, 'assets/icon-only.png');
// Adaptive icon: capacitor-assets already insets the layer (16.7%) into the middle window that
// launchers show (circle / squircle), so this image is that window as-is: the character fills
// its width and his chest stands on the bottom edge. (Shrinking it again made him small and floating.)
await square(SIZE, 'assets/icon-background.png');
await sharp({ create: { width: SIZE, height: SIZE, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).png().toFile('assets/icon-foreground.png');
// Splash: blue with the logo in the middle.
const splashLogo = await sharp(LOGO).resize({ width: 900 }).toBuffer();
await sharp({ create: { width: 2732, height: 2732, channels: 4, background } })
  .composite([{ input: splashLogo, gravity: 'center' }])
  .png()
  .toFile('assets/splash.png');
console.log('icons written to assets/ (background', background, ')');
