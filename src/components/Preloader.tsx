'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { usePreloaderStore } from '../store/usePreloaderStore';

const CIRCUMFERENCE = 2 * Math.PI * 10;

export default function Preloader() {
  const containerRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<SVGCircleElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  const isAppReady = usePreloaderStore((state) => state.isAppReady);
  const setAppReady = usePreloaderStore((state) => state.setAppReady);
  const [isUnmounted, setIsUnmounted] = useState(false);

  const progress = useRef({ value: 0 });

  const updateUI = () => {
    const val = Math.round(progress.current.value);
    if (counterRef.current)
      counterRef.current.textContent = String(val).padStart(3, '0');
    if (circleRef.current) {
      circleRef.current.style.strokeDashoffset = `${-(CIRCUMFERENCE - (val / 100) * CIRCUMFERENCE)}`;
    }
  };

  useEffect(() => {
    document.documentElement.style.overflowY = 'hidden';

    if (!isAppReady) {
      gsap.to(progress.current, {
        value: 80,
        duration: 1.3,
        ease: 'power2.out',
        onUpdate: updateUI,
      });

      const timer = setTimeout(() => setAppReady(true), 2800);
      return () => clearTimeout(timer);
    }

    gsap.killTweensOf(progress.current);

    const tl = gsap.timeline({
      onComplete: () => {
        document.documentElement.style.overflowY = '';
        setIsUnmounted(true);
      },
    });

    tl.to(progress.current, {
      value: 100,
      duration: 0.4,
      ease: 'power2.inOut',
      onUpdate: updateUI,
    })
      .to(counterRef.current, {
        opacity: 0,
        y: -4,
        duration: 0.2,
        ease: 'power2.in',
      })
      .to(
        containerRef.current,
        { opacity: 0, duration: 0.6, ease: 'power2.inOut' },
        '-=0.05',
      );

    return () => {
      tl.kill();
      document.documentElement.style.overflowY = '';
    };
  }, [isAppReady, setAppReady]);

  if (isUnmounted) return null;

  return (
    <div
      ref={containerRef}
      className='fixed top-0 left-0 z-[10000] flex h-dvh w-screen flex-col items-center justify-center bg-black text-white select-none'
    >
      <div className='relative flex items-center justify-center'>
        <svg width='28' height='28' viewBox='0 0 28 28' className='-rotate-90'>
          <circle
            cx='14'
            cy='14'
            r='10'
            fill='none'
            stroke='rgba(255, 255, 255, 0.15)'
            strokeWidth='1'
          />
          <circle
            ref={circleRef}
            cx='14'
            cy='14'
            r='10'
            fill='none'
            stroke='#ffffff'
            strokeWidth='1'
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={-CIRCUMFERENCE}
          />
        </svg>
        <span className='absolute h-[4px] w-[4px] rounded-full bg-white' />
      </div>

      <span
        ref={counterRef}
        className='mt-3 font-mono text-[11px] tracking-[0.2em] text-white/60'
      >
        000
      </span>
    </div>
  );
}
