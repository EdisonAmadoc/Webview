// Script to generate Android launcher icons from moon.png
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const SOURCE = path.join(__dirname, 'moon.png');
const ANDROID_RES = path.join(__dirname, 'android', 'app', 'src', 'main', 'res');

// Android icon sizes per density
const ICONS = [
  { folder: 'mipmap-mdpi',    size: 48 },
  { folder: 'mipmap-hdpi',    size: 72 },
  { folder: 'mipmap-xhdpi',   size: 96 },
  { folder: 'mipmap-xxhdpi',  size: 144 },
  { folder: 'mipmap-xxxhdpi', size: 192 },
];

// Adaptive icon foreground sizes (with padding for safe zone)
const FOREGROUND = [
  { folder: 'mipmap-mdpi',    size: 108 },
  { folder: 'mipmap-hdpi',    size: 162 },
  { folder: 'mipmap-xhdpi',   size: 216 },
  { folder: 'mipmap-xxhdpi',  size: 324 },
  { folder: 'mipmap-xxxhdpi', size: 432 },
];

async function generateIcons() {
  if (!fs.existsSync(SOURCE)) {
    console.error('ERROR: moon.png not found at', SOURCE);
    console.error('Please place moon.png in the project root: c:\\Users\\Yesica\\webviewE\\moon.png');
    process.exit(1);
  }

  console.log('Found moon.png, generating icons...\n');

  // Generate standard launcher icons (ic_launcher.png)
  for (const icon of ICONS) {
    const outDir = path.join(ANDROID_RES, icon.folder);
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

    // ic_launcher.png - with dark background and padding
    await sharp(SOURCE)
      .resize(icon.size, icon.size, { fit: 'contain', background: { r: 10, g: 14, b: 39, alpha: 1 } })
      .flatten({ background: { r: 10, g: 14, b: 39 } })
      .png()
      .toFile(path.join(outDir, 'ic_launcher.png'));
    console.log(`✓ ${icon.folder}/ic_launcher.png (${icon.size}x${icon.size})`);

    // ic_launcher_round.png - same but circular mask
    const roundedMask = Buffer.from(
      `<svg width="${icon.size}" height="${icon.size}"><circle cx="${icon.size/2}" cy="${icon.size/2}" r="${icon.size/2}" fill="white"/></svg>`
    );
    const base = await sharp(SOURCE)
      .resize(icon.size, icon.size, { fit: 'contain', background: { r: 10, g: 14, b: 39, alpha: 1 } })
      .flatten({ background: { r: 10, g: 14, b: 39 } })
      .png()
      .toBuffer();
    await sharp(base)
      .composite([{ input: roundedMask, blend: 'dest-in' }])
      .png()
      .toFile(path.join(outDir, 'ic_launcher_round.png'));
    console.log(`✓ ${icon.folder}/ic_launcher_round.png (${icon.size}x${icon.size})`);
  }

  // Generate adaptive icon foreground (ic_launcher_foreground.png)
  // Adaptive icons use 108dp canvas with the icon in the center 72dp (66% area)
  for (const fg of FOREGROUND) {
    const outDir = path.join(ANDROID_RES, fg.folder);
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

    const iconSize = Math.round(fg.size * 0.55); // icon within safe zone
    const padding = Math.round((fg.size - iconSize) / 2);

    await sharp(SOURCE)
      .resize(iconSize, iconSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .extend({
        top: padding,
        bottom: fg.size - iconSize - padding,
        left: padding,
        right: fg.size - iconSize - padding,
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      })
      .png()
      .toFile(path.join(outDir, 'ic_launcher_foreground.png'));
    console.log(`✓ ${fg.folder}/ic_launcher_foreground.png (${fg.size}x${fg.size})`);
  }

  // Also copy as web icon
  const wwwImg = path.join(__dirname, 'www', 'img');
  if (!fs.existsSync(wwwImg)) fs.mkdirSync(wwwImg, { recursive: true });
  await sharp(SOURCE)
    .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(wwwImg, 'icon-512.png'));
  console.log(`\n✓ www/img/icon-512.png (512x512)`);

  await sharp(SOURCE)
    .resize(192, 192, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(wwwImg, 'icon-192.png'));
  console.log(`✓ www/img/icon-192.png (192x192)`);

  console.log('\n✅ All icons generated successfully!');
}

generateIcons().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
