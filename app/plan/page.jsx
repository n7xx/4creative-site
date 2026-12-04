'use client';
import { useEffect, useRef, useState } from 'react';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';

const OPENING = 'أهلاً بيك في 4Creative 👋 أنا مساعد الشركة. احكيلي عن شغلك الأول: نوع البراند أو الشركة إيه، وبتبيع لمين؟';
const CHIPS = ['موقع جديد لشركتي', 'عندي موقع وعايز أطوره', 'محتاج تسويق وسوشيال', 'محتاج نظام ويب داخلي'];
const STEPS = ['بقرأ رسالتك وأفهم شغلك', 'بختار الخدمات المناسبة من خدماتنا', 'بجهّز الخطة بالنطاق والمراحل'];

export default function Plan() {
  const [msgs, setMsgs] = useState([{ role: 'model', text: OPENING }]);
  const [input, setInput] = useState('');
  const [phase, setPhase] = useState('idle'); // idle | thinking | streaming | error
  const [step, setStep] = useState(0);
  const [err, setErr] = useState(null);
  const [retryIn, setRetryIn] = useState(0);
  const [lastSent, setLastSent] = useState('');
  const endRef = useRef(null);
  const logRef = useRef(null);
  const lockRef = useRef(false);
  const lastRef = useRef({ text: '', at: 0 });
  const busy = phase === 'thinking' || phase === 'streaming';

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
    else endRef.current?.scrollIntoView({ block: 'end' });
  }, [msgs, phase, step]);

  useEffect(() => {
    if (phase !== 'thinking') return;
    const t = setInterval(() => setStep((s) => (s < STEPS.length - 1 ? s + 1 : s)), 1400);
    return () => clearInterval(t);
  }, [phase]);

  useEffect(() => {
    if (retryIn <= 0) return;
    const t = setTimeout(() => setRetryIn((v) => (v > 0 ? v - 1 : 0)), 1000);
    return () => clearTimeout(t);
  }, [retryIn]);

  const send = async (raw) => {
    if (lockRef.current) return;                       // one request at a time
    if (phase === 'thinking' || phase === 'streaming') return;
    const t = String(raw != null ? raw : input).trim();
    if (!t) return;
    const prev = lastRef.current;
    if (prev.text === t && Date.now() - prev.at < 6000) return;   // repeated submit cannot stack
    lockRef.current = true;
    lastRef.current = { text: t, at: Date.now() };
    const next = [...msgs, { role: 'user', text: t }];
    setMsgs(next); setInput(''); setErr(null); setRetryIn(0); setLastSent(t); setStep(0); setPhase('thinking');
    try {
      const r = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages: next }),
      });
      if (!r.ok || !r.body) {
        const d = await r.json().catch(() => ({}));
        if (r.status === 429 || d?.error === 'RATE_LIMIT') {
          const wait = Math.min(Number(d?.retryAfter) || 30, 90);
          setRetryIn(wait);
          setErr({ kind: 'rate', text: `الموديل مشغول دلوقتي: وصلنا لحد الاستخدام المسموح في الدقيقة. استنى ${wait} ثانية وجرّب تاني، مش محتاج تعيد كتابة رسالتك.` });
        } else if (d?.error === 'NO_KEY') {
          setErr({ kind: 'key', text: 'المساعد الذكي محتاج مفتاح الموديل على السيرفر، وده شغل من عندنا. كلّمنا من صفحة التواصل.' });
        } else {
          setErr({ kind: 'generic', text: 'الموديل مش راضي يرد دلوقتي. جرّب تبعتها تاني، أو كلّمنا من صفحة التواصل.' });
        }
        setPhase('error');
        return;
      }
      const reader = r.body.getReader();
      const dec = new TextDecoder();
      let buf = '';
      let acc = '';
      let started = false;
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
            if (j.error) throw new Error(j.error);
            if (j.t) {
              acc += j.t;
              if (!started) { started = true; setPhase('streaming'); setMsgs([...next, { role: 'model', text: acc }]); }
              else setMsgs((m) => { const c = [...m]; c[c.length - 1] = { role: 'model', text: acc }; return c; });
            }
          } catch (e) { /* partial frame */ }
        }
      }
      if (!acc) { setErr({ kind: 'generic', text: 'مفيش رد وصل من الموديل. جرّب تبعتها تاني.' }); setPhase('error'); return; }
      setPhase('idle');
    } catch (e) {
      setErr({ kind: 'generic', text: 'حصلت مشكلة في الاتصال. جرّب تبعتها تاني.' });
      setPhase('error');
    } finally {
      lockRef.current = false;
    }
  };

  const fmt = (s) => s.split('\n').map((line, i) => {
    const h = line.match(/^#{1,3}\s*(.+)$/);
    if (h) return <b key={i} className="cb-h">{h[1]}</b>;
    const b = line.match(/^\*\*(.+?)\*\*:?\s*(.*)$/);
    if (b) return <p key={i} className="cb-l"><b>{b[1]}:</b> {b[2]}</p>;
    if (/^[-•]\s+/.test(line)) return <p key={i} className="cb-li">{line.replace(/^[-•]\s+/, '')}</p>;
    if (!line.trim()) return <span key={i} className="cb-gap" />;
    return <p key={i} className="cb-l">{line}</p>;
  });

  const empty = msgs.length === 1 && phase === 'idle';

  return (
    <>
      <SiteHeader />
      <main>
        <section className="plhead">
          <div className="wrap">
            <div className="eyebrow">مساعد 4Creative / AI Planner</div>
            <h1>احكيله عن شغلك،<br /><span className="grad">وهو يبني الخطة.</span></h1>
            <p className="lead">مساعد مبني على معلومات 4Creative الحقيقية: خدماتنا، طريقة شغلنا، والسوقين اللي بنشتغل فيهم. بيسألك عن براندك وبعدها بيطلعلك خطة بنطاق ومراحل ومدة تقديرية.</p>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 20 }}>
          <div className="wrap">
            <div className="chat">
              <div className="chat-top">
                <div className="ct-id">
                  <span className="ct-ava">4</span>
                  <div>
                    <b>مساعد 4Creative</b>
                    <span className="ct-sub">مغذّي بخدماتنا وسوقنا — مش موديل عام</span>
                  </div>
                </div>
                <span className={'ct-state' + (busy ? ' live' : '')}>
                  <i />{phase === 'thinking' ? 'بيفكر' : phase === 'streaming' ? 'بيكتب' : phase === 'error' ? 'وقّف' : 'جاهز'}
                </span>
              </div>

              <div className="chatlog" aria-live="polite" ref={logRef}>
                {msgs.map((m, i) => (
                  <div key={i} className={'bub ' + (m.role === 'user' ? 'me' : 'ai')}>
                    {m.role === 'model' && <span className="who-ai g">4Creative</span>}
                    <div className="bubtext">
                      {m.role === 'model' ? fmt(m.text) : m.text}
                      {m.role === 'model' && phase === 'streaming' && i === msgs.length - 1 && <span className="caret" />}
                    </div>
                  </div>
                ))}

                {phase === 'thinking' && (
                  <div className="bub ai">
                    <span className="who-ai g">4Creative</span>
                    <div className="steps">
                      {STEPS.map((s, i) => (
                        <div key={s} className={'step' + (i === step ? ' on' : i < step ? ' done' : '')}>
                          <span className="sd" />
                          {s}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div ref={endRef} />
              </div>

              {phase === 'error' && err && (
                <div className="chaterr">
                  <span>{err.text}</span>
                  <button className="errbtn" type="button" disabled={retryIn > 0} onClick={() => send(lastSent)}>
                    {retryIn > 0 ? `جرّب بعد ${retryIn} ث` : 'جرّب تاني'}
                  </button>
                </div>
              )}

              <div className="chatin">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key !== 'Enter' || e.repeat || e.nativeEvent?.isComposing) return; e.preventDefault(); if (!lockRef.current) send(); }}
                  placeholder="اكتب ردك هنا…"
                  aria-label="رسالتك"
                />
                <button className="btn primary" type="button" onClick={() => send()} disabled={busy || !input.trim()}>
                  {busy ? '…' : 'ابعت'}
                </button>
              </div>

              {empty ? (
                <div className="chips-row">
                  {CHIPS.map((c) => (
                    <button key={c} className="chip" type="button" disabled={busy} onClick={() => send(c)}>{c}</button>
                  ))}
                </div>
              ) : (
                <div className="chips-row quiet">
                  <button className="chip" type="button" onClick={() => send('عايز أبدأ من الأول، اسألني تاني.')} disabled={busy}>ابدأ من الأول</button>
                  <a className="chip" href="/#contact">كلّمنا مباشرة</a>
                </div>
              )}

              <p className="chatnote">المساعد بيستخدم معلومات 4Creative بس. مش بيقول أسعار ولا نتائج ولا عملاء، ولو محتاج معلومة مش موجودة بيسألك عليها.</p>
            </div>

            <div className="why-grid" style={{ marginTop: 34 }}>
              <div className="card"><h3>مبني على شغلنا</h3><p>كل رد مبني على خدمات 4Creative الخمسة وطريقة شغلنا الحقيقية، مش كلام عام.</p></div>
              <div className="card"><h3>مصر والخليج</h3><p>بيسألك سوقك، وبيكتب باللهجة المناسبة: مصري لمصر، وعربي واضح للخليج.</p></div>
              <div className="card"><h3>مفيش أرقام فلوس</h3><p>مفيش أسعار ولا وعود نتائج. المدة تقديرية وبتتأكد بعد مكالمة.</p></div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
