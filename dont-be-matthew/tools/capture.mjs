// Capture one layer of the overlay as transparent PNGs: node tools/capture.mjs <project> <layer> <lo> <hi> [fps]
// (run from the library root; uses its page server and headless browser)
import fs from 'fs'; import path from 'path';
const LIB = process.env.LIB || process.cwd();
const { openDemo, closeServer } = await import(path.join(LIB, 'core/render/page.mjs'));
const [dir, layer, lo, hi, fpsA] = process.argv.slice(2); const fps = +(fpsA || 30);
const out = path.join(dir, 'work', layer); fs.mkdirSync(out, { recursive: true });
const { browser, page } = await openDemo(dir, { w: 1080, h: 1920, q: `layer=${layer}`, gl: false });
for (let i = +lo; i < +hi; i++) {
  await page.evaluate(t => window.render(t), i / fps);
  await page.screenshot({ path: path.join(out, String(i).padStart(5, '0') + '.png'), type: 'png', omitBackground: true });
  if (i % 60 === 0) console.log(layer, i);
}
await browser.close(); closeServer();
