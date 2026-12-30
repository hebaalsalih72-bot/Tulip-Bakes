import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

await mkdir('public/images/menu', {recursive:true});
const groups = [
  [5, ['classic','dark','velvet','noir','lotus'], [0,505,1004,1536], 512],
  [6, ['box5','box10','box15'], [0,660,1400,2172], 724],
  [7, ['mini','mini-large'], [0,888,1774], 887],
  [9, ['small','medium','large'], [0,665,1400,2172], 724]
];
for (const [number,names,columns,height] of groups) {
  for (const [i,name] of names.entries()) {
    const col = i % (columns.length - 1);
    const left = columns[col];
    const top = Math.floor(i / (columns.length-1)) * height;
    await sharp('assets/collection-' + number + '.png')
      .extract({left, top, width:columns[col+1]-left, height})
      .resize(650,650,{fit:'contain',background:'#0000',withoutEnlargement:true})
      .webp({quality:88,alphaQuality:90}).toFile('public/images/menu/'+name+'.webp');
  }
}
await sharp('assets/tulips.png').resize(640).webp({quality:90}).toFile('public/images/tulips.webp');
