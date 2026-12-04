'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { kashTree } from '../lib/kashida';

export default function Kashida() {
  const pathname = usePathname();
  useEffect(() => {
    const run = () => kashTree(document.body);
    run();
    const t = setTimeout(run, 400);
    return () => clearTimeout(t);
  }, [pathname]);
  return null;
}
