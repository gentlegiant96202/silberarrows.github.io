"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type HeroCarouselImage = {
  src: string;
  alt: string;
  /** Optional CSS object-position value (e.g. "66% center"). Defaults to "center". */
  objectPosition?: string;
};

type HeroCarouselProps = {
  images: HeroCarouselImage[];
  /** Time each slide remains fully visible, in ms. Default 4000. */
  intervalMs?: number;
  /** Cross-fade duration in ms. Default 1000. */
  transitionMs?: number;
  /** `sizes` attribute forwarded to next/image. Default suits a half-width frame. */
  sizes?: string;
  /**
   * next/image quality; must be listed in `images.qualities` in next.config.ts.
   */
  quality?: number;
  /** Slow cinematic zoom on the active slide (disabled for reduced motion). */
  kenBurns?: boolean;
  /** Pause automatic rotation when pointer hovers the frame. Default true. */
  pauseOnHover?: boolean;
  className?: string;
};

// Minimum horizontal travel in pixels for a touch to count as a swipe.
// Tuned so a fingertip flick reliably triggers but vertical scroll doesn't.
const SWIPE_THRESHOLD = 40;

export function HeroCarousel({
  images,
  intervalMs = 4000,
  transitionMs = 1000,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  quality,
  kenBurns = false,
  pauseOnHover = true,
  className,
}: HeroCarouselProps) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  // Only mount slide 0 on initial paint so mobile LCP has zero bandwidth
  // contention; warm up the next slide (1 ahead) after initial paint.
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set([0]));
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  // Keep the active slide and the single upcoming slide preloaded (deferred
  // briefly on slide 0 so initial paint / LCP finishes uncontested).
  useEffect(() => {
    if (images.length <= 1) return;
    const len = images.length;
    const targets = [active, (active + 1) % len];
    const warm = () => {
      setLoaded((prev) => {
        if (targets.every((idx) => prev.has(idx))) return prev;
        const next = new Set(prev);
        for (const idx of targets) next.add(idx);
        return next;
      });
    };
    if (active === 0) {
      const id = window.setTimeout(warm, 800);
      return () => window.clearTimeout(id);
    }
    warm();
  }, [active, images.length]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Auto-rotate. `active` is in deps so manual swipes reset the timer and the
  // visitor gets a full interval on the slide they swiped to.
  useEffect(() => {
    if (images.length < 2 || reducedMotion || paused) return;
    const id = window.setInterval(() => {
      setActive((i) => (i + 1) % images.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [images.length, intervalMs, reducedMotion, paused, active]);

  function goNext() {
    setActive((i) => (i + 1) % images.length);
  }
  function goPrev() {
    setActive((i) => (i - 1 + images.length) % images.length);
  }

  function onTouchStart(e: React.TouchEvent) {
    const t = e.touches[0];
    touchStartXRef.current = t.clientX;
    touchStartYRef.current = t.clientY;
  }

  function onTouchEnd(e: React.TouchEvent) {
    const startX = touchStartXRef.current;
    const startY = touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    if (startX === null || startY === null) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - startX;
    const dy = t.clientY - startY;
    if (Math.abs(dx) < SWIPE_THRESHOLD) return;
    // Treat as swipe only if motion is predominantly horizontal, so a vertical
    // page scroll that began in the carousel doesn't trip a slide change.
    if (Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) goNext();
    else goPrev();
  }

  const zoom = kenBurns && !reducedMotion;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="SilberArrows Al Quoz facility"
      className={cn("absolute inset-0 touch-pan-y select-none", className)}
      onMouseEnter={pauseOnHover ? () => setPaused(true) : undefined}
      onMouseLeave={pauseOnHover ? () => setPaused(false) : undefined}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {images.map((img, i) => {
        const isActive = i === active;
        return (
          <div
            key={img.src}
            aria-hidden={!isActive}
            className={cn(
              "absolute inset-0 ease-out",
              isActive ? "opacity-100" : "opacity-0",
              isActive && zoom && "anim-kenburns"
            )}
            style={{
              transitionProperty: "opacity",
              transitionDuration: `${transitionMs}ms`,
            }}
          >
            {loaded.has(i) && (
              <Image
                src={img.src}
                alt={img.alt}
                fill
                priority={i === 0}
                fetchPriority={i === 0 ? "high" : "auto"}
                loading={i === 0 ? "eager" : "lazy"}
                sizes={sizes}
                quality={quality}
                className="object-cover"
                style={
                  img.objectPosition
                    ? { objectPosition: img.objectPosition }
                    : undefined
                }
                draggable={false}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
