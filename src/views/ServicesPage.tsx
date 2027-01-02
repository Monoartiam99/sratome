import React from 'react';
import Link from 'next/link';
import {ArrowRight, ArrowUpRight, Check} from 'lucide-react';
import {SERVICES} from '../data/services';
import {ServiceVisual} from '../components/ServiceVisual';
import {SratoLogo} from '../components/SratoLogo';
import {LinkButton} from '../components/Button';
import {Reveal} from '../components/Reveal';

export function ServicesPage() {
  return (
    <div className="bg-[#FEF4E4]">
      <section className="border-b border-[#0E1324]/10 py-16 md:py-24 bg-[#FEF4E4]">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex items-center">
                <SratoLogo variant="full" tone="light" drawOnMount waveFlag className="w-[210px] h-auto" />
              </div>
              <h1 className="font-display text-[clamp(2.4rem,4.6vw,3.9rem)] font-medium leading-[1.05] tracking-[-0.02em] text-[#0E1324]">
                Six connected capabilities to establish and grow your brand.
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-[15.5px] leading-[1.7] text-[#555C6E]">
                Engage a single specialized service or combine development, creative, and
                marketing under one cohesive roadmap.
              </p>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-[#0E1324]/10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {SERVICES.map((service) => (
              <a
                key={service.id}
                href={`#${service.slug}`}
                className="group py-2 text-[13.5px] font-medium text-[#555C6E] hover:text-[#0E1324] transition-colors flex flex-col gap-1"
              >
                <span className="font-display text-[12px] font-medium text-[#D9232E] tabular-nums">
                  {service.number}
                </span>
                <span className="group-hover:text-[#D9232E] transition-colors leading-snug">
                  {service.shortTitle}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="divide-y divide-[#0E1324]/10">
        {SERVICES.map((service, index) => {
          const isReversed = index % 2 === 1;
          const isDark = service.surface === 'dark';

          return (
            <section
              key={service.id}
              id={service.slug}
              className={`scroll-mt-[68px] py-20 md:py-28 ${
                isDark
                  ? 'bg-[#0E1324] text-white'
                  : index % 2 === 0
                    ? 'bg-white text-[#0E1324]'
                    : 'bg-[#FEF4E4] text-[#0E1324]'
              }`}
            >
              <div className="max-w-[1280px] mx-auto px-6 md:px-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                  <div className={`lg:col-span-5 ${isReversed ? 'lg:order-2' : 'lg:order-1'}`}>
                    <Reveal>
                      <div
                        className={`overflow-hidden border rounded-[8px] ${
                          isDark ? 'border-white/10' : 'border-[#0E1324]/10'
                        }`}
                      >
                        <ServiceVisual service={service} aspectClass="aspect-[4/3]" />
                      </div>
                    </Reveal>
                  </div>

                  <div
                    className={`lg:col-span-7 space-y-8 ${
                      isReversed ? 'lg:order-1' : 'lg:order-2'
                    }`}
                  >
                    <Reveal delayMs={60}>
                      <div className="space-y-4">
                        <span
                          className={`font-display text-[13px] font-medium tabular-nums block ${
                            isDark ? 'text-[#F4B938]' : 'text-[#D9232E]'
                          }`}
                        >
                          {service.number}. {service.shortTitle}
                        </span>
                        <h2
                          className={`font-display text-[clamp(1.9rem,3.4vw,2.85rem)] font-medium leading-[1.08] tracking-[-0.02em] ${
                            isDark ? 'text-white' : 'text-[#0E1324]'
                          }`}
                        >
                          {service.title}
                        </h2>
                        <p
                          className={`text-[16px] leading-[1.7] max-w-[60ch] ${
                            isDark ? 'text-white/75' : 'text-[#555C6E]'
                          }`}
                        >
                          {service.description}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-4">
                        <div>
                          <h3
                            className={`font-display text-[13px] font-semibold mb-4 ${
                              isDark ? 'text-[#F4B938]' : 'text-[#0E1324]'
                            }`}
                          >
                            Deliverables
                          </h3>
                          <ul className="space-y-2.5">
                            {service.deliverables.map((item) => (
                              <li
                                key={item}
                                className={`flex items-start gap-2.5 text-[14.5px] ${
                                  isDark ? 'text-white/85' : 'text-[#0E1324]/90'
                                }`}
                              >
                                <Check
                                  className={`w-4 h-4 shrink-0 mt-1 ${
                                    isDark ? 'text-[#F4B938]' : 'text-[#D9232E]'
                                  }`}
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h3
                            className={`font-display text-[13px] font-semibold mb-4 ${
                              isDark ? 'text-[#F4B938]' : 'text-[#0E1324]'
                            }`}
                          >
                            Business Benefits
                          </h3>
                          <ul className="space-y-3">
                            {service.benefits.map((benefit) => (
                              <li
                                key={benefit}
                                className={`text-[14.5px] leading-[1.6] ${
                                  isDark ? 'text-white/75' : 'text-[#555C6E]'
                                }`}
                              >
                                {benefit}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div
                        className={`pt-6 border-t ${
                          isDark ? 'border-white/15' : 'border-[#0E1324]/10'
                        }`}
                      >
                        <h3
                          className={`font-display text-[13px] font-semibold mb-4 ${
                            isDark ? 'text-[#F4B938]' : 'text-[#0E1324]'
                          }`}
                        >
                          Delivery Process
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                          {service.process.map((phase, idx) => (
                            <div key={phase.step} className="space-y-1">
                              <p
                                className={`text-[13.5px] font-semibold ${
                                  isDark ? 'text-white' : 'text-[#0E1324]'
                                }`}
                              >
                                <span
                                  className={`mr-1.5 tabular-nums ${
                                    isDark ? 'text-[#F4B938]' : 'text-[#D9232E]'
                                  }`}
                                >
                                  0{idx + 1}.
                                </span>
                                {phase.step}
                              </p>
                              <p
                                className={`text-[13px] leading-relaxed ${
                                  isDark ? 'text-white/65' : 'text-[#555C6E]'
                                }`}
                              >
                                {phase.detail}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-4 flex flex-wrap items-center gap-4">
                        <LinkButton
                          to={`/contact?service=${encodeURIComponent(service.title)}`}
                          variant="primary"
                          size="md"
                        >
                          Enquire About {service.shortTitle}
                          <ArrowRight className="w-4 h-4" />
                        </LinkButton>
                        <Link
                          href={`/services/${service.slug}`}
                          className={`inline-flex items-center gap-1.5 text-[14px] font-semibold transition-colors ${
                            isDark
                              ? 'text-[#F4B938] hover:text-white'
                              : 'text-[#0E1324] hover:text-[#D9232E]'
                          }`}
                        >
                          View Dedicated Page
                          <ArrowUpRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </Reveal>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
