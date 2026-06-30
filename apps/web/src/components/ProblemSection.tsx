"use client";

import { motion, Variants } from "framer-motion";
import { AlertTriangle, WifiOff, Ghost } from "lucide-react";

const painPoints = [
  {
    icon: AlertTriangle,
    label: "Blind Triage",
    accent: "amber",
    stat: "73%",
    statLabel: "of initial reports unverified",
    description:
      "LGU dispatchers rely on phone calls, group chats, and social media posts. During Typhoon Odette, 73% of initial reports were unverified or duplicated — clogging the pipeline when seconds matter.",
  },
  {
    icon: WifiOff,
    label: "Zero Connectivity Fallback",
    accent: "red",
    stat: "0",
    statLabel: "backup systems in place",
    description:
      "When cell towers fall — and they always fall — the entire reporting pipeline collapses. No mesh relay, no offline queue, no backup. Citizens are left shouting into the void.",
  },
  {
    icon: Ghost,
    label: "Phantom Deployments",
    accent: "amber",
    stat: "₱1.2B",
    statLabel: "wasted annually",
    description:
      "Taxpayer-funded rescue assets deployed to false-positive locations because there is no hardware-verified trust layer. Rescue boats sent to dry ground. Medics dispatched to empty lots.",
  },
];

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

export default function ProblemSection() {
  return (
    <section id="problem" className="relative py-28 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-grid-pattern opacity-20" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/6 to-transparent" />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mb-16"
        >
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-[0.2em] text-red-400/80 bg-red-500/8 border border-red-500/15 mb-6">
            The Problem
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1] mb-6">
            <span className="text-text-primary">Every 15 Minutes, a Life Waits on a Phone Call</span>{" "}
            <span className="text-text-muted">That May Never Come.</span>
          </h2>
          <p className="text-lg text-text-secondary leading-relaxed">
            Philippine LGUs manage disaster response with radios, Facebook Messenger, and gut instinct. 
            The result is preventable loss at every level — lives, resources, and public trust.
          </p>
        </motion.div>

        {/* Pain Point Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {painPoints.map((point) => {
            const Icon = point.icon;
            const isRed = point.accent === "red";
            return (
              <motion.div
                key={point.label}
                variants={cardVariants}
                className={`group relative liquid-glass p-8 hover:scale-[1.01] transition-all duration-300 ${
                  isRed 
                    ? "hover:shadow-[0_12px_40px_rgba(239,68,68,0.05)] hover:border-red-500/20" 
                    : "hover:shadow-[0_12px_40px_rgba(245,158,11,0.05)] hover:border-amber-500/20"
                }`}
              >
                {/* Floating liquid blobs inside card for depth */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20 group-hover:opacity-40 transition-opacity duration-300">
                  <div className={`liquid-blob w-32 h-32 -top-12 -left-12 ${isRed ? "bg-red-500/20" : "bg-amber-500/20"}`} />
                  <div className={`liquid-blob w-24 h-24 -bottom-8 -right-8 ${isRed ? "bg-red-600/10" : "bg-amber-600/10"}`} style={{ animationDelay: '-4s' }} />
                </div>

                {/* Accent top border */}
                <div
                  className={`absolute top-0 left-6 right-6 h-px ${
                    isRed
                      ? "bg-gradient-to-r from-transparent via-red-500/30 to-transparent"
                      : "bg-gradient-to-r from-transparent via-amber-500/30 to-transparent"
                  }`}
                />

                {/* Icon */}
                <div
                  className={`relative z-10 w-10 h-10 rounded-xl flex items-center justify-center mb-5 ${
                    isRed
                      ? "bg-red-500/10 border border-red-500/20"
                      : "bg-amber-500/10 border border-amber-500/20"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${isRed ? "text-red-400" : "text-amber-400"}`}
                  />
                </div>

                {/* Stat */}
                <div className="relative z-10 mb-4">
                  <span
                    className={`text-3xl font-bold font-[family-name:var(--font-jetbrains)] ${
                      isRed ? "text-red-400" : "text-amber-400"
                    }`}
                  >
                    {point.stat}
                  </span>
                  <span className="block text-xs text-text-muted font-mono mt-1">
                    {point.statLabel}
                  </span>
                </div>

                {/* Label */}
                <h3 className="relative z-10 text-base font-semibold text-text-primary mb-3">{point.label}</h3>

                {/* Description */}
                <p className="relative z-10 text-sm text-text-secondary leading-relaxed">{point.description}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
