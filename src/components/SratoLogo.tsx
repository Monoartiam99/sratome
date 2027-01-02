import React from 'react';

export interface SratoLogoProps {
  /** 'full' = S-flag + RATO [me] + optional tagline; 'symbol' = standalone winding S-path & waving crimson flag */
  variant?: 'full' | 'symbol';
  /** 'light' for cream/white backgrounds, 'dark' for deep ink backgrounds, 'gold' for marigold backgrounds */
  tone?: 'light' | 'dark' | 'gold';
  /** Show the spaced tagline "WEBSITES, APPS, AI AND GROWTH" underneath (only for variant='full') */
  showTagline?: boolean;
  /** Play the full draw-in entrance choreography on mount (used in Preloader, Hero, and Header intro) */
  drawOnMount?: boolean;
  /** Keep the crimson flag continuously waving smoothly */
  waveFlag?: boolean;
  className?: string;
}

/**
 * Hand-coded, infinitely scalable animated SVG logo for Sratome.
 * Single unified logo mark used identically across the Preloader, Header, Hero,
 * Inner Pages, Footer, 404 Page, and downloadable brochure.
 */
export function SratoLogo({
  variant = 'full',
  tone = 'light',
  showTagline = false,
  drawOnMount = false,
  waveFlag = true,
  className = '',
}: SratoLogoProps) {
  const pathColor = tone === 'dark' ? '#FEF4E4' : '#14171F';
  const inkColor = tone === 'dark' ? '#FEF4E4' : '#0E1324';
  const redMain = tone === 'gold' ? '#B91C1C' : '#D9232E';
  const flagRed = tone === 'gold' ? '#B8291C' : '#C92A22';
  const meBoxBg = tone === 'gold' ? '#0E1324' : '#DC303B';
  const meTextColor = '#FEF4E4';
  const taglineColor =
    tone === 'dark' ? 'rgba(254,244,228,0.72)' : tone === 'gold' ? 'rgba(14,19,36,0.78)' : '#4F5666';

  const waveClass = waveFlag
    ? drawOnMount
      ? 'srato-flag-wave-delayed'
      : 'srato-flag-wave'
    : '';

  // Standalone winding S-path & waving checkered finish flag symbol
  if (variant === 'symbol') {
    const roadStripe = tone === 'dark' ? '#0E1324' : '#FEF4E4';
    const checkLight = tone === 'gold' ? '#FEF4E4' : '#FEF4E4';
    return (
      <svg
        viewBox="0 0 84 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Sratome winding S-path leading to a waving finish flag"
        className={`srato-logo-mark ${className}`}
      >
        <defs>
          <clipPath id="srato-flag-clip-sym">
            <path d="M39.5 7.5C47 5.2 52.5 8.5 59 8.8C63.5 9 67.5 8 71.5 6.4C68.5 13 65 17.5 59 19.6C52.5 22 47 20.5 39.5 18.8V7.5Z" />
          </clipPath>
        </defs>
        {/* Starting trail marker dot at foot of the path */}
        <circle cx="17" cy="85" r="3" fill={flagRed} />
        {/* Main winding S-road / path */}
        <path
          d="M17 85C28 84 37 80 43 74C50 67 48 58 37 52C26 46 18 41 20 34C22 28 31 26 38 25"
          stroke={pathColor}
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={drawOnMount ? 'srato-path-draw' : ''}
        />
        {/* Crisp dashed center lane stripe leading upward to the finish flag */}
        <path
          d="M19 84.6C29 83.4 36.8 79.6 42.2 74C48.6 67.4 46.8 59 36.8 53C26.5 47 19.6 42 21.3 35.2C23 29.8 30.8 27.6 37 26"
          stroke={roadStripe}
          strokeWidth="2"
          strokeLinecap="butt"
          strokeDasharray="4 8.5"
          className={drawOnMount ? 'srato-lane-fade' : ''}
        />
        {/* Flagpole rising cleanly from finish summit of S path */}
        <line
          x1="38"
          y1="27"
          x2="38"
          y2="6"
          stroke={pathColor}
          strokeWidth="3.6"
          strokeLinecap="round"
          className={drawOnMount ? 'srato-pole-rise' : ''}
        />
        {/* Waving crimson checkered finish flag */}
        <g className={drawOnMount ? 'srato-flag-pop' : ''}>
          <g className={waveClass}>
            <path
              d="M39.5 7.5C47 5.2 52.5 8.5 59 8.8C63.5 9 67.5 8 71.5 6.4C68.5 13 65 17.5 59 19.6C52.5 22 47 20.5 39.5 18.8V7.5Z"
              fill={flagRed}
            />
            <g clipPath="url(#srato-flag-clip-sym)">
              <rect x="46.5" y="5" width="7" height="7" fill={checkLight} fillOpacity="0.92" />
              <rect x="60.5" y="5" width="7" height="7" fill={checkLight} fillOpacity="0.92" />
              <rect x="39.5" y="12" width="7" height="7" fill={checkLight} fillOpacity="0.92" />
              <rect x="53.5" y="12" width="7" height="7" fill={checkLight} fillOpacity="0.92" />
              <rect x="67.5" y="12" width="7" height="7" fill={checkLight} fillOpacity="0.92" />
              <rect x="46.5" y="19" width="7" height="7" fill={checkLight} fillOpacity="0.92" />
              <rect x="60.5" y="19" width="7" height="7" fill={checkLight} fillOpacity="0.92" />
            </g>
            <path
              d="M39.5 7.5C47 5.2 52.5 8.5 59 8.8C63.5 9 67.5 8 71.5 6.4C68.5 13 65 17.5 59 19.6C52.5 22 47 20.5 39.5 18.8V7.5Z"
              stroke={pathColor}
              strokeWidth="1"
              strokeOpacity="0.4"
              fill="none"
            />
          </g>
        </g>
      </svg>
    );
  }

  // Unified full horizontal Sratome logo with winding S-path & checkered finish flag forming the "S"
  const roadStripeFull = tone === 'dark' ? '#0E1324' : '#FEF4E4';
  return (
    <svg
      viewBox={showTagline ? '0 0 382 146' : '0 0 382 110'}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Sratome — Websites, Apps, AI and Growth"
      className={`srato-logo-mark ${className}`}
    >
      <defs>
        <clipPath id="srato-flag-clip-full">
          <path d="M41.5 8.5C49.5 6 55.5 9.5 62.5 9.8C67 10 71 9 75.5 7.2C72.2 14.2 68.5 18.8 62.2 21.2C55.5 23.6 49.5 22 41.5 20V8.5Z" />
        </clipPath>
      </defs>
      {/* Left S-path & waving checkered finish flag forming the iconic "S" */}
      <g transform="translate(8, 2)">
        {/* Winding S-road / path */}
        <path
          d="M17 94C31 92 43 87 49 80C57 71 54 61 41 55C28 49 20 44 22 36C24 30 33 28 40 26"
          stroke={pathColor}
          strokeWidth="12.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={drawOnMount ? 'srato-path-draw' : ''}
        />
        {/* Crisp dashed center lane stripe leading upward to the finish flag */}
        <path
          d="M19 93.4C31.5 91.6 42.4 86.8 48 80.2C55 71.8 52.2 62.6 40.8 56.6C28.8 50.6 21.6 45.4 23.4 37.6C25.2 31.4 32.8 29.2 39 27.2"
          stroke={roadStripeFull}
          strokeWidth="2.1"
          strokeLinecap="butt"
          strokeDasharray="4.5 9.5"
          className={drawOnMount ? 'srato-lane-fade' : ''}
        />
        {/* Starting trail marker dot */}
        <circle cx="17" cy="94" r="3" fill={flagRed} />
        {/* Flagpole */}
        <line
          x1="40"
          y1="28"
          x2="40"
          y2="7"
          stroke={pathColor}
          strokeWidth="3.8"
          strokeLinecap="round"
          className={drawOnMount ? 'srato-pole-rise' : ''}
        />
        {/* Waving crimson checkered finish flag */}
        <g className={drawOnMount ? 'srato-flag-pop' : ''}>
          <g className={waveClass}>
            <path
              d="M41.5 8.5C49.5 6 55.5 9.5 62.5 9.8C67 10 71 9 75.5 7.2C72.2 14.2 68.5 18.8 62.2 21.2C55.5 23.6 49.5 22 41.5 20V8.5Z"
              fill={flagRed}
            />
            <g clipPath="url(#srato-flag-clip-full)">
              <rect x="49" y="5.5" width="7.5" height="7.5" fill="#FEF4E4" fillOpacity="0.92" />
              <rect x="64" y="5.5" width="7.5" height="7.5" fill="#FEF4E4" fillOpacity="0.92" />
              <rect x="41.5" y="13" width="7.5" height="7.5" fill="#FEF4E4" fillOpacity="0.92" />
              <rect x="56.5" y="13" width="7.5" height="7.5" fill="#FEF4E4" fillOpacity="0.92" />
              <rect x="71.5" y="13" width="7.5" height="7.5" fill="#FEF4E4" fillOpacity="0.92" />
              <rect x="49" y="20.5" width="7.5" height="7.5" fill="#FEF4E4" fillOpacity="0.92" />
              <rect x="64" y="20.5" width="7.5" height="7.5" fill="#FEF4E4" fillOpacity="0.92" />
            </g>
            <path
              d="M41.5 8.5C49.5 6 55.5 9.5 62.5 9.8C67 10 71 9 75.5 7.2C72.2 14.2 68.5 18.8 62.2 21.2C55.5 23.6 49.5 22 41.5 20V8.5Z"
              stroke={pathColor}
              strokeWidth="1"
              strokeOpacity="0.4"
              fill="none"
            />
          </g>
        </g>
      </g>

      {/* Geometric connected "RA" in signature crimson red */}
      <g className={drawOnMount ? 'srato-word-enter' : ''}>
        {/* R */}
        <path
          d="M78 52H112C119 52 123 56 123 62.5C123 68 119.5 71.8 114 72.8L127 89H110L98.5 74H91.5V89H78V52ZM91.5 60.5V65.8H106.5C108.6 65.8 109.8 64.7 109.8 63.1C109.8 61.5 108.6 60.5 106.5 60.5H91.5Z"
          fill={redMain}
        />
        {/* Connected A chevron */}
        <path
          d="M119 89L143.5 52H158.5L183 89H167.2L151 64.5L134.8 89H119Z"
          fill={redMain}
        />
        {/* Crisp "T" in deep ink navy */}
        <path d="M180 52H223V62.5H208.5V89H194.5V62.5H180V52Z" fill={inkColor} />
        {/* Hollow geometric square "O" in deep ink navy */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M230 52H272V89H230V52ZM243.5 62.2V78.8H258.5V62.2H243.5Z"
          fill={inkColor}
        />
      </g>

      {/* Bold crimson stamp box holding lowercase "me" */}
      <g className={drawOnMount ? 'srato-me-stamp' : ''}>
        <g className="srato-me-inner">
          <rect x="282" y="34" width="90" height="72" rx="3" fill={meBoxBg} />
          <text
            x="327"
            y="80"
            textAnchor="middle"
            fill={meTextColor}
            fontFamily="Space Grotesk, sans-serif"
            fontSize="41"
            fontWeight="700"
            letterSpacing="-0.06em"
          >
            me
          </text>
        </g>
      </g>

      {/* Optional spaced tagline beneath */}
      {showTagline && (
        <text
          x="191"
          y="134"
          textAnchor="middle"
          fill={taglineColor}
          fontFamily="DM Sans, sans-serif"
          fontSize="14"
          fontWeight="500"
          letterSpacing="0.22em"
          className={drawOnMount ? 'srato-tagline-enter' : ''}
        >
          WEBSITES, APPS, AI AND GROWTH
        </text>
      )}
    </svg>
  );
}
