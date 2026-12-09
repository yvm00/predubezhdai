'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { gsap } from 'gsap';
import { useSectionStore } from '@/src/store/useSectionStore';
import useBreakpoint from '@/src/hooks/useBreakpoint';
import { usePreloaderStore } from '@/src/store/usePreloaderStore';

gsap.registerPlugin(ScrollTrigger);

export default function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const setActiveSection = useSectionStore((state) => state.setActiveSection);
  const setCursorSection = useSectionStore((state) => state.setCursorSection);
  const setAppReady = usePreloaderStore((state) => state.setAppReady);
  const breakpoint = useBreakpoint();

  useLayoutEffect(() => {
    setActiveSection('hero');
    setCursorSection('hero');

    const headerTrigger = ScrollTrigger.create({
      trigger: heroRef.current,
      start: 'top center',
      end: 'bottom center',
      onToggle: (self) => self.isActive && setActiveSection('hero'),
    });

    const cursorTrigger = ScrollTrigger.create({
      trigger: heroRef.current,
      start: 'top top',
      end: '+=35%',
      onToggle: (self) => {
        if (self.isActive) {
          setCursorSection('hero');
        }
      },
      onLeave: () => setCursorSection('context'),
      onEnterBack: () => {
        setCursorSection('hero');
        setActiveSection('hero');
      },
    });

    return () => {
      headerTrigger.kill();
      cursorTrigger.kill();
    };
  }, [setActiveSection, setCursorSection]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || breakpoint === null) return;

    const onReady = () => setAppReady(true);

    video.src =
      breakpoint === 'desktop' || breakpoint === 'tablet'
        ? '/video/flower-desktop.webm'
        : '/video/flower-mobile.webm';

    video.addEventListener('canplay', onReady, { once: true });
    video.load();
    video.playbackRate = 0.6;
    video.play().catch(() => {});

    return () => video.removeEventListener('canplay', onReady);
  }, [breakpoint, setAppReady]);

  useEffect(() => {
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container || !video || breakpoint === null) return;

    const isDesktop = breakpoint === 'desktop' || breakpoint === 'tablet';

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const texture = new THREE.VideoTexture(video);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;

    const uniforms = {
      uTex: { value: texture },
      uRes: {
        value: new THREE.Vector2(container.clientWidth, container.clientHeight),
      },
      uVidRes: { value: new THREE.Vector2(1920, 1080) },
      uAlign: {
        value: new THREE.Vector2(isDesktop ? 0.6 : 0.5, isDesktop ? 0.4 : 0.5),
      },
      uMouse: { value: new THREE.Vector2(-9999, -9999) },
      uVel: { value: new THREE.Vector2(0, 0) },
      uRadius: { value: isDesktop ? 150 : 0 },
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform vec2 uRes;
        uniform vec2 uVidRes;
        uniform vec2 uAlign;
        uniform vec2 uMouse;
        uniform vec2 uVel;
        uniform float uRadius;
        varying vec2 vUv;

        void main() {
          vec2 pos = vec2(vUv.x, 1.0 - vUv.y) * uRes;
          float dist = distance(pos, uMouse);

          if (dist < uRadius && dist > 0.001) {
            float force = pow(1.0 - dist / uRadius, 2.0);
            vec2 cell = floor(pos / 6.0) * 6.0 + 3.0;
            vec2 dir = normalize(cell - uMouse);
            vec2 offset = dir * force * 40.0 + uVel * force * 1.5;
            pos = mix(pos, cell, smoothstep(0.0, 0.25, force)) - offset;
          }

          vec2 uv = pos / uRes;
          float cAspect = uRes.x / uRes.y;
          float vAspect = uVidRes.x / uVidRes.y;
          vec2 scale = vAspect > cAspect ? vec2(cAspect / vAspect, 1.0) : vec2(1.0, vAspect / cAspect);
          vec2 vidUv = (uv - uAlign) * scale + uAlign;
          vidUv.y = 1.0 - vidUv.y;

          if (vidUv.x < 0.0 || vidUv.x > 1.0 || vidUv.y < 0.0 || vidUv.y > 1.0) discard;
          gl_FragColor = texture2D(uTex, vidUv);
        }
      `,
    });

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(mesh);

    const onResize = () => {
      if (!container) return;
      renderer.setSize(container.clientWidth, container.clientHeight);
      uniforms.uRes.value.set(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const target = new THREE.Vector2(-9999, -9999);
    const current = new THREE.Vector2(-9999, -9999);

    const onMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      target.set(e.clientX - rect.left, e.clientY - rect.top);
      if (current.x < -1000) current.copy(target);
    };
    const onLeave = () => target.set(-9999, -9999);

    window.addEventListener('mousemove', onMove);
    container.addEventListener('mouseleave', onLeave);

    let frameId: number;
    const animate = () => {
      if (video.videoWidth)
        uniforms.uVidRes.value.set(video.videoWidth, video.videoHeight);

      if (target.x > -1000) {
        const dx = target.x - current.x;
        const dy = target.y - current.y;
        uniforms.uVel.value.set(
          uniforms.uVel.value.x * 0.82 + dx * 0.18,
          uniforms.uVel.value.y * 0.82 + dy * 0.18,
        );
        current.x += dx * 0.16;
        current.y += dy * 0.16;
        uniforms.uMouse.value.copy(current);
      } else {
        uniforms.uVel.value.multiplyScalar(0.85);
        uniforms.uMouse.value.set(-9999, -9999);
        current.set(-9999, -9999);
      }

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMove);
      container.removeEventListener('mouseleave', onLeave);
      renderer.dispose();
      material.dispose();
      texture.dispose();
      container.innerHTML = '';
    };
  }, [breakpoint]);

  return (
    <section
      id='hero'
      ref={heroRef}
      className='sticky top-0 z-0 h-dvh w-full overflow-hidden'
    >
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        className='pointer-events-none absolute h-px w-px opacity-0'
      />
      <div
        ref={containerRef}
        className='absolute inset-0 h-full w-full mix-blend-screen'
      />
    </section>
  );
}
