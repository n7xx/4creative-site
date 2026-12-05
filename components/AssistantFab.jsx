'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import PlanChat from './PlanChat';

export default function AssistantFab() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    const onOpen = () => setOpen(true);
    window.addEventListener('fc-open-assistant', onOpen);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('fc-open-assistant', onOpen); };
  }, []);
  useEffect(() => {
    const m = window.matchMedia('(max-width:700px)');
    if (open && m.matches) document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [open]);
  if (pathname === '/plan') return null;
  return (
    <>
      {open && <div className="fab-scrim" onClick={() => setOpen(false)} />}
      <div className={'fab-panel' + (open ? ' open' : '')} role="dialog" aria-label="مساعد 4Creative" aria-hidden={!open}>
        {open && <PlanChat variant="widget" onClose={() => setOpen(false)} />}
      </div>
      {!open && (
        <button type="button" className="fab" onClick={() => setOpen(true)} aria-label="افتح مساعد 4Creative">
          <img src="/brand/mark.png" alt="" width="26" height="26" />
          <span className="fab-lbl">اسأل المساعد</span>
        </button>
      )}
    </>
  );
}
