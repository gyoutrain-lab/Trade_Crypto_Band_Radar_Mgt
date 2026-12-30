/* Cadangan tanpa Cloudflare: jalankan aplikasi + proxy di komputer sendiri (Node 22+).
   Taruh satu folder dengan worker_indodax.js, lalu: node server_lokal.mjs
   Buka http://localhost:8787 */
import http from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';

const src = await readFile(new URL('./worker_indodax.js', import.meta.url), 'utf8');
const salinan = new URL('./.worker_lokal.mjs', import.meta.url);
await writeFile(salinan, src);
const { default: worker } = await import(salinan);

http.createServer(async (req, res) => {
  try {
    const r = await worker.fetch(new Request('http://' + req.headers.host + req.url, { method: req.method }), process.env);
    res.writeHead(r.status, Object.fromEntries(r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) {
    res.writeHead(500);
    res.end(String(e));
  }
}).listen(8787, '127.0.0.1', () => console.log('Buka http://localhost:8787'));
