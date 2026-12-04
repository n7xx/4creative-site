import Link from 'next/link';
import { SERVICES } from '../../../lib/data';
export const dynamicParams = false;
export function generateStaticParams() { return SERVICES.map((s) => ({ slug: s.slug })); }
export default async function Page({ params }) {
  const { slug } = await params;
  const s = SERVICES.find((x) => x.slug === slug);
  const others = SERVICES.filter((x) => x.slug !== slug);
  return (
    <>
      <header className="nav"><div className="wrap navin">
        <Link className="brand" href="/"><img src="/brand/mark.png" alt="" width="34" height="35" /><span>4Creative</span></Link>
        <nav className="links"><Link href="/">الرئيسية</Link><Link href="/#services">خدماتنا</Link><Link href="/#portfolio">أعمالنا</Link><Link href="/#contact">تواصل معنا</Link></nav>
        <Link className="btn primary sm" href="/#contact">ابدأ مشروعك</Link>
      </div></header>
      <main>
        <section className="pagehead"><div className="wrap narrow">
          <div className="eyebrow">خدمات 4Creative</div>
          <h1>{s.t}</h1>
          <p className="lead">{s.p}</p>
          <div className="hbtns"><Link className="btn primary" href="/#contact">ابدأ مشروعك</Link><Link className="btn" href="/#portfolio">شوف أعمالنا</Link></div>
        </div></section>
        <section className="pagebody"><div className="wrap narrow">
          <div className="tags g" style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 30 }}>{s.tags.map((t) => <em key={t}>{t}</em>)}</div>
          <div className="steps3">{[0, 1, 2].map((i) => (<div className="card" key={i}><span className="tnum g" style={{ position: 'static', fontSize: '1.6rem' }}>{'١٢٣'[i]}</span><h3>خطوة {['الأولى', 'التانية', 'التالتة'][i]}</h3><p>تفاصيل الخطوة هنا.</p></div>))}</div>
          <div className="center"><Link className="btn" href="/#services">كل خدمات 4Creative</Link></div>
          <div className="why-grid" style={{ marginTop: 40 }}>{others.map((o) => (<div className="card" key={o.slug}><h3>{o.t}</h3><p>{o.p}</p><Link className="more" href={'/services/' + o.slug}>اكتشف المزيد <i>←</i></Link></div>))}</div>
        </div></section>
      </main>
      <footer className="foot"><div className="wrap copy"><small>© 2026 4Creative. كل الحقوق محفوظة.</small></div></footer>
    </>
  );
}
