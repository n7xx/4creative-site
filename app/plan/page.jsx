'use client';
import { useState } from 'react';
import Link from 'next/link';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';

const GOALS = [
  { id: 'site', t: 'موقع جديد', d: 'موقع من الصفر للبراند' },
  { id: 'redesign', t: 'تطوير موقع موجود', d: 'شكل وتجربة أحسن' },
  { id: 'marketing', t: 'تسويق ومحتوى', d: 'سوشيال وإعلانات' },
  { id: 'system', t: 'نظام ويب', d: 'لوحة تحكم أو أداة' },
];
const SIZES = [
  { id: 'one', t: 'صفحة واحدة', d: 'لاندنج بيدج' },
  { id: 'few', t: 'لحد ٥ صفحات', d: 'موقع صغير' },
  { id: 'full', t: 'موقع كامل', d: 'أكتر من ٥ صفحات' },
];
const CONTENT = [
  { id: 'ready', t: 'جاهز', d: 'النصوص والصور موجودة' },
  { id: 'partial', t: 'بعضه', d: 'فيه ناقص' },
  { id: 'none', t: 'مفيش', d: 'محتاجين نكتب ونصور' },
];
const TIMING = [
  { id: 'asap', t: 'في أقرب وقت', d: 'خلال أسابيع' },
  { id: 'month', t: 'خلال شهر', d: 'ميعاد محدد' },
  { id: 'later', t: 'مش مستعجل', d: 'بنخطط بدري' },
];

const STEPS = [
  { key: 'goal', q: 'إيه اللي محتاجه؟', opts: GOALS },
  { key: 'size', q: 'حجم الشغل قد إيه؟', opts: SIZES },
  { key: 'content', q: 'المحتوى جاهز؟', opts: CONTENT },
  { key: 'timing', q: 'مستعجل قد إيه؟', opts: TIMING },
];

const SCALE = { one: 1, few: 1.6, full: 2.4 };

function buildPlan(a) {
  const k = SCALE[a.size] || 1;
  const round = (n) => Math.max(1, Math.round(n * k));
  let phases = [];
  let scope = [];
  let needs = [];
  let total = 0;

  if (a.goal === 'site' || a.goal === 'redesign') {
    scope = a.goal === 'redesign'
      ? ['مراجعة الموقع الحالي وتحديد اللي بيوقف النتيجة', 'تصميم جديد للصفحات الأساسية', 'إعادة بناء الكود على Next.js', 'تحويل الزوار القدام للنسخة الجديدة من غير ما تخسر ترتيبك في جوجل']
      : ['تصميم خاص بالبراند، مش قالب', 'بناء الموقع على Next.js بكود نضيف', 'أساس SEO من أول سطر', 'نسخة متجاوبة لكل الأجهزة', 'طريقة تعديل المحتوى بنفسك'];
    phases = [
      ['تصور وتخطيط', round(3), 'جلسة نحدد فيها الهدف والجمهور وخريطة الصفحات.'],
      ['تصميم', round(6), 'شكل كل صفحة، بنراجعه معاك قبل الكود.'],
      ['بناء', round(10), 'كتابة الموقع وربط المحتوى والاختبار على الأجهزة.'],
      ['اختبار وإطلاق', round(3), 'مراجعة أخيرة، إطلاق، ومتابعة بعد النشر.'],
    ];
    needs = a.content === 'none'
      ? ['معلومات المنتج والخدمات', 'صور أو مواد بصرية', 'شخص واحد صاحب قرار يجاوب بسرعة']
      : ['الوصول للمحتوى الحالي', 'اللوجو والهوية لو موجودة', 'شخص واحد صاحب قرار يجاوب بسرعة'];
  } else if (a.goal === 'marketing') {
    scope = ['خطة محتوى بأعمدة واضحة', 'كتابة الكابشن بلغة الجمهور', 'تصميم البوستات بهوية البراند', 'بنية حملات مدفوعة واختبار رسائل', 'تقرير أداء شهري'];
    phases = [
      ['استراتيجية', round(4), 'تحليل البراند والجمهور والمنافسين.'],
      ['خطة المحتوى', round(3), 'أعمدة وتوزيع شهري بنتفق عليه.'],
      ['إنتاج وإطلاق', round(8), 'تنفيذ أول دورة محتوى وإطلاق الحملات.'],
      ['قياس وتحسين', round(4), 'مراجعة الأرقام وتعديل الخطة.'],
    ];
    needs = a.content === 'none'
      ? ['معلومات عن المنتج والأسعار اللي تعلن عنها', 'الوصول لحسابات السوشيال', 'ميزانية إعلانات منفصلة على حسابك']
      : ['الوصول لحسابات السوشيال', 'المواد البصرية الحالية', 'ميزانية إعلانات منفصلة على حسابك'];
  } else {
    scope = ['تحليل العملية قبل الكود', 'لوحة تحكم وصلاحيات مستخدمين', 'قاعدة بيانات وتقارير', 'تسليم على مراحل، كل مرحلة بتشتغل لوحدها', 'تدريب فريقك على النظام'];
    phases = [
      ['تحليل العملية', round(4), 'نرسم الشغل الحقيقي ونحدد اللي هيتبرمج.'],
      ['نموذج أولي', round(5), 'أهم شاشة بتحل أكبر مشكلة، للتجربة.'],
      ['بناء المرحلة الأولى', round(12), 'الشاشات الأساسية وقاعدة البيانات.'],
      ['اختبار وتدريب', round(4), 'تجربة مع فريقك وتدريب على الاستخدام.'],
    ];
    needs = a.content === 'none'
      ? ['شرح العملية الحالية خطوة خطوة', 'أمثلة من شغلكم اليومي', 'شخص مسؤول عن القرار']
      : ['الملفات أو الشيتات الحالية', 'أمثلة من شغلكم اليومي', 'شخص مسؤول عن القرار'];
  }

  total = phases.reduce((s, p) => s + p[1], 0);
  if (a.timing === 'asap') total = Math.round(total * 0.85);
  if (a.timing === 'later') total = Math.round(total * 1.15);

  const label = (arr, id) => (arr.find((x) => x.id === id) || {}).t || '';
  const summary = [
    'خطة مشروع من 4Creative',
    'المطلوب: ' + label(GOALS, a.goal) + ' — ' + label(SIZES, a.size),
    'المحتوى: ' + label(CONTENT, a.content) + ' | التوقيت: ' + label(TIMING, a.timing),
    '',
    'النطاق:',
    ...scope.map((s) => '- ' + s),
    '',
    'المراحل:',
    ...phases.map(([n, d, w]) => `- ${n} (${d} يوم): ${w}`),
    '',
    'المدة التقديرية: ' + total + ' يوم عمل',
    '',
    'محتاجين منك:',
    ...needs.map((s) => '- ' + s),
  ].join('\n');

  return { scope, phases, needs, total, summary, label };
}

export default function Plan() {
  const [step, setStep] = useState(0);
  const [a, setA] = useState({ goal: '', size: '', content: '', timing: '' });
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);

  const pick = (key, id) => {
    const next = { ...a, [key]: id };
    setA(next);
    setTimeout(() => { if (step < 3) setStep(step + 1); else setDone(true); }, 180);
  };

  const plan = done ? buildPlan(a) : null;
  const copy = async () => {
    try { await navigator.clipboard.writeText(plan.summary); setCopied(true); setTimeout(() => setCopied(false), 2200); } catch (e) { setCopied(false); }
  };
  const reset = () => { setA({ goal: '', size: '', content: '', timing: '' }); setStep(0); setDone(false); };

  return (
    <>
      <SiteHeader />
      <main>
        <section className="plhead">
          <div className="wrap">
            <div className="eyebrow">خطّط مشروعك / Project Planner</div>
            <h1>أربع أسئلة،<br /><span className="grad">وخطة مشروعك جاهزة.</span></h1>
            <p className="lead">من غير مكالمة ولا انتظار. جاوب أربع أسئلة وشوف نطاق الشغل ومراحله والمدة التقديرية واللي محتاجينه منك.</p>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 26 }}>
          <div className="wrap">
            {!done && (
              <div className="planner">
                <div className="plbar">
                  {STEPS.map((s, i) => (
                    <span key={s.key} className={'pldot' + (i === step ? ' on' : '') + (i < step ? ' past' : '')}>
                      <i>{'0' + (i + 1)}</i>
                      <b>{s.q}</b>
                    </span>
                  ))}
                </div>

                <div className="plq">
                  <h2>{STEPS[step].q}</h2>
                  <div className="plopts">
                    {STEPS[step].opts.map((o) => (
                      <button key={o.id} className={'plopt' + (a[STEPS[step].key] === o.id ? ' on' : '')} onClick={() => pick(STEPS[step].key, o.id)}>
                        <b>{o.t}</b><small>{o.d}</small>
                      </button>
                    ))}
                  </div>
                  <div className="plnav">
                    <button className="btn" type="button" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>رجوع</button>
                    <span className="g plcount">{step + 1} / 4</span>
                  </div>
                </div>
              </div>
            )}

            {done && (
              <div className="planout">
                <div className="planhead">
                  <div>
                    <div className="eyebrow">خطتك</div>
                    <h2>{plan.label(GOALS, a.goal)} — {plan.label(SIZES, a.size)}</h2>
                  </div>
                  <div className="planchips">
                    <span>{plan.label(CONTENT, a.content)}</span>
                    <span>{plan.label(TIMING, a.timing)}</span>
                    <span className="big g">{plan.total} يوم عمل</span>
                  </div>
                </div>

                <div className="plangrid">
                  <div className="plancol">
                    <h3>النطاق</h3>
                    <ul className="pllist">{plan.scope.map((s) => <li key={s}><i>✦</i>{s}</li>)}</ul>
                    <h3>محتاجين منك</h3>
                    <ul className="pllist">{plan.needs.map((s) => <li key={s}><i>✦</i>{s}</li>)}</ul>
                  </div>
                  <div className="plancol">
                    <h3>المراحل</h3>
                    <ol className="plphases">
                      {plan.phases.map(([n, d, w], i) => (
                        <li key={n}><span className="g">{'0' + (i + 1)}</span><div><b>{n}</b><em className="g">{d} يوم</em><p>{w}</p></div></li>
                      ))}
                    </ol>
                  </div>
                </div>

                <p className="plnote">المدة تقديرية ومبنية على إجاباتك، وبتتأكد بعد مكالمة قصيرة. دي مش عرض سعر ومفيش أرقام فلوس هنا. ولو مشروعك في الخليج، التنفيذ بيتم عن بُعد بمكالمات وتسليم أونلاين.</p>

                <div className="plactions">
                  <button className="btn primary" type="button" onClick={copy}>{copied ? 'اتنسخت ✓' : 'انسخ الخطة'}</button>
                  <Link className="btn" href="/#contact">كمّل معانا <i>←</i></Link>
                  <button className="btn" type="button" onClick={reset}>ابدأ من الأول</button>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="sec alt">
          <div className="wrap">
            <div className="why-grid">
              <div className="card"><h3>مبنية على إجاباتك</h3><p>كل مرحلة في الخطة دي ناتجة عن اختياراتك، مش نص ثابت لكل الناس.</p></div>
              <div className="card"><h3>من غير فلوس</h3><p>مفيش أرقام أسعار هنا. السعر بيتحدد بعد ما نعرف التفاصيل في مكالمة.</p></div>
              <div className="card"><h3>قابلة للنسخ</h3><p>انسخ الخطة وابتعتها لشريكك أو لفريقك، أو ابعتلنا وإحنا نكمل عليها.</p></div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
