'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';

const ROTATE_INTERVAL_MS = 5000;
const DEFAULT_HERO_IMAGE = '/alsaffar.png';

type HeroSlide = { src: string; alt: string };

function subscribeToReducedMotion(onStoreChange: () => void) {
  if (typeof window === 'undefined') return () => {};

  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  mediaQuery.addEventListener('change', onStoreChange);

  return () => mediaQuery.removeEventListener('change', onStoreChange);
}

function getReducedMotionSnapshot() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function HeroImageRotator() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loaded, setLoaded] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  useEffect(() => {
    let active = true;
    fetch('/api/banners?placement=home_hero')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data?.banners)) {
          const fromErp: HeroSlide[] = data.banners
            .filter((b: { image?: string | null }) => !!b.image)
            .map((b: { image: string; title?: { en?: string | null; ar?: string | null } }) => ({
              src: b.image,
              alt: (b.title?.en || b.title?.ar || 'Hero image').trim(),
            }));
          setSlides(fromErp);
          setIndex(0);
        }
      })
      .catch(() => {
        // Do not fall back to hardcoded stock images.
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const showNextImage = () => {
    if (slides.length <= 1) return;
    setIndex((i) => (i + 1) % slides.length);
  };

  useEffect(() => {
    if (paused || reducedMotion || slides.length <= 1) return;
    const id = setInterval(
      () => setIndex((i) => (i + 1) % slides.length),
      ROTATE_INTERVAL_MS
    );
    return () => clearInterval(id);
  }, [paused, reducedMotion, slides.length]);

  if (slides.length === 0) {
    return (
      <div
        aria-busy={!loaded}
        className={`relative flex items-center justify-center w-full max-w-md aspect-[7/8] rounded-3xl overflow-hidden shadow-2xl shadow-orange-100 z-10 bg-gradient-to-br from-slate-100 to-orange-50 ${
          !loaded ? 'animate-pulse' : ''
        }`}
      >
        {loaded && (
          <Image
            src={DEFAULT_HERO_IMAGE}
            alt="Alsaffar Manpower Recruitment"
            width={240}
            height={240}
            className="object-contain p-8 opacity-90"
            priority
          />
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      aria-label="Show next hero image"
      className="relative block w-full max-w-md aspect-[7/8] rounded-3xl overflow-hidden shadow-2xl shadow-orange-100 z-10 cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-orange/40"
      onClick={showNextImage}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((img, i) => {
        const active = i === index;
        const unoptimized = !img.src.includes('images.unsplash.com');
        return (
          <div
            key={`${img.src}-${i}`}
            aria-hidden={!active}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              active ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <Image
              src={img.src}
              alt={img.alt}
              fill
              sizes="(min-width: 1024px) 28rem, 100vw"
              priority={i === 0}
              unoptimized={unoptimized}
              className={`object-cover ${active && !reducedMotion ? 'animate-kenburns' : ''}`}
              style={{
                objectPosition: 'center center',
              }}
            />
          </div>
        );
      })}
    </button>
  );
}
