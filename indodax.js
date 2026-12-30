export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const { p, ...query } = req.query;
  if (!['api/summaries', 'tradingview/history_v2'].includes(p)) return res.status(403).json({ error: 'path not allowed' });
  try {
    const r = await fetch(`https://indodax.com/${p}?${new URLSearchParams(query)}`, {
      headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'application/json' }, signal: AbortSignal.timeout(9000) });
    const body = await r.text();
    try { res.status(r.status).json(JSON.parse(body)); }
    catch { res.status(r.ok ? 502 : r.status).json({ error: 'balasan Indodax bukan JSON, HTTP ' + r.status }); }
  } catch (e) { res.status(504).json({ error: e.name }); }
}
