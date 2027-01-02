export type ServiceVisualType =
  | 'photo-web'
  | 'photo-mobile'
  | 'photo-ai'
  | 'graphic-marketing'
  | 'graphic-social'
  | 'photo-production';

export interface ServiceItem {
  id: string;
  slug: string;
  number: string;
  title: string;
  shortTitle: string;
  summary: string;
  description: string;
  deliverables: string[];
  benefits: string[];
  process: {step: string; detail: string}[];
  visualType: ServiceVisualType;
  imageSrc?: string;
  imageAlt: string;
  layoutSpan: 'wide' | 'narrow' | 'standard';
  surface: 'light' | 'muted' | 'dark';
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'digital-development',
    slug: 'digital-development',
    number: '01',
    title: 'Digital Development',
    shortTitle: 'Web & Platforms',
    summary:
      'Fast, high-converting websites built to scale with your business.',
    description:
      'We architect and build digital foundations that represent your business with precision. Every website is designed with editorial structure, responsive behavior across every screen, clean technical foundations, and ongoing stewardship after launch.',
    deliverables: [
      'Business websites',
      'Corporate websites',
      'E-commerce platforms',
      'Landing pages',
      'Website maintenance',
      'Hosting and technical management',
    ],
    benefits: [
      'Clear conversion paths built around how your buyers actually evaluate your business.',
      'Modular, maintainable architecture that evolves as your offers and markets expand.',
      'Dedicated technical stewardship so updates, security, and uptime are never an afterthought.',
    ],
    process: [
      {step: 'Architecture & Content Map', detail: 'Define sitemap, core user journeys, and technical requirements.'},
      {step: 'Interface Design System', detail: 'Establish typography, grid rhythm, responsive states, and reusable components.'},
      {step: 'Engineering & QA', detail: 'Develop, optimize loading performance, validate accessibility, and test across devices.'},
      {step: 'Launch & Stewardship', detail: 'Deploy cleanly with monitoring, backup routines, and scheduled maintenance.'},
    ],
    visualType: 'photo-web',
    imageSrc: '/images/service_web_dev_1798630564719.jpg',
    imageAlt: 'Minimalist laptop and smartphone displaying clean responsive editorial website grids on a pale stone desk',
    layoutSpan: 'wide',
    surface: 'muted',
  },
  {
    id: 'mobile-applications',
    slug: 'mobile-applications',
    number: '02',
    title: 'Mobile Applications',
    shortTitle: 'iOS & Android',
    summary:
      'Sleek iOS and Android apps built for real daily use.',
    description:
      'Whether launching a customer-facing mobile product or digitizing internal operations, we translate complex requirements into fluid, reliable native and cross-platform mobile software backed by scalable APIs.',
    deliverables: [
      'Android applications',
      'iOS applications',
      'Custom business apps',
      'UI/UX design',
      'Backend and API integration',
      'App maintenance',
    ],
    benefits: [
      'Consistent mobile ergonomics built for thumb navigation and rapid daily tasks.',
      'End-to-end ownership spanning product design, API services, release cycles, and updates.',
      'Structured foundations that accommodate new features without costly rewrites.',
    ],
    process: [
      {step: 'Product Scoping', detail: 'Map core workflows, user roles, device needs, and technical integrations.'},
      {step: 'Interactive Prototyping', detail: 'Design key mobile flows and validate usability before full development.'},
      {step: 'App & API Build', detail: 'Implement frontend interfaces, secure API endpoints, and state handling.'},
      {step: 'Release & Lifecycle Support', detail: 'Prepare store submissions, telemetry checks, and ongoing maintenance.'},
    ],
    visualType: 'photo-mobile',
    imageSrc: '/images/service_mobile_app_1798630567222.jpg',
    imageAlt: 'Two modern titanium smartphones floating above a white architectural plinth showing minimalist mobile UI',
    layoutSpan: 'narrow',
    surface: 'light',
  },
  {
    id: 'ai-creative-advertising',
    slug: 'ai-creative-advertising',
    number: '03',
    title: 'AI Creative & Advertising',
    shortTitle: 'AI Creative',
    summary:
      'Faster ad concepts and visuals driven by art direction and AI.',
    description:
      'We integrate modern AI production tools into disciplined creative direction—enabling faster visual exploration, tailored ad variations across formats, and systematic creative iteration without sacrificing brand taste.',
    deliverables: [
      'AI-assisted advertising creatives',
      'AI-generated marketing content',
      'Creative production',
      'AI-powered marketing workflows',
      'Creative testing and optimization',
    ],
    benefits: [
      'Higher creative throughput across multiple ad angles, audiences, and aspect ratios.',
      'Human-directed art standards ensuring every asset stays cohesive with your brand identity.',
      'Practical marketing workflows that reduce repetitive production bottlenecks.',
    ],
    process: [
      {step: 'Creative Strategy', detail: 'Define messaging hypotheses, visual direction, and strict brand guardrails.'},
      {step: 'Concept Exploration', detail: 'Use AI-assisted workflows alongside art direction to produce distinct creative routes.'},
      {step: 'Variant Production', detail: 'Refine selected concepts into crisp ad formats sized for every placement.'},
      {step: 'Testing & Iteration', detail: 'Review live performance signals to produce informed next-round creatives.'},
    ],
    visualType: 'photo-ai',
    imageSrc: '/images/service_ai_creative_1798630567149.jpg',
    imageAlt: 'Frosted optical glass prism refracting a crisp electric blue beam of light on a bright white cyclorama',
    layoutSpan: 'narrow',
    surface: 'light',
  },
  {
    id: 'performance-marketing',
    slug: 'performance-marketing',
    number: '04',
    title: 'Performance Marketing',
    shortTitle: 'Paid Growth',
    summary:
      'Paid social campaigns focused on real leads and clear ROI.',
    description:
      'Advertising only creates value when strategy, creative quality, and measurement work together. We plan, launch, test, and refine paid social campaigns built around commercial objectives rather than vanity impressions.',
    deliverables: [
      'Facebook Ads',
      'Instagram Ads',
      'Lead generation',
      'Retargeting',
      'Campaign optimization',
      'Advertising reporting',
    ],
    benefits: [
      'Clear campaign architecture separating prospecting, consideration, and retargeting.',
      'Ongoing budget and creative optimization tied to real inquiry and sales goals.',
      'Plain-language reporting so you always understand where spend is going and why.',
    ],
    process: [
      {step: 'Audit & Funnel Mapping', detail: 'Align offer structure, landing pages, tracking events, and target audiences.'},
      {step: 'Campaign Architecture', detail: 'Build structured Facebook and Instagram campaigns with clean testing rules.'},
      {step: 'Optimization Cadence', detail: 'Monitor delivery, pause underperforming segments, and refine winning angles.'},
      {step: 'Transparent Reporting', detail: 'Deliver concise periodic summaries covering spend, findings, and next actions.'},
    ],
    visualType: 'graphic-marketing',
    imageAlt: 'Editorial geometric diagram representing paid acquisition funnels and campaign optimization cycles',
    layoutSpan: 'wide',
    surface: 'dark',
  },
  {
    id: 'social-media-management',
    slug: 'social-media-management',
    number: '05',
    title: 'Social Media Management',
    shortTitle: 'Social Media',
    summary:
      'Consistent content and voice across Instagram, Facebook, and LinkedIn.',
    description:
      'We bring order, visual consistency, and strategic intent to your social channels—turning scattered posting into a reliable publishing rhythm that builds brand familiarity and supports sales conversations.',
    deliverables: [
      'Instagram management',
      'Facebook management',
      'LinkedIn management',
      'Content planning',
      'Publishing and scheduling',
      'Audience engagement',
      'Social media strategy',
    ],
    benefits: [
      'A unified brand voice and cohesive visual grid across every active channel.',
      'Reliable monthly planning and scheduling that removes day-to-day execution pressure.',
      'Thoughtful audience interaction keeping your brand responsive and approachable.',
    ],
    process: [
      {step: 'Channel Audit & Voice', detail: 'Review existing presence, audience expectations, and content pillars.'},
      {step: 'Editorial Calendar', detail: 'Plan monthly themes, formats, copy angles, and campaign tie-ins.'},
      {step: 'Production & Scheduling', detail: 'Craft visuals, approve calendars together, and publish on cadence.'},
      {step: 'Engagement & Review', detail: 'Support community responses and refine upcoming content based on signals.'},
    ],
    visualType: 'graphic-social',
    imageAlt: 'Minimalist geometric editorial calendar grid representing structured social media planning',
    layoutSpan: 'standard',
    surface: 'muted',
  },
  {
    id: 'creative-production',
    slug: 'creative-production',
    number: '06',
    title: 'Creative Production',
    shortTitle: 'Video & Design',
    summary:
      'Scroll-stopping reels, video edits, and sharp brand visuals.',
    description:
      'Great strategy falls flat without strong craft. Our creative production capability delivers polished motion editing and clean graphic systems tailored to capture attention naturally across websites, ads, and social feeds.',
    deliverables: [
      'Professional video editing',
      'Reels and short-form videos',
      'Promotional videos',
      'Graphic design',
      'Thumbnails',
      'Social media creatives',
      'Brand visuals',
    ],
    benefits: [
      'High-retention editing pacing tailored to modern vertical and widescreen formats.',
      'Design systems that make your brand instantly recognizable across every touchpoint.',
      'Smooth collaboration from raw footage or brief directly to delivery-ready exports.',
    ],
    process: [
      {step: 'Brief & Visual Direction', detail: 'Align on tone, references, aspect ratios, and distribution channels.'},
      {step: 'Edit & Visual Assembly', detail: 'Craft narrative pacing, typography, motion titles, and clean layouts.'},
      {step: 'Review & Refinement', detail: 'Incorporate structured feedback rounds with quick turnaround clarity.'},
      {step: 'Multi-Format Delivery', detail: 'Export crisp master files and platform-optimized social derivatives.'},
    ],
    visualType: 'photo-production',
    imageSrc: '/images/service_creative_prod_1798630568582.jpg',
    imageAlt: 'Creative director working at a minimalist video editing desk with calibrated reference monitor and cinema lens',
    layoutSpan: 'standard',
    surface: 'light',
  },
];

export function getServiceBySlug(slug: string): ServiceItem | undefined {
  return SERVICES.find((s) => s.slug === slug);
}
