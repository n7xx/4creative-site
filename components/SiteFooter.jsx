import Link from 'next/link';
import { SERVICES } from '../lib/data';

export default function SiteFooter() {
  return (
    <footer className="foot">
      <div className="wrap footin">
        <div className="fbrand">
          <Link className="brand" href="/"><img src="/brand/mark.png" alt="" width="34" height="35" /><span>4Creative</span></Link>
          <p>4Creative شركة تسويق رقمي متكاملة، مقرها القاهرة وبتشتغل مع عملاء في مصر والخليج. بنبني علامات تفضل في دماغ الناس من خلال تطوير المواقع، التسويق الرقمي، الهوية، وصناعة المحتوى.</p>
        </div>
        <div><h4>خدماتنا</h4><ul>{SERVICES.map((s) => <li key={s.slug}><Link href={'/services/' + s.slug}>{s.t}</Link></li>)}</ul></div>
        <div><h4>روابط مهمة</h4><ul>
          <li><Link href="/#about">من نحن</Link></li>
          <li><Link href="/#portfolio">أعمالنا</Link></li>
          <li><Link href="/articles">المقالات</Link></li>
          <li><Link href="/plan">خطّط مشروعك</Link></li>
          <li><Link href="/#contact">يلا نبدأ مشروعك</Link></li>
        </ul></div>
      </div>
      <div className="wrap copy"><small>© 2026 4Creative. كل الحقوق محفوظة. — القاهرة · مصر والخليج</small></div>
    </footer>
  );
}
