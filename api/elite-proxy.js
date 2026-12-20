const ACCOUNT_RE = /^[a-zA-Z0-9_-]{1,36}$/;
const UUID_RE = /^[a-fA-F0-9-]{32,36}$/;
const UNSAFE_SEGMENT_RE = /\.\.|[\\/?#@\s\u0000-\u001f]/;

export function resolveEliteTarget(rawPath) {
  const parts = (Array.isArray(rawPath) ? rawPath : [rawPath ?? ''])
    .flatMap((part) => String(part ?? '').split('/'))
    .filter(Boolean);

  if (parts.some((seg) => UNSAFE_SEGMENT_RE.test(seg))) {
    return null;
  }

  if (parts.length === 2 && parts[0] === 'account' && ACCOUNT_RE.test(parts[1])) {
    return `https://api.eliteskyblock.com/account/${encodeURIComponent(parts[1])}`;
  }

  if (
    parts.length === 3 &&
    parts[0] === 'profile' &&
    UUID_RE.test(parts[1]) &&
    (parts[2] === 'selected' || UUID_RE.test(parts[2]))
  ) {
    const uuid = parts[1].replace(/-/g, '');
    const profileId = parts[2] === 'selected' ? 'selected' : parts[2].replace(/-/g, '');
    return `https://api.eliteskyblock.com/profile/${encodeURIComponent(uuid)}/${encodeURIComponent(profileId)}`;
  }

  return null;
}

export default async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let rawPath = req.query?.path ?? req.query?.['...path'];
  let isFresh = req.query?.fresh === '1';
  if (typeof req.url === 'string') {
    const parsed = new URL(req.url, 'http://localhost');
    if (!rawPath) {
      rawPath = parsed.searchParams.get('path') || parsed.pathname.replace(/^\/api\/elite\/?/, '');
    }
    if (parsed.searchParams.get('fresh') === '1') {
      isFresh = true;
    }
  }

  const targetUrl = resolveEliteTarget(rawPath);
  if (!targetUrl) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(400).json({ error: 'Invalid Elite API path' });
  }

  try {
    const upstream = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'SkyBlockLiquidHub/1.0.0 (+vercel)',
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(10_000),
    });

    const contentType = upstream.headers.get('content-type') || '';
    const body = await upstream.text();

    let isJson = contentType.toLowerCase().includes('json');
    if (!isJson) {
      try {
        JSON.parse(body);
        isJson = true;
      } catch {
        isJson = false;
      }
    }

    if (!isJson) {
      res.setHeader('Cache-Control', 'no-store');
      if (!upstream.ok) {
        return res.status(upstream.status).json({ error: `Upstream returned HTTP ${upstream.status}` });
      }
      return res.status(502).json({ error: 'Invalid upstream response' });
    }

    res.setHeader(
      'Cache-Control',
      upstream.ok && !isFresh ? 's-maxage=15, stale-while-revalidate=30' : 'no-store'
    );
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.status(upstream.status).send(body);
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: 'Upstream EliteSkyblock API failed' });
  }
}
