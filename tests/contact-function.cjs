const assert = require('node:assert/strict')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

async function run() {
  const mod = await import(pathToFileURL(path.resolve(__dirname, '..', 'functions', 'api', 'contact.js')).href)
  const { onRequest, onRequestPost } = mod
  const env = { FORMBASE_FORM_ID: 'TestForm123456' }
  const origin = 'https://abishekc.pages.dev'
  const makeReq = (body, { method = 'POST', headers = {} } = {}) =>
    new Request(`${origin}/api/contact`, {
      method,
      headers: {
        Origin: origin,
        'Content-Type': 'application/json',
        ...headers,
      },
      body: method === 'POST' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
    })

  // 1. Non-POST method rejected (with security headers)
  const getRes = await onRequest({ request: makeReq(null, { method: 'GET' }), env })
  assert.equal(getRes.status, 405)
  assert.equal(getRes.headers.get('allow'), 'POST')
  assert.equal(getRes.headers.get('x-content-type-options'), 'nosniff')
  assert.equal(getRes.headers.get('referrer-policy'), 'no-referrer')

  // 2. Foreign origin and foreign Referer (without Origin) rejected
  const corsRes = await onRequestPost({
    request: makeReq({ name: 'A', email: 'a@example.com', message: 'hi' }, { headers: { Origin: 'https://evil.example' } }),
    env,
  })
  assert.equal(corsRes.status, 403)
  const refererRes = await onRequestPost({
    request: new Request(`${origin}/api/contact`, {
      method: 'POST',
      headers: { Referer: 'https://evil.example/page', 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'a@example.com', message: 'hi' }),
    }),
    env,
  })
  assert.equal(refererRes.status, 403)

  // 3. Missing config returns 503
  const noCfg = await onRequestPost({ request: makeReq({ name: 'A', email: 'a@example.com', message: 'hi' }), env: {} })
  assert.equal(noCfg.status, 503)

  // 4. Oversized payload (with and without Content-Length stream) returns 413
  const bigRes = await onRequestPost({
    request: makeReq({ name: 'A', email: 'a@example.com', message: 'x'.repeat(17000) }),
    env,
  })
  assert.equal(bigRes.status, 413)
  const bigStream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('{"name":"A","email":"a@example.com","message":"' + 'x'.repeat(17000) + '"}'))
      controller.close()
    },
  })
  const streamRes = await onRequestPost({
    request: new Request(`${origin}/api/contact`, {
      method: 'POST',
      headers: { Origin: origin, 'Content-Type': 'application/json' },
      body: bigStream,
      duplex: 'half',
    }),
    env,
  })
  assert.equal(streamRes.status, 413)

  // 5. Validation rejects malformed/array JSON, bad email, empty message
  const badJson = await onRequestPost({ request: makeReq('{not-json'), env })
  assert.equal(badJson.status, 400)
  const arrJson = await onRequestPost({ request: makeReq('[]'), env })
  assert.equal(arrJson.status, 400)
  const badEmail = await onRequestPost({ request: makeReq({ name: 'A', email: 'not-an-email', message: 'hi' }), env })
  assert.equal(badEmail.status, 400)
  const badMsg = await onRequestPost({ request: makeReq({ name: 'A', email: 'a@example.com', message: '   ' }), env })
  assert.equal(badMsg.status, 400)

  // Mock fetch for upstream scenarios
  const realFetch = globalThis.fetch
  const calls = []
  let mockReply
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init })
    return mockReply(url, init)
  }
  try {
    // 6. Honeypot silently succeeds without calling upstream
    const honeyRes = await onRequestPost({
      request: makeReq({ name: 'Bot', email: 'bot@example.com', message: 'spam', _honey: 'trap' }),
      env,
    })
    assert.equal(honeyRes.status, 200)
    assert.deepEqual(await honeyRes.json(), { ok: true, message: 'Submission successful' })
    assert.equal(calls.length, 0)

    // 7. Upstream 429 passed through
    mockReply = () => new Response('Too many', { status: 429 })
    const rateRes = await onRequestPost({ request: makeReq({ name: 'A', email: 'a@example.com', message: 'hi' }), env })
    assert.equal(rateRes.status, 429)

    // 8. Upstream 500 mapped to 502
    mockReply = () => new Response('err', { status: 500 })
    const errRes = await onRequestPost({ request: makeReq({ name: 'A', email: 'a@example.com', message: 'hi' }), env })
    assert.equal(errRes.status, 502)

    // 9. Upstream 200 JSON succeeds and sends no browser User-Agent
    mockReply = () =>
      new Response(JSON.stringify({ formId: env.FORMBASE_FORM_ID, message: 'Submission successful' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    const okRes = await onRequestPost({
      request: makeReq({ name: '  Taylor\r\nBcc: x ', email: ' t@example.com ', message: ' Hello ', _subject: 'Portfolio\r\nnote' }),
      env,
    })
    assert.equal(okRes.status, 200)
    assert.equal(okRes.headers.get('cache-control'), 'no-store')
    assert.equal(okRes.headers.get('x-content-type-options'), 'nosniff')
    assert.deepEqual(await okRes.json(), { ok: true, message: 'Submission successful' })
    const sent = calls.at(-1)
    assert.equal(sent.url, `https://formbase.dev/s/${env.FORMBASE_FORM_ID}`)
    assert.equal(sent.init.headers['User-Agent'], undefined)
    assert.deepEqual(JSON.parse(sent.init.body), {
      name: 'Taylor Bcc: x',
      email: 't@example.com',
      message: 'Hello',
      _subject: 'Portfolio note',
    })

    // 10. Non-JS form POST returns 303 back to /#contact
    const fd = new URLSearchParams({ name: 'Taylor', email: 't@example.com', message: 'From HTML form' })
    const formRes = await onRequestPost({
      request: new Request(`${origin}/api/contact`, {
        method: 'POST',
        headers: { Origin: origin, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: fd.toString(),
      }),
      env,
    })
    assert.equal(formRes.status, 303)
    assert.equal(formRes.headers.get('location'), '/#contact')
    assert.equal(formRes.headers.get('x-content-type-options'), 'nosniff')
  } finally {
    globalThis.fetch = realFetch
  }

  console.log('Contact Pages Function unit tests passed (405/403/503/413/400/honeypot/429/502/200/form-303)')
}

run().catch(err => {
  console.error(err)
  process.exitCode = 1
})
