export const SITE_CONFIG = {
  brandName: 'Sratome',
  wordmarkPrimary: 'SRATO',
  wordmarkSecondary: 'me',
  tagline: 'Websites, Apps, AI and Growth.',
  promise:
    'We build digital experiences, create intelligent solutions and manage growth for ambitious businesses.',
  copyrightYear: 2027,
  // Configurable business contact placeholders — replace with verified agency details
  contact: {
    email: 'sratome27@gmail.com',
    emailLabel: 'sratome27@gmail.com',
    phone: '+00 000 000 0000',
    phoneLabel: 'Phone placeholder — update in siteConfig.ts',
    location: 'Global Remote Studio — Location Placeholder',
    responseNote: 'International collaboration across time zones',
    isPlaceholder: true,
  },
  // Configurable social profile URLs — replace empty hrefs with real profiles
  socials: [
    {label: 'LinkedIn', handle: 'linkedin.com/company/srato-me', href: ''},
    {label: 'Instagram', handle: '@srato.me', href: ''},
    {label: 'Facebook', handle: 'facebook.com/stratome', href: ''},
    {label: 'X / Twitter', handle: '@Sratome', href: 'https://x.com/Sratome'},
  ],
};

export interface TestimonialSlot {
  id: string;
  label: string;
  prompt: string;
  attributionPlaceholder: string;
  engagementType: string;
}

export const TESTIMONIAL_PLACEHOLDERS: TestimonialSlot[] = [
  {
    id: 'slot-1',
    label: 'Client Testimonial Slot 01',
    prompt:
      'Reserved for a verified quote describing the business challenge, how Sratome approached the engagement, and the observed outcome.',
    attributionPlaceholder: 'Client Name · Role · Company',
    engagementType: 'Website & Digital Presence',
  },
  {
    id: 'slot-2',
    label: 'Client Testimonial Slot 02',
    prompt:
      'Reserved for a verified client perspective on mobile application delivery, communication clarity, and ongoing technical stewardship.',
    attributionPlaceholder: 'Founder Name · Role · Organization',
    engagementType: 'Mobile Application',
  },
  {
    id: 'slot-3',
    label: 'Client Testimonial Slot 03',
    prompt:
      'Reserved for a verified endorsement covering paid advertising management, creative testing, and transparent reporting.',
    attributionPlaceholder: 'Marketing Lead · Role · Brand',
    engagementType: 'Performance Marketing & Creative',
  },
];

export interface TeamSlot {
  id: string;
  monogram: string;
  roleTitle: string;
  namePlaceholder: string;
  focus: string;
  bioPlaceholder: string;
}

export const TEAM_PLACEHOLDERS: TeamSlot[] = [
  {
    id: 'team-1',
    monogram: 'CD',
    roleTitle: 'Creative Direction & Strategy',
    namePlaceholder: 'Team Member Name (Editable)',
    focus: 'Brand Systems · Digital Architecture · Art Direction',
    bioPlaceholder:
      'Editable profile slot. Add leadership biography, experience, and areas of specialization.',
  },
  {
    id: 'team-2',
    monogram: 'EN',
    roleTitle: 'Engineering & Product Development',
    namePlaceholder: 'Team Member Name (Editable)',
    focus: 'Web Platforms · Mobile Apps · API Systems',
    bioPlaceholder:
      'Editable profile slot. Add engineering lead biography, technical stack, and delivery philosophy.',
  },
  {
    id: 'team-3',
    monogram: 'GM',
    roleTitle: 'Growth & Performance Marketing',
    namePlaceholder: 'Team Member Name (Editable)',
    focus: 'Paid Social · Creative Testing · Analytics',
    bioPlaceholder:
      'Editable profile slot. Add marketing strategist background, campaign discipline, and focus markets.',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-services',
    question: 'What services does Sratome provide?',
    answer:
      'We operate across six connected capabilities: Digital Development (websites, e-commerce, and technical management), Mobile Applications (Android, iOS, and custom business apps), AI Creative & Advertising, Performance Marketing (Facebook and Instagram advertising), Social Media Management, and Creative Production (video editing, reels, and graphic design).',
  },
  {
    id: 'faq-maintenance',
    question: 'Do you provide website maintenance?',
    answer:
      'Yes. Beyond launching websites and landing pages, we provide ongoing website maintenance, hosting coordination, performance monitoring, content updates, security patching, and technical support plans tailored to your needs.',
  },
  {
    id: 'faq-mobile',
    question: 'Can you develop custom mobile applications?',
    answer:
      'Yes. We design and build custom Android and iOS applications, business utilities, and connected customer experiences. Engagements cover UI/UX architecture, frontend and backend engineering, API integration, store release readiness, and ongoing app maintenance.',
  },
  {
    id: 'faq-meta-ads',
    question: 'Do you manage Facebook and Instagram advertising?',
    answer:
      'Yes. Our performance marketing scope covers Facebook and Instagram campaign planning, audience and lead-generation funnels, retargeting structures, creative variation testing, optimization, and transparent advertising reporting.',
  },
  {
    id: 'faq-social',
    question: 'Can you manage our social media accounts?',
    answer:
      'Yes. We handle Instagram, Facebook, and LinkedIn management including editorial calendars, content direction, publishing and scheduling, visual creative production, audience engagement support, and channel strategy.',
  },
  {
    id: 'faq-international',
    question: 'Do you work with international clients?',
    answer:
      'Yes. Sratome is structured as a global digital agency collaborating remotely with startups, growing businesses, e-commerce brands, and established organizations across international markets and time zones.',
  },
  {
    id: 'faq-quotation',
    question: 'How can we receive a project quotation?',
    answer:
      'Share your goals, required services, timeline, and estimated budget through our Contact page. After reviewing your brief, we schedule a focused discovery conversation and prepare a clear, itemized proposal and scope outline.',
  },
  {
    id: 'faq-support',
    question: 'Do you provide ongoing support?',
    answer:
      'Yes. Many clients work with us on a continuing basis after launch for technical maintenance, iterative feature releases, fresh campaign creatives, social media publishing, and continuous performance optimization.',
  },
];
