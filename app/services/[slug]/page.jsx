import Link from 'next/link';
import { SERVICES } from '../../../lib/data';
import SiteHeader from '../../../components/SiteHeader';
import SiteFooter from '../../../components/SiteFooter';

export const dynamicParams = false;
export function generateStaticParams() { return SERVICES.map((s) => ({ slug: s.slug })); }

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const s = SERVICES.find((x) => x.slug === slug);
  return {
    title: s ? `${s.t} | 4Creative` : 'خدمات 4Creative',
    description: s ? s.p : undefined,
  };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const s = SERVICES.find((x) => x.slug === slug);
  const others = SERVICES.filter((x) => x.slug !== slug);
  return (
    <>
      <SiteHeader />
      <main>
        <section className="svchead">
          <div className="wrap">
            <div className="crumbs"><Link href="/">الرئيسية</Link><i>/</i><Link href="/#services">خدماتنا</Link><i>/</i><span>{s.t}</span></div>
            <div className="svchead-in">
              <div>
                <span className="svc-tag g">{s.en}</span>
                <h1>{s.t}</h1>
                <p className="lead">{s.p}</p>
                <div className="hbtns">
                  <Link className="btn primary" href="/#contact">يلا نبدأ مشروعك <i>←</i></Link>
                  <Link className="btn" href="/#portfolio">شوف شغلنا</Link>
                </div>
              </div>
              <ul className="svc-facts">
                {s.gets.map((g) => <li key={g}><i>✦</i>{g}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <section className="sec">
          <div className="wrap svcbody">
            <div className="svc-copy">
              <div className="eyebrow">إيه الخدمة دي بالظبط</div>
              <h2>بنعمل إيه في <span className="grad">{s.t}</span></h2>
              <p>{s.long}</p>
              <div className="tags g">{s.tags.map((t) => <em key={t}>{t}</em>)}</div>
            </div>
            <ol className="svc-steps">
              {s.steps.map(([t, d], i) => (
                <li key={t}><span className="g">{'0' + (i + 1)}</span><div><b>{t}</b><p>{d}</p></div></li>
              ))}
            </ol>
          </div>
        </section>

        <section className="sec alt">
          <div className="wrap narrow">
            <div className="head"><div className="eyebrow">أسئلة عن الخدمة</div><h2>قبل ما تبدأ</h2></div>
            {s.faqs.map(([q, a]) => (
              <details className="faq" key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
            <div className="center"><Link className="btn primary" href="/#contact">يلا نبدأ مشروعك <i>←</i></Link></div>
          </div>
        </section>

        <section className="sec">
          <div className="wrap">
            <div className="head"><div className="eyebrow">خدمات تانية</div><h2>كمّل <span className="grad">اللي بدأته</span></h2></div>
            <div className="svc-grid">
              {others.map((o) => (
                <article className="card svc" key={o.slug}>
                  <h3>{o.t}</h3><small className="g">{o.en}</small><p>{o.p}</p>
                  <Link className="more" href={'/services/' + o.slug}>افتح الصفحة <i>←</i></Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
