'use client';
import { useEffect, useRef, useState } from 'react';

const OPENING = 'أهلاً بيك في 4Creative 👋 أنا مساعد الشركة. احكيلي عن شغلك الأول: نوع البراند أو الشركة إيه، وبتبيع لمين؟';
const CHIPS = [
  ['موقع جديد لشركتي', 'محتاج موقع جديد لشركتي'],
  ['تطوير موقع موجود', 'عندي موقع وعايز أطوره'],
  ['تسويق وسوشيال ميديا', 'محتاج تسويق وإدارة سوشيال ميديا'],
  ['نظام ويب داخلي', 'محتاج نظام ويب داخلي لشركتي'],
];
const STEPS = ['بقرأ رسالتك وأفهم شغلك', 'بختار الخدمات المناسبة من خدماتنا', 'بجهّز الخطة بالنطاق والمراحل'];
const KEY = 'fc-plan-chat-v1';

function Mark({ pulse }) {
  return (
    <span className={'pc-ava' + (pulse ? ' pulse' : '')}>
      <img src="/brand/mark.png" alt="" width="20" height="20" />
    </span>
  );
}

function Fmt({ text }) {
  return text.split('\n').map((line, i) => {
    const h = line.match(/^#{1,3}\s*(.+)$/);
    if (h) return <b key={i} className="cb-h">{h[1]}</b>;
    const b = line.match(/^\*\*(.+?)\*\*:?\s*(.*)$/);
    if (b) return <p key={i} className="cb-l"><b>{b[1].replace(/:+$/, "")}:</b> {b[2]}</p>;
    if (/^[-•]\s+/.test(line)) return <p key={i} className="cb-li">{line.replace(/^[-•]\s+/, '')}</p>;
    if (/^\d+[.)]\s+/.test(line)) return <p key={i} className="cb-li num">{line}</p>;
    if (!line.trim()) return <span key={i} className="cb-gap" />;
    return <p key={i} className="cb-l">{line}</p>;
  });
}

export default function PlanChat({ variant = 'page', onClose }) {
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState('');
  const [phase, setPhase] = useState('idle'); // idle | thinking | streaming | error
  const [step, setStep] = useState(0);
  const [err, setErr] = useState(null);
  const [retryIn, setRetryIn] = useState(0);
  const [lastSent, setLastSent] = useState('');
  const logRef = useRef(null);
  const lockRef = useRef(false);
  const lastRef = useRef({ text: '', at: 0 });
  const busy = phase === 'thinking' || phase === 'streaming';
  const empty = msgs.length === 0;

  useEffect(() => {
    try { const s = JSON.parse(sessionStorage.getItem(KEY) || '[]'); if (Array.isArray(s) && s.length) setMsgs(s); } catch (e) {}
  }, []);
  useEffect(() => {
    if (phase === 'idle') { try { sessionStorage.setItem(KEY, JSON.stringify(msgs.slice(-20))); } catch (e) {} }
  }, [msgs, phase]);
  useEffect(() => { const el = logRef.current; if (el) el.scrollTop = el.scrollHeight; }, [msgs, phase, step]);
  useEffect(() => {
    if (phase !== 'thinking') return;
    const t = setInterval(() => setStep((s) => (s < STEPS.length - 1 ? s + 1 : s)), 1100);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => {
    if (retryIn <= 0) return;
    const t = setTimeout(() => setRetryIn((v) => (v > 0 ? v - 1 : 0)), 1000);
    return () => clearTimeout(t);
  }, [retryIn]);

  const reset = () => {
    if (busy) return;
    setMsgs([]); setErr(null); setPhase('idle'); setInput('');
    try { sessionStorage.removeItem(KEY); } catch (e) {}
  };

  const send = async (raw) => {
    if (lockRef.current) return;
    if (phase === 'thinking' || phase === 'streaming') return;
    const t = String(raw != null ? raw : input).trim();
    if (!t) return;
    const prev = lastRef.current;
    if (prev.text === t && Date.now() - prev.at < 6000) return;
    lockRef.current = true;
    lastRef.current = { text: t, at: Date.now() };
    const base = msgs.length ? msgs : [{ role: 'model', text: OPENING }];
    const next = [...base, { role: 'user', text: t }];
    setMsgs(next); setInput(''); setErr(null); setRetryIn(0); setLastSent(t); setStep(0); setPhase('thinking');
    try {
      const r = await fetch('/api/plan', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: next }) });
      if (!r.ok || !r.body) {
        const d = await r.json().catch(() => ({}));
        if (r.status === 429 || d?.error === 'RATE_LIMIT') {
          const wait = Math.min(Number(d?.retryAfter) || 20, 90);
          setRetryIn(wait);
          setErr({ text: `المساعد مشغول لحظات. استنى ${wait} ثانية وجرّب تاني، مش محتاج تعيد كتابة رسالتك.` });
        } else if (d?.error === 'NO_KEY') {
          setErr({ text: 'المساعد محتاج إعداد من عندنا. كلّمنا من صفحة التواصل.' });
        } else {
          setErr({ text: 'المساعد مش راضي يرد دلوقتي. جرّب تاني، أو كلّمنا من صفحة التواصل.' });
        }
        setPhase('error');
        return;
      }
      const reader = r.body.getReader();
      const dec = new TextDecoder();
      let buf = '', acc = '', started = false;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const parts = buf.split('\n\n');
        buf = parts.pop() || '';
        for (const part of parts) {
          const line = part.trim();
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;
          try {
            const j = JSON.parse(payload);
            if (j.t) {
              acc += j.t;
              if (!started) { started = true; setPhase('streaming'); setMsgs([...next, { role: 'model', text: acc }]); }
              else setMsgs((m) => { const c = [...m]; c[c.length - 1] = { role: 'model', text: acc }; return c; });
            }
          } catch (e) {}
        }
      }
      if (!acc) { setErr({ text: 'مفيش رد وصل. جرّب تبعتها تاني.' }); setPhase('error'); return; }
      setPhase('idle');
    } catch (e) {
      setErr({ text: 'حصلت مشكلة في الاتصال. جرّب تاني.' });
      setPhase('error');
    } finally {
      lockRef.current = false;
    }
  };

  const status = phase === 'thinking' ? 'بيفكر' : phase === 'streaming' ? 'بيكتب' : phase === 'error' ? 'وقّف' : 'جاهز';
  const shown = empty ? [] : msgs;

  return (
    <div className={'pchat ' + variant}>
      <div className="pc-top">
        <div className="pc-id">
          <Mark />
          <div>
            <b>مساعد 4Creative</b>
            <span>{variant === 'widget' ? 'اسأل عن خدماتنا أو ابني خطتك' : 'مغذّي بخدماتنا وسوقنا — مش موديل عام'}</span>
          </div>
        </div>
        <div className="pc-actions">
          <span className={'pc-state' + (busy ? ' live' : '') + (phase === 'error' ? ' bad' : '')}><i />{status}</span>
          {!empty && <button type="button" className="pc-icon" onClick={reset} disabled={busy} aria-label="محادثة جديدة" title="محادثة جديدة">↺</button>}
          {onClose && <button type="button" className="pc-icon" onClick={onClose} aria-label="إغلاق">✕</button>}
        </div>
      </div>

      <div className="pc-log" ref={logRef} aria-live="polite">
        {empty && phase === 'idle' ? (
          <div className="pc-empty">
            <span className="pc-hero"><img src="/brand/mark.png" alt="" width="34" height="34" /></span>
            <h3>إزاي أقدر أساعدك؟</h3>
            <p>{OPENING.replace('أهلاً بيك في 4Creative 👋 ', '')}</p>
            <div className="pc-sugs">
              {CHIPS.map(([label, text]) => (
                <button key={label} type="button" className="pc-sug" onClick={() => send(text)}>{label}<span>←</span></button>
              ))}
            </div>
          </div>
        ) : (
          shown.map((m, i) => (
            m.role === 'user' ? (
              <div key={i} className="pc-row me"><div className="pc-me">{m.text}</div></div>
            ) : (
              <div key={i} className="pc-row ai">
                <Mark />
                <div className="pc-ai">
                  <Fmt text={m.text} />
                  {phase === 'streaming' && i === shown.length - 1 && <span className="caret" />}
                </div>
              </div>
            )
          ))
        )}

        {phase === 'thinking' && (
          <div className="pc-row ai">
            <Mark pulse />
            <div className="pc-think">
              <span className="pc-shim">بيشتغل على طلبك…</span>
              <div className="pc-steps">
                {STEPS.map((s, i) => (
                  <div key={s} className={'pc-step' + (i === step ? ' on' : i < step ? ' done' : '')}>
                    <span className="pc-tick">{i < step ? '✓' : ''}</span>
                    <span>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {phase === 'error' && err && (
        <div className="pc-err">
          <span>{err.text}</span>
          <button type="button" disabled={retryIn > 0} onClick={() => send(lastSent)}>{retryIn > 0 ? `جرّب بعد ${retryIn} ث` : 'جرّب تاني'}</button>
        </div>
      )}

      <div className="pc-compose">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key !== 'Enter' || e.repeat || e.nativeEvent?.isComposing) return; e.preventDefault(); if (!lockRef.current) send(); }}
          placeholder="اكتب ردك هنا…"
          aria-label="رسالتك"
          maxLength={1500}
        />
        <button type="button" className="pc-send" onClick={() => send()} disabled={busy || !input.trim()} aria-label="ابعت">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
        </button>
      </div>
      <p className="pc-note">المساعد بيتكلم عن شغل 4Creative بس. مفيش أسعار ولا نتائج ولا عملاء، والمدد تقديرية.</p>
    </div>
  );
}
