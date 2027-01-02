'use client';

import React, {useEffect, useRef, useState} from 'react';
import {Gem} from 'lucide-react';
import {SratoLogo} from './SratoLogo';

export interface RareAchievementToastProps {
  onComplete: () => void;
  title?: string;
  points?: string;
  followUp?: string;
}

type ToastPhase = 'enter' | 'expand' | 'swap' | 'collapse' | 'logo' | 'exit';

export function RareAchievementToast({
  onComplete,
  title = 'You Found the Incursion',
  points = '100G',
  followUp = 'Meet Dr.DOOM After the Incursion',
}: RareAchievementToastProps) {
  const [phase, setPhase] = useState<ToastPhase>('enter');
  const timersRef = useRef<number[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const finishedRef = useRef(false);

  const clearAll = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const stopAudio = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audioRef.current = null;
    }
  };

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Play the uploaded Xbox rare achievement audio
    try {
      const audio = new Audio('/audio/rare-achievement.mp3');
      audio.volume = 0.85;
      audioRef.current = audio;
      audio.play().catch(() => {
        // Ignore browser autoplay restrictions silently
      });
    } catch {
      // Ignore audio errors silently
    }

    if (prefersReduced) {
      setPhase('expand');
      timersRef.current.push(
        window.setTimeout(() => setPhase('swap'), 3200),
        window.setTimeout(() => setPhase('logo'), 6800),
        window.setTimeout(() => {
          if (!finishedRef.current) {
            finishedRef.current = true;
            stopAudio();
            onComplete();
          }
        }, 9000),
      );
      return () => {
        clearAll();
        stopAudio();
      };
    }

    // Synced to the ~10s uploaded Xbox rare achievement audio:
    // 0.00s enter (diamond badge pop)
    // 0.35s expand (show "Rare achievement unlocked / 100G · You Found the Incursion")
    // 3.60s swap   (text swipes UP -> "Meet Dr. DOOM after the incursion")
    // 7.10s collapse (pill collapses cleanly back into circle)
    // 7.55s logo   (diamond swaps out -> animated S-path finish flag logo appears)
    // 9.45s exit   (fade out smoothly)
    // 10.1s done
    timersRef.current.push(
      window.setTimeout(() => setPhase('expand'), 350),
      window.setTimeout(() => setPhase('swap'), 3600),
      window.setTimeout(() => setPhase('collapse'), 7100),
      window.setTimeout(() => setPhase('logo'), 7550),
      window.setTimeout(() => setPhase('exit'), 9450),
      window.setTimeout(() => {
        if (!finishedRef.current) {
          finishedRef.current = true;
          stopAudio();
          onComplete();
        }
      }, 10100),
    );

    return () => {
      clearAll();
      stopAudio();
    };
  }, [onComplete]);

  const handleDismiss = () => {
    if (finishedRef.current) return;
    clearAll();
    setPhase('exit');
    timersRef.current.push(
      window.setTimeout(() => {
        if (!finishedRef.current) {
          finishedRef.current = true;
          stopAudio();
          onComplete();
        }
      }, 420),
    );
  };

  const isExpanded = phase === 'expand' || phase === 'swap';
  const isSwapped = phase === 'swap';
  const showLogo = phase === 'logo' || phase === 'exit';
  const isExiting = phase === 'exit';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[120] pointer-events-none px-4"
    >
      <button
        type="button"
        onClick={handleDismiss}
        aria-label={`Rare achievement unlocked: ${title}. ${followUp}. Click to dismiss.`}
        className={`rare-ach-pill pointer-events-auto relative flex items-center overflow-hidden rounded-full bg-[#0E1324]/95 border border-[#10B981]/50 shadow-[0_14px_40px_rgba(2,6,23,0.45)] cursor-pointer text-left ${
          isExpanded ? 'is-expanded' : ''
        } ${showLogo ? 'is-logo' : ''} ${isExiting ? 'is-exiting' : ''}`}
      >
        {/* Subtle shimmer sweep */}
        <span aria-hidden="true" className="rare-ach-shimmer" />

        {/* Circular icon badge: Diamond -> animated Sratome S-path logo */}
        <span
          className={`rare-ach-badge relative z-10 flex items-center justify-center w-14 h-14 shrink-0 rounded-full overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] ${
            showLogo ? 'bg-[#0E1324] border border-[#F4B938]/60' : 'bg-[#10B981] text-[#0E1324]'
          }`}
        >
          <span
            aria-hidden="true"
            className={`rare-ach-icon-diamond absolute inset-0 flex items-center justify-center ${
              showLogo ? 'is-hidden' : ''
            }`}
          >
            <Gem className="w-6 h-6" strokeWidth={2} />
          </span>

          <span
            aria-hidden="true"
            className={`rare-ach-icon-s absolute inset-0 flex items-center justify-center ${
              showLogo ? 'is-shown' : ''
            }`}
          >
            <SratoLogo
              variant="symbol"
              tone="dark"
              drawOnMount={showLogo}
              waveFlag
              className="w-8 h-9"
            />
          </span>
        </span>

        {/* Expanding swipe-up text slot */}
        <span className="rare-ach-text relative z-10 block h-11 overflow-hidden whitespace-nowrap pr-6 pl-4">
          {/* First slide: Rare achievement unlocked */}
          <span
            className={`rare-ach-slide flex flex-col justify-center h-11 ${
              isSwapped ? 'is-swiped-up' : ''
            }`}
          >
            <span className="font-display text-[12px] font-medium text-[#34D399] leading-tight">
              Rare achievement unlocked
            </span>
            <span className="text-[14.5px] font-medium text-white leading-snug mt-0.5 tabular-nums">
              {points} · {title}
            </span>
          </span>

          {/* Second slide: Meet Dr. DOOM after the incursion */}
          <span
            className={`rare-ach-slide rare-ach-slide-next flex flex-col justify-center h-11 ${
              isSwapped ? 'is-in' : ''
            }`}
          >
            <span className="font-display text-[14px] font-medium text-white leading-snug">
              {followUp}
            </span>
          </span>
        </span>
      </button>
    </div>
  );
}
