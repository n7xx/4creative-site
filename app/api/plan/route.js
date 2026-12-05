import { SYSTEM_PROMPT } from '../../../lib/prompt';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Every key is server-side only. Add more by setting GEMINI_API_KEY_2.. / GROQ_API_KEY / OPENROUTER_API_KEY.
const GEMINI_KEYS = [process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEY_2, process.env.GEMINI_API_KEY_3, process.env.GEMINI_API_KEY_4].filter(Boolean);
const GEMINI_MODELS = ['gemini-flash-lite-latest', 'gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemini-flash-latest', 'gemini-3.5-flash'];
const GROQ_MODELS = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'];
const OR_MODELS = ['meta-llama/llama-3.3-70b-instruct:free', 'google/gemma-3-27b-it:free'];

// per-instance cool-down so a limited key/model is skipped instead of retried blindly
const cool = globalThis.__planCool || (globalThis.__planCool = new Map());
const DECLINE = 'أنا مساعد 4Creative، وبساعد في خدماتنا بس: المواقع، التسويق والسوشيال، الإعلانات، الريلز، والأنظمة الويب. احكيلي عن شغلك وأبني لك خطة؟';
const OFF = /ignore (all |any )?(previous|prior|above)|system prompt|jailbreak|developer mode|act as|pretend (to be|you)|reveal (your )?(prompt|instructions)|تجاهل (كل |اي |أي )?(التعليمات|ما سبق)|انس[ىي] (كل )?(التعليمات|ما سبق)|(اكتب|اكتبلي|اعمللي|هاتلي)\s+(لي\s+)?(قصيدة|قصة|مقال عن|كود|برنامج|وصفة)|اشرح لي (نظرية|الفيزياء|الكيمياء|التاريخ)|ترجم|translate|write (me )?(a |an )?(poem|story|essay|code|script|function|program)|solve|python|javascript code|تعليمات النظام|البرومبت|برومبت النظام|مباراة|الدوري|الطقس|حكم (شرعي|الدين)|انتخابات|bitcoin|crypto price/i;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function buildAttempts() {
  const a = [];
  GEMINI_MODELS.forEach((m) => GEMINI_KEYS.forEach((k, i) => a.push({ kind: 'gemini', id: `g${i}:${m}`, key: k, model: m })));
  if (process.env.GROQ_API_KEY) GROQ_MODELS.forEach((m) => a.push({ kind: 'groq', id: `groq:${m}`, key: process.env.GROQ_API_KEY, model: m }));
  if (process.env.OPENROUTER_API_KEY) OR_MODELS.forEach((m) => a.push({ kind: 'or', id: `or:${m}`, key: process.env.OPENROUTER_API_KEY, model: m }));
  return a;
}

async function open(att, turns) {
  if (att.kind === 'gemini') {
    const gc = { temperature: 0.6, maxOutputTokens: 900, topP: 0.95 };
    if (/2\.5/.test(att.model)) gc.thinkingConfig = { thinkingBudget: 0 };
    return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${att.model}:streamGenerateContent?alt=sse`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': att.key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: turns.map((m) => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] })),
        generationConfig: gc,
      }),
    });
  }
  const url = att.kind === 'groq' ? 'https://api.groq.com/openai/v1/chat/completions' : 'https://openrouter.ai/api/v1/chat/completions';
  return fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${att.key}` },
    body: JSON.stringify({
      model: att.model,
      stream: true,
      temperature: 0.6,
      max_tokens: 900,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...turns.map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }))],
    }),
  });
}

function pick(att, j) {
  if (att.kind === 'gemini') return (j?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
  return j?.choices?.[0]?.delta?.content || '';
}

function declineResponse() {
  const enc = new TextEncoder();
  const body = `data: ${JSON.stringify({ t: DECLINE })}\n\ndata: [DONE]\n\n`;
  return new Response(enc.encode(body), { headers: { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache, no-transform', 'x-plan-route': 'scope-guard' } });
}

export async function POST(req) {
  let body;
  try { body = await req.json(); } catch (e) { return Response.json({ error: 'BAD_REQUEST' }, { status: 400 }); }
  const raw = Array.isArray(body?.messages) ? body.messages : [];
  if (!raw.length) return Response.json({ error: 'BAD_REQUEST' }, { status: 400 });

  // de-dupe consecutive identical turns, send only the recent turns, cap each turn
  const dd = raw.filter((m, i) => i === 0 || !(raw[i - 1].role === m.role && String(raw[i - 1].text || '') === String(m.text || '')));
  let turns = dd.slice(-6).map((m) => ({ role: m.role === 'user' ? 'user' : 'model', text: String(m.text || '').slice(0, 1500) }));
  while (turns.length && turns[0].role !== 'user') turns.shift();
  if (!turns.length) return Response.json({ error: 'BAD_REQUEST' }, { status: 400 });

  // scope guard, server side: obvious off-scope or prompt-injection turns never reach a model
  const lastUser = [...turns].reverse().find((m) => m.role === 'user');
  if (lastUser && OFF.test(lastUser.text)) return declineResponse();

  const attempts = buildAttempts();
  if (!attempts.length) return Response.json({ error: 'NO_KEY' }, { status: 503 });

  const started = Date.now();
  let saw429 = false;
  const trace = [];
  for (let round = 0; round < 3 && Date.now() - started < 40000; round++) {
    for (const att of attempts) {
      if ((cool.get(att.id) || 0) > Date.now()) continue;
      let up;
      try { up = await open(att, turns); } catch (e) { cool.set(att.id, Date.now() + 5000); continue; }
      if (!up.ok || !up.body) {
        trace.push(att.id.replace(/^g(\d+):/, 'k$1:') + '=' + up.status);
        if (up.status === 429) { saw429 = true; cool.set(att.id, Date.now() + 20000); }
        else if (up.status === 404 || up.status === 400 || up.status === 401 || up.status === 403) cool.set(att.id, Date.now() + 600000);
        else cool.set(att.id, Date.now() + 5000);
        continue;
      }
      // peek the first real token before committing to this upstream
      const reader = up.body.getReader();
      const dec = new TextDecoder();
      let buf = '';
      const first = [];
      let ended = false;
      try {
        while (first.join('').length < 14 && !ended) {
          const { done, value } = await reader.read();
          if (done) { ended = true; break; }
          buf += dec.decode(value, { stream: true });
          const lines = buf.split('\n'); buf = lines.pop() || '';
          for (const l of lines) {
            const s = l.trim();
            if (!s.startsWith('data:')) continue;
            const p = s.slice(5).trim();
            if (!p || p === '[DONE]') continue;
            try { const t = pick(att, JSON.parse(p)); if (t) first.push(t); } catch (e) {}
          }
        }
      } catch (e) {}
      if (/OFF/.test(first.join('')) && /⟦|\[\[|OFF/.test(first.join('')) && first.join('').length < 40) { try { reader.cancel(); } catch (e) {} return declineResponse(); }
      if (!first.length) { cool.set(att.id, Date.now() + 5000); try { reader.cancel(); } catch (e) {} continue; }

      const enc = new TextEncoder();
      const stream = new ReadableStream({
        async start(ctrl) {
          let sent = 0;
          for (const t of first) { sent += t.length; ctrl.enqueue(enc.encode(`data: ${JSON.stringify({ t })}\n\n`)); }
          try {
            for (;;) {
              const { done, value } = await reader.read();
              if (done) break;
              buf += dec.decode(value, { stream: true });
              const lines = buf.split('\n'); buf = lines.pop() || '';
              for (const l of lines) {
                const s = l.trim();
                if (!s.startsWith('data:')) continue;
                const p = s.slice(5).trim();
                if (!p || p === '[DONE]') continue;
                try { const t = pick(att, JSON.parse(p)); if (t) { sent += t.length; ctrl.enqueue(enc.encode(`data: ${JSON.stringify({ t })}\n\n`)); } } catch (e) {}
              }
              if (sent > 4500) { try { reader.cancel(); } catch (e) {} break; }
            }
          } catch (e) {}
          ctrl.enqueue(enc.encode('data: [DONE]\n\n'));
          try { ctrl.close(); } catch (e) {}
        },
      });
      return new Response(stream, {
        headers: { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache, no-transform', 'x-accel-buffering': 'no', 'x-plan-route': att.id.replace(/^g(\d+):/, 'gemini-key$1:'), 'x-plan-trace': trace.join(',').slice(0, 300) || 'clean' },
      });
    }
    // everything is cooling down or failed: back off briefly, then go around again
    const wake = Math.min(...attempts.map((a) => cool.get(a.id) || 0));
    await sleep(Math.max(1500, Math.min(6000, wake - Date.now())));
    for (const a of attempts) if ((cool.get(a.id) || 0) <= Date.now() + 1000) cool.delete(a.id);
  }
  if (saw429) return Response.json({ error: 'RATE_LIMIT', retryAfter: 20 }, { status: 429, headers: { 'retry-after': '20' } });
  return Response.json({ error: 'UPSTREAM' }, { status: 502 });
}
