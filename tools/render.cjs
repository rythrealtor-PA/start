// Frame renderer for the code-animated films in this repo (replaces the old /root/lemo-opuscar renderer).
// Page contract: window.READY (true once loaded), window.render(t) (may return a Promise), window.DUR (seconds).
//   node tools/render.cjs <projectDir> still <t...> [--out dir] [--prefix p] [--q 'a=b'] [--size 1080x1920]
//   node tools/render.cjs <projectDir> video [--out file.mp4] [--fps 30] [--workers 3] [--from s] [--to s] [--q 'a=b'] [--crf 16]
// Serves <projectDir> over a local HTTP server, drives headless Chromium (WebGL via SwiftShader), reads the
// #c canvas as JPEG and pipes the frames to ffmpeg (one segment per worker, then a lossless concat).
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');

const argv = process.argv.slice(2), dir = path.resolve(argv[0]), mode = argv[1];
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const pos = []; for (let i = 2; i < argv.length; i++) { if (argv[i].startsWith('--')) { i++; continue; } pos.push(argv[i]); }
const [Wd, Hd] = opt('size', '1080x1920').split('x').map(Number);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };

function serve() {
  return new Promise(res => {
    const srv = http.createServer((q, r) => {
      const u = decodeURIComponent(q.url.split('?')[0]); let f = path.join(dir, u === '/' ? 'index.html' : u);
      if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
      r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(r);
    }).listen(0, '127.0.0.1', () => res(srv));
  });
}
async function openPage(browser, port) {
  const page = await browser.newPage({ viewport: { width: Wd, height: Hd }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('[page error]', e.message));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.error('[console]', m.text()); });
  const qs = opt('q', ''); await page.goto(`http://127.0.0.1:${port}/index.html${qs ? '?' + qs : ''}`);
  await page.waitForFunction(() => window.READY === true, null, { timeout: 180000 });
  return page;
}
const grab = (page, t, fmt = 'jpeg', q = 0.94) => page.evaluate(async ([t, fmt, q]) => {
  await window.render(t); const c = document.getElementById('c');
  return c.toDataURL('image/' + fmt, q).split(',')[1];
}, [t, fmt, q]);

(async () => {
  const srv = await serve(), port = srv.address().port;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-web-security'] });
  try {
    if (mode === 'still') {
      const out = path.resolve(opt('out', path.join(dir, 'stills'))), pre = opt('prefix', ''); fs.mkdirSync(out, { recursive: true });
      const page = await openPage(browser, port);
      for (const ts of pos) { const t0 = Date.now(), b64 = await grab(page, +ts, 'jpeg', 0.92), f = path.join(out, `${pre}${ts}.jpg`); fs.writeFileSync(f, Buffer.from(b64, 'base64')); console.log(f, (Date.now() - t0) + 'ms'); }
    } else if (mode === 'video') {
      const fps = +opt('fps', 30), workers = +opt('workers', 3), out = path.resolve(opt('out', path.join(dir, 'out', 'video.mp4'))), crf = opt('crf', '16');
      const probe = await openPage(browser, port), DUR = await probe.evaluate(() => window.DUR); await probe.close();
      const t0 = +opt('from', 0), t1 = +opt('to', DUR), N = Math.round((t1 - t0) * fps); fs.mkdirSync(path.dirname(out), { recursive: true });
      const tmp = fs.mkdtempSync(path.join(path.dirname(out), '.seg-')), per = Math.ceil(N / workers), started = Date.now(); let done = 0;
      await Promise.all(Array.from({ length: workers }, async (_, w) => {
        const a = w * per, b = Math.min(N, a + per); if (a >= b) return;
        const page = await openPage(browser, port), seg = path.join(tmp, `seg${w}.mp4`);
        const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', crf, '-pix_fmt', 'yuv420p', '-r', String(fps), seg], { stdio: ['pipe', 'inherit', 'inherit'] });
        for (let i = a; i < b; i++) {
          const buf = Buffer.from(await grab(page, t0 + i / fps, 'jpeg', 0.95), 'base64');
          if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
          if (++done % 60 === 0) process.stderr.write(`\r${done}/${N} frames ${((Date.now() - started) / 1000).toFixed(0)}s`);
        }
        ff.stdin.end(); await new Promise(r => ff.on('close', r)); await page.close();
      }));
      const list = path.join(tmp, 'list.txt'); fs.writeFileSync(list, Array.from({ length: workers }, (_, w) => `file 'seg${w}.mp4'`).filter((_, w) => fs.existsSync(path.join(tmp, `seg${w}.mp4`))).join('\n'));
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', out]);
      fs.rmSync(tmp, { recursive: true, force: true });
      console.log(`\ndone ${out} ${N} frames ${((Date.now() - started) / 1000).toFixed(0)}s`);
    }
  } finally { await browser.close(); srv.close(); }
})().catch(e => { console.error(e); process.exit(1); });
