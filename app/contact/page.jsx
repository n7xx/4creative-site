import Nav from '../../components/Nav';
import Footer from '../../components/Footer';
import Ph from '../../components/Ph';
export const metadata = { title: 'تواصل | 4Creative' };
export default function Page() {
  return (<><Nav /><main className="inner"><section className="sec"><div className="wrap"><div className="cta-box">
    <h1 className="h1s">عندك مشروع؟ خلينا نتكلم.</h1><p>قولنا فكرتك، ونرجعلك بخطة واضحة.</p>
    <div className="ph-row"><div className="ph-box dash"><Ph />رقم الواتساب هنا</div><div className="ph-box dash"><Ph />البريد الإلكتروني هنا</div></div>
  </div></div></section></main><Footer /></>);
}
