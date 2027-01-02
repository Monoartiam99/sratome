import React from 'react';
import {ArrowRight} from 'lucide-react';
import {TEAM_PLACEHOLDERS} from '../data/siteConfig';
import {AgencyGeometryArtwork, MediaFrame} from '../components/MediaFrame';
import {SratoLogo} from '../components/SratoLogo';
import {LinkButton} from '../components/Button';
import {Reveal} from '../components/Reveal';

const VALUES = [
  {
    number: '01',
    title: 'Clarity Over Complexity',
    description:
      'Good digital work feels effortless to use and straightforward to understand—both for your customers and for your internal team.',
  },
  {
    number: '02',
    title: 'Craft With Purpose',
    description:
      'Visual quality matters only when it serves comprehension, credibility, and commercial progress.',
  },
  {
    number: '03',
    title: 'Honest Partnership',
    description:
      'We communicate plainly about scope, trade-offs, timelines, and performance—never hiding behind inflated promises or vague metrics.',
  },
  {
    number: '04',
    title: 'Continuous Stewardship',
    description:
      'Strong digital presence is maintained, tested, and improved steadily rather than treated as a one-time delivery.',
  },
];

const APPROACH_STEPS = [
  {
    title: 'Listen before prescribing',
    detail: 'We begin by understanding your business model, customers, internal constraints, and practical objectives.',
  },
  {
    title: 'Unite disciplines early',
    detail: 'Engineering, creative direction, and performance marketing collaborate from the first planning session.',
  },
  {
    title: 'Ship cleanly and iterate',
    detail: 'Modular systems allow rapid launch readiness followed by structured refinement and ongoing management.',
  },
];

export function AboutPage() {
  return (
    <div className="bg-[#FAF6EC]">
      {/* Header featuring the Main Title */}
      <section className="border-b border-[#141413]/10 py-16 md:py-24 bg-[#FAF6EC]">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex items-center">
                <SratoLogo variant="full" tone="light" drawOnMount waveFlag className="w-[210px] h-auto" />
              </div>
              <h1 className="font-display text-[clamp(2.4rem,4.6vw,3.9rem)] font-medium leading-[1.05] tracking-[-0.02em] text-[#141413]">
                Technology, creativity and growth built as one discipline.
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-[15.5px] leading-[1.7] text-[#5D5B54]">
                We help startups, growing businesses, e-commerce brands, and established
                organizations establish, manage, and grow their digital presence worldwide.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-20 md:py-28 border-b border-[#141413]/8 bg-white overflow-x-clip">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6 min-w-0">
              <MediaFrame
                src="/images/portfolio_showcase_arch_1798630566506.jpg"
                alt="Minimalist architectural studio interior representing the calm, intentional aesthetic of Sratome"
                aspectClass="aspect-[4/3]"
                className="w-full border border-[#141413]/10 rounded-[12px] overflow-hidden"
              />
            </div>
            <div className="lg:col-span-6 min-w-0 flex flex-col justify-center space-y-6">
              <Reveal>
                <p className="font-display text-[12px] font-semibold text-[#EE5836]">
                  Our Story
                </p>
                <h2 className="font-display text-[clamp(1.85rem,3vw,2.6rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#141413] mt-3 mb-5">
                  Created to replace disconnected digital execution.
                </h2>
                <div className="space-y-4 text-[15.5px] leading-[1.75] text-[#5D5B54]">
                  <p>
                    Ambitious businesses frequently juggle separate vendors: one team builds the
                    website, another produces creative assets, and a third manages advertising or
                    social channels. Momentum slows when strategy, design, and engineering live in
                    separate rooms.
                  </p>
                  <p>
                    Sratome was shaped around a more cohesive model—bringing digital development,
                    mobile applications, AI-assisted creative workflows, performance marketing,
                    social management, and creative production into one unified agency partner.
                  </p>
                  <p className="text-[13.5px] text-[#5D5B54]/90 pt-2 border-t border-[#141413]/10">
                    Company history note: Founding timeline, regional registration details, and
                    verified milestones are kept editable until supplied by your team.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 md:py-24 border-b border-[#141413]/10 bg-white">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
            <Reveal>
              <div className="bg-[#FAF6EC] border-2 border-[#141413] rounded-[16px] shadow-[0_6px_0_#EE5836] p-9 md:p-11 h-full">
                <p className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#EE5836] mb-4">
                  Our Mission
                </p>
                <h2 className="font-display text-[26px] md:text-[30px] font-bold leading-[1.14] tracking-[-0.03em] text-[#141413] mb-4">
                  Build digital foundations that genuinely serve business ambition.
                </h2>
                <p className="text-[15.5px] leading-[1.7] text-[#5D5B54]">
                  To help founders and organizations turn ideas into durable digital products,
                  disciplined brand communication, and steady online growth through thoughtful
                  engineering and creative precision.
                </p>
              </div>
            </Reveal>
            <Reveal delayMs={70}>
              <div className="bg-[#141413] text-white border-2 border-[#141413] rounded-[16px] shadow-[0_6px_0_#F2C94C] p-9 md:p-11 h-full">
                <p className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#F2C94C] mb-4">
                  Our Vision
                </p>
                <h2 className="font-display text-[26px] md:text-[30px] font-semibold leading-[1.18] tracking-[-0.02em] text-white mb-4">
                  Make thoughtful digital craft accessible across global markets.
                </h2>
                <p className="text-[15.5px] leading-[1.7] text-white/75">
                  To be a trusted long-term partner for modern businesses seeking clarity,
                  intelligent creative workflows, and reliable stewardship in a rapidly shifting
                  digital landscape.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Our Approach */}
      <section className="py-20 md:py-28 border-b border-[#141413]/10 bg-[#FAF6EC]">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-8">
              <Reveal>
                <p className="font-display text-[12px] font-semibold text-[#EE5836] mb-3">
                  Our Approach
                </p>
                <h2 className="font-display text-[clamp(1.85rem,3.2vw,2.7rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#141413]">
                  Practical collaboration from strategy through stewardship.
                </h2>
              </Reveal>
              <div className="divide-y divide-[#141413]/10 border-y border-[#141413]/10">
                {APPROACH_STEPS.map((item, idx) => (
                  <Reveal key={item.title} delayMs={idx * 60}>
                    <div className="py-6">
                      <h3 className="font-display text-[19px] font-semibold text-[#141413] mb-2">
                        {item.title}
                      </h3>
                      <p className="text-[15px] leading-[1.65] text-[#5D5B54]">
                        {item.detail}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="aspect-[4/4.3] max-w-[400px] lg:ml-auto w-full">
                <AgencyGeometryArtwork />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-20 md:py-24 border-b border-[#141413]/10 bg-white">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <Reveal>
            <div className="max-w-xl mb-14">
              <p className="font-display text-[12px] font-semibold text-[#EE5836] mb-3">
                Our Values
              </p>
              <h2 className="font-display text-[clamp(1.85rem,3.2vw,2.7rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#141413]">
                Standards that guide every engagement.
              </h2>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-[#141413]/10">
            {VALUES.map((val, idx) => (
              <Reveal key={val.number} delayMs={idx * 50}>
                <div
                  className={`py-8 h-full ${
                    idx > 0 ? 'border-t lg:border-t-0 lg:border-l border-[#141413]/10 lg:pl-7' : ''
                  } ${idx < 3 ? 'lg:pr-7' : ''}`}
                >
                  <span className="font-display text-[13px] font-medium text-[#EE5836] tabular-nums block mb-4">
                    {val.number}.
                  </span>
                  <h3 className="font-display text-[19px] font-semibold text-[#141413] mb-2.5 leading-snug">
                    {val.title}
                  </h3>
                  <p className="text-[14.5px] leading-[1.65] text-[#5D5B54]">
                    {val.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 md:py-28 border-b border-[#141413]/10 bg-[#FAF6EC]">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-14">
              <div className="max-w-xl">
                <p className="font-display text-[12px] font-semibold text-[#EE5836] mb-3">
                  Team
                </p>
                <h2 className="font-display text-[clamp(1.85rem,3.2vw,2.7rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#141413]">
                  Multidisciplinary capability, kept intentionally agile.
                </h2>
              </div>
              <p className="text-[14px] text-[#5D5B54] max-w-[38ch]">
                Team profiles and headcount below are editable placeholders. Replace them with
                verified leadership details in siteConfig.ts.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TEAM_PLACEHOLDERS.map((member, idx) => (
              <Reveal key={member.id} delayMs={idx * 60}>
                <div
                  aria-label={`${member.roleTitle} — profile coming soon`}
                  className="h-full bg-white border border-[#141413]/10 rounded-[12px] p-6 md:p-8 flex flex-col"
                >
                  <div className="flex items-center justify-between text-[12px] text-[#5D5B54] mb-6">
                    <span className="font-medium text-[#EE5836]">{member.roleTitle}</span>
                    <span>Coming soon</span>
                  </div>

                  {/* Skeleton loader avatar */}
                  <div
                    aria-hidden="true"
                    className="t-skel-bar w-16 h-16 rounded-[10px] mb-6"
                    style={{animationDelay: `${idx * 180}ms`}}
                  />

                  {/* Skeleton loader name & focus */}
                  <div aria-hidden="true" className="space-y-2.5 mb-5">
                    <div
                      className="t-skel-bar h-4 w-36 rounded-[4px]"
                      style={{animationDelay: `${idx * 180 + 60}ms`}}
                    />
                    <div
                      className="t-skel-bar h-3 w-28 rounded-[4px]"
                      style={{animationDelay: `${idx * 180 + 120}ms`}}
                    />
                  </div>

                  {/* Skeleton loader bio lines */}
                  <div aria-hidden="true" className="space-y-2.5 mt-auto">
                    <div
                      className="t-skel-bar h-3 w-full rounded-[4px]"
                      style={{animationDelay: `${idx * 180 + 160}ms`}}
                    />
                    <div
                      className="t-skel-bar h-3 w-[88%] rounded-[4px]"
                      style={{animationDelay: `${idx * 180 + 220}ms`}}
                    />
                    <div
                      className="t-skel-bar h-3 w-[64%] rounded-[4px]"
                      style={{animationDelay: `${idx * 180 + 280}ms`}}
                    />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 md:py-20 bg-[#2644FF] border-y-2 border-[#141413]">
        <div className="max-w-[1240px] mx-auto px-6 md:px-10">
          <div className="bg-white border-2 border-[#141413] rounded-[18px] shadow-[0_10px_0_#141413] p-8 md:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-display text-[26px] md:text-[34px] font-extrabold tracking-[-0.035em] text-[#141413]">
                Ready to discuss your next digital initiative?
              </h2>
              <p className="text-[15.5px] text-[#5D5B54]">
                Tell us what you&apos;re building and we&apos;ll help map the right scope.
              </p>
            </div>
            <LinkButton to="/contact" variant="dark" size="lg">
              Start a Project
              <ArrowRight className="w-4 h-4" />
            </LinkButton>
          </div>
        </div>
      </section>
    </div>
  );
}
