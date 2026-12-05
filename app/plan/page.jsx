import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';
import PlanChat from '../../components/PlanChat';

export default function Plan() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="plhead">
          <div className="wrap">
            <div className="eyebrow">مساعد 4Creative / AI Planner</div>
            <h1>احكيله عن شغلك،<br /><span className="grad">وهو يبني الخطة.</span></h1>
            <p className="lead">مساعد مبني على معلومات 4Creative الحقيقية: خدماتنا، طريقة شغلنا، والسوقين اللي بنشتغل فيهم. بيسألك عن براندك وبعدها بيطلعلك خطة بنطاق ومراحل ومدة تقديرية.</p>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 20 }}>
          <div className="wrap">
            <PlanChat variant="page" />

            <div className="why-grid" style={{ marginTop: 34 }}>
              <div className="card"><h3>مبني على شغلنا</h3><p>كل رد مبني على خدمات 4Creative الخمسة وطريقة شغلنا الحقيقية، مش كلام عام.</p></div>
              <div className="card"><h3>مصر والخليج</h3><p>بيسألك سوقك، وبيكتب باللهجة المناسبة: مصري لمصر، وعربي واضح للخليج.</p></div>
              <div className="card"><h3>مفيش أرقام فلوس</h3><p>مفيش أسعار ولا وعود نتائج. المدة تقديرية وبتتأكد بعد مكالمة.</p></div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
