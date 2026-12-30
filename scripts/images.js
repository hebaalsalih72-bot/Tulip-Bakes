// Optimize the original photographic assets for the storefront.
import sharp from 'sharp';
import { copyFile } from 'node:fs/promises';

const target = 'public/images/';
const photos = [
  ['classic', 'double', 'lotus', 'pistachio'],
  ['white', 'oreo', 'red-velvet', 'kinder'],
  ['peanut', 'caramel', 'raspberry', 'smores'],
  ['kitchen', 'box', 'chocolate', 'rack']
];
await sharp('assets/hero.png').webp({ quality: 87 }).toFile(target + 'hero.webp');
await sharp('assets/hero.png').resize(1280).webp({ quality: 83 }).toFile(target + 'hero-small.webp');
await sharp(target + 'tulip-bakes.png').resize(240).webp({ quality: 95 }).toFile(target + 'logo.webp');
for (const [sheet, names] of photos.entries()) {
  const source = `assets/sheet-${sheet + 1}.png`;
  const { width, height } = await sharp(source).metadata();
  const size = Math.floor(Math.min(width, height) / 2);
  for (const [index, name] of names.entries()) {
    await sharp(source).extract({
      left: (index % 2) * size + 5, top: Math.floor(index / 2) * size + 5,
      width: size - 10, height: size - 10
    }).webp({ quality: 86 }).toFile(target + name + '.webp');
  }
}
for (const family of ['cormorant-garamond', 'dm-sans']) {
  const src = 'node_modules/@fontsource-variable/' + family;
  await copyFile(src + '/LICENSE', 'public/fonts/' + family + '-LICENSE.txt');
  for (const subset of ['latin', 'latin-ext']) {
    for (const style of family === 'dm-sans' ? ['normal'] : ['normal', 'italic']) {
      const name = `${family}-${subset}-wght-${style}.woff2`;
      await copyFile(src + '/files/' + name, 'public/fonts/' + name);
    }
  }
}
