// Band Radar + proxy Indodax, tanpa paket tambahan. Perlu Node 18+.
// Taruh satu folder dengan file aplikasi, lalu: node server_indodax.js
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 8787;
const APP = ['index.html', 'CRYPTO_BAND_RADAR_ENTRY_MGT_PROXY_INDODAX3.txt']
  .map(f => path.join(__dirname, f)).find(f => fs.existsSync(f));
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,OPTIONS',
  'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Private-Network': 'true' };

const send = (res, status, body, type = 'application/json') => {
  res.writeHead(status, { ...CORS, 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
};
async function indodax(p) {
  try {
    const r = await fetch('https://indodax.com' + p, {
      headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'application/json' },
      signal: AbortSignal.timeout(15000) });
    const body = await r.text();
    try { JSON.parse(body); } catch { return { status: r.ok ? 502 : r.status, body: JSON.stringify({ error: 'balasan Indodax bukan JSON, HTTP ' + r.status }) }; }
    return { status: r.status, body };
  } catch (e) {
    return { status: 504, body: JSON.stringify({ error: 'tidak bisa menghubungi Indodax: ' + (e.cause?.code || e.name) }) };
  }
}
http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204);
  const u = new URL(req.url, 'http://x');
  if (/^\/(api\/summaries|tradingview\/history_v2)$/.test(u.pathname)) {
    const r = await indodax(u.pathname + u.search);
    return send(res, r.status, r.body);
  }
  if (u.pathname === '/health') {
    const now = Math.floor(Date.now() / 1000);
    const a = await indodax('/api/summaries');
    const b = await indodax(`/tradingview/history_v2?symbol=BTCIDR&tf=60&from=${now - 36000}&to=${now}`);
    const ok = a.status === 200 && b.status === 200;
    return send(res, ok ? 200 : 502, JSON.stringify({ ok, summaries: a.status, history: b.status }));
  }
  if ((u.pathname === '/' || u.pathname === '/index.html') && APP) {
    const inject = '<script>window.IDX_PROXY=location.origin</script>';
    const html = fs.readFileSync(APP, 'utf8').replace(/<meta charset="utf-8">/i, m => m + inject);
    return send(res, 200, html, 'text/html; charset=utf-8');
  }
  send(res, 404, JSON.stringify({ error: APP ? 'path tidak dikenal' : 'file aplikasi tidak ditemukan' }));
}).listen(PORT, () => console.log(`Buka http://localhost:${PORT}  (cek: /health)`));
