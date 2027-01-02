'use client';

import React, {useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Clapperboard,
  Code2,
  Download,
  Share2,
  Smartphone,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {SERVICES} from '../data/services';
import {PROJECTS} from '../data/projects';
import {FAQ_ITEMS, TESTIMONIAL_PLACEHOLDERS} from '../data/siteConfig';
import {downloadAgencyBrochure} from '../utils/brochure';
import {ActionButton, LinkButton} from '../components/Button';
import {AgencyGeometryArtwork} from '../components/MediaFrame';
import {SratoLogo} from '../components/SratoLogo';
import {ServiceVisual} from '../components/ServiceVisual';
import {InteractiveGlobe} from '../components/InteractiveGlobe';
import {ProjectCard} from '../components/ProjectCard';
import {FaqAccordion} from '../components/FaqAccordion';
import {Reveal} from '../components/Reveal';
import {IncursionEasterEgg} from '../components/IncursionEasterEgg';
import {RareAchievementToast} from '../components/RareAchievementToast';

const SERVICE_ICONS = [Code2, Smartphone, Sparkles, TrendingUp, Share2, Clapperboard];

const MARQUEE_ITEMS = [
  'Websites',
  'Mobile Applications',
  'AI Creative & Advertising',
  'Performance Marketing',
  'Social Media Management',
  'Video Editing & Design',
];

const STATIC_PILLARS = [
  {
    label: '6 Disciplines',
    detail: 'Web, apps, AI creative, ads, social, and video under one roof.',
    accent: false,
  },
  {
    label: 'Full Lifecycle',
    detail: 'Strategy, production, launch, maintenance, and growth.',
    accent: false,
  },
];

const ADVANTAGES = [
  {
    number: '01',
    title: 'Technology Meets Creativity',
    description:
      'Engineering and art direction sit under one roof, so digital products look refined and perform cleanly from day one.',
  },
  {
    number: '02',
    title: 'Complete Digital Solutions',
    description:
      'From initial website architecture and apps to advertising, social channels, and video production—everything works in alignment.',
  },
  {
    number: '03',
    title: 'Business-Focused Strategy',
    description:
      'Every design decision, campaign structure, and deliverable ties back to clear commercial objectives rather than surface trends.',
  },
  {
    number: '04',
    title: 'Ongoing Management and Support',
    description:
      'Launch is the starting line. We stay available for maintenance, creative refreshes, publishing cadence, and technical care.',
  },
  {
    number: '05',
    title: 'Transparent Collaboration',
    description:
      'Straightforward timelines, clear scope definitions, honest reporting, and direct communication across international time zones.',
  },
];

const PROCESS_STAGES = [
  {number: '01', title: 'Discover', description: 'Understand the business, goals and challenges.'},
  {number: '02', title: 'Strategize', description: 'Build the right digital and creative strategy.'},
  {number: '03', title: 'Create', description: 'Design and develop the solution.'},
  {number: '04', title: 'Launch', description: 'Deploy, publish and execute.'},
  {number: '05', title: 'Grow', description: 'Manage, optimize and improve continuously.'},
];

export interface HomePageProps {
  initialStats?: {
    clientsCount: number;
    revenueLakhs: string;
  };
}

export function HomePage({initialStats}: HomePageProps = {}) {
  const workTrackRef = useRef<HTMLDivElement | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [launchClicks, setLaunchClicks] = useState(0);
  const [incursionActive, setIncursionActive] = useState(false);
  const [showAchievement, setShowAchievement] = useState(false);
  const [stats, setStats] = useState({
    clientsCount: initialStats?.clientsCount ?? 12,
    revenueLakhs: initialStats?.revenueLakhs ?? '2.5',
  });

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleLaunchClick = () => {
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    const next = launchClicks + 1;
    if (next >= 7) {
      setLaunchClicks(0);
      setIncursionActive(true);
      return;
    }
    setLaunchClicks(next);
    resetTimerRef.current = setTimeout(() => {
      setLaunchClicks(0);
      resetTimerRef.current = null;
    }, 6000);
  };

  useEffect(() => {
    // Skip redundant client fetch when fresh SSR stats were already passed in.
    if (initialStats) return;

    let active = true;
    fetch('/api/stats')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: {clientsCount?: number; revenueLakhs?: string} | null) => {
        if (!active || !data) return;
        if (typeof data.clientsCount === 'number' && typeof data.revenueLakhs === 'string') {
          setStats({clientsCount: data.clientsCount, revenueLakhs: data.revenueLakhs});
        }
      })
      .catch(() => {
        // Keep initial verified defaults if stats endpoint is temporarily unreachable
      });
    return () => {
      active = false;
    };
  }, [initialStats]);

  const upfrontPillars = [
    {
      label: `${stats.clientsCount} Clients`,
      detail: 'Brands and businesses we have already worked with.',
      accent: true,
    },
    {
      label: `₹${stats.revenueLakhs} Lakhs`,
      detail: 'Total revenue generated till now.',
      accent: true,
    },
    ...STATIC_PILLARS,
  ];

  const scrollWork = (dir: -1 | 1) => {
    const el = workTrackRef.current;
    if (!el) return;
    el.scrollBy({left: dir * Math.round(el.clientWidth * 0.72), behavior: 'smooth'});
  };

  return (
    <div className="bg-[#FEF4E4]">
      {/* HERO — Clean warm-print surface with calm copy and one focused showcase card */}
      <section className="relative overflow-hidden bg-[#FEF4E4] border-b border-[#0E1324]/8">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 pt-12 pb-16 md:pt-16 md:pb-24 lg:py-20 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Dominant Copy + Animated Hand-Coded Sratome Logo */}
            <div className="lg:col-span-7 space-y-6">
              <p className="font-display text-[14px] font-medium text-[#555C6E]">
                Global digital growth agency
              </p>

              <h1 className="sr-only">Sratome — Websites, Apps, AI and Growth</h1>
              <div className="w-full max-w-[490px]">
                <SratoLogo
                  variant="full"
                  tone="light"
                  showTagline
                  drawOnMount
                  waveFlag
                  className="w-full h-auto"
                />
              </div>

              <p className="font-display text-[24px] sm:text-[28px] md:text-[34px] font-medium leading-[1.14] tracking-[-0.02em] text-[#0E1324] max-w-[26ch]">
                A creative digital agency built to move ambitious brands forward
              </p>

              <p className="text-[16px] leading-[1.7] text-[#555C6E] max-w-[52ch]">
                From conversion-focused websites and mobile apps to AI-assisted advertising, paid
                growth, social media management, and sharp video editing—we turn ideas into lasting
                momentum.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <LinkButton to="/contact" variant="primary" size="lg">
                  Contact Us
                  <ArrowRight className="w-4 h-4" />
                </LinkButton>
                <ActionButton
                  type="button"
                  onClick={downloadAgencyBrochure}
                  variant="dark"
                  size="lg"
                >
                  <Download className="w-4 h-4" />
                  Download Brochure
                </ActionButton>
              </div>
            </div>

            {/* Right Interactive 3D Globe (mouse-drag rotation, zero extra dependencies) */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <InteractiveGlobe />
            </div>
          </div>
        </div>
      </section>

      {/* QUIET DISCIPLINES STRIP (no infinite looping marquee) */}
      <div className="bg-[#0E1324] text-[#FEF4E4] py-4 border-b border-[#0E1324]">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          {MARQUEE_ITEMS.map((item, idx) => (
            <span
              key={item}
              className="inline-flex items-center gap-2 text-[13px] font-medium text-[#FEF4E4]/85 whitespace-nowrap"
            >
              <span
                aria-hidden="true"
                className={`w-1.5 h-1.5 rounded-full ${
                  idx % 3 === 0
                    ? 'bg-[#F95A2C]'
                    : idx % 3 === 1
                      ? 'bg-[#D9232E]'
                      : 'bg-[#F4B938]'
                }`}
              />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* UPFRONT TRACK RECORD & AGENCY FOCUS STRIP */}
      <section className="bg-white border-b border-[#0E1324]/8">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 py-12 md:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
            {upfrontPillars.map((item, idx) => (
              <div
                key={item.label}
                className={`space-y-1.5 ${
                  idx > 0 ? 'lg:border-l lg:border-[#0E1324]/10 lg:pl-7' : ''
                }`}
              >
                <p
                  className={`font-display text-[28px] md:text-[32px] font-medium tabular-nums ${
                    item.accent ? 'text-[#D9232E]' : 'text-[#0E1324]'
                  }`}
                >
                  {item.label}
                </p>
                <p className="text-[14px] leading-relaxed text-[#555C6E]">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES — 8pt asymmetric editorial grid */}
      <section id="services" className="py-16 md:py-24 bg-[#FEF4E4] border-b border-[#0E1324]/8">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-14">
              <div className="max-w-2xl">
                <p className="font-display text-[13px] font-medium text-[#D9232E] mb-3">
                  What we do
                </p>
                <h2 className="font-display text-[clamp(2rem,3.6vw,3.15rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#0E1324] mb-3">
                  Everything you need to grow online
                </h2>
                <p className="text-[16px] leading-[1.6] text-[#555C6E]">
                  Six sharp capabilities. One partner built for growth.
                </p>
              </div>
              <Link
                href="/services"
                className="micro-link inline-flex items-center gap-1.5 text-[14px] font-medium text-[#0E1324] hover:text-[#D9232E] transition-colors whitespace-nowrap shrink-0"
              >
                All service details
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
            {SERVICES.map((service, idx) => {
              const Icon = SERVICE_ICONS[idx];
              const isDark = service.surface === 'dark';
              const spanClass =
                idx === 0 || idx === 3
                  ? 'lg:col-span-7'
                  : idx === 1 || idx === 2
                    ? 'lg:col-span-5'
                    : 'lg:col-span-6';
              const isWideRow = idx === 0;
              return (
                <Reveal key={service.id} delayMs={idx * 45} className={spanClass}>
                  <article
                    className={`micro-card group h-full rounded-[12px] border flex flex-col overflow-hidden ${
                      isWideRow ? 'lg:grid lg:grid-cols-12' : ''
                    } ${
                      isDark
                        ? 'bg-[#0E1324] text-white border-[#0E1324] hover:shadow-[0_8px_24px_rgba(14,19,36,0.12)]'
                        : idx === 5
                          ? 'bg-[#FFF9F0] text-[#0E1324] border-[#0E1324]/10 hover:border-[#0E1324]/25 hover:shadow-[0_8px_24px_rgba(14,19,36,0.06)]'
                          : 'bg-white text-[#0E1324] border-[#0E1324]/10 hover:border-[#0E1324]/25 hover:shadow-[0_8px_24px_rgba(14,19,36,0.06)]'
                    }`}
                  >
                    <ServiceVisual
                      service={service}
                      aspectClass={isWideRow ? 'aspect-[16/10] lg:aspect-auto lg:h-full' : idx === 3 ? 'aspect-[16/8]' : 'aspect-[16/10]'}
                      className={
                        isWideRow
                          ? 'lg:col-span-6 border-b lg:border-b-0 lg:border-r border-[#0E1324]/8'
                          : isDark
                            ? 'border-b border-white/10'
                            : 'border-b border-[#0E1324]/8'
                      }
                    />
                    <div className={`p-6 flex flex-col flex-1 ${isWideRow ? 'lg:col-span-6 lg:p-7' : ''}`}>
                      <div className="flex items-center justify-between mb-4">
                        <span
                          className={`font-display text-[13px] font-medium tabular-nums ${
                            isDark ? 'text-[#F4B938]' : 'text-[#D9232E]'
                          }`}
                        >
                          {service.number} · {service.shortTitle}
                        </span>
                        <span
                          className={`inline-flex items-center justify-center svc-icon-${service.id}`}
                        >
                          <Icon
                            className={`w-4 h-4 ${isDark ? 'text-[#F4B938]' : 'text-[#555C6E]'}`}
                            strokeWidth={1.5}
                          />
                        </span>
                      </div>

                      <h3
                        className={`font-display text-[22px] font-medium mb-2 ${
                          isDark ? 'text-white' : 'text-[#0E1324]'
                        }`}
                      >
                        {service.title}
                      </h3>

                      <p
                        className={`text-[14.5px] leading-[1.65] mb-5 ${
                          isDark ? 'text-white/75' : 'text-[#555C6E]'
                        }`}
                      >
                        {service.summary}
                      </p>

                      <p
                        className={`text-[12.5px] leading-relaxed mb-6 ${
                          isDark ? 'text-white/60' : 'text-[#555C6E]'
                        }`}
                      >
                        {service.deliverables.slice(0, 4).join(' · ')}
                      </p>

                      <div className="mt-auto">
                        <Link
                          href={`/services/${service.slug}`}
                          className={`t-learn inline-flex items-center gap-1.5 text-[14px] font-medium transition-colors ${
                            isDark
                              ? 'text-[#F4B938] group-hover:text-white'
                              : 'text-[#0E1324] group-hover:text-[#D9232E]'
                          }`}
                        >
                          Learn More
                          <span className="t-learn-chevron" aria-hidden="true">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                              <path
                                className="t-learn-arm t-learn-arm-top"
                                d="M6 4L10 8"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                              <path
                                className="t-learn-arm t-learn-arm-bot"
                                d="M10 8L6 12"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </span>
                        </Link>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* SELECTED WORK — Compact horizontal scroll showcase linking to /work */}
      <section className="py-16 md:py-20 border-b border-[#0E1324]/10 bg-white">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
              <div className="max-w-xl">
                <p className="font-display text-[13px] font-medium text-[#D9232E] mb-2">
                  Selected work
                </p>
                <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#0E1324]">
                  Good ideas deserve exceptional execution
                </h2>
              </div>
              <LinkButton to="/work" variant="secondary" size="md">
                View all work
                <ArrowRight className="w-4 h-4" />
              </LinkButton>
            </div>
          </Reveal>

          <div className="relative">
            <button
              type="button"
              aria-label="Scroll projects left"
              onClick={() => scrollWork(-1)}
              className="t-press hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#0E1324]/15 bg-white/95 text-[#0E1324] shadow-[0_6px_20px_rgba(14,19,36,0.12)] hover:bg-[#FEF4E4] hover:border-[#0E1324]/30 cursor-pointer absolute -left-5 top-[118px] z-10"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              aria-label="Scroll projects right"
              onClick={() => scrollWork(1)}
              className="t-press hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#0E1324]/15 bg-white/95 text-[#0E1324] shadow-[0_6px_20px_rgba(14,19,36,0.12)] hover:bg-[#FEF4E4] hover:border-[#0E1324]/30 cursor-pointer absolute -right-5 top-[118px] z-10"
            >
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </button>

            <div
              ref={workTrackRef}
              className="no-scrollbar flex gap-6 overflow-x-auto snap-x snap-mandatory pb-2 -mx-6 px-6 md:-mx-10 md:px-10"
            >
              {PROJECTS.map((project) => (
                <div
                  key={project.id}
                  className="w-[82vw] sm:w-[400px] lg:w-[420px] shrink-0 snap-start"
                >
                  <ProjectCard project={project} aspectClass="aspect-[16/9]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* WHY Sratome — 30% Ink Navy secondary band */}
      <section className="py-16 md:py-24 bg-[#0E1324] text-white border-b border-[#1E2640]">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-5 flex flex-col">
              <Reveal>
                <p className="font-display text-[13px] font-medium text-[#F4B938] mb-3">
                  Why Sratome
                </p>
                <h2 className="font-display text-[clamp(2rem,3.4vw,2.9rem)] font-medium leading-[1.08] tracking-[-0.02em] text-white mb-5">
                  Built around your ambition
                </h2>
                <p className="text-[15.5px] leading-[1.7] text-white/75 mb-10 max-w-[44ch]">
                  One winding path from first idea to planted flag—clear strategy, coordinated
                  creative, and dependable technical stewardship.
                </p>
              </Reveal>
              <div className="mt-auto aspect-[4/3.6] max-w-[400px] w-full">
                <AgencyGeometryArtwork />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="divide-y divide-white/12 border-y border-white/12">
                {ADVANTAGES.map((adv, index) => (
                  <Reveal key={adv.number} delayMs={index * 50}>
                    <div className="py-7 grid grid-cols-12 gap-4 items-start">
                      <span className="col-span-2 sm:col-span-1 font-display text-[14px] font-medium text-[#F4B938] tabular-nums pt-1">
                        {adv.number}.
                      </span>
                      <div className="col-span-10 sm:col-span-11 space-y-2">
                        <h3 className="font-display text-[20px] md:text-[22px] font-semibold tracking-[-0.02em] text-white">
                          {adv.title}
                        </h3>
                        <p className="text-[15px] leading-[1.65] text-white/75 max-w-[58ch]">
                          {adv.description}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROCESS — Signature Golden Marigold Band */}
      <section className="py-16 md:py-24 border-b border-[#0E1324]/15 bg-[#F4B938] text-[#0E1324]">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-16">
              <div className="max-w-2xl">
                <p className="font-display text-[13px] font-medium text-[#0E1324]/75 mb-3">
                  Our process
                </p>
                <h2 className="font-display text-[clamp(2rem,3.6vw,3.15rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#0E1324]">
                  From first idea to lasting impact
                </h2>
              </div>
              <SratoLogo variant="symbol" tone="gold" waveFlag className="w-12 h-14 shrink-0" />
            </div>
          </Reveal>

          <div className="relative">
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-[21px] left-0 right-0 h-[1.5px] bg-[#0E1324]/25"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-6">
              {PROCESS_STAGES.map((stage, index) => {
                const isLaunch = stage.number === '04';
                const isWarming = isLaunch && launchClicks >= 4 && launchClicks <= 6;
                return (
                  <Reveal key={stage.number} delayMs={index * 65}>
                    <div className="relative flex flex-col">
                      {isLaunch ? (
                        <button
                          type="button"
                          onClick={handleLaunchClick}
                          aria-label="04 Launch"
                          style={{
                            transform: isWarming ? 'scale(1.06)' : undefined,
                          }}
                          className="relative z-10 inline-flex items-center justify-center w-11 h-11 bg-[#0E1324] text-[#FEF4E4] font-display text-[13px] font-medium tabular-nums rounded-[8px] mb-6 cursor-pointer transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1324]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4B938]"
                        >
                          {stage.number}
                        </button>
                      ) : (
                        <div className="relative z-10 inline-flex items-center justify-center w-11 h-11 bg-[#0E1324] text-[#FEF4E4] font-display text-[13px] font-medium tabular-nums rounded-[8px] mb-6">
                          {stage.number}
                        </div>
                      )}
                      <h3 className="font-display text-[21px] font-medium tracking-[-0.02em] text-[#0E1324] mb-2">
                        {stage.title}
                      </h3>
                      <p className="text-[14.5px] leading-[1.6] text-[#0E1324]/80">
                        {stage.description}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS (Skeleton loader cards — coming soon) */}
      <section className="py-16 md:py-24 border-b border-[#0E1324]/10 bg-white">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14">
              <div className="lg:col-span-7">
                <p className="font-display text-[13px] font-medium text-[#D9232E] mb-3">
                  Client voices
                </p>
                <h2 className="font-display text-[clamp(2rem,3.4vw,2.9rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#0E1324]">
                  Good work speaks through the people behind it
                </h2>
              </div>
              <div className="lg:col-span-5">
                <p className="text-[14.5px] leading-[1.65] text-[#555C6E]">
                  Verified client testimonials will be published here as engagements conclude. No
                  fictional quotes or unverified ratings are displayed.
                </p>
              </div>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIAL_PLACEHOLDERS.map((slot, index) => (
              <Reveal key={slot.id} delayMs={index * 60}>
                <div
                  aria-label={`${slot.label} — verified review coming soon`}
                  className="h-full border border-[#0E1324]/10 bg-[#FEF4E4]/50 rounded-[12px] p-6 md:p-8 flex flex-col"
                >
                  <div className="flex items-center justify-between text-[12px] text-[#555C6E] mb-6">
                    <span>{slot.engagementType}</span>
                    <span>Coming soon</span>
                  </div>

                  {/* Skeleton loader quote bars */}
                  <div aria-hidden="true" className="space-y-3 mb-8 flex-1">
                    <div
                      className="t-skel-bar h-3.5 w-full rounded-[4px]"
                      style={{animationDelay: `${index * 180}ms`}}
                    />
                    <div
                      className="t-skel-bar h-3.5 w-[92%] rounded-[4px]"
                      style={{animationDelay: `${index * 180 + 80}ms`}}
                    />
                    <div
                      className="t-skel-bar h-3.5 w-[76%] rounded-[4px]"
                      style={{animationDelay: `${index * 180 + 160}ms`}}
                    />
                  </div>

                  {/* Skeleton loader avatar + attribution */}
                  <div
                    aria-hidden="true"
                    className="pt-5 border-t border-[#0E1324]/10 flex items-center gap-3"
                  >
                    <div
                      className="t-skel-bar w-9 h-9 rounded-full shrink-0"
                      style={{animationDelay: `${index * 180}ms`}}
                    />
                    <div className="space-y-2 flex-1">
                      <div
                        className="t-skel-bar h-3 w-28 rounded-[4px]"
                        style={{animationDelay: `${index * 180 + 60}ms`}}
                      />
                      <div
                        className="t-skel-bar h-2.5 w-20 rounded-[4px]"
                        style={{animationDelay: `${index * 180 + 120}ms`}}
                      />
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 md:py-24 border-b border-[#0E1324]/10 bg-[#FEF4E4]">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-4">
              <Reveal>
                <p className="font-display text-[13px] font-medium text-[#D9232E] mb-3">
                  Frequently asked
                </p>
                <h2 className="font-display text-[clamp(1.85rem,3vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#0E1324] mb-4">
                  Clear answers before we begin
                </h2>
                <p className="text-[15px] leading-[1.65] text-[#555C6E] mb-7">
                  Have a specific question about scope, timelines, or international collaboration?
                </p>
                <LinkButton to="/contact" variant="dark" size="sm">
                  Ask a Question
                </LinkButton>
              </Reveal>
            </div>
            <div className="lg:col-span-8">
              <Reveal delayMs={60}>
                <FaqAccordion items={FAQ_ITEMS} />
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-[#D9232E] text-white relative overflow-hidden">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 py-16 md:py-24 relative z-10">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-8 space-y-5">
                <div className="space-y-4">
                  <div className="overflow-hidden">
                    <h2 className="cta-line-rise font-display text-[clamp(2.1rem,4.8vw,4.25rem)] font-medium leading-[1.04] tracking-[-0.03em] text-white sm:whitespace-nowrap">
                      Let&apos;s build what&apos;s next
                    </h2>
                  </div>
                  <div
                    aria-hidden="true"
                    className="cta-rule-draw h-[2px] w-full max-w-[360px] bg-[#F4B938]/90 origin-left"
                  />
                </div>
                <p className="text-[17px] leading-[1.65] text-white/90 max-w-[50ch]">
                  Ready to launch a website, app, creative campaign, or full growth partnership?
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-4">
                <LinkButton to="/contact" variant="dark" size="lg">
                  Start a Project
                  <ArrowRight className="w-4 h-4" />
                </LinkButton>
                <ActionButton
                  type="button"
                  onClick={downloadAgencyBrochure}
                  variant="gold"
                  size="lg"
                >
                  <Download className="w-4 h-4" />
                  Brochure
                </ActionButton>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
      {incursionActive && (
        <IncursionEasterEgg
          onComplete={() => {
            setIncursionActive(false);
            setShowAchievement(true);
          }}
        />
      )}
      {showAchievement && (
        <RareAchievementToast onComplete={() => setShowAchievement(false)} />
      )}
    </div>
  );
}
