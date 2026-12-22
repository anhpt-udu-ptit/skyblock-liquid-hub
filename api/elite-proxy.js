const ACCOUNT_RE = /^[a-zA-Z0-9_-]{1,36}$/;
const UUID_RE = /^[a-fA-F0-9-]{32,36}$/;
const UNSAFE_SEGMENT_RE = /\.\.|[\\/?#@\s\u0000-\u001f]/;
const PRIMARY_HOST = 'https://api.eliteskyblock.com/';
const FALLBACK_HOST = 'https://api.elitebot.dev/';

export function toFallbackEliteTarget(primaryUrl) {
  if (typeof primaryUrl !== 'string' || !primaryUrl.startsWith(PRIMARY_HOST)) {
    return null;
  }
  return FALLBACK_HOST + primaryUrl.slice(PRIMARY_HOST.length);
}

async function fetchUpstreamJson(url) {
  const upstream = await fetch(url, {
    headers: {
      'User-Agent': 'SkyBlockLiquidHub/1.0.0 (+vercel)',
      Accept: 'application/json',
    },
    signal: AbortSignal.timeout(8_500),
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

  return { ok: upstream.ok, status: upstream.status, body, isJson };
}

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

  let result = null;
  let usedUpstream = 'primary';

  try {
    result = await fetchUpstreamJson(targetUrl);
  } catch {
    result = null;
  }

  const shouldFailover =
    !result ||
    result.status >= 500 ||
    (!result.isJson && result.status >= 500);

  if (shouldFailover) {
    const fallbackUrl = toFallbackEliteTarget(targetUrl);
    if (fallbackUrl) {
      try {
        const fbResult = await fetchUpstreamJson(fallbackUrl);
        if (fbResult && (fbResult.isJson || fbResult.ok || !result)) {
          result = fbResult;
          usedUpstream = 'fallback';
        }
      } catch {
        // keep primary result if available, otherwise return 502 below
      }
    }
  }

  if (!result) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: 'Upstream EliteSkyblock API failed' });
  }

  if (!result.isJson) {
    res.setHeader('Cache-Control', 'no-store');
    if (!result.ok) {
      return res.status(result.status).json({ error: `Upstream returned HTTP ${result.status}` });
    }
    return res.status(502).json({ error: 'Invalid upstream response' });
  }

  res.setHeader('X-Elite-Upstream', usedUpstream);
  res.setHeader(
    'Cache-Control',
    result.ok && !isFresh ? 's-maxage=15, stale-while-revalidate=30' : 'no-store'
  );
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  return res.status(result.status).send(result.body);
}
