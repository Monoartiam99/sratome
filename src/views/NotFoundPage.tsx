import React from 'react';
import {ArrowLeft} from 'lucide-react';
import {LinkButton} from '../components/Button';
import {SratoLogo} from '../components/SratoLogo';

export function NotFoundPage() {
  return (
    <section className="py-28 md:py-36 bg-[#FEF4E4]">
      <div className="max-w-[1280px] mx-auto px-6 md:px-10 flex flex-col items-start">
        <div className="flex items-center mb-8">
          <SratoLogo variant="full" tone="light" showTagline drawOnMount waveFlag className="w-[260px] h-auto" />
        </div>
        <p className="font-display text-[13px] font-medium text-[#D9232E] tabular-nums mb-3">
          404 · Not Found
        </p>
        <h1 className="font-display text-[clamp(2.2rem,4.2vw,3.5rem)] font-medium leading-[1.06] tracking-[-0.02em] text-[#0E1324] mb-4 max-w-xl">
          This page doesn&apos;t exist.
        </h1>
        <p className="text-[16px] leading-[1.65] text-[#555C6E] mb-8 max-w-[46ch]">
          The link may be outdated or mistyped. Head back to the homepage to explore our services
          and concept work.
        </p>
        <LinkButton to="/" variant="dark" size="md">
          <ArrowLeft className="w-4 h-4" />
          Return Home
        </LinkButton>
      </div>
    </section>
  );
}
