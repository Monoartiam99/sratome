'use client';

import React, {useCallback, useEffect, useRef, useState} from 'react';
import {SratoLogo} from './SratoLogo';

interface BrandPreloaderProps {
  onComplete?: () => void;
}

/**
 * Full-screen kinetic preloader powered by our exact hand-coded animated SratoLogo SVG.
 * Draws the S-path upward, plants & waves the crimson flag, stamps in RATO [me],
 * fills the tri-color progress bar, and lifts smoothly offscreen (~2.1s, skippable via click/Esc).
 */
export function BrandPreloader({onComplete}: BrandPreloaderProps) {
  const [phase, setPhase] = useState<'loading' | 'exiting' | 'done'>('loading');
  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const startExit = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearTimers();
    setPhase('exiting');
    const doneId = window.setTimeout(() => {
      setPhase('done');
      onComplete?.();
    }, 420);
    timersRef.current.push(doneId);
  }, [clearTimers, onComplete]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      finishedRef.current = true;
      setPhase('done');
      onComplete?.();
      return;
    }

    const exitTimer = window.setTimeout(() => {
      startExit();
    }, 1850);
    timersRef.current.push(exitTimer);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        startExit();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimers();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [clearTimers, onComplete, startExit]);

  if (phase === 'done') {
    return null;
  }

  const handleSkip = () => {
    if (phase === 'loading') {
      startExit();
    }
  };

  return (
    <div
      role="status"
      aria-label="Loading Sratome"
      onClick={handleSkip}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#FEF4E4] cursor-pointer overflow-hidden ${
        phase === 'exiting' ? 'loader-exit pointer-events-none' : ''
      }`}
    >
      {/* Same exact hand-coded animated SratoLogo */}
      <div className="relative z-10 flex flex-col items-center px-6">
        <SratoLogo
          variant="full"
          tone="light"
          showTagline
          drawOnMount
          waveFlag
          className="w-[min(88vw,460px)] h-auto"
        />

        {/* Quiet single-accent loading bar */}
        <div className="mt-8 w-[240px] sm:w-[280px] h-[2px] bg-[#0E1324]/10 overflow-hidden rounded-full">
          <div className="loader-bar-fill w-full h-full bg-[#D9232E]" />
        </div>
      </div>

      {/* Bottom brand hairline */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-1 bg-[#D9232E]"
      />
    </div>
  );
}
