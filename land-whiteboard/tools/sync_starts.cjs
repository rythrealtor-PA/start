// Reads the narration starts and the length the film settled on (window.STARTS / window.DUR) and writes them into
// timeline.json and subtitles_en.srt, so the voice mix follows the single marker's pace.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const dir = path.resolve(process.argv[2] || '.');
const srv = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('console', m => { if (m.type() === 'warning') console.log(m.text()); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await p.waitForFunction(() => window.READY === true);
  const { S, D } = await p.evaluate(() => ({ S: window.STARTS, D: window.DUR })); await b.close(); srv.close();
  const T = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'))), lines = JSON.parse(fs.readFileSync(path.join(dir, 'voices/lines.json')));
  for (const k of Object.keys(S)) T.starts[k] = +S[k].toFixed(3); T.end = +D.toFixed(2); fs.writeFileSync(path.join(dir, 'timeline.json'), JSON.stringify(T));
  const ts = x => { const h = Math.floor(x / 3600), m = Math.floor(x % 3600 / 60); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${(x % 60).toFixed(3).padStart(6, '0')}`.replace('.', ','); };
  fs.writeFileSync(path.join(dir, 'subtitles_en.srt'), lines.map((l, i) => `${i + 1}\n${ts(T.starts[l.id])} --> ${ts(T.starts[l.id] + T.dur[l.id] + .2)}\n${l.text}\n`).join('\n'));
  console.log(JSON.stringify(T.starts), 'end', T.end);
});
