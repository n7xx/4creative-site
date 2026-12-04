import Link from 'next/link';
import { ARTICLES } from '../../../lib/data';
import SiteHeader from '../../../components/SiteHeader';
import SiteFooter from '../../../components/SiteFooter';

export const dynamicParams = false;
export function generateStaticParams() { return ARTICLES.map((a) => ({ slug: a.slug })); }

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const a = ARTICLES.find((x) => x.slug === slug);
  return { title: a ? `${a.t} | 4Creative` : 'المقالات | 4Creative', description: a?.ex };
}

export default async function Post({ params }) {
  const { slug } = await params;
  const a = ARTICLES.find((x) => x.slug === slug);
  return (
    <>
      <SiteHeader />
      <main>
        <article className="post">
          <div className="wrap narrow">
            <div className="crumbs"><Link href="/">الرئيسية</Link><i>/</i><Link href="/articles">المقالات</Link><i>/</i><span>{a.cat}</span></div>
            <div className="postmeta"><span className="chip on">{a.cat}</span><span className="g">{a.date}</span><span className="g">{a.read}</span></div>
            <h1>{a.t}</h1>
            <p className="postex">{a.ex}</p>
            <div className="tplnote"><b>نموذج تحريري</b><span>الشكل ده جاهز للنشر. المحتوى الحقيقي بيتحط مكان النصوص دي.</span></div>
            {a.sections.map((sec, i) => (
              <section key={sec.h} id={'s' + i} className="postsec">
                <h2><span className="g">{'0' + (i + 1)}</span>{sec.h}</h2>
                <p>{sec.p}</p>
              </section>
            ))}
            <div className="postend">
              <Link className="btn" href="/articles">كل المقالات</Link>
              <Link className="btn primary" href="/#contact">يلا نبدأ مشروعك <i>←</i></Link>
            </div>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
