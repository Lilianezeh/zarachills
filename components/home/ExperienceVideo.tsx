"use client";

import { useEffect, useRef, useState } from "react";
import { getImageProps } from "next/image";

// A resized copy of the old poster (the original is a 1 MB lossless image).
const poster = getImageProps({ src: "/images/hero.webp", alt: "", width: 828, height: 552, quality: 60 }).props.src;

/**
 * Background video for "The Zarachills Experience": muted, looping, inline, as on the old site.
 * It is below the fold, so nothing (not the 3 MB video, not the poster) is fetched until it is
 * about to scroll into view. Visitors who ask for reduced motion see the poster only.
 */
export default function ExperienceVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!near || !video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // React does not put `muted` into server HTML, and browsers block unmuted autoplay.
    video.muted = true;
    video.load();
    video.play().catch(() => {
      /* autoplay blocked (data saver / low power): the poster stays visible */
    });
  }, [near]);

  return (
    <video
      ref={ref}
      width={1280}
      height={720}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      className="w-full h-full object-cover"
      poster={near ? poster : undefined}
    >
      {near && <source src="/videos/experience.mp4" type="video/mp4" />}
    </video>
  );
}
