'use client';

import React, {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import {Navbar} from './Navbar';
import {Footer} from './Footer';
import {BrandPreloader} from './BrandPreloader';
import {GsapScrollEffects} from './GsapScrollEffects';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({children}: LayoutProps) {
  const pathname = usePathname();

  useEffect(() => {
    if (window.location.hash) {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target) {
        target.scrollIntoView({behavior: 'smooth'});
        return;
      }
    }
    window.scrollTo({top: 0, behavior: 'auto'});
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6EC] text-[#141413]">
      <BrandPreloader />
      <GsapScrollEffects />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:bg-[#EE5836] focus:text-white focus:rounded-[8px] focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
