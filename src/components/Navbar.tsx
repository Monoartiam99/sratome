'use client';

import React, {useEffect, useState} from 'react';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {Menu, X} from 'lucide-react';
import {SratoLogo} from './SratoLogo';
import {LinkButton} from './Button';

const NAV_LINKS = [
  {label: 'Home', to: '/'},
  {label: 'About', to: '/about'},
  {label: 'Services', to: '/services'},
  {label: 'Our Work', to: '/work'},
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (to: string) => {
    if (to === '/') return pathname === '/';
    return pathname?.startsWith(to) ?? false;
  };

  return (
    <header className="sticky top-0 z-50 w-full px-3 sm:px-5 pt-3 pb-1 pointer-events-none">
      <div
        className={`pointer-events-auto max-w-[1240px] mx-auto h-[60px] px-4 sm:px-5 rounded-[14px] border-[1.5px] flex items-center justify-between gap-4 transition-[background-color,border-color,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled || mobileOpen
            ? 'bg-[#FFFEFA]/95 backdrop-blur-md border-[#141413] shadow-[0_6px_24px_rgba(20,20,19,0.09)]'
            : 'bg-[#FFFEFA]/92 backdrop-blur-sm border-[#141413]/85 shadow-[0_3px_0_rgba(20,20,19,0.08)]'
        }`}
      >
        <Link
          href="/"
          aria-label="Sratome Home"
          className="srato-header-logo inline-flex items-center shrink-0 whitespace-nowrap focus-visible:rounded-sm"
        >
          <SratoLogo
            variant="full"
            tone="light"
            drawOnMount
            waveFlag
            className="h-9 sm:h-10 w-auto"
          />
        </Link>

        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                href={item.to}
                data-active={active ? 'true' : 'false'}
                className={`nav-link-underline text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  active ? 'text-[#141413]' : 'text-[#5D5B54] hover:text-[#141413]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden md:block">
            <LinkButton to="/contact" variant="dark" size="sm">
              Start a Project
            </LinkButton>
          </div>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-[9px] border-[1.5px] border-[#141413] bg-white text-[#141413] hover:bg-[#F1EBDC] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="pointer-events-auto md:hidden mt-2 max-w-[1240px] mx-auto bg-[#FFFEFA] border-[1.5px] border-[#141413] rounded-[14px] shadow-[0_12px_30px_rgba(20,20,19,0.16)] overflow-hidden"
        >
          <nav aria-label="Mobile Navigation" className="p-3 flex flex-col gap-0.5">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  href={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center min-h-[44px] px-3 rounded-[9px] text-[15px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#F1EBDC] text-[#EE5836]'
                      : 'text-[#141413] hover:bg-[#FAF6EC] hover:text-[#EE5836]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-2">
              <LinkButton to="/contact" variant="dark" size="md" className="w-full">
                Start a Project
              </LinkButton>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
