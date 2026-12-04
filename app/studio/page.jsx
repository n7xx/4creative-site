'use client';
import { useState } from 'react';
import Link from 'next/link';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';

const PALETTES = [
  { id: 'violet', name: 'بنفسجي 4Creative', bg: '#0E0820', panel: '#1B1235', accent: '#A855F7', accent2: '#F0ABFC', ink: '#F7F4FF', mut: '#A79EC4' },
  { id: 'ink', name: 'أسود وذهبي', bg: '#0B0B0F', panel: '#17171F', accent: '#D4A24C', accent2: '#F2D9A0', ink: '#F6F1E7', mut: '#A69E8F' },
  { id: 'mint', name: 'أبيض وأخضر', bg: '#F3F7F4', panel: '#E4EFE7', accent: '#0F7B5A', accent2: '#2BB673', ink: '#0C1F18', mut: '#5C6F66' },
];
const DEVICES = { desktop: { label: 'ديسكتوب', w: 100 }, mobile: { label: 'موبايل', w: 340 } };
const DENSITY = { airy: { label: 'مريح', pad: 34, gap: 18 }, tight: { label: 'مضغوط', pad: 20, gap: 10 } };
const RADIUS = { soft: { label: 'دائري', r: 20 }, sharp: { label: 'حاد', r: 4 } };

export default function Studio() {
  const [pal, setPal] = useState('violet');
  const [dev, setDev] = useState('desktop');
  const [den, setDen] = useState('airy');
  const [rad, setRad] = useState('soft');
  const [headline, setHeadline] = useState('براندك يستاهل شكل يليق بيه.');
  const [copied, setCopied] = useState(false);

  const p = PALETTES.find((x) => x.id === pal);
  const d = DENSITY[den];
  const r = RADIUS[rad];
  const vars = { '--s-bg': p.bg, '--s-panel': p.panel, '--s-acc': p.accent, '--s-acc2': p.accent2, '--s-ink': p.ink, '--s-mut': p.mut, '--s-pad': d.pad + 'px', '--s-gap': d.gap + 'px', '--s-r': r.r + 'px' };

  const css = `:root{\n  --bg: ${p.bg};\n  --panel: ${p.panel};\n  --accent: ${p.accent};\n  --accent-2: ${p.accent2};\n  --ink: ${p.ink};\n  --radius: ${r.r}px;\n}`;

  const copy = async () => {
    try { await navigator.clipboard.writeText(css); setCopied(true); setTimeout(() => setCopied(false), 2200); } catch (e) { setCopied(false); }
  };

  return (
    <>
      <SiteHeader />
      <main>
        <section className="sthead">
          <div className="wrap">
            <div className="eyebrow">الاستوديو / 4Creative Studio</div>
            <h1>جرّب شكل موقعك<br /><span className="grad">قبل ما نبدأ.</span></h1>
            <p className="lead">دي مش صورة ولا موك أب. الاستوديو ده بيشتغل بنفس نظام التصميم اللي الموقع اللي انت فيه مبني عليه، وكل تغيير بتعمله بيحصل في اللحظة.</p>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="studio">
              <aside className="stpanel">
                <div className="stgroup">
                  <label>الهوية اللونية</label>
                  <div className="swatches">
                    {PALETTES.map((x) => (
                      <button key={x.id} className={'sw' + (pal === x.id ? ' on' : '')} onClick={() => setPal(x.id)} aria-pressed={pal === x.id}>
                        <span style={{ background: x.bg }} /><span style={{ background: x.accent }} /><span style={{ background: x.accent2 }} />
                        <em>{x.name}</em>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="stgroup">
                  <label>العنوان الرئيسي</label>
                  <input className="stinput" value={headline} onChange={(e) => setHeadline(e.target.value.slice(0, 70))} placeholder="اكتب عنوان موقعك" />
                  <small className="stcount g">{headline.length}/70</small>
                </div>

                <div className="stgroup">
                  <label>الجهاز</label>
                  <div className="seg">
                    {Object.entries(DEVICES).map(([k, v]) => (
                      <button key={k} className={dev === k ? 'on' : ''} onClick={() => setDev(k)} aria-pressed={dev === k}>{v.label}</button>
                    ))}
                  </div>
                </div>

                <div className="stgroup">
                  <label>الكثافة</label>
                  <div className="seg">
                    {Object.entries(DENSITY).map(([k, v]) => (
                      <button key={k} className={den === k ? 'on' : ''} onClick={() => setDen(k)} aria-pressed={den === k}>{v.label}</button>
                    ))}
                  </div>
                </div>

                <div className="stgroup">
                  <label>الزوايا</label>
                  <div className="seg">
                    {Object.entries(RADIUS).map(([k, v]) => (
                      <button key={k} className={rad === k ? 'on' : ''} onClick={() => setRad(k)} aria-pressed={rad === k}>{v.label}</button>
                    ))}
                  </div>
                </div>

                <div className="stactions">
                  <button className="btn primary full" type="button" onClick={copy}>{copied ? 'اتنسخ ✓' : 'انسخ الستايل (CSS)'}</button>
                  <Link className="btn full" href="/#contact">كمّل معانا بالستايل ده</Link>
                </div>
              </aside>

              <div className={'stcanvas' + (dev === 'mobile' ? ' mob' : '')} style={vars}>
                <div className="stframe" style={{ maxWidth: DEVICES[dev].w === 100 ? '100%' : DEVICES[dev].w + 'px' }}>
                  <span className="sel-tag g" dir="ltr">Studio / live</span>
                  {['tl', 'tr', 'bl', 'br'].map((k) => <i key={k} className={'hd ' + k} />)}
                  <div className="stnav">
                    <b>4Creative</b>
                    <span className="stlinks"><i /><i /><i /></span>
                    <span className="stbtn">يلا نبدأ</span>
                  </div>
                  <div className="stbody">
                    <h2>{headline || 'اكتب عنوانك هنا'}</h2>
                    <p>ده نص تجريبي بيوضح شكل الفقرة تحت العنوان. جرّب تغيّر الألوان والكثافة والزوايا وشوف الفرق.</p>
                    <div className="stcta"><span className="stbtn big">يلا نبدأ مشروعك</span><span className="stbtn ghost">شوف الشغل</span></div>
                    <ul className="stchips"><li>مواقع</li><li>تسويق</li><li>هوية</li><li>أنظمة</li></ul>
                  </div>
                </div>
                <p className="sthint g">live preview · نفس نظام تصميم الموقع</p>
              </div>
            </div>

            <div className="why-grid" style={{ marginTop: 42 }}>
              <div className="card"><h3>نفس الكود</h3><p>الاستوديو ده مبني على نفس نظام التصميم (Design System) اللي الموقع شغال بيه، مش محاكاة.</p></div>
              <div className="card"><h3>قرارات مفتوحة</h3><p>بتشوف بنفسك إيه اللي بيفرق: كثافة المسافات، شكل الزوايا، وقوة اللون.</p></div>
              <div className="card"><h3>مش لعبة</h3><p>أي ستايل توصل له هنا بنقدر ننفذه فعلاً، لأنه مبني على نفس المتغيرات.</p></div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
