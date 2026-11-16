'use client';

import { ReactNode, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type Direction = 'bottom' | 'top' | 'left' | 'right';

interface CurtainRevealProps {
  children: ReactNode;
  className?: string;
  direction?: Direction;
  duration?: number;
  delay?: number;
}

const INITIAL_CLIP: Record<Direction, string> = {
  top: 'inset(100% 0% 0% 0%)',    
  bottom: 'inset(0% 0% 100% 0%)',
  right: 'inset(0% 100% 0% 0%)', 
  left: 'inset(0% 0% 0% 100%)',   
};

export default function ImageReveal({
  children,
  className = '',
  direction = 'top',
  duration = 1.1,
  delay = 0,
}: CurtainRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = containerRef.current;
    const inner = innerRef.current;
    if (!el || !inner) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        delay,
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          once: true,
        },
      });
      tl.fromTo(
        el,
        { clipPath: INITIAL_CLIP[direction] },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration,
          ease: 'power3.inOut',
        },
        0
      );

      tl.fromTo(
        inner,
        { scale: 1.08 },
        {
          scale: 1,
          duration: duration * 1.15,
          ease: 'power2.out',
        },
        0
      );
    }, el);

    return () => ctx.revert();
  }, [direction, duration, delay]);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${className}`}
      style={{ clipPath: INITIAL_CLIP[direction] }}
    >
      <div ref={innerRef} className='h-full w-full will-change-transform'>
        {children}
      </div>
    </div>
  );
}
