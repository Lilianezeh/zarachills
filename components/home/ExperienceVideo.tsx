"use client";

import { useEffect, useRef } from "react";

/**
 * Background video for "The Zarachills Experience". Same attributes as the old site
 * (autoplay, loop, muted, playsInline, poster). The effect forces muted + play() because
 * React does not put the `muted` attribute into server HTML and browsers then block autoplay.
 */
export default function ExperienceVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    video.play().catch(() => {
      /* autoplay blocked (data saver / low power): the poster stays visible */
    });
  }, []);

  return (
    <video
      ref={ref}
      autoPlay
      muted
      loop
      playsInline
      className="w-full h-full object-cover"
      poster="/images/hero.webp"
    >
      <source src="/videos/experience.mp4" type="video/mp4" />
    </video>
  );
}
