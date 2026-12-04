import Link from 'next/link';
import { ARTICLES, ARTICLE_SLOTS } from '../../lib/data';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';

export const metadata = {
  title: 'المقالات | 4Creative',
  description: 'مقالات 4Creative عن التسويق الرقمي، تطوير المواقع، وبناء البراند في السوق المصري.',
};

export default function Articles() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="arthead">
          <div className="wrap">
            <div className="eyebrow">المقالات / 4Creative Journal</div>
            <h1>بنكتب اللي <span className="grad">اتعلمناه</span><br />على شغل حقيقي.</h1>
            <p className="lead">مش مقالات محشوة للبحث. كل مقال بيجاوب سؤال بنتسأله من عملاء فعلاً.</p>
          </div>
        </section>

        <section className="sec">
          <div className="wrap">
            <div className="artgrid">
              {ARTICLES.map((a) => (
                <Link className="artcard feat" href={'/articles/' + a.slug} key={a.slug}>
                  <span className="ph g">TEMPLATE</span>
                  <div className="artmeta"><span className="chip on">{a.cat}</span><span className="g">{a.date}</span><span className="g">{a.read}</span></div>
                  <h2>{a.t}</h2>
                  <p>{a.ex}</p>
                  <span className="artmore">اقرا المقال <i>←</i></span>
                </Link>
              ))}
              {ARTICLE_SLOTS.map(([t, d], i) => (
                <div className="artcard soon" key={t}>
                  <div className="artmeta"><span className="chip">{'0' + (i + 2)}</span><span className="g">قريباً</span></div>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="sec alt">
          <div className="wrap"><div className="cta">
            <h2>عندك سؤال يستاهل مقال؟</h2>
            <p>ابعتلنا السؤال، ولو اتكرر من أكتر من عميل هنكتبه هنا.</p>
            <Link className="btn primary" href="/#contact">ابعت سؤالك <i>←</i></Link>
          </div></div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
