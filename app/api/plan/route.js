import { SYSTEM_PROMPT } from '../../../lib/prompt';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MODELS = [process.env.GEMINI_MODEL, 'gemini-2.5-flash', 'gemini-flash-latest'].filter(Boolean);

export async function POST(req) {
  const key = process.env.GEMINI_API_KEY;
  let body;
  try { body = await req.json(); } catch (e) { return Response.json({ error: 'BAD_REQUEST' }, { status: 400 }); }
  const messages = Array.isArray(body?.messages) ? body.messages.slice(-12) : [];
  if (!messages.length) return Response.json({ error: 'BAD_REQUEST' }, { status: 400 });
  if (!key) return Response.json({ error: 'NO_KEY', message: 'الخدمة الذكية محتاجة مفتاح موديل على السيرفر.' }, { status: 503 });

  // de-dupe consecutive identical turns (a repeated submit must not stack)
  const clean = messages.filter((m, i) => i === 0 || !(messages[i - 1].role === m.role && String(messages[i - 1].text || '') === String(m.text || '')));

  const contents = clean.map((m) => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: String(m.text || '').slice(0, 4000) }],
  }));

  let lastStatus = 0;
  let retryAfter = 0;
  for (const MODEL of MODELS) {
    let upstream;
    try {
      upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:streamGenerateContent?alt=sse`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents,
          generationConfig: { temperature: 0.6, maxOutputTokens: 1200, topP: 0.95 },
        }),
      });
    } catch (e) {
      lastStatus = 502;
      continue;
    }
    if (!upstream.ok || !upstream.body) {
      lastStatus = upstream.status || 502;
      if (upstream.status === 429) {
        retryAfter = Number(upstream.headers.get('retry-after')) || 30;
      }
      continue;
    }

    const enc = new TextEncoder();
    const stream = new ReadableStream({
      async start(ctrl) {
        const reader = upstream.body.getReader();
        const dec = new TextDecoder();
        let buf = '';
        let any = false;
        try {
          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            buf += dec.decode(value, { stream: true });
            const lines = buf.split('\n');
            buf = lines.pop() || '';
            for (const line of lines) {
              const l = line.trim();
              if (!l.startsWith('data:')) continue;
              const payload = l.slice(5).trim();
              if (!payload || payload === '[DONE]') continue;
              try {
                const j = JSON.parse(payload);
                const t = (j?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
                if (t) { any = true; ctrl.enqueue(enc.encode(`data: ${JSON.stringify({ t })}\n\n`)); }
              } catch (e) { /* partial frame */ }
            }
          }
        } catch (e) { /* client went away */ }
        ctrl.enqueue(enc.encode(any ? 'data: [DONE]\n\n' : `data: ${JSON.stringify({ error: 'EMPTY' })}\n\n`));
        try { ctrl.close(); } catch (e) {}
      },
    });

    return new Response(stream, {
      headers: {
        'content-type': 'text/event-stream; charset=utf-8',
        'cache-control': 'no-cache, no-transform',
        'connection': 'keep-alive',
        'x-accel-buffering': 'no',
      },
    });
  }

  if (lastStatus === 429) {
    return Response.json({ error: 'RATE_LIMIT', retryAfter: retryAfter || 30 }, { status: 429, headers: { 'retry-after': String(retryAfter || 30) } });
  }
  return Response.json({ error: 'UPSTREAM', detail: String(lastStatus) }, { status: 502 });
}
