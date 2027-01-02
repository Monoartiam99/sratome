export type ProjectCategory =
  | 'All'
  | 'Websites'
  | 'Applications'
  | 'Advertising'
  | 'Social Media'
  | 'Creative Production';

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Websites',
  'Applications',
  'Advertising',
  'Social Media',
  'Creative Production',
];

export type ProjectVisualType =
  | 'photo-arch'
  | 'photo-web'
  | 'photo-mobile'
  | 'photo-ai'
  | 'photo-production'
  | 'graphic-campaign';

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  conceptLabel: string;
  year: string;
  shortDescription: string;
  overview: string;
  objective: string;
  creativeDirection: string;
  solution: string;
  deliverables: string[];
  resultsNote: string;
  visualType: ProjectVisualType;
  imageSrc?: string;
  imageAlt: string;
  featuredSpan: 'wide' | 'tall' | 'standard';
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'forma-atelier',
    slug: 'forma-atelier-commerce',
    title: 'Forma Atelier — Architectural Commerce',
    category: 'Websites',
    conceptLabel: 'Concept Project · Fictional Demonstration',
    year: '2026',
    shortDescription:
      'Editorial e-commerce flagship designed for a fictional contemporary object and ceramics house.',
    overview:
      'A fictional demonstration exploring how minimalist architectural photography, quiet Swiss typography, and streamlined product discovery can turn an online store into a calm digital gallery.',
    objective:
      'Demonstrate a luxury white-space commerce experience that balances strong storytelling with frictionless browsing, collection filtering, and clear inquiry actions.',
    creativeDirection:
      'Restrained neutral limestone and pure white surfaces paired with generous margins, crisp hairline borders, and disciplined typographic scale so physical textures remain the focal point.',
    solution:
      'Concepted a responsive storefront architecture with modular collection templates, quick technical specification views, editorial lookbook chapters, and a simplified mobile checkout flow.',
    deliverables: [
      'Digital flagship UI architecture',
      'Responsive desktop & mobile layouts',
      'Collection filtering system',
      'Editorial product detail templates',
    ],
    resultsNote:
      'This is a self-initiated concept project created to illustrate Sratome design standards. Verified commercial metrics are published only for actual commissioned client work.',
    visualType: 'photo-arch',
    imageSrc: '/images/portfolio_showcase_arch_1798630566506.jpg',
    imageAlt: 'Minimalist white concrete gallery interior displaying sculptural ceramic vessels and brushed aluminum tables',
    featuredSpan: 'wide',
  },
  {
    id: 'kinetix-grid',
    slug: 'kinetix-editorial-platform',
    title: 'Kinetix Systems — Corporate Web Presence',
    category: 'Websites',
    conceptLabel: 'Concept Project · Fictional Demonstration',
    year: '2026',
    shortDescription:
      'Clean corporate website concept built for an international B2B engineering and software firm.',
    overview:
      'A fictional B2B web concept translating complex technical capabilities into clear, scannable prose, structured navigation, and immediate consultation paths.',
    objective:
      'Show how technical companies can replace cluttered jargon-heavy homepages with confident visual hierarchy that appeals to executive decision makers.',
    creativeDirection:
      'Swiss modular grid structure, high-contrast charcoal typography on bright off-white surfaces, and disciplined electric-blue accents marking primary actions.',
    solution:
      'Designed an adaptable multi-page corporate platform featuring structured capability overviews, technical resource hubs, and a friction-free inquiry flow.',
    deliverables: [
      'Information architecture',
      'Design system tokens & grid',
      'Corporate page templates',
      'Responsive component library',
    ],
    resultsNote:
      'Concept demonstration only. No real client engagement or performance metrics are implied.',
    visualType: 'photo-web',
    imageSrc: '/images/service_web_dev_1798630564719.jpg',
    imageAlt: 'Silver laptop and smartphone on a matte light gray stone surface presenting a clean editorial corporate website',
    featuredSpan: 'standard',
  },
  {
    id: 'nordic-field',
    slug: 'verge-workspace-mobile-app',
    title: 'Verge Field — Mobile Operations App',
    category: 'Applications',
    conceptLabel: 'Concept Project · Fictional Demonstration',
    year: '2026',
    shortDescription:
      'Cross-platform mobile application concept for scheduling, task tracking, and team field updates.',
    overview:
      'A fictional mobile product concept crafted to simplify everyday operational workflows for distributed teams on iOS and Android devices.',
    objective:
      'Demonstrate clean dark-accented interface clarity, single-thumb navigation comfort, and rapid task status visibility on mobile viewports.',
    creativeDirection:
      'High-contrast monochromatic screens with precision linework, generous touch targets, and restrained blue focus highlights for active navigation states.',
    solution:
      'Outlined a streamlined dashboard, member profile system, offline-aware workflow screens, and scalable API contract supporting real-time updates.',
    deliverables: [
      'Mobile UX flows & wireframes',
      'iOS & Android interface design',
      'Component & icon specification',
      'API integration blueprint',
    ],
    resultsNote:
      'Concept demonstration only. Designed to showcase mobile product design methodology.',
    visualType: 'photo-mobile',
    imageSrc: '/images/service_mobile_app_1798630567222.jpg',
    imageAlt: 'Two minimalist titanium smartphones hovering above a plaster plinth showcasing a mobile dashboard and profile UI',
    featuredSpan: 'standard',
  },
  {
    id: 'lumen-optics',
    slug: 'lumen-ai-campaign-system',
    title: 'Lumen Optics — AI Creative Campaign',
    category: 'Advertising',
    conceptLabel: 'Concept Project · Fictional Demonstration',
    year: '2026',
    shortDescription:
      'Concept advertising suite pairing art direction with AI-assisted visual production for paid social.',
    overview:
      'A fictional campaign concept exploring how modular creative direction and optical studio renders can power cohesive testing variations across Meta placements.',
    objective:
      'Illustrate how modern AI-assisted workflows produce crisp, gallery-grade ad assets rapidly without looking synthetic or off-brand.',
    creativeDirection:
      'Precision frosted glass geometry, crisp white cycloramas, and directed electric-blue refraction creating instant feed clarity.',
    solution:
      'Developed a unified visual grammar translating cleanly across square feed cards, vertical stories, retargeting sequences, and launch landing pages.',
    deliverables: [
      'Campaign visual direction',
      'AI-assisted creative workflow',
      'Multi-ratio ad suite',
      'Creative testing matrix',
    ],
    resultsNote:
      'Self-initiated concept project illustrating creative testing capability. No live ad spend metrics are claimed.',
    visualType: 'photo-ai',
    imageSrc: '/images/service_ai_creative_1798630567149.jpg',
    imageAlt: 'Frosted glass prism refracting electric blue light across acrylic layers for an advertising campaign concept',
    featuredSpan: 'wide',
  },
  {
    id: 'monolith-social',
    slug: 'monolith-editorial-social-system',
    title: 'Monolith Press — Social Content System',
    category: 'Social Media',
    conceptLabel: 'Concept Project · Fictional Demonstration',
    year: '2026',
    shortDescription:
      'Structured Instagram and LinkedIn editorial calendar framework for a fictional design publisher.',
    overview:
      'A fictional social media concept showing how disciplined typography, planned content pillars, and visual pacing transform corporate channels into trusted publications.',
    objective:
      'Provide a repeatable monthly publishing system that teams can maintain consistently without diluting brand character.',
    creativeDirection:
      'Architectural typographic grids, balanced monochrome and cobalt color cues, and clean carousel templates built for legibility on mobile screens.',
    solution:
      'Created four recurring editorial pillars, a modular carousel grid system, caption tone guidelines, and a monthly review template.',
    deliverables: [
      'Channel strategy framework',
      'Monthly content calendar structure',
      'Instagram & LinkedIn layout templates',
      'Editorial voice guidelines',
    ],
    resultsNote:
      'Fictional concept study built to demonstrate social system design.',
    visualType: 'graphic-campaign',
    imageAlt: 'Minimalist geometric social media grid and editorial calendar concept artwork',
    featuredSpan: 'standard',
  },
  {
    id: 'veloce-film',
    slug: 'aperture-launch-film-edit',
    title: 'Aperture Studio — Launch Film & Reel Suite',
    category: 'Creative Production',
    conceptLabel: 'Concept Project · Fictional Demonstration',
    year: '2026',
    shortDescription:
      'Concept promotional edit, color direction, and short-form reel packaging for a creative launch.',
    overview:
      'A fictional post-production direction study demonstrating disciplined editing rhythm, crisp monochrome grading, and modular cutdowns for multi-channel launches.',
    objective:
      'Show how a single flagship narrative asset can be cut into platform-native reels, paid ad intros, and clean website hero loops.',
    creativeDirection:
      'Documentary Leica-inspired framing, deliberate pacing, minimal kinetic typography, and restrained charcoal-and-silver grading.',
    solution:
      'Mapped a production pipeline covering hero master editing, vertical social derivatives, custom thumbnail typography, and archival delivery standards.',
    deliverables: [
      'Master film pacing blueprint',
      'Short-form vertical reel formats',
      'Color grading direction',
      'Thumbnail & cover graphic set',
    ],
    resultsNote:
      'Concept production showcase only. Verified outcomes are presented only for commissioned engagements.',
    visualType: 'photo-production',
    imageSrc: '/images/service_creative_prod_1798630568582.jpg',
    imageAlt: 'Minimalist creative production editing desk showing monochrome cinema grading on a reference monitor',
    featuredSpan: 'standard',
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
