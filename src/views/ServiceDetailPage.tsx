import React from 'react';
import Link from 'next/link';
import {ArrowLeft, ArrowRight, Check} from 'lucide-react';
import {SERVICES, type ServiceItem} from '../data/services';
import {ServiceVisual} from '../components/ServiceVisual';
import {SratoLogo} from '../components/SratoLogo';
import {LinkButton} from '../components/Button';

export function ServiceDetailPage({service}: {service: ServiceItem}) {
  const currentIndex = SERVICES.findIndex((s) => s.slug === service.slug);
  const nextService = SERVICES[(currentIndex + 1) % SERVICES.length];

  return (
    <div className="bg-[#FEF4E4]">
      <section className="border-b border-[#0E1324]/10 pt-12 pb-16 md:pt-16 md:pb-24 bg-[#FEF4E4]">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#555C6E] hover:text-[#0E1324] transition-colors mb-10"
          >
            <ArrowLeft className="w-4 h-4" />
            All Services
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex items-center">
                <SratoLogo variant="full" tone="light" drawOnMount waveFlag className="w-[190px] h-auto" />
              </div>
              <p className="font-display text-[13px] font-medium text-[#D9232E] tabular-nums">
                Service {service.number} · {service.shortTitle}
              </p>
              <h1 className="font-display text-[clamp(2.3rem,4.4vw,3.7rem)] font-medium leading-[1.06] tracking-[-0.02em] text-[#0E1324]">
                {service.title}
              </h1>
              <p className="text-[16.5px] leading-[1.7] text-[#555C6E] max-w-[54ch]">
                {service.description}
              </p>
              <div className="pt-2">
                <LinkButton
                  to={`/contact?service=${encodeURIComponent(service.title)}`}
                  variant="primary"
                  size="lg"
                >
                  Request a Quotation
                  <ArrowRight className="w-4 h-4" />
                </LinkButton>
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="border border-[#0E1324]/10 rounded-[8px] overflow-hidden bg-white">
                <ServiceVisual service={service} aspectClass="aspect-[4/3]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-24 border-b border-[#0E1324]/10 bg-white">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="bg-[#FEF4E4]/60 border border-[#0E1324]/10 rounded-[8px] p-8 md:p-10">
            <h2 className="font-display text-[22px] font-semibold text-[#0E1324] mb-6">
              Included Deliverables
            </h2>
            <ul className="space-y-3">
              {service.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px] text-[#0E1324]/90">
                  <Check className="w-4 h-4 text-[#D9232E] shrink-0 mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#FEF4E4]/60 border border-[#0E1324]/10 rounded-[8px] p-8 md:p-10">
            <h2 className="font-display text-[22px] font-semibold text-[#0E1324] mb-6">
              Why It Matters
            </h2>
            <ul className="space-y-4">
              {service.benefits.map((benefit, idx) => (
                <li key={benefit} className="space-y-1">
                  <span className="font-display text-[12px] font-medium text-[#D9232E] tabular-nums">
                    0{idx + 1}.
                  </span>
                  <p className="text-[15px] leading-[1.65] text-[#555C6E]">{benefit}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-24 border-b border-[#0E1324]/10 bg-[#FEF4E4]">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <h2 className="font-display text-[clamp(1.75rem,3vw,2.4rem)] font-medium tracking-[-0.02em] text-[#0E1324] mb-12">
            How we deliver {service.title}.
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-[#0E1324]/10">
            {service.process.map((phase, idx) => (
              <div
                key={phase.step}
                className={`py-8 ${
                  idx > 0 ? 'border-t lg:border-t-0 lg:border-l border-[#0E1324]/10 lg:pl-7' : ''
                } ${idx < 3 ? 'lg:pr-7' : ''}`}
              >
                <span className="font-display text-[13px] font-medium text-[#D9232E] tabular-nums block mb-3">
                  0{idx + 1}.
                </span>
                <h3 className="font-display text-[18px] font-semibold text-[#0E1324] mb-2">
                  {phase.step}
                </h3>
                <p className="text-[14.5px] leading-[1.65] text-[#555C6E]">{phase.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 bg-[#0E1324] text-white">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <p className="text-[12.5px] text-[#F4B938] mb-1">Next Service</p>
            <p className="font-display text-[22px] font-semibold">
              {nextService.number}. {nextService.title}
            </p>
          </div>
          <LinkButton to={`/services/${nextService.slug}`} variant="gold" size="md">
            Explore Service
            <ArrowRight className="w-4 h-4" />
          </LinkButton>
        </div>
      </section>
    </div>
  );
}
