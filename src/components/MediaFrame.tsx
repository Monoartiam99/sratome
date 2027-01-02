'use client';

import React, {useState} from 'react';
import {SratoLogo} from './SratoLogo';

interface MediaFrameProps {
  src: string;
  alt: string;
  aspectClass?: string;
  className?: string;
  imgClassName?: string;
  loading?: 'eager' | 'lazy';
  fallbackLabel?: string;
}

export function MediaFrame({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  className = '',
  imgClassName = '',
  loading = 'lazy',
  fallbackLabel,
}: MediaFrameProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-[#FFF9F0] ${aspectClass} ${className}`}
    >
      {!hasError ? (
        <img
          src={src}
          alt={alt}
          loading={loading}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={`w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${imgClassName}`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#FEF4E4]">
          <SratoLogo variant="symbol" tone="light" waveFlag className="w-16 h-16 mb-3" />
          <p className="text-xs text-[#555C6E] max-w-[220px]">
            {fallbackLabel || alt}
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Art-directed SVG composition for Performance Marketing styled in Sratome ink, crimson, orange & gold.
 */
export function PerformanceMarketingArtwork({
  className = '',
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#0E1324] flex items-center justify-center ${className}`}
      role="img"
      aria-label="Geometric diagram illustrating structured Facebook and Instagram advertising funnels and creative testing layers"
    >
      <svg
        viewBox="0 0 640 420"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern id="pm-grid-srato" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(254,244,228,0.06)" strokeWidth="1" />
          </pattern>
          <linearGradient id="pm-beam-srato" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#D9232E" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#F95A2C" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#F4B938" stopOpacity="0.06" />
          </linearGradient>
        </defs>
        <rect width="640" height="420" fill="#0E1324" />
        <rect width="640" height="420" fill="url(#pm-grid-srato)" />

        <polygon points="80,80 560,120 480,340 160,300" fill="url(#pm-beam-srato)" />

        <g stroke="rgba(254,244,228,0.22)" strokeWidth="1">
          <rect x="76" y="106" width="488" height="48" fill="rgba(254,244,228,0.04)" />
          <rect x="136" y="182" width="368" height="48" fill="rgba(244,185,56,0.09)" stroke="rgba(244,185,56,0.55)" />
          <rect x="196" y="258" width="248" height="48" fill="#D9232E" fillOpacity="0.28" stroke="#D9232E" />
        </g>

        <line x1="160" y1="154" x2="200" y2="182" stroke="rgba(254,244,228,0.25)" />
        <line x1="480" y1="154" x2="440" y2="182" stroke="rgba(254,244,228,0.25)" />
        <line x1="220" y1="230" x2="250" y2="258" stroke="#F4B938" strokeOpacity="0.65" />
        <line x1="420" y1="230" x2="390" y2="258" stroke="#F4B938" strokeOpacity="0.65" />

        <circle cx="102" cy="130" r="6" fill="#F95A2C" />
        <rect x="156" y="200" width="12" height="12" fill="#F4B938" />
        <rect x="216" y="276" width="12" height="12" fill="#D9232E" />

        <text x="122" y="135" fill="rgba(254,244,228,0.85)" fontFamily="Space Grotesk, sans-serif" fontSize="13" letterSpacing="0.06em">
          PROSPECTING &amp; REACH
        </text>
        <text x="544" y="135" textAnchor="end" fill="rgba(254,244,228,0.55)" fontFamily="DM Sans, sans-serif" fontSize="12">
          Meta · Instagram · Facebook
        </text>

        <text x="182" y="211" fill="#FEF4E4" fontFamily="Space Grotesk, sans-serif" fontSize="13" letterSpacing="0.06em">
          RETARGETING &amp; TESTING
        </text>
        <text x="484" y="211" textAnchor="end" fill="rgba(244,185,56,0.85)" fontFamily="DM Sans, sans-serif" fontSize="12">
          Creative Iteration
        </text>

        <text x="242" y="287" fill="#FFFFFF" fontFamily="Space Grotesk, sans-serif" fontSize="13" letterSpacing="0.06em">
          QUALIFIED LEADS
        </text>
        {!compact && (
          <text x="320" y="352" textAnchor="middle" fill="rgba(254,244,228,0.55)" fontFamily="DM Sans, sans-serif" fontSize="12">
            Campaign Architecture · Optimization Cycle · Reporting
          </text>
        )}

        <line x1="48" y1="64" x2="64" y2="64" stroke="#F4B938" strokeWidth="1.5" />
        <line x1="48" y1="64" x2="48" y2="80" stroke="#F4B938" strokeWidth="1.5" />
        <line x1="592" y1="356" x2="576" y2="356" stroke="#D9232E" strokeWidth="1.5" />
        <line x1="592" y1="356" x2="592" y2="340" stroke="#D9232E" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

/**
 * Art-directed SVG composition for Social Media Management in Sratome warm editorial palette.
 */
export function SocialMediaArtwork({className = ''}: {className?: string}) {
  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#FEF4E4] flex items-center justify-center ${className}`}
      role="img"
      aria-label="Editorial modular calendar grid representing structured social media planning across Instagram, Facebook, and LinkedIn"
    >
      <svg
        viewBox="0 0 560 420"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <rect width="560" height="420" fill="#FEF4E4" />
        <g transform="translate(56, 54)">
          <rect x="0" y="0" width="136" height="148" fill="#FFFFFF" stroke="#EADBC3" />
          <rect x="16" y="16" width="104" height="72" fill="#0E1324" />
          <circle cx="34" cy="36" r="6" fill="#F95A2C" />
          <rect x="46" y="34" width="44" height="4" fill="#F4B938" />
          <rect x="28" y="50" width="76" height="3" fill="rgba(255,255,255,0.7)" />
          <rect x="28" y="59" width="54" height="3" fill="rgba(255,255,255,0.4)" />
          <text x="16" y="112" fill="#0E1324" fontFamily="Space Grotesk, sans-serif" fontSize="12" fontWeight="600">
            Instagram
          </text>
          <text x="16" y="130" fill="#555C6E" fontFamily="DM Sans, sans-serif" fontSize="11">
            Reels · Carousels
          </text>

          <rect x="156" y="0" width="136" height="148" fill="#FFFFFF" stroke="#EADBC3" />
          <rect x="172" y="16" width="104" height="72" fill="#D9232E" />
          <circle cx="204" cy="52" r="14" stroke="#FEF4E4" strokeWidth="1.5" fill="none" />
          <rect x="228" y="42" width="34" height="4" fill="#FEF4E4" />
          <rect x="228" y="52" width="24" height="3" fill="rgba(254,244,228,0.75)" />
          <text x="172" y="112" fill="#0E1324" fontFamily="Space Grotesk, sans-serif" fontSize="12" fontWeight="600">
            LinkedIn
          </text>
          <text x="172" y="130" fill="#555C6E" fontFamily="DM Sans, sans-serif" fontSize="11">
            Thought Leadership
          </text>

          <rect x="312" y="0" width="136" height="148" fill="#FFFFFF" stroke="#EADBC3" />
          <rect x="328" y="16" width="104" height="72" fill="#F4B938" />
          <path d="M328 88L364 48L392 70L432 32V88H328Z" fill="#0E1324" fillOpacity="0.16" />
          <rect x="342" y="28" width="28" height="3" fill="#0E1324" />
          <text x="328" y="112" fill="#0E1324" fontFamily="Space Grotesk, sans-serif" fontSize="12" fontWeight="600">
            Facebook
          </text>
          <text x="328" y="130" fill="#555C6E" fontFamily="DM Sans, sans-serif" fontSize="11">
            Community · Updates
          </text>

          <rect x="0" y="172" width="448" height="140" fill="#FFFFFF" stroke="#EADBC3" />
          <text x="20" y="202" fill="#0E1324" fontFamily="Space Grotesk, sans-serif" fontSize="12" fontWeight="600" letterSpacing="0.04em">
            MONTHLY PUBLISHING RHYTHM
          </text>
          <g transform="translate(20, 224)">
            <rect x="0" y="0" width="72" height="12" fill="#0E1324" />
            <rect x="82" y="0" width="112" height="12" fill="#D9232E" />
            <rect x="204" y="0" width="84" height="12" fill="#F4B938" />
            <rect x="298" y="0" width="110" height="12" fill="#EADBC3" />

            <rect x="0" y="24" width="128" height="12" fill="#F95A2C" fillOpacity="0.7" />
            <rect x="138" y="24" width="90" height="12" fill="#0E1324" />
            <rect x="238" y="24" width="170" height="12" fill="#F4B938" fillOpacity="0.55" />

            <rect x="0" y="48" width="96" height="12" fill="#EADBC3" />
            <rect x="106" y="48" width="142" height="12" fill="#D9232E" />
            <rect x="258" y="48" width="150" height="12" fill="#0E1324" fillOpacity="0.16" />
          </g>
        </g>
      </svg>
    </div>
  );
}

/**
 * Editorial brand geometry featuring the real uploaded Sratome flag logo motif & palette.
 */
export function AgencyGeometryArtwork({className = ''}: {className?: string}) {
  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#F4B938] border border-[#0E1324]/15 rounded-[10px] shadow-[0_20px_50px_rgba(14,19,36,0.1)] flex flex-col items-center justify-center p-10 ${className}`}
    >
      <SratoLogo
        variant="symbol"
        tone="gold"
        waveFlag
        className="w-full max-w-[240px] h-auto"
      />
      <p className="mt-5 font-display text-[13px] font-medium text-[#0E1324]/80">
        Strategy · Direction · Growth
      </p>
    </div>
  );
}
