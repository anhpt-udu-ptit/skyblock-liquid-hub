export default async function handler(req, res) {
  const rawPath = req.query.path;
  const pathStr = Array.isArray(rawPath) ? rawPath.join('/') : String(rawPath || '');
  const targetUrl = `https://api.eliteskyblock.com/${pathStr}`;

  try {
    const upstream = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'SkyBlockLiquidHub/1.0.0 (+vercel)',
        Accept: 'application/json',
      },
    });
    const body = await upstream.text();
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json; charset=utf-8');
    res.status(upstream.status).send(body);
  } catch (err) {
    res.status(502).json({ error: 'Upstream EliteSkyblock API failed', detail: String(err?.message || err) });
  }
}
