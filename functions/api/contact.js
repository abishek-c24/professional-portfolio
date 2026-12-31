const MAX_BODY_BYTES = 16 * 1024
const FORM_ID_RE = /^[A-Za-z0-9_-]{6,64}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DEFAULT_SUBJECT = 'New message from your portfolio'

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  })
}

function isSameOrigin(request) {
  const origin = request.headers.get('origin')
  if (!origin) return true
  try {
    return origin === new URL(request.url).origin
  } catch {
    return false
  }
}

async function readSubmission(request) {
  const declared = Number(request.headers.get('content-length') || 0)
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
    return { error: 'payload_too_large', status: 413 }
  }
  const contentType = (request.headers.get('content-type') || '').toLowerCase()
  const isForm = contentType.includes('application/x-www-form-urlencoded') || contentType.includes('multipart/form-data')

  if (isForm) {
    const raw = await request.clone().arrayBuffer()
    if (raw.byteLength > MAX_BODY_BYTES) return { error: 'payload_too_large', status: 413 }
    let formData
    try {
      formData = await request.formData()
    } catch {
      return { error: 'invalid_form', status: 400 }
    }
    return {
      isForm: true,
      fields: {
        name: String(formData.get('name') ?? ''),
        email: String(formData.get('email') ?? ''),
        message: String(formData.get('message') ?? ''),
        _subject: String(formData.get('_subject') ?? ''),
        _honey: String(formData.get('_honey') ?? ''),
      },
    }
  }

  const text = await request.text()
  if (new TextEncoder().encode(text).byteLength > MAX_BODY_BYTES) {
    return { error: 'payload_too_large', status: 413 }
  }
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    return { error: 'invalid_json', status: 400 }
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { error: 'invalid_json', status: 400 }
  }
  return {
    isForm: false,
    fields: {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
      message: typeof parsed.message === 'string' ? parsed.message : '',
      _subject: typeof parsed._subject === 'string' ? parsed._subject : '',
      _honey: typeof parsed._honey === 'string' ? parsed._honey : '',
    },
  }
}

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: 'forbidden_origin' }, 403)
  }

  const formId = typeof env?.FORMBASE_FORM_ID === 'string' ? env.FORMBASE_FORM_ID.trim() : ''
  if (!FORM_ID_RE.test(formId)) {
    return jsonResponse({ error: 'not_configured' }, 503)
  }

  const parsed = await readSubmission(request)
  if (parsed.error) {
    return jsonResponse({ error: parsed.error }, parsed.status)
  }

  const { isForm, fields } = parsed
  if (fields._honey.trim()) {
    if (isForm) {
      return new Response(null, { status: 303, headers: { Location: '/#contact', 'Cache-Control': 'no-store' } })
    }
    return jsonResponse({ ok: true, message: 'Submission successful' })
  }

  const name = fields.name.trim()
  const email = fields.email.trim()
  const message = fields.message.trim()
  const _subject = (fields._subject.trim() || DEFAULT_SUBJECT).slice(0, 200)

  if (!name || name.length > 100) {
    return jsonResponse({ error: 'invalid_name' }, 400)
  }
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return jsonResponse({ error: 'invalid_email' }, 400)
  }
  if (!message || message.length > 3000) {
    return jsonResponse({ error: 'invalid_message' }, 400)
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 10000)
  try {
    const upstream = await fetch(`https://formbase.dev/s/${formId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ name, email, message, _subject }),
      signal: controller.signal,
    })

    if (upstream.status === 429) {
      return jsonResponse({ error: 'rate_limited' }, 429)
    }

    const isJson = /application\/json/i.test(upstream.headers.get('content-type') || '')
    const result = isJson ? await upstream.json() : null
    if (
      !upstream.ok ||
      !result ||
      [false, 'false'].includes(result.success) ||
      result.ok === false ||
      Boolean(result.error)
    ) {
      return jsonResponse({ error: 'upstream_error' }, 502)
    }

    if (isForm) {
      return new Response(null, { status: 303, headers: { Location: '/#contact', 'Cache-Control': 'no-store' } })
    }
    return jsonResponse({ ok: true, message: 'Submission successful' })
  } catch {
    return jsonResponse({ error: 'upstream_error' }, 502)
  } finally {
    clearTimeout(timeout)
  }
}

export function onRequest(context) {
  if (context.request.method === 'POST') return onRequestPost(context)
  return jsonResponse({ error: 'method_not_allowed' }, 405, { Allow: 'POST' })
}
