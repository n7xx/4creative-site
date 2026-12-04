'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { SERVICES, FILTERS, WORK, PROCESS, WHY, FAQ } from '../lib/data';
import CanvasHero from '../components/CanvasHero';

const ICONS = {
  web: 'M3 4h18v16H3zM3 9h18M7 6.5h.01M10 6.5h.01',
  social: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
  ads: 'M3 11v3l12 5V6zM15 9a4 4 0 010 6M6 15l1 5h3l-1-4',
  reels: 'M4 4h16v16H4zM10 9l5 3-5 3z',
  system: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
  target: 'M12 3v3M12 18v3M3 12h3M18 12h3M12 7a5 5 0 100 10 5 5 0 000-10z',
  bolt: 'M13 2L4 14h6l-1 8 9-12h-6z',
  team: 'M8 11a3 3 0 100-6 3 3 0 000 6zM2 20c0-3.3 2.7-6 6-6s6 2.7 6 6M17 11a3 3 0 100-6M22 20c0-2.8-1.9-5.1-4.5-5.8',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  spark: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
  clock: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l4 2',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4',
  route: 'M6 3v12a3 3 0 003 3h6a3 3 0 013 3M6 21v-3',
  play: 'M4 4h16v16H4zM10 9l5 3-5 3z',
  check: 'M20 6L9 17l-5-5',
  quote: 'M9 7H5v5h4c0 3-1.5 4.5-4 5v3c5-1 7-4.5 7-9V7zM20 7h-4v5h4c0 3-1.5 4.5-4 5v3c5-1 7-4.5 7-9V7z',
};
const Ico = ({ n, s = 22 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[n]} /></svg>
);
const Ph = ({ t = 'PLACEHOLDER' }) => <span className="ph g">{t}</span>;
const NAVLINKS = [['الرئيسية', '#home'], ['من نحن', '#about'], ['خدماتنا', '#services'], ['أعمالنا', '#portfolio'], ['الأسئلة', '#faq'], ['تواصل معنا', '#contact']];

export default function Home() {
  const [filter, setFilter] = useState('الكل');
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const shown = filter === 'الكل' ? WORK : WORK.filter((w) => w.cat === filter);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    const onKey = (e) => { if (e.key === 'Escape') setMenu(false); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = menu ? 'hidden' : '';
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [menu]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const els = Array.from(document.querySelectorAll('.sec .card, .work, .faq, .timeline li, .head, .anatomy li'));
    els.forEach((el) => el.classList.add('reveal'));
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [filter]);

  return (
    <>
      <header className={'nav' + (scrolled ? ' scrolled' : '')}>
        <div className="wrap navin">
          <a className="brand-wrap" href="#home">
            <img src="/brand/mark.png" alt="" width="36" height="37" />
            <span className="brand-txt"><b className="brand">4Creative</b><small>شركة تسويق رقمي وتطوير مواقع</small></span>
          </a>
          <nav className="links" aria-label="التنقل الرئيسي">
            {NAVLINKS.map(([t, h]) => <a key={h} href={h}>{t}</a>)}
          </nav>
          <span className="navchip"><i />من القاهرة لكل مصر</span>
          <a className="btn primary sm navcta" href="#contact">يلا نبدأ مشروعك <i>←</i></a>
          <button className="burger" type="button" aria-label="افتح القائمة" aria-expanded={menu} onClick={() => setMenu(true)}>
            <span /><span /><span />
          </button>
        </div>
      </header>

      <div className={'menu' + (menu ? ' open' : '')} role="dialog" aria-modal="true" aria-label="قائمة التنقل">
        <div className="menu-top">
          <span className="menu-brand">4Creative</span>
          <button className="menu-x" type="button" aria-label="اقفل القائمة" onClick={() => setMenu(false)}>✕</button>
        </div>
        <nav className="menu-links" aria-label="روابط القائمة">
          {NAVLINKS.map(([t, h], i) => (
            <a key={h} href={h} onClick={() => setMenu(false)}><span className="g">{'0' + (i + 1)}</span>{t}</a>
          ))}
        </nav>
        <a className="btn primary full" href="#contact" onClick={() => setMenu(false)}>يلا نبدأ مشروعك</a>
        <p className="menu-foot"><i />من القاهرة لكل مصر</p>
      </div>

      <main id="top">
        {/* HERO */}
        <CanvasHero />
        <div className="marq" aria-hidden="true"><div className="track">{[...['Brand Identity','Social Media','Paid Ads','Meta Ads','Google Ads','TikTok Ads','Reels','UI / UX','Next.js','SEO','Web Systems','Database','API'],...['Brand Identity','Social Media','Paid Ads','Meta Ads','Google Ads','TikTok Ads','Reels','UI / UX','Next.js','SEO','Web Systems','Database','API']].map((m,i) => <span key={i}>{m}<i>✦</i></span>)}</div></div>

        {/* ABOUT */}
        <section id="about" className="sec">
          <div className="wrap about">
            <div className="about-txt">
              <div className="eyebrow">مين 4Creative؟</div>
              <h2>شركة (Agency) بتفهم<br /><span className="grad">السوق المصري</span></h2>
              <p>أغلب البراندات بتصرف على التسويق ومفيش نتيجة. المشكلة مش في الإعلانات، المشكلة في الاستراتيجية. إحنا في 4Creative بنبني نظام تسويق كامل، مش حملات مؤقتة.</p>
              <p>من تطوير المواقع لإدارة السوشيال ميديا لتصوير الريلز للهوية، كل حاجة تحت سقف واحد. والفريق فاهم السوق المصري وبيتكلم لغة الناس.</p>
              <a className="btn" href="#services">اكتشف خدمات 4Creative</a>
            </div>
            <div className="about-cards">
              {[['eye', 'رؤيتنا', 'نبني شركة (Agency) تبقى مرجع في السوق المصري للتسويق الرقمي والهوية.'],
                ['target', 'مهمتنا', 'نحوّل البراند من مجرد اسم لعلامة تفضل في دماغ الناس.'],
                ['bolt', 'النتيجة أولاً (Performance First)', 'مش بنعمل حاجات حلوة وخلاص، بنشتغل على نتيجة قابلة للقياس.'],
                ['team', 'فريق 4Creative', 'تصميم وتطوير وتسويق ومحتوى، في مكان واحد.']].map(([i, t, p]) => (
                <div className="card" key={t}><span className="ico"><Ico n={i} /></span><h3>{t}</h3><p>{p}</p></div>
              ))}
            </div>
          </div>
        </section>

        {/* SERVICES */}
        <section id="services" className="sec alt">
          <div className="wrap">
            <div className="head"><div className="eyebrow">٠١ / خدمات 4Creative</div><h2>خدمات تحت<br /><span className="grad">سقف واحد</span></h2><p className="lead">كل اللي البراند محتاجه في مكان واحد: مواقع، تسويق، محتوى، وهوية.</p></div>
            <div className="svc-grid">
              {SERVICES.map((s, i) => (
                <article className="card svc" key={s.slug}>
                  <span className="ico"><Ico n={['web', 'social', 'ads', 'reels', 'system'][i]} /></span>
                  <h3>{s.t}</h3><small className="g">{s.en}</small><p>{s.p}</p>
                  <div className="tags g">{s.tags.map((t) => <em key={t}>{t}</em>)}</div>
                  <Link className="more" href={'/services/' + s.slug}>اكتشف المزيد <i>←</i></Link>
                </article>
              ))}
            </div>
            <div className="center"><a className="btn" href="#contact">اكتشف كل خدمات 4Creative</a></div>
          </div>
        </section>

        {/* PORTFOLIO */}
        <section id="portfolio" className="sec">
          <div className="wrap">
            <div className="head"><div className="eyebrow">٠٢ / 4Creative Portfolio</div><h2>من <span className="grad">شغل 4Creative</span></h2>
              <p className="lead">المساحة دي متحجزة للشغل الحقيقي. كل الكروت تحت نموذج للمكان اللي هيظهر فيه المشروع، مش مشاريع عملناها.</p></div>
            <ul className="anatomy">
              {[['المشكلة', 'الوضع قبل ما نبدأ'], ['اللي عملناه', 'القرار والشغل نفسه'], ['النتيجة', 'اللي اتغير بعده']].map(([t, p], i) => (
                <li key={t}><span className="g">{'0' + (i + 1)}</span><b>{t}</b><small>{p}</small></li>
              ))}
            </ul>
            <div className="chips">{FILTERS.map((f) => (<button key={f} className={'chip' + (f === filter ? ' on' : '')} onClick={() => setFilter(f)}>{f}</button>))}</div>
            <div className="work-grid">
              {shown.map((w, i) => (
                <article className="work" key={w.slug}>
                  <div className="shot"><img src={'/work/p' + ((WORK.indexOf(w) % 6) + 1) + '.svg'} alt="" loading="lazy" decoding="async" /><Ph />
                    <span className="widx g">{'0' + (i + 1)}</span>
                    <span className="whover">دراسة حالة <i>←</i></span>
                  </div>
                  <div className="wbody"><small>{w.cat}</small><h3>{w.t}</h3><p>{w.d}</p></div>
                </article>
              ))}
            </div>
            <div className="center"><a className="btn" href="#contact">شوف كل أعمال 4Creative</a></div>
          </div>
        </section>

        {/* PROCESS */}
        <section id="process" className="sec alt">
          <div className="wrap">
            <div className="head"><div className="eyebrow">٠٣ / طريقة شغل 4Creative</div><h2>من <span className="grad">الفكرة للنتيجة</span></h2><p className="lead">خمس خطوات واضحة بنمشي فيها مع كل عميل.</p></div>
            <ol className="timeline">
              {PROCESS.map(([t, p], i) => (
                <li key={t} className={i % 2 ? 'right' : 'left'}>
                  <span className="tnum g">{'0' + (i + 1)}</span>
                  <div className="tcard card"><h3>{t}</h3><p>{p}</p></div>
                  <span className="tdot" />
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* WHY */}
        <section className="sec">
          <div className="wrap">
            <div className="head"><div className="eyebrow">٠٤ / ليه 4Creative؟</div><h2>اللي بيميزنا عن<br /><span className="grad">باقي الشركات</span></h2></div>
            <div className="why-grid">
              {WHY.map(([t, p], i) => (<div className="card" key={t}><span className="ico"><Ico n={['team', 'spark', 'chart', 'clock', 'shield'][i]} /></span><h3>{t}</h3><p>{p}</p></div>))}
            </div>
          </div>
        </section>

        {/* REVIEWS */}
        <section className="sec alt">
          <div className="wrap">
            <div className="head"><div className="eyebrow">٠٥ / Client Reviews</div><h2>براندات اتحولت<br /><span className="grad">مع 4Creative</span></h2>
              <p className="lead">آراء العملاء الحقيقية هتتحط هنا. الكروت دي أماكن محجوزة لحد ما توصلنا.</p></div>
            <div className="rev-grid">
              {[1, 2, 3].map((n) => (<div className="card rev" key={n}><Ph /><span className="q"><Ico n="quote" s={26} /></span><p>رأي عميل حقيقي هنا، بالكلام اللي قاله عن الشغل والنتيجة.</p><div className="who"><span className="av" /><div><b>اسم العميل</b><small>المسمى الوظيفي — اسم البراند</small></div></div></div>))}
            </div>
            <div className="brands"><div className="eyebrow">براندات اشتغلنا معاها</div><div className="brand-row">{[1, 2, 3, 4, 5, 6].map((n) => <span key={n} className="brand-slot dash"><Ph /></span>)}</div></div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="sec">
          <div className="wrap narrow">
            <div className="head"><div className="eyebrow">٠٦ / FAQs</div><h2>أسئلة شائعة<br /><span className="grad">عن 4Creative</span></h2></div>
            {FAQ.map(([q, a], i) => (<details className="faq" key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>))}
            <div className="center faqmore"><span>عندك سؤال تاني؟</span><a className="btn" href="#contact">تواصل مع فريق 4Creative</a></div>
          </div>
        </section>

        {/* CTA */}
        <section className="sec">
          <div className="wrap"><div className="cta">
            <span className="ico big"><Ico n="spark" s={26} /></span>
            <h2>جاهز تكبر البراند<br /><span className="grad">مع 4Creative؟</span></h2>
            <p>سواء محتاج موقع، تسويق رقمي، أو هوية كاملة، فريقنا جاهز يحول رؤيتك لواقع.</p>
            <a className="btn primary" href="#contact">يلا نبدأ مشروعك</a>
          </div></div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="sec alt">
          <div className="wrap">
            <div className="head"><div className="eyebrow">٠٧ / تواصل معنا</div><h2>جاهز تبدأ مشروعك؟<br /><span className="grad">خلينا نساعدك</span></h2>
              <p className="lead">إحنا هنا علشان نساعدك تبني حضور رقمي قوي، سواء بتبدأ من الصفر أو عايز تطور اللي عندك.</p></div>
            <div className="contact">
              <div className="form-card card">
                <h3>ابعت لنا طلبك</h3>
                <div className="fields">
                  <input placeholder="اسمك" /><input placeholder="رقم الموبايل" type="tel" /><input placeholder="البريد الإلكتروني" type="email" /><input placeholder="اسم الشركة أو المشروع" />
                  <select defaultValue=""><option value="" disabled>اختار الخدمة</option>{SERVICES.map((s) => <option key={s.slug}>{s.t}</option>)}</select>
                  <textarea placeholder="احكيلنا عن مشروعك..." rows={4} />
                </div>
                <button className="btn primary full" type="button" disabled>ابعت طلبك</button>
                <p className="formnote"><Ph />الفورم لسه مش متوصل. محتاج إيميل أو رقم واتساب عشان يشتغل.</p>
              </div>
              <aside className="side">
                <div className="q4">{[['shield', 'جودة عالية', 'نلتزم بأعلى معايير الجودة في كل مشروع'], ['team', 'فريق متخصص', 'خبراء في كل مجال بيشتغلوا على مشروعك'], ['check', 'نتائج ملموسة', 'شغل بيبان في أرقام الشغل نفسه'], ['clock', 'التزام بالمواعيد', 'بنسلم في الوقت المتفق عليه']].map(([i, t, p]) => (<div className="card q" key={t}><span className="ico sm"><Ico n={i} s={18} /></span><b>{t}</b><small>{p}</small></div>))}</div>
                <ul className="stats mini">
                  <li><b className="g">+150</b><span>مشروع ناجح</span></li><li><b className="g">+50</b><span>عميل</span></li><li><b className="g">+5</b><span>سنين خبرة</span></li>
                </ul>
                <div className="card whylist"><h4>ليه تشتغل معانا؟</h4><ul><li>فاهمين السوق المصري</li><li>فريق متكامل من التصميم للتطوير للتسويق</li><li>شغل بيبان في نتيجة</li></ul></div>
                <div className="direct"><span>أو تواصل معانا مباشرة</span>
                  <div className="ph-box dash"><Ph />رقم الواتساب هنا</div>
                  <div className="ph-box dash"><Ph />البريد الإلكتروني هنا</div>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap footin">
          <div className="fbrand"><Link className="brand" href="#home"><img src="/brand/mark.png" alt="" width="34" height="35" /><span>4Creative</span></Link>
            <p>4Creative شركة تسويق رقمي متكاملة في مصر. بنبني علامات تفضل في دماغ الناس من خلال تطوير المواقع، التسويق الرقمي، الهوية، وصناعة المحتوى.</p></div>
          <div><h4>خدماتنا</h4><ul>{SERVICES.map((s) => <li key={s.slug}><Link href={'/services/' + s.slug}>{s.t}</Link></li>)}</ul></div>
          <div><h4>روابط مهمة</h4><ul><li><a href="#about">من نحن</a></li><li><a href="#portfolio">أعمالنا</a></li><li><a href="#services">خدماتنا</a></li><li><a href="#contact">ابدأ مشروعك</a></li></ul></div>
        </div>
        <div className="wrap copy"><small>© 2026 4Creative. كل الحقوق محفوظة.</small></div>
      </footer>
    </>
  );
}
