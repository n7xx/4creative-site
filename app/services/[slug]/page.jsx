import Link from 'next/link';
import Nav from '../../../components/Nav';
import Footer from '../../../components/Footer';
import Ph from '../../../components/Ph';
import { ContactCta } from '../../../components/Sections';
import { SERVICES } from '../../../lib/data';
export const dynamicParams = false;
export function generateStaticParams() { return SERVICES.map((s) => ({ slug: s.slug })); }
export default async function Page({ params }) {
  const { slug } = await params;
  const s = SERVICES.find((x) => x.slug === slug);
  return (<><Nav /><main className="inner"><section className="sec"><div className="wrap">
    <div className="crumb"><Link href="/">الرئيسية</Link> / <Link href="/#services">خدماتنا</Link> / {s.t}</div>
    <div className="eyebrow">الخدمة {s.n} من ٥</div><h1 className="h1s">{s.t}</h1><p className="lead">{s.p}</p>
    <div className="cta-row"><Link className="btn primary" href="/contact">ابدأ مشروعك</Link><Link className="btn" href="/work">شوف شغلنا</Link></div>
    <div className="cols3">{s.steps.map(([t, p], i) => (<div key={t} className="card"><span className="num g">{'١٢٣'[i]}</span><h3>{t}</h3><p>{p}</p></div>))}</div>
    <div className="work-grid two">{[0, 1].map((i) => (<div key={i} className="shot dash"><Ph /><span>شغل حقيقي</span></div>))}</div>
  </div></section><ContactCta /></main><Footer /></>);
}
