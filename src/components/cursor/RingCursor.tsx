'use client';

import { useEffect, useRef } from 'react';

export default function RingCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resize();
    window.addEventListener('resize', resize);

    let mouseX = 0;
    let mouseY = 0;

    let cursorX = 0;
    let cursorY = 0;

    let isInitialized = false;
    let isCursorInitialized = false;

    const EASE = 0.16;

    const move = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!isCursorInitialized) {
        cursorX = mouseX;
        cursorY = mouseY;

        isCursorInitialized = true;
        isInitialized = true;
      }
    };

    const leave = () => {
      isInitialized = false;
      isCursorInitialized = false;
    };

    window.addEventListener('mousemove', move);
    document.documentElement.addEventListener('mouseleave', leave);

    let frame: number;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (isInitialized) {
        cursorX += (mouseX - cursorX) * EASE;
        cursorY += (mouseY - cursorY) * EASE;

        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cursorX, cursorY, 10, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cursorX, cursorY, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      frame = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('mousemove', move);
      document.documentElement.removeEventListener('mouseleave', leave);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className='fixed inset-0 z-[9999] pointer-events-none'
    />
  );
}
