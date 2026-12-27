// Cloudflare Pages advanced mode worker (_worker.js at site root).
// Direct-upload zip deployments do not compile functions/, so this worker
// handles /api/waitlist itself (mirrors functions/api/waitlist.js) and
// delegates everything else to the static assets binding.
const PROPERTIES = ['102 Parkland Ave', '941 88th Ave West', 'Either Duluth home'];
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });

async function handleWaitlist(request, env) {
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Invalid JSON' }, 400); }
  const { name, email, phone, property, notes } = body || {};
  if (!name || String(name).trim().length < 2) return json({ error: 'Name required' }, 400);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email || '')) return json({ error: 'Valid email required' }, 400);
  if (!PROPERTIES.includes(property)) return json({ error: 'Pick a home' }, 400);

  const reference = 'LP-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  const record = {
    reference, receivedAt: new Date().toISOString(), status: 'waitlist',
    name: String(name).trim(), email: String(email).trim(),
    phone: phone ? String(phone).slice(0, 40) : '',
    property, notes: notes ? String(notes).slice(0, 1000) : '',
  };

  let stored = false;
  if (env && env.WAITLIST && typeof env.WAITLIST.put === 'function') {
    await env.WAITLIST.put('waitlist:' + reference, JSON.stringify(record));
    stored = true;
  }

  let emailed = false;
  if (env && env.MAIL_WORKER && typeof env.MAIL_WORKER.fetch === 'function') {
    try {
      const r = await env.MAIL_WORKER.fetch('https://mail.internal/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-mail-token': env.MAIL_TOKEN || '' },
        body: JSON.stringify({
          subject: `Waitlist signup ${reference} — ${record.property}`,
          text: [
            'New waitlist signup from lundbladproperties.com', '',
            `Reference: ${reference}`, `Received: ${record.receivedAt}`, '',
            `Name: ${record.name}`, `Email: ${record.email}`,
            `Phone: ${record.phone || '(not provided)'}`,
            `Home: ${record.property}`, '',
            'Notes:', record.notes || '(none)',
          ].join('\n'),
          replyTo: record.email,
        }),
      });
      emailed = r.ok;
    } catch { /* fall through */ }
  }

  if (!stored && !emailed) return json({ error: 'Waitlist backend not configured', fallback: 'mailto' }, 503);
  return json({ ok: true, reference, stored, emailed });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    if (path === '/api/waitlist') {
      if (request.method !== 'POST') return json({ error: 'POST only' }, 405);
      return handleWaitlist(request, env);
    }
    if (path.startsWith('/api/')) return json({ error: 'Not found' }, 404);
    if (env && env.ASSETS && typeof env.ASSETS.fetch === 'function') return env.ASSETS.fetch(request);
    return new Response('Not found', { status: 404 });
  },
};
