"use client";

import { motion, Variants } from "framer-motion";
import { Clock, TrendingUp, Shield } from "lucide-react";

const metrics = [
  {
    id: "speed",
    icon: Clock,
    label: "Triage Response Time",
    value: "< 2.4s",
    accent: "emerald" as const,
    description:
      "Down from an avg. 15-minute manual triage. Gemini 2.5 Flash processes the intake payload, cross-references PHIVOLCS seismic feeds, and returns a structured audit in a single inference pass.",
  },
  {
    id: "financial",
    icon: TrendingUp,
    label: "Est. Asset Optimization",
    value: "₱1.2B",
    accent: "blue" as const,
    description:
      "LGU vehicles, fuel, and human capital saved from deployment to false-positive or dead-end locations. Verified-only dispatch eliminates phantom rescue runs.",
  },
  {
    id: "accuracy",
    icon: Shield,
    label: "Hardware-Verified Trust",
    value: "100%",
    accent: "emerald" as const,
    description:
      "Zero-hallucination guarantee via the 25-byte LoRa/Mesh failsafe pipeline. Every report is hardware-anchored before it reaches the dashboard.",
  },
];

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

export default function MetricsGrid() {
  return (
    <section id="metrics" className="relative py-24 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-grid-pattern opacity-30" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-gradient-radial from-resibo-blue/5 via-transparent to-transparent rounded-full blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-mono text-text-muted uppercase tracking-wider mb-6">
            Measurable Impact
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
            <span className="text-gradient-hero">Engineered for</span>{" "}
            <span className="text-gradient-emerald">Macro-Economic Resilience.</span>
          </h2>
        </motion.div>

        {/* Metrics Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {metrics.map((metric) => {
            const Icon = metric.icon;
            const isEmerald = metric.accent === "emerald";
            const accentLineClass = isEmerald
              ? "bg-gradient-to-r from-transparent via-resibo-emerald/30 to-transparent"
              : "bg-gradient-to-r from-transparent via-resibo-blue/30 to-transparent";

            return (
              <motion.div
                key={metric.id}
                variants={cardVariants}
                className={`group relative liquid-glass p-8 hover:scale-[1.01] transition-all duration-300 ${
                  isEmerald 
                    ? "hover:shadow-[0_12px_40px_rgba(52,211,153,0.05)] hover:border-resibo-emerald/20" 
                    : "hover:shadow-[0_12px_40px_rgba(59,130,246,0.05)] hover:border-resibo-blue/20"
                }`}
              >
                {/* Floating liquid blobs inside card for depth */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20 group-hover:opacity-40 transition-opacity duration-300">
                  <div className={`liquid-blob w-32 h-32 -top-12 -left-12 ${isEmerald ? "bg-resibo-emerald/20" : "bg-resibo-blue/20"}`} />
                  <div className={`liquid-blob w-24 h-24 -bottom-8 -right-8 ${isEmerald ? "bg-resibo-blue/15" : "bg-resibo-cyan/15"}`} style={{ animationDelay: '-5s' }} />
                </div>

                {/* Accent top border */}
                <div
                  className={`absolute top-0 left-6 right-6 h-px ${accentLineClass}`}
                />

                {/* Icon + Label */}
                <div className="relative z-10 flex items-center gap-2 mb-6">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      isEmerald
                        ? "bg-resibo-emerald/10 border border-resibo-emerald/20"
                        : "bg-resibo-blue/10 border border-resibo-blue/20"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 ${
                        isEmerald ? "text-resibo-emerald" : "text-resibo-blue"
                      }`}
                    />
                  </div>
                  <span className="text-xs font-mono text-text-muted uppercase tracking-wider">
                    {metric.label}
                  </span>
                </div>

                {/* Big Number */}
                <div className="relative z-10 mb-6">
                  <span
                    className={`text-5xl sm:text-6xl font-bold font-[family-name:var(--font-jetbrains)] tracking-tight ${
                      isEmerald ? "text-gradient-emerald" : "text-gradient-blue"
                    }`}
                  >
                    {metric.value}
                  </span>
                </div>

                {/* Description */}
                <p className="relative z-10 text-sm text-text-secondary leading-relaxed">
                  {metric.description}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
