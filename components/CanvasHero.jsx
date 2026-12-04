'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { kashText } from '../lib/kashida';

const CURS = [
  { label: 'تصميم', color: '#F0ABFC', ink: '#1A0B38', zone: 'left' },
  { label: 'كود', color: '#67E8F9', ink: '#0B0714', zone: 'right' },
  { label: 'إعلانات', color: '#C4B5FD', ink: '#1A0B38', zone: 'bottom' },
];
const START = [[0.06, 0.78], [0.3, 0.45], [0.52, 0.72], [0.76, 0.3], [0.94, 0.8]];

function curvePath(pts, w, h) {
  const P = pts.map(([x, y]) => [x * w, y * h]);
  let d = `M${P[0][0]} ${P[0][1]}`;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || P[i + 1];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

export default function CanvasHero() {
  const hero = useRef(null), box = useRef(null), curveWrap = useRef(null);
  const curRefs = useRef([]), meRef = useRef(null), subRef = useRef(null), stRef = useRef(null);
  const [pts, setPts] = useState(START);
  const [active, setActive] = useState(-1);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [boxW, setBoxW] = useState(null);
  const [dim, setDim] = useState('');
  const [tool, setTool] = useState(0);

  // measure curve area
  useEffect(() => {
    const el = curveWrap.current; if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el); setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => setDim(Math.round(el.offsetWidth) + ' × ' + Math.round(el.offsetHeight)));
    ro.observe(el); return () => ro.disconnect();
  }, []);

  // drag anchors
  const drag = useRef(-1);
  const onAnchorDown = (i) => (e) => { drag.current = i; setActive(i); e.currentTarget.setPointerCapture(e.pointerId); };
  const onAnchorMove = (e) => {
    if (drag.current < 0 || !curveWrap.current) return;
    const r = curveWrap.current.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const y = Math.min(0.95, Math.max(0.05, (e.clientY - r.top) / r.height));
    setPts((p) => p.map((q, k) => (k === drag.current ? [k === 0 || k === p.length - 1 ? q[0] : x, y] : q)));
  };
  const onAnchorUp = () => { drag.current = -1; setActive(-1); };

  // drag side handles to resize the box
  const rz = useRef(null);
  const onRzDown = (side) => (e) => {
    const b = box.current; if (!b) return;
    rz.current = { side, x: e.clientX, w: b.offsetWidth }; e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onRzMove = (e) => {
    if (!rz.current) return;
    const dx = (e.clientX - rz.current.x) * (rz.current.side === 'l' ? -1 : 1) * 2;
    const max = hero.current ? hero.current.clientWidth - 32 : 1000;
    setBoxW(Math.round(Math.min(max, Math.max(260, rz.current.w + dx))));
  };
  const onRzUp = () => { rz.current = null; };

  // wandering cursors + pointer follower
  useEffect(() => {
    const H = hero.current; if (!H) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const st = CURS.map(() => ({ x: 0, y: 0, tx: 0, ty: 0, next: 0, init: false }));
    const zoneRect = (z) => {
      const hr = H.getBoundingClientRect(), br = box.current.getBoundingClientRect();
      const L = br.left - hr.left, R = br.right - hr.left, T = br.top - hr.top, B = br.bottom - hr.top;
      const W = hr.width, Hh = hr.height;
      const sb = ((stRef.current || subRef.current).getBoundingClientRect().bottom) - hr.top;
      const ct = curveWrap.current.getBoundingClientRect().top - hr.top;
      if (W < 700) return [12, W - 110, sb + 28, Math.max(sb + 60, ct - 10)];
      if (z === 'left') return [16, Math.max(40, L - 120), 96, ct - 20];
      if (z === 'right') return [R + 24, W - 110, 96, ct - 20];
      return [W * 0.2, W * 0.72, sb + 28, Math.max(sb + 60, ct - 10)];
    };
    const pick = (s, z, t) => {
      let [x0, x1, y0, y1] = zoneRect(z);
      if (x1 - x0 < 30) { x0 = 12; x1 = 60; }
      s.tx = x0 + Math.random() * (x1 - x0); s.ty = y0 + Math.random() * Math.max(10, y1 - y0); s.next = t + 1800 + Math.random() * 2400;
    };
    let raf, last = performance.now();
    const loop = (t) => {
      const dt = Math.min(48, t - last) / 16.7; last = t;
      CURS.forEach((c, i) => {
        const s = st[i], el = curRefs.current[i]; if (!el) return;
        if (!s.init) { pick(s, c.zone, t); s.x = s.tx; s.y = s.ty; s.init = true; pick(s, c.zone, t); }
        if (t > s.next) pick(s, c.zone, t);
        const k = 1 - Math.pow(0.965, dt);
        s.x += (s.tx - s.x) * k; s.y += (s.ty - s.y) * k;
        el.style.transform = `translate3d(${s.x}px,${s.y}px,0)`;
      });
      raf = requestAnimationFrame(loop);
    };
    if (!reduce) raf = requestAnimationFrame(loop);
    else CURS.forEach((c, i) => { const el = curRefs.current[i]; const r = zoneRect(c.zone); if (el) el.style.transform = `translate3d(${r[0] + 20}px,${r[2] + 40}px,0)`; });
    // pointer follower
    const me = meRef.current;
    const move = (e) => {
      if (e.pointerType === 'touch' || !me) return;
      const hr = H.getBoundingClientRect(), br = box.current.getBoundingClientRect();
      const inBox = e.clientX > br.left - 8 && e.clientX < br.right + 8 && e.clientY > br.top - 8 && e.clientY < br.bottom + 8;
      me.style.opacity = inBox ? 0 : 1;
      me.style.transform = `translate3d(${e.clientX - hr.left + 14}px,${e.clientY - hr.top + 14}px,0)`;
    };
    const leave = () => { if (me) me.style.opacity = 0; };
    H.addEventListener('pointermove', move); H.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(raf); H.removeEventListener('pointermove', move); H.removeEventListener('pointerleave', leave); };
  }, []);

  const tools = [['يلا نبدأ مشروعك', '#contact', true], ['شوف شغلنا', '#portfolio']];
  return (
    <section className="hero" id="home" ref={hero} aria-label="4Creative">
      <div className="hgrid" aria-hidden="true" />
      <div className="shape s1" aria-hidden="true" /><div className="shape s2" aria-hidden="true" /><div className="shape s3" aria-hidden="true" /><div className="shape s4" aria-hidden="true" />
      <div className="sel-wrap">
        <div className="sel" ref={box} style={boxW ? { width: boxW } : undefined}>
          <span className="sel-tag g" dir="ltr">Hero / {dim || '1440'}</span>
          <div className="hbadge"><i />مواقع • تسويق • هوية — لمصر والخليج</div>
          <h1>{kashText('كل براند عنده شكل.')}<br /><span>{kashText('إحنا اللي بنرسمه.')}</span></h1>
          {['tl', 'tr', 'bl', 'br', 'tm', 'bm'].map((p) => <i key={p} className={'hd ' + p} aria-hidden="true" />)}
          {['l', 'r'].map((s) => (
            <i key={s} className={'hd rz ' + s} role="presentation" title="اسحب"
              onPointerDown={onRzDown(s)} onPointerMove={onRzMove} onPointerUp={onRzUp} onPointerCancel={onRzUp} />
          ))}
        </div>
        <p className="hsub" ref={subRef}>إحنا في 4Creative بنبني نظام تسويق كامل، من تطوير المواقع (Website Development) لإدارة السوشيال ميديا للهوية. مش بوستات وخلاص، إحنا بنشتغل على نتيجة — من القاهرة لمصر والخليج.</p>
        <ul className="hstats g" ref={stRef}><li><b>+150</b><span>مشروع ناجح</span></li><li><b>+50</b><span>براند اتحول معانا</span></li><li><b>+5</b><span>سنين في السوق المصري</span></li></ul>
      </div>

      <div className="curve" ref={curveWrap}>
        {size.w > 0 && (
          <svg width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden="true">
            {active >= 0 && <line x1={pts[active][0] * size.w - 60} y1={pts[active][1] * size.h + 20} x2={pts[active][0] * size.w + 60} y2={pts[active][1] * size.h - 20} className="hl" />}
            <path d={curvePath(pts, size.w, size.h)} pathLength="1" className="cv" />
          </svg>
        )}
        {pts.map((p, i) => (
          <b key={i} className={'anc' + (active === i ? ' on' : '')} style={{ left: p[0] * 100 + '%', top: p[1] * 100 + '%' }}
            onPointerDown={onAnchorDown(i)} onPointerMove={onAnchorMove} onPointerUp={onAnchorUp} onPointerCancel={onAnchorUp} />
        ))}
      </div>

      {CURS.map((c, i) => (
        <div key={c.label} className="cur" ref={(el) => (curRefs.current[i] = el)} aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24"><path d="M3 2l17 8-7.5 2.2L9.5 20z" fill={c.color} stroke="#0B0714" strokeWidth="1.2" /></svg>
          <span style={{ background: c.color, color: c.ink }}>{c.label}</span>
        </div>
      ))}
      <div className="cur me" ref={meRef} aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M3 2l17 8-7.5 2.2L9.5 20z" fill="#fff" stroke="#0B0714" strokeWidth="1.2" /></svg><span style={{ background: '#fff', color: '#0B0714' }}>أنت</span></div>

      <div className="toolbar" role="toolbar">
        {tools.map(([t, href, p], i) => (
          <Link key={t} href={href} className={'tb' + (p ? ' primary' : '') + (tool === i && !p ? ' on' : '')} onMouseEnter={() => setTool(i)}>{t}</Link>
        ))}
      </div>
    </section>
  );
}
