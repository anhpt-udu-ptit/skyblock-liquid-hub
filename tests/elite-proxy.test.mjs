import test from 'node:test';
import assert from 'node:assert/strict';
import handler, { resolveEliteTarget } from '../api/elite-proxy.js';
import legacyHandler, { resolveEliteTarget as legacyResolve } from '../api/elite/[...path].js';

function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(key, value) {
      this.headers[key] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    send(payload) {
      this.body = payload;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('resolveEliteTarget chỉ cho phép route account và profile hợp lệ', () => {
  assert.equal(
    resolveEliteTarget(['account', 'Technoblade']),
    'https://api.eliteskyblock.com/account/Technoblade'
  );
  assert.equal(
    resolveEliteTarget(['profile', 'b876ec32e396476ba1158438d83c67d4', 'selected']),
    'https://api.eliteskyblock.com/profile/b876ec32e396476ba1158438d83c67d4/selected'
  );

  assert.equal(resolveEliteTarget(['admin', 'secret']), null);
  assert.equal(resolveEliteTarget(['account', '..', 'secret']), null);
  assert.equal(resolveEliteTarget(['account', 'foo?bar=1']), null);
  assert.equal(resolveEliteTarget(['profile', 'not-a-uuid', 'selected']), null);
});

test('chặn method khác GET với 405 và no-store', async () => {
  const res = createMockRes();
  await handler({ method: 'POST', query: { path: ['account', 'Steve'] } }, res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers['Allow'], 'GET');
  assert.equal(res.headers['Cache-Control'], 'no-store');
  assert.equal(res.headers['X-Content-Type-Options'], 'nosniff');
});

test('chặn đường dẫn trái phép với 400 và không gọi fetch', async () => {
  const origFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => {
    called = true;
    throw new Error('should not be called');
  };
  try {
    const res = createMockRes();
    await handler({ method: 'GET', query: { path: ['admin', 'secret'] } }, res);
    assert.equal(res.statusCode, 400);
    assert.equal(res.headers['Cache-Control'], 'no-store');
    assert.equal(called, false);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('cho phép request hợp lệ khi upstream trả JSON 200', async () => {
  const origFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    status: 200,
    headers: new Headers({ 'content-type': 'application/json; charset=utf-8' }),
    text: async () => '{"id":"b876ec32e396476ba1158438d83c67d4","name":"Technoblade"}',
  });
  try {
    const res = createMockRes();
    await handler({ method: 'GET', query: { path: ['account', 'Technoblade'] } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.headers['X-Content-Type-Options'], 'nosniff');
    assert.equal(res.headers['Content-Type'], 'application/json; charset=utf-8');
    assert.equal(res.headers['Cache-Control'], 's-maxage=15, stale-while-revalidate=30');
    assert.match(res.body, /Technoblade/);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('chặn upstream trả text/html bằng 502 và không cache', async () => {
  const origFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    status: 200,
    headers: new Headers({ 'content-type': 'text/html' }),
    text: async () => '<html><body>bad</body></html>',
  });
  try {
    const res = createMockRes();
    await handler({ method: 'GET', query: { path: ['account', 'Steve'] } }, res);
    assert.equal(res.statusCode, 502);
    assert.equal(res.headers['Cache-Control'], 'no-store');
    assert.deepEqual(res.body, { error: 'Invalid upstream response' });
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('upstream lỗi mạng trả 502 không lộ chi tiết nội bộ', async () => {
  const origFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new Error('ECONNREFUSED 10.0.0.1:443');
  };
  try {
    const res = createMockRes();
    await handler({ method: 'GET', query: { path: ['account', 'Steve'] } }, res);
    assert.equal(res.statusCode, 502);
    assert.equal(res.headers['Cache-Control'], 'no-store');
    assert.deepEqual(res.body, { error: 'Upstream EliteSkyblock API failed' });
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('upstream trả 404 JSON giữ status 404 và no-store', async () => {
  const origFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: false,
    status: 404,
    headers: new Headers({ 'content-type': 'application/json' }),
    text: async () => '{"error":"Not found"}',
  });
  try {
    const res = createMockRes();
    await handler({ method: 'GET', query: { path: ['account', 'UnknownPlayer'] } }, res);
    assert.equal(res.statusCode, 404);
    assert.equal(res.headers['Cache-Control'], 'no-store');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('query fresh=1 ép Cache-Control no-store, mặc định dùng s-maxage=15', async () => {
  const origFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    status: 200,
    headers: new Headers({ 'content-type': 'application/json' }),
    text: async () => '{"id":"28667672039044989b0019b14a2c34d6","name":"Refraction"}',
  });
  try {
    const resNormal = createMockRes();
    await handler({ method: 'GET', query: { path: ['account', 'Refraction'] } }, resNormal);
    assert.equal(resNormal.statusCode, 200);
    assert.equal(resNormal.headers['Cache-Control'], 's-maxage=15, stale-while-revalidate=30');

    const resFresh = createMockRes();
    await handler(
      { method: 'GET', query: { path: ['account', 'Refraction'], fresh: '1' } },
      resFresh
    );
    assert.equal(resFresh.statusCode, 200);
    assert.equal(resFresh.headers['Cache-Control'], 'no-store');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('fallback trích xuất path từ req.url khi req.query rỗng', async () => {
  const origFetch = globalThis.fetch;
  let requestedUrl = '';
  globalThis.fetch = async (url) => {
    requestedUrl = url;
    return {
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      text: async () => '{"id":"b876ec32e396476ba1158438d83c67d4","name":"Technoblade"}',
    };
  };
  try {
    const res = createMockRes();
    await handler({ method: 'GET', query: {}, url: '/api/elite/account/Technoblade' }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(requestedUrl, 'https://api.eliteskyblock.com/account/Technoblade');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('trích xuất path từ query param ?path= sau rewrite của Vercel', async () => {
  const origFetch = globalThis.fetch;
  let requestedUrl = '';
  globalThis.fetch = async (url) => {
    requestedUrl = url;
    return {
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      text: async () => '{"id":"28667672039044989b0019b14a2c34d6","name":"Refraction"}',
    };
  };
  try {
    const res = createMockRes();
    await handler({ method: 'GET', query: {}, url: '/api/elite-proxy?path=account/Refraction' }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(requestedUrl, 'https://api.eliteskyblock.com/account/Refraction');
    assert.equal(legacyHandler, handler);
    assert.equal(legacyResolve, resolveEliteTarget);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('upstream trả 404 body rỗng không có content-type giữ nguyên 404 JSON', async () => {
  const origFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: false,
    status: 404,
    headers: new Headers(),
    text: async () => '',
  });
  try {
    const res = createMockRes();
    await handler(
      { method: 'GET', query: { path: ['profile', '28661693106640269732828749573873', 'selected'] } },
      res
    );
    assert.equal(res.statusCode, 404);
    assert.equal(res.headers['Cache-Control'], 'no-store');
    assert.deepEqual(res.body, { error: 'Upstream returned HTTP 404' });
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('tự failover sang api.elitebot.dev khi primary trả HTTP 503', async () => {
  const origFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url) => {
    calls.push(url);
    if (String(url).startsWith('https://api.eliteskyblock.com/')) {
      return {
        ok: false,
        status: 503,
        headers: new Headers({ 'content-type': 'text/plain' }),
        text: async () => 'Service Unavailable',
      };
    }
    return {
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      text: async () => '{"id":"28667672039044989b0019b14a2c34d6","name":"Refraction"}',
    };
  };
  try {
    const res = createMockRes();
    await handler({ method: 'GET', query: { path: ['account', 'Refraction'] } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(calls.length, 2);
    assert.equal(calls[0], 'https://api.eliteskyblock.com/account/Refraction');
    assert.equal(calls[1], 'https://api.elitebot.dev/account/Refraction');
    assert.equal(res.headers['X-Elite-Upstream'], 'fallback');
  } finally {
    globalThis.fetch = origFetch;
  }
});
