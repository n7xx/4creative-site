'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export const NAVLINKS = [
  ['الرئيسية', '/'],
  ['من نحن', '/#about'],
  ['خدماتنا', '/#services'],
  ['أعمالنا', '/#portfolio'],
  ['المقالات', '/articles'],
  ['خطّط مشروعك', '/plan'],
  ['تواصل معنا', '/#contact'],
];

export default function SiteHeader() {
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    const onKey = (e) => { if (e.key === 'Escape') setMenu(false); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = menu ? 'hidden' : '';
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [menu]);

  return (
    <>
      <header className={'nav' + (scrolled ? ' scrolled' : '')}>
        <div className="wrap navin">
          <Link className="brand-wrap" href="/">
            <img src="/brand/mark.png" alt="" width="36" height="37" />
            <span className="brand-txt"><b className="brand">4Creative</b><small>شركة تسويق رقمي وتطوير مواقع</small></span>
          </Link>
          <nav className="links" aria-label="التنقل الرئيسي">
            {NAVLINKS.map(([t, h]) => <Link key={h} href={h}>{t}</Link>)}
          </nav>
          <span className="navchip"><i />مصر · الخليج</span>
          <Link className="btn primary sm navcta" href="/#contact">يلا نبدأ مشروعك <i>←</i></Link>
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
            <Link key={h} href={h} onClick={() => setMenu(false)}><span className="g">{'0' + (i + 1)}</span>{t}</Link>
          ))}
        </nav>
        <Link className="btn primary full" href="/#contact" onClick={() => setMenu(false)}>يلا نبدأ مشروعك</Link>
        <p className="menu-foot"><i />القاهرة · بنشتغل مع مصر والخليج</p>
      </div>
    </>
  );
}
