// Egyszeri képelőkészítő: a régi oldalról lementett fotókat átnevezi és optimalizálja.
import sharp from 'sharp';
import path from 'path';
const src = process.argv[2];
const map = {
  'c4ec413320d892fabdd39148ea4d1bf6.png': 'hero-occluder',
  '152381bf4cc420d93bbd22cd82184fe2.png': 'trial-frame-boy',
  '0d5c5c2367886e794acdc844fb43034b.png': 'exam-boy',
  '1dcf1a3be0a6ab49c1d9c52f76d8a693.jpg': 'trial-frame',
  '2c4aa9f88da638bd3e9f0d003ea885e3.png': 'prism',
  '2e28fbd23f55515dd00aa30b1097aed2.png': 'lens-set',
  '32f34cb136a8173fd6f3953d202eb281.jpg': 'exam-room',
  '35e7782a273f1781995ce13ae116b5b9.png': 'ildiko',
  '4acd5a88f1f7e4729078cf831ba4fbbe.jpg': 'room-kids',
  '528f2b5b6721be032ffaf116883d5a4c.jpg': 'boy-glasses',
  '534f9cb49bc049f26b82cd93f7cd86d4.jpg': 'amblyoplay-girl',
  '645f2390cc5a76c1e491decd4f075be8.jpg': 'room-therapy',
  '6f1af6d06e9ffac6d6b637ff7982284b.jpg': 'frames',
  '79e95886100976d17395aa3cdeb89dec.jpg': 'reception',
  '8f5908ebfa4e29875f8ca8b2175f4b0c.jpg': 'reception-2',
  '7c16df5a0b829e8da04cbb0e3b59c179.jpg': 'room-therapy-2',
  '8253a529c20e083a575da2a3b8db08da.png': 'fixation-screen',
  'a211e512d5aa55b8159b005718a27d3c.jpg': 'contact-lens',
  'aa15742289eca4a416a545dbba09bdce.png': 'girl-autoref-tall',
  'e7b0b1819ff4d2f82f7605f693ded533.png': 'girl-autoref',
  'b0518d5350871e650f1a1f8d69258e15.png': 'tools',
  'c6948aff0a5a40fb589c208fd6c24b55.png': 'fundus',
  'cc0a5cadb0fce141fcf8497897971443.png': 'exam-autoref',
  'e9b62a620d96e4d31414025773c37e02.png': 'slitlamp',
  'e01041eae998227671295e9ed22d9060.jpg': 'vt-gym',
  'e2381bfe3a6f438911e88e0da779915f.jpg': 'vt-gym-2',
  'e30e69b407bf3d6a9f7f503f16d7e695.jpg': 'door-peek',
  'ef720d557dd3fbd9b5d0a38d77a77974.jpg': 'consult-room',
};
for (const [f, name] of Object.entries(map)) {
  const out = path.join('public/img', name + '.jpg');
  const info = await sharp(path.join(src, f)).flatten({ background: '#ffffff' }).jpeg({ quality: 86, mozjpeg: true }).toFile(out);
  console.log(name, info.width + 'x' + info.height, Math.round(info.size / 1024) + 'k');
}
