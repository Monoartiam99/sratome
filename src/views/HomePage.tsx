'use client';

import React, {useEffect, useMemo, useRef, useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clapperboard,
  Code2,
  Compass,
  Download,
  Globe2,
  Layers,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {SERVICES} from '../data/services';
import {PROJECTS} from '../data/projects';
import {FAQ_ITEMS, TESTIMONIAL_PLACEHOLDERS} from '../data/siteConfig';
import {downloadAgencyBrochure} from '../utils/brochure';
import {ActionButton, LinkButton} from '../components/Button';
import {MediaFrame, SocialMediaArtwork} from '../components/MediaFrame';
import {InteractiveGlobe} from '../components/InteractiveGlobe';
import {FaqAccordion} from '../components/FaqAccordion';
import {Reveal} from '../components/Reveal';
import {IncursionEasterEgg} from '../components/IncursionEasterEgg';
import {RareAchievementToast} from '../components/RareAchievementToast';

const SERVICE_ICONS = [Code2, Smartphone, Sparkles, TrendingUp, Share2, Clapperboard];

const MODULE_TONES = [
  {bg: 'bg-[#2644FF]', text: 'text-white', chipBg: 'bg-white/22'},
  {bg: 'bg-[#EE5836]', text: 'text-white', chipBg: 'bg-white/22'},
  {bg: 'bg-[#E86CA8]', text: 'text-[#141413]', chipBg: 'bg-[#141413]/14'},
  {bg: 'bg-[#F2C94C]', text: 'text-[#141413]', chipBg: 'bg-[#141413]/14'},
  {bg: 'bg-[#6C47FF]', text: 'text-white', chipBg: 'bg-white/22'},
  {bg: 'bg-[#128A5B]', text: 'text-white', chipBg: 'bg-white/22'},
] as const;

const PROCESS_STAGES = [
  {
    number: '01',
    title: 'Discover',
    state: 'Alignment',
    description: 'Understand the business, goals and challenges.',
    output: 'Clear discovery summary covering audience, bottlenecks, and priority opportunities.',
    nextAction: 'Shape the roadmap and scope before a single pixel is pushed.',
  },
  {
    number: '02',
    title: 'Strategize',
    state: 'Blueprint',
    description: 'Build the right digital and creative strategy.',
    output: 'Structured architecture, channel mix, messaging direction, and realistic timeline.',
    nextAction: 'Move straight into focused design, build, and creative production.',
  },
  {
    number: '03',
    title: 'Create',
    state: 'Production',
    description: 'Design and develop the solution.',
    output: 'Responsive web/app builds, campaign assets, ad creatives, and edited video deliverables.',
    nextAction: 'Verify across devices and prepare every channel for rollout.',
  },
  {
    number: '04',
    title: 'Launch',
    state: 'Rollout',
    description: 'Deploy, publish and execute.',
    output: 'Production deployment, campaign activation, tracking checks, and launch support.',
    nextAction: 'Monitor real-world signals and transition smoothly into optimization.',
  },
  {
    number: '05',
    title: 'Grow',
    state: 'Stewardship',
    description: 'Manage, optimize and improve continuously.',
    output: 'Ongoing maintenance, fresh creative iterations, reporting cadence, and conversion tuning.',
    nextAction: 'Keep compounding momentum month after month.',
  },
];

const SCOPE_HIGHLIGHTS = [
  {
    title: 'Technology Meets Creativity',
    detail:
      'Engineering and art direction sit under one roof, so products look refined and perform cleanly from day one.',
    shadow: 'shadow-[0_5px_0_#EE5836]',
    icon: Code2,
  },
  {
    title: 'Business-Focused Strategy',
    detail:
      'Every design decision, campaign structure, and deliverable ties back to clear commercial objectives rather than surface trends.',
    shadow: 'shadow-[0_5px_0_#F2C94C]',
    icon: Compass,
  },
  {
    title: 'Ongoing Management & Support',
    detail:
      'Launch is the starting line. We stay available for maintenance, creative refreshes, publishing cadence, and transparent reporting.',
    shadow: 'shadow-[0_5px_0_#128A5B]',
    icon: ShieldCheck,
  },
];

const WORK_FILTERS = ['All', 'Web & Apps', 'Advertising', 'Social & Creative'] as const;
type WorkFilter = (typeof WORK_FILTERS)[number];

const CHECKLIST_ITEMS = [
  {id: 'brief', label: 'Define goals & audience', meta: 'Day 1'},
  {id: 'scope', label: 'Lock scope & deliverables', meta: 'Week 1'},
  {id: 'design', label: 'Review design & copy', meta: 'Sprint 1'},
  {id: 'launch', label: 'QA, ship & monitor', meta: 'Go-live'},
];

export interface HomePageProps {
  initialStats?: {
    clientsCount: number;
    revenueLakhs: string;
  };
}

export function HomePage({initialStats}: HomePageProps = {}) {
  const router = useRouter();
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [deckTab, setDeckTab] = useState<'services' | 'globe'>('services');
  const [selectedServiceIdx, setSelectedServiceIdx] = useState(0);

  const [workFilter, setWorkFilter] = useState<WorkFilter>('All');
  const [selectedProjectSlug, setSelectedProjectSlug] = useState(PROJECTS[0].slug);

  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [launchClicks, setLaunchClicks] = useState(0);
  const [incursionActive, setIncursionActive] = useState(false);
  const [showAchievement, setShowAchievement] = useState(false);

  const [selectedScopes, setSelectedScopes] = useState<string[]>(['Website', 'Paid Growth']);
  const [snapshotTab, setSnapshotTab] = useState<'record' | 'disciplines'>('record');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({
    brief: true,
    scope: true,
  });

  const [quickBrief, setQuickBrief] = useState('');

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

  useEffect(() => {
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

  const handleLaunchStageClick = () => {
    setActiveStageIdx(3);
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

  const activeService = SERVICES[selectedServiceIdx] ?? SERVICES[0];
  const ActiveServiceIcon = SERVICE_ICONS[selectedServiceIdx] ?? Code2;

  const filteredProjects = useMemo(() => {
    if (workFilter === 'All') return PROJECTS;
    if (workFilter === 'Web & Apps') {
      return PROJECTS.filter((p) => p.category === 'Websites' || p.category === 'Applications');
    }
    if (workFilter === 'Advertising') {
      return PROJECTS.filter((p) => p.category === 'Advertising');
    }
    return PROJECTS.filter((p) => p.category === 'Social Media' || p.category === 'Creative Production');
  }, [workFilter]);

  const selectedProject =
    filteredProjects.find((p) => p.slug === selectedProjectSlug) ?? filteredProjects[0] ?? PROJECTS[0];

  const activeStage = PROCESS_STAGES[activeStageIdx] ?? PROCESS_STAGES[0];
  const stageProgressX = 24 + activeStageIdx * 88;

  const toggleScope = (scope: string) => {
    setSelectedScopes((prev) =>
      prev.includes(scope) ? prev.filter((item) => item !== scope) : [...prev, scope],
    );
  };

  const scopeRecommendation = useMemo(() => {
    if (selectedScopes.length === 0) return 'Select needs above to map a track';
    if (selectedScopes.length >= 4) return 'Full Digital Growth Partnership';
    if (selectedScopes.length >= 2) return 'Multi-Discipline Launch Sprint';
    return `Focused ${selectedScopes[0]} Engagement`;
  }, [selectedScopes]);

  const handleQuickBriefSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = quickBrief.trim();
    if (!cleaned) {
      router.push('/contact');
      return;
    }
    const matched = SERVICES.find(
      (s) =>
        cleaned.toLowerCase().includes(s.shortTitle.toLowerCase()) ||
        cleaned.toLowerCase().includes(s.title.toLowerCase()),
    );
    if (matched) {
      router.push(`/contact?service=${encodeURIComponent(matched.title)}`);
      return;
    }
    router.push('/contact');
  };

  const upfrontMetrics = [
    {
      value: `${stats.clientsCount} Clients`,
      label: 'Brands and businesses we have already worked with.',
      accent: 'text-[#EE5836]',
    },
    {
      value: `₹${stats.revenueLakhs} Lakhs`,
      label: 'Total revenue generated till now.',
      accent: 'text-[#2644FF]',
    },
    {
      value: '6 Disciplines',
      label: 'Web, apps, AI creative, ads, social, and video under one roof.',
      accent: 'text-[#141413]',
    },
    {
      value: 'Full Lifecycle',
      label: 'Strategy, production, launch, maintenance, and growth.',
      accent: 'text-[#141413]',
    },
  ];

  return (
    <div className="bg-[#FAF6EC] text-[#141413]">
      {/* HERO — ContriDeck neo-editorial centered lockup + interactive Agency Deck stage */}
      <section className="pt-8 pb-16 md:pt-12 md:pb-24">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-6 md:px-10">
          <div className="text-center max-w-[900px] mx-auto mb-10 md:mb-14">
            <p className="font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-[#5D5B54] mb-5">
              Sratome · Global Digital Growth Agency
            </p>

            <h1 className="group font-display text-[clamp(2.55rem,6vw,5.15rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-[#141413] mb-6">
              Build brands{' '}
              <span className="deck-sticker deck-sticker-coral" aria-hidden="true">
                <Code2 className="w-[52%] h-[52%]" strokeWidth={2.3} />
              </span>{' '}
              that move{' '}
              <span className="deck-sticker deck-sticker-gold" aria-hidden="true">
                <Sparkles className="w-[52%] h-[52%]" strokeWidth={2.3} />
              </span>{' '}
              ambitious ideas{' '}
              <span className="deck-sticker deck-sticker-cobalt" aria-hidden="true">
                <TrendingUp className="w-[52%] h-[52%]" strokeWidth={2.3} />
              </span>{' '}
              forward.
            </h1>

            <p className="text-[clamp(16px,1.35vw,18.5px)] leading-[1.6] text-[#5D5B54] max-w-[58ch] mx-auto mb-7">
              From conversion-focused websites and mobile apps to AI-assisted advertising, paid
              growth, social media management, and sharp video editing—one coordinated team built
              for lasting momentum.
            </p>

            <div className="flex flex-wrap justify-center items-center gap-3 mb-5">
              <LinkButton to="/contact" variant="dark" size="lg">
                Start a Project
                <ArrowRight className="w-4 h-4" />
              </LinkButton>
              <ActionButton
                type="button"
                onClick={downloadAgencyBrochure}
                variant="secondary"
                size="lg"
              >
                <Download className="w-4 h-4" />
                Download Brochure
              </ActionButton>
            </div>

            <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-2 text-[13.5px] font-semibold text-[#5D5B54]">
              <Link href="/services" className="inline-flex items-center gap-1 hover:text-[#2644FF] transition-colors">
                Explore 6 services
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <Link href="/work" className="inline-flex items-center gap-1 hover:text-[#2644FF] transition-colors">
                Browse concept work
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* SIGNATURE INTERACTIVE AGENCY DECK */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.78fr)] bg-white border-2 border-[#141413] rounded-[18px] shadow-[0_24px_60px_rgba(20,20,19,0.12),0_8px_0_#141413] overflow-hidden">
            {/* Left Deck Workspace */}
            <div className="p-5 sm:p-6 bg-[#FAF6EC] border-b-[1.5px] lg:border-b-0 lg:border-r-[1.5px] border-[#141413]">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#DDD6C5]">
                <div className="inline-flex items-center gap-1.5" role="tablist" aria-label="Agency deck view">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={deckTab === 'services'}
                    onClick={() => setDeckTab('services')}
                    className={`px-3 py-1.5 rounded-[7px] text-[12.5px] font-semibold cursor-pointer transition-colors ${
                      deckTab === 'services'
                        ? 'bg-[#141413] text-white'
                        : 'text-[#5D5B54] hover:bg-[#F1EBDC] hover:text-[#141413]'
                    }`}
                  >
                    Services Deck
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={deckTab === 'globe'}
                    onClick={() => setDeckTab('globe')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-[12.5px] font-semibold cursor-pointer transition-colors ${
                      deckTab === 'globe'
                        ? 'bg-[#141413] text-white'
                        : 'text-[#5D5B54] hover:bg-[#F1EBDC] hover:text-[#141413]'
                    }`}
                  >
                    <Globe2 className="w-3.5 h-3.5" />
                    Global Reach
                  </button>
                </div>
                <span className="font-mono text-[11.5px] font-medium text-[#5D5B54]">
                  {deckTab === 'services' ? '6 active capabilities' : 'Drag to rotate · Click India'}
                </span>
              </div>

              {deckTab === 'services' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {SERVICES.map((service, idx) => {
                    const Icon = SERVICE_ICONS[idx] ?? Code2;
                    const tone = MODULE_TONES[idx] ?? MODULE_TONES[0];
                    const selected = idx === selectedServiceIdx;
                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => setSelectedServiceIdx(idx)}
                        className={`text-left grid gap-3 p-3.5 rounded-[12px] border-[1.5px] border-[#141413] bg-white cursor-pointer transition-[transform,box-shadow] duration-150 ease-[cubic-bezier(0.34,1.45,0.64,1)] hover:-translate-y-0.5 hover:shadow-[0_6px_0_#141413] ${
                          selected
                            ? '-translate-y-0.5 shadow-[0_6px_0_#141413]'
                            : ''
                        }`}
                      >
                        <div className={`px-3 py-3.5 rounded-[8px] flex items-center justify-between ${tone.bg} ${tone.text}`}>
                          <span className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded-[4px] ${tone.chipBg}`}>
                            {service.number}
                          </span>
                          <Icon className="w-5 h-5" strokeWidth={2} />
                        </div>
                        <div className="grid gap-1 min-w-0">
                          <strong className="font-display text-[15px] font-bold text-[#141413] leading-snug">
                            {service.shortTitle}
                          </strong>
                          <span className="text-[12.5px] text-[#5D5B54] truncate">
                            {service.deliverables[0]}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center justify-center py-2">
                  <InteractiveGlobe />
                </div>
              )}
            </div>

            {/* Right Detail Drawer */}
            <div className="p-5 sm:p-6 bg-white flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#DDD6C5]">
                <span className="font-mono text-[11px] font-semibold px-2 py-1 rounded-[4px] bg-[#FDEAE5] text-[#B72E11]">
                  {deckTab === 'services' ? `Module ${activeService.number}` : 'Global Delivery'}
                </span>
                {deckTab === 'services' ? (
                  <ActiveServiceIcon className="w-4 h-4 text-[#5D5B54]" />
                ) : (
                  <Globe2 className="w-4 h-4 text-[#2644FF]" />
                )}
              </div>

              {deckTab === 'services' ? (
                <>
                  <div className="p-4 rounded-[12px] bg-[#FAF6EC] border border-[#DDD6C5] space-y-2">
                    <h2 className="font-display text-[19px] font-bold leading-snug text-[#141413]">
                      {activeService.title}
                    </h2>
                    <p className="text-[13.5px] leading-relaxed text-[#5D5B54]">
                      {activeService.summary}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-[#EE5836]">
                      Key deliverables
                    </span>
                    <ul className="space-y-1.5">
                      {activeService.deliverables.slice(0, 4).map((item) => (
                        <li key={item} className="flex items-start gap-2 text-[13.5px] text-[#141413]">
                          <Check className="w-3.5 h-3.5 text-[#128A5B] shrink-0 mt-1" strokeWidth={2.5} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-auto pt-3 border-t border-[#DDD6C5] flex flex-wrap items-center justify-between gap-3">
                    <Link
                      href={`/services/${activeService.slug}`}
                      className="inline-flex items-center gap-1 text-[13.5px] font-bold text-[#2644FF] hover:text-[#EE5836] transition-colors"
                    >
                      View full scope
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href={`/contact?service=${encodeURIComponent(activeService.title)}`}
                      className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#141413] hover:text-[#EE5836] transition-colors"
                    >
                      Enquire
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-4 rounded-[12px] bg-[#FAF6EC] border border-[#DDD6C5] space-y-2">
                    <h2 className="font-display text-[19px] font-bold leading-snug text-[#141413]">
                      Built from India, collaborating worldwide
                    </h2>
                    <p className="text-[13.5px] leading-relaxed text-[#5D5B54]">
                      We work across international time zones with founders and teams in India, the
                      Middle East, Europe, North America, and APAC.
                    </p>
                  </div>
                  <div className="space-y-2 text-[13.5px] text-[#5D5B54]">
                    <p>
                      <strong className="text-[#141413]">Direct communication:</strong> async updates
                      and scheduled review calls aligned to your schedule.
                    </p>
                    <p>
                      <strong className="text-[#141413]">Single partner:</strong> web, apps, AI
                      creative, paid growth, social, and video under one roof.
                    </p>
                  </div>
                  <div className="mt-auto pt-3 border-t border-[#DDD6C5]">
                    <Link
                      href="/contact"
                      className="inline-flex items-center gap-1 text-[13.5px] font-bold text-[#2644FF] hover:text-[#EE5836] transition-colors"
                    >
                      Plan your launch across regions
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* TRACK RECORD METRICS BAR */}
      <section className="bg-white border-y border-[#DDD6C5]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-6 md:px-10 py-10 md:py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
            {upfrontMetrics.map((metric, idx) => (
              <div
                key={metric.value}
                className={`space-y-1 ${idx > 0 ? 'lg:border-l lg:border-[#DDD6C5] lg:pl-7' : ''}`}
              >
                <p className={`font-display text-[28px] md:text-[32px] font-extrabold tracking-[-0.03em] tabular-nums ${metric.accent}`}>
                  {metric.value}
                </p>
                <p className="text-[13.5px] leading-relaxed text-[#5D5B54]">{metric.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CORAL WORK ROUTING STAGE (ContriDeck mk-coral-frame pattern) */}
      <section className="py-16 md:py-24 bg-[#FAF6EC]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-6 md:px-10">
          <Reveal>
            <div className="text-center max-w-[700px] mx-auto mb-9">
              <p className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#EE5836] mb-2.5 inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                Selected Work
              </p>
              <h2 className="font-display text-[clamp(2rem,4.2vw,3.25rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-[#141413] mb-3.5">
                Good ideas deserve exceptional execution
              </h2>
              <p className="text-[16px] text-[#5D5B54]">
                Explore concept builds across websites, apps, AI creative, paid growth, and video
                production.
              </p>

              <div className="mt-5 flex flex-wrap justify-center items-center gap-3">
                <div
                  className="inline-flex flex-wrap p-1 rounded-[10px] bg-white border-[1.5px] border-[#141413]"
                  role="tablist"
                  aria-label="Filter showcased projects"
                >
                  {WORK_FILTERS.map((filter) => {
                    const active = workFilter === filter;
                    return (
                      <button
                        key={filter}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setWorkFilter(filter);
                        }}
                        className={`px-3.5 py-2 rounded-[7px] text-[13px] font-semibold cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#141413] text-white'
                            : 'text-[#5D5B54] hover:text-[#141413]'
                        }`}
                      >
                        {filter}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </Reveal>

          <div className="p-4 sm:p-6 md:p-7 rounded-[22px] bg-[#EE5836] border-2 border-[#141413] shadow-[0_10px_0_#141413] grid grid-cols-1 lg:grid-cols-[minmax(280px,0.92fr)_minmax(0,1.25fr)] gap-5">
            {/* Dark Spotlight Preview Card */}
            <div className="bg-[#141413] text-[#FAF6EC] rounded-[14px] p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold px-2 py-1 rounded-[4px] bg-[#2B2926] text-[#FFBB66]">
                  {selectedProject.category} · {selectedProject.year}
                </span>
                <span className="font-mono text-[11px] text-[#A9A498]">Concept project</span>
              </div>

              <div className="rounded-[10px] overflow-hidden border border-[#33312D] bg-[#1F1E1C]">
                {selectedProject.visualType === 'graphic-campaign' ? (
                  <div className="aspect-[16/9]">
                    <SocialMediaArtwork className="w-full h-full" />
                  </div>
                ) : (
                  <MediaFrame
                    src={selectedProject.imageSrc || ''}
                    alt={selectedProject.imageAlt}
                    aspectClass="aspect-[16/9]"
                    fallbackLabel={selectedProject.title}
                  />
                )}
              </div>

              <h3 className="font-display text-[21px] font-bold leading-snug text-white">
                {selectedProject.title}
              </h3>

              <div className="p-3.5 rounded-[10px] bg-[#1F1E1C] border border-[#33312D] space-y-1.5">
                <span className="font-mono text-[11px] font-semibold text-[#FFBB66]">
                  Overview
                </span>
                <p className="text-[13.5px] leading-relaxed text-[#F6F2E8]">
                  {selectedProject.shortDescription}
                </p>
              </div>

              <div className="mt-auto pt-2 flex flex-wrap items-center justify-between gap-3">
                <Link
                  href={`/work/${selectedProject.slug}`}
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-white hover:text-[#FFBB66] transition-colors"
                >
                  Open case study
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/work"
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-[#B7B3A8] hover:text-white transition-colors"
                >
                  View all work
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* White Connected Node List */}
            <div className="bg-white rounded-[14px] p-4 sm:p-5 border-[1.5px] border-[#141413] grid gap-3 content-start">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#DDD6C5] font-mono text-[11.5px] text-[#5D5B54]">
                <span>Concept portfolio deck</span>
                <span className="tabular-nums">{filteredProjects.length} projects</span>
              </div>

              <div className="relative grid gap-2 pl-4 border-l-2 border-[#DDD6C5]">
                {filteredProjects.map((project, idx) => {
                  const isSelected = project.slug === selectedProject.slug;
                  return (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => setSelectedProjectSlug(project.slug)}
                      className={`relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3 sm:p-3.5 rounded-[10px] border text-left cursor-pointer transition-[background-color,border-color,box-shadow] duration-150 ${
                        isSelected
                          ? 'bg-[#FFF6F3] border-[#EE5836] shadow-[0_3px_0_#EE5836]'
                          : 'bg-[#FAF6EC] border-[#DDD6C5] hover:bg-white hover:border-[#141413]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[18px] top-1/2 w-[16px] h-[2px] ${
                          isSelected ? 'bg-[#EE5836]' : 'bg-[#DDD6C5]'
                        }`}
                      />
                      <div className="min-w-0 grid gap-0.5">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#5D5B54]">
                          <span className="tabular-nums">0{idx + 1}</span>
                          <span>·</span>
                          <span>{project.category}</span>
                          <span>·</span>
                          <span className="tabular-nums">{project.year}</span>
                        </div>
                        <strong className="font-display text-[15px] font-bold text-[#141413] truncate">
                          {project.title}
                        </strong>
                      </div>
                      <span
                        className={`font-mono text-[11px] font-semibold px-2.5 py-1 rounded-[5px] whitespace-nowrap ${
                          isSelected
                            ? 'bg-[#FDEAE5] text-[#B72E11]'
                            : 'bg-[#F1EBDC] text-[#5D5B54]'
                        }`}
                      >
                        {isSelected ? 'Viewing' : 'Inspect'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DARK COPPER PROCESS BAND (ContriDeck mk-copper-band pattern) */}
      <section className="relative bg-[#11100F] text-[#F5EFE6] py-16 md:py-24 overflow-hidden">
        <div aria-hidden="true" className="deck-copper-beam absolute inset-0 pointer-events-none" />
        <div className="relative max-w-[1240px] mx-auto px-5 sm:px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] gap-10 lg:gap-14 items-center">
            <div>
              <span className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#F2A65A] block mb-3">
                Our Process
              </span>
              <h2 className="font-display text-[clamp(2rem,4vw,3.15rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-white mb-3.5">
                From first idea to lasting impact
              </h2>
              <p className="text-[16px] leading-relaxed text-[#B4ABA0] mb-6 max-w-[46ch]">
                Every engagement follows five transparent stages—so you always know what is being
                built, why it matters, and what ships next.
              </p>

              <div className="grid gap-2.5">
                {PROCESS_STAGES.map((stage, idx) => {
                  const isActive = idx === activeStageIdx;
                  const isLaunch = stage.number === '04';
                  const isWarming = isLaunch && launchClicks >= 4 && launchClicks <= 6;
                  return (
                    <button
                      key={stage.number}
                      type="button"
                      onClick={() => (isLaunch ? handleLaunchStageClick() : setActiveStageIdx(idx))}
                      style={isWarming ? {transform: 'scale(1.02)'} : undefined}
                      className={`grid grid-cols-[32px_minmax(0,1fr)] gap-3.5 p-3.5 sm:p-4 rounded-[12px] border text-left cursor-pointer transition-[background-color,border-color,transform] duration-150 ${
                        isActive
                          ? 'bg-[#231E1A] border-[#F2A65A]'
                          : 'bg-[#191614]/80 border-[#2B2622] hover:border-[#4A3A2D]'
                      }`}
                    >
                      <span className="font-mono text-[13px] font-semibold text-[#F2A65A] pt-0.5 tabular-nums">
                        {stage.number}
                      </span>
                      <div>
                        <strong className="block font-display text-[15.5px] font-bold text-white mb-0.5">
                          {stage.title}
                        </strong>
                        <p className="text-[13.5px] text-[#B4ABA0]">{stage.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Stage Readout Card */}
            <div className="p-6 sm:p-7 rounded-[18px] bg-[#181411]/95 border border-[#4A3A2D] shadow-[0_28px_70px_rgba(0,0,0,0.55)] grid gap-5">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[11.5px] font-semibold px-2.5 py-1 rounded-[5px] bg-[#2F251D] text-[#F2A65A]">
                  Stage {activeStage.number} · {activeStage.state}
                </span>
                <span className="font-mono text-[11.5px] text-[#A9A498] tabular-nums">
                  {activeStageIdx + 1} / {PROCESS_STAGES.length}
                </span>
              </div>

              <svg viewBox="0 0 400 44" className="w-full h-11" aria-hidden="true">
                <line x1="24" y1="22" x2="376" y2="22" stroke="#2D2620" strokeWidth="3" strokeLinecap="round" />
                <line
                  x1="24"
                  y1="22"
                  x2={stageProgressX}
                  y2="22"
                  stroke="#F2A65A"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className="transition-[x2] duration-300"
                />
                {PROCESS_STAGES.map((stage, idx) => {
                  const x = 24 + idx * 88;
                  const reached = idx <= activeStageIdx;
                  return (
                    <circle
                      key={stage.number}
                      cx={x}
                      cy="22"
                      r={idx === activeStageIdx ? 8 : 5}
                      fill={reached ? '#F2A65A' : '#2D2620'}
                      stroke={idx === activeStageIdx ? '#181411' : 'none'}
                      strokeWidth="2"
                    />
                  );
                })}
              </svg>

              <h3 className="font-display text-[24px] font-bold text-white leading-tight">
                {activeStage.title}
              </h3>

              <div className="grid gap-4 pt-4 border-t border-[#2D2620]">
                <div className="grid gap-1">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-[#F2A65A]">
                    What you get
                  </span>
                  <p className="text-[14.5px] leading-relaxed text-[#F5EFE6]">
                    {activeStage.output}
                  </p>
                </div>
                <div className="grid gap-1">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-[#F2A65A]">
                    Next step
                  </span>
                  <p className="text-[14px] font-semibold text-[#F2A65A]">
                    {activeStage.nextAction}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveStageIdx((prev) => (prev === 0 ? PROCESS_STAGES.length - 1 : prev - 1))
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] border border-[#3C322A] text-[13.5px] font-semibold text-[#E6DFD5] hover:border-[#F2A65A] hover:text-white cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveStageIdx((prev) => (prev + 1) % PROCESS_STAGES.length)
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] bg-[#F2A65A] text-[#14110E] text-[13.5px] font-bold hover:bg-[#FFBD78] cursor-pointer transition-colors"
                >
                  Next stage
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COBALT CAPABILITY STAGE + 3 COLOR-SHADOWED SCOPE CARDS */}
      <section className="py-16 md:py-24 bg-[#FAF6EC] border-b border-[#DDD6C5]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-6 md:px-10">
          <Reveal>
            <div className="text-center max-w-[700px] mx-auto mb-10">
              <p className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#2644FF] mb-2.5">
                Why Sratome
              </p>
              <h2 className="font-display text-[clamp(2rem,4.2vw,3.25rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-[#141413] mb-3.5">
                Built around your ambition
              </h2>
              <p className="text-[16px] text-[#5D5B54]">
                Test how our capabilities fit together before we jump on a kickoff call.
              </p>
            </div>
          </Reveal>

          <div className="p-4 sm:p-6 md:p-7 rounded-[22px] bg-[#2644FF] border-2 border-[#141413] shadow-[0_10px_0_#141413] mb-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Mini Card 1: Interactive Scope Builder */}
              <div className="bg-white border-[1.5px] border-[#141413] rounded-[14px] p-3.5 flex flex-col gap-3.5">
                <div className="bg-[#141413] text-white rounded-[10px] p-4 grid gap-3 min-h-[215px] content-start">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-[#A9B5FF]">Scope matcher</span>
                    <span className="px-2 py-0.5 rounded-[4px] bg-[#2D2926] text-[#F2C94C] tabular-nums">
                      {selectedScopes.length} picked
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['Website', 'Mobile App', 'AI Ads', 'Paid Growth', 'Social', 'Video'].map(
                      (scope) => {
                        const on = selectedScopes.includes(scope);
                        return (
                          <button
                            key={scope}
                            type="button"
                            onClick={() => toggleScope(scope)}
                            className={`px-2.5 py-1.5 rounded-[6px] border text-[12px] font-semibold cursor-pointer transition-colors ${
                              on
                                ? 'bg-[#EE5836] border-[#EE5836] text-white'
                                : 'bg-[#1F1F1D] border-[#353532] text-[#B7B5AD] hover:text-white'
                            }`}
                          >
                            {scope}
                          </button>
                        );
                      },
                    )}
                  </div>
                  <div className="mt-auto pt-2.5 border-t border-[#2B2B28]">
                    <span className="font-mono text-[10.5px] text-[#9E9B93] block">
                      Suggested track
                    </span>
                    <strong className="font-display text-[15px] font-bold text-white">
                      {scopeRecommendation}
                    </strong>
                  </div>
                </div>
                <div className="px-1 pb-1 flex flex-col gap-1.5 flex-1">
                  <h3 className="font-display text-[17px] font-bold text-[#141413]">
                    Complete Digital Solutions
                  </h3>
                  <p className="text-[13.5px] text-[#5D5B54]">
                    Combine individual deliverables or bundle web, creative, and growth into one
                    roadmap.
                  </p>
                  <Link
                    href="/contact"
                    className="mt-auto pt-1 inline-flex items-center gap-1 text-[13.5px] font-bold text-[#2644FF] hover:text-[#EE5836] transition-colors"
                  >
                    Request this scope
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Mini Card 2: Live Agency Snapshot */}
              <div className="bg-white border-[1.5px] border-[#141413] rounded-[14px] p-3.5 flex flex-col gap-3.5">
                <div className="bg-[#141413] text-white rounded-[10px] p-4 grid gap-3 min-h-[215px] content-start">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-[#A9B5FF]">Studio snapshot</span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setSnapshotTab('record')}
                        className={`px-2 py-0.5 rounded-[4px] text-[11px] font-semibold cursor-pointer ${
                          snapshotTab === 'record'
                            ? 'bg-[#F2C94C] text-[#141413]'
                            : 'bg-[#232320] text-[#A7A49B]'
                        }`}
                      >
                        Record
                      </button>
                      <button
                        type="button"
                        onClick={() => setSnapshotTab('disciplines')}
                        className={`px-2 py-0.5 rounded-[4px] text-[11px] font-semibold cursor-pointer ${
                          snapshotTab === 'disciplines'
                            ? 'bg-[#F2C94C] text-[#141413]'
                            : 'bg-[#232320] text-[#A7A49B]'
                        }`}
                      >
                        Focus
                      </button>
                    </div>
                  </div>
                  {snapshotTab === 'record' ? (
                    <div className="grid grid-cols-2 gap-2.5 mt-1">
                      <div className="p-3 rounded-[8px] bg-[#1F1F1C]">
                        <span className="font-mono text-[10.5px] text-[#A3A098] block">
                          Clients served
                        </span>
                        <strong className="font-display text-[26px] font-extrabold text-white tabular-nums">
                          {stats.clientsCount}
                        </strong>
                      </div>
                      <div className="p-3 rounded-[8px] bg-[#1F1F1C]">
                        <span className="font-mono text-[10.5px] text-[#A3A098] block">
                          Revenue generated
                        </span>
                        <strong className="font-display text-[24px] font-extrabold text-[#F2C94C] tabular-nums">
                          ₹{stats.revenueLakhs}L
                        </strong>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 mt-1 text-[12px] text-[#E6DFD5]">
                      <div className="p-2.5 rounded-[8px] bg-[#1F1F1C]">Web &amp; SaaS</div>
                      <div className="p-2.5 rounded-[8px] bg-[#1F1F1C]">Mobile Apps</div>
                      <div className="p-2.5 rounded-[8px] bg-[#1F1F1C]">AI Creative</div>
                      <div className="p-2.5 rounded-[8px] bg-[#1F1F1C]">Paid &amp; Video</div>
                    </div>
                  )}
                  <p className="mt-auto text-[12px] text-[#9E9B93]">
                    Live metrics synced from our admin workspace.
                  </p>
                </div>
                <div className="px-1 pb-1 flex flex-col gap-1.5 flex-1">
                  <h3 className="font-display text-[17px] font-bold text-[#141413]">
                    Verified Track Record
                  </h3>
                  <p className="text-[13.5px] text-[#5D5B54]">
                    Transparent numbers and real deliverables—no inflated promises or fake awards.
                  </p>
                  <Link
                    href="/about"
                    className="mt-auto pt-1 inline-flex items-center gap-1 text-[13.5px] font-bold text-[#2644FF] hover:text-[#EE5836] transition-colors"
                  >
                    Read our story
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Mini Card 3: Launch Checklist */}
              <div className="bg-white border-[1.5px] border-[#141413] rounded-[14px] p-3.5 flex flex-col gap-3.5">
                <div className="bg-[#141413] text-white rounded-[10px] p-4 grid gap-2.5 min-h-[215px] content-start">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-[#A9B5FF]">Launch checklist</span>
                    <span className="text-[#9E9B93] tabular-nums">
                      {Object.values(checkedSteps).filter(Boolean).length}/4 ready
                    </span>
                  </div>
                  <ul className="grid gap-1.5">
                    {CHECKLIST_ITEMS.map((item) => {
                      const done = Boolean(checkedSteps[item.id]);
                      return (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-[8px] bg-[#1F1F1C]"
                        >
                          <div className="min-w-0">
                            <span className="font-mono text-[10px] text-[#9E9B93] block">
                              {item.meta}
                            </span>
                            <strong className="text-[12.5px] text-white block truncate">
                              {item.label}
                            </strong>
                          </div>
                          <button
                            type="button"
                            aria-label={`Toggle ${item.label}`}
                            onClick={() =>
                              setCheckedSteps((prev) => ({...prev, [item.id]: !prev[item.id]}))
                            }
                            className={`p-1.5 rounded-[6px] border cursor-pointer transition-colors ${
                              done
                                ? 'bg-[#128A5B] border-[#128A5B] text-white'
                                : 'border-[#383834] text-[#C8C5BC] hover:border-white'
                            }`}
                          >
                            <Check className="w-3 h-3" strokeWidth={2.6} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <div className="px-1 pb-1 flex flex-col gap-1.5 flex-1">
                  <h3 className="font-display text-[17px] font-bold text-[#141413]">
                    Transparent Collaboration
                  </h3>
                  <p className="text-[13.5px] text-[#5D5B54]">
                    Clear milestones, honest reporting, and direct access across international time
                    zones.
                  </p>
                  <Link
                    href="/services"
                    className="mt-auto pt-1 inline-flex items-center gap-1 text-[13.5px] font-bold text-[#2644FF] hover:text-[#EE5836] transition-colors"
                  >
                    See delivery process
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* 3 COLOR-SHADOWED SCOPE CARDS (ContriDeck mk-scope-strip) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SCOPE_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`p-5 rounded-[14px] bg-white border-2 border-[#141413] grid gap-2 ${item.shadow}`}
                >
                  <span className="inline-flex items-center gap-2 font-display text-[16px] font-bold text-[#141413]">
                    <Icon className="w-4 h-4 text-[#141413]" strokeWidth={2.2} />
                    {item.title}
                  </span>
                  <p className="text-[14px] leading-relaxed text-[#5D5B54]">{item.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS (Honest skeleton cards — verified reviews coming soon) */}
      <section className="py-16 md:py-24 border-b border-[#DDD6C5] bg-white">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-6 md:px-10">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-12">
              <div className="lg:col-span-7">
                <p className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#EE5836] mb-2.5">
                  Client Voices
                </p>
                <h2 className="font-display text-[clamp(2rem,3.6vw,2.9rem)] font-extrabold leading-[1.06] tracking-[-0.035em] text-[#141413]">
                  Good work speaks through the people behind it
                </h2>
              </div>
              <div className="lg:col-span-5">
                <p className="text-[14.5px] leading-relaxed text-[#5D5B54]">
                  Verified client testimonials will be published here as engagements conclude. No
                  fictional quotes or unverified ratings are displayed.
                </p>
              </div>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIAL_PLACEHOLDERS.map((slot, index) => (
              <Reveal key={slot.id} delayMs={index * 60}>
                <div
                  aria-label={`${slot.label} — verified review coming soon`}
                  className="h-full border-[1.5px] border-[#141413] bg-[#FAF6EC] rounded-[14px] p-6 flex flex-col"
                >
                  <div className="flex items-center justify-between font-mono text-[11.5px] text-[#5D5B54] mb-6">
                    <span>{slot.engagementType}</span>
                    <span>Coming soon</span>
                  </div>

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

                  <div
                    aria-hidden="true"
                    className="pt-4 border-t border-[#DDD6C5] flex items-center gap-3"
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
      <section className="py-16 md:py-24 bg-[#FAF6EC]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            <div className="lg:col-span-4">
              <Reveal>
                <p className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#EE5836] mb-2.5">
                  FAQ
                </p>
                <h2 className="font-display text-[clamp(1.85rem,3vw,2.5rem)] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#141413] mb-4">
                  Clear answers before we begin
                </h2>
                <p className="text-[15px] leading-relaxed text-[#5D5B54] mb-6">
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

      {/* COBALT QUICK-BRIEF LOOKUP BAND (ContriDeck mk-cobalt-lookup pattern) */}
      <section className="bg-[#2644FF] border-y-2 border-[#141413] py-16 md:py-24">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-6 md:px-10">
          <div className="bg-white border-2 border-[#141413] rounded-[20px] shadow-[0_12px_0_#141413] p-6 sm:p-9 md:p-12 grid gap-6">
            <div className="space-y-2 max-w-[680px]">
              <span className="font-mono text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#2644FF] block">
                Start a Project
              </span>
              <h2 className="font-display text-[clamp(1.9rem,3.6vw,3rem)] font-extrabold leading-[1.04] tracking-[-0.04em] text-[#141413]">
                Let&apos;s build what&apos;s next.
              </h2>
              <p className="text-[16px] leading-relaxed text-[#5D5B54]">
                Tell us what you need—or pick a quick track below to jump right into our project
                brief form.
              </p>
            </div>

            <form onSubmit={handleQuickBriefSubmit} className="grid gap-3">
              <div className="flex flex-wrap items-center gap-2.5 p-2 rounded-[12px] border-2 border-[#141413] bg-[#FAF6EC]">
                <input
                  type="text"
                  value={quickBrief}
                  onChange={(e) => setQuickBrief(e.target.value)}
                  placeholder="What are you building? e.g. Website, mobile app, paid growth..."
                  aria-label="Describe what you are building"
                  className="flex-1 min-w-[200px] bg-transparent px-3 py-2 text-[15px] text-[#141413] placeholder:text-[#5D5B54]/80 focus:outline-none"
                />
                <ActionButton type="submit" variant="dark" size="md">
                  Continue to brief
                  <ArrowRight className="w-4 h-4" />
                </ActionButton>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11.5px] text-[#5D5B54]">Quick select:</span>
                {SERVICES.slice(0, 4).map((service) => (
                  <Link
                    key={service.id}
                    href={`/contact?service=${encodeURIComponent(service.title)}`}
                    className="px-2.5 py-1 rounded-[6px] border border-[#DDD6C5] bg-[#FAF6EC] font-mono text-[11.5px] font-semibold text-[#141413] hover:border-[#141413] transition-colors"
                  >
                    {service.shortTitle}
                  </Link>
                ))}
              </div>
            </form>

            <div className="pt-4 border-t border-[#DDD6C5] flex flex-wrap gap-x-7 gap-y-2.5 text-[14px] font-bold text-[#141413]">
              <button
                type="button"
                onClick={downloadAgencyBrochure}
                className="inline-flex items-center gap-1.5 hover:text-[#2644FF] transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download agency brochure
              </button>
              <Link
                href="/work"
                className="inline-flex items-center gap-1.5 hover:text-[#2644FF] transition-colors"
              >
                Explore concept portfolio
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 hover:text-[#2644FF] transition-colors"
              >
                Compare all 6 services
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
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
