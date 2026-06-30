"use client";

import {
  Sparkles,
  Flame,
  Rabbit,
  Globe,
  Map,
  Users,
  Activity,
  Smartphone,
} from "lucide-react";

const techItems = [
  { name: "Google Gemini 2.5 Flash", icon: Sparkles },
  { name: "Hono", icon: Globe },
  { name: "Bun", icon: Rabbit },
  { name: "Next.js", icon: Globe },
  { name: "Mapbox GL JS", icon: Map },
  { name: "Firebase", icon: Flame },
  { name: "Meta Data For Good", icon: Users },
  { name: "PHIVOLCS", icon: Activity },
  { name: "Android OS", icon: Smartphone },
];

export default function TrustStrip() {
  // Duplicate for seamless loop
  const items = [...techItems, ...techItems];

  return (
    <section
      id="tech-stack"
      className="relative py-12 border-y border-border-subtle overflow-hidden"
    >
      {/* Subtle gradient top/bottom borders */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Section Label */}
      <div className="text-center mb-8">
        <span className="text-[10px] font-mono text-text-muted uppercase tracking-[0.2em]">
          Powered by
        </span>
      </div>

      {/* Marquee Container */}
      <div className="marquee-mask">
        <div className="flex animate-marquee w-max">
          {items.map((item, i) => {
            const Icon = item.icon;
            return (
              <div
                key={`${item.name}-${i}`}
                className="flex items-center gap-3 px-8 group cursor-default"
              >
                <Icon
                  className="w-5 h-5 text-white/20 grayscale group-hover:text-white/70 group-hover:grayscale-0 transition-all duration-300"
                />
                <span className="text-sm font-medium text-white/20 group-hover:text-white/70 transition-all duration-300 whitespace-nowrap">
                  {item.name}
                </span>

                {/* Separator dot */}
                <span className="w-1 h-1 rounded-full bg-white/10 ml-5" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
