"use client";

import { motion, Variants } from "framer-motion";
import { Shield, Radio, Building2 } from "lucide-react";

const differentiators = [
  {
    icon: Shield,
    label: "AI-Verified Trust",
    description:
      "Every report passes through Gemini 2.5 Flash, cross-referenced with PHIVOLCS seismic feeds, PAGASA weather data, and Meta Data for Good population layers. No report reaches the dashboard unless it's hardware-anchored.",
    highlights: ["Gemini 2.5 Flash", "PHIVOLCS", "PAGASA", "Hardware-Anchored"],
  },
  {
    icon: Radio,
    label: "Mesh-Resilient Pipeline",
    description:
      "25-byte LoRa packets failover when cell towers die. Reports queue offline on the device, sync on reconnect, and relay through mesh networks — all without deploying new hardware infrastructure.",
    highlights: ["25-byte LoRa", "Offline Queue", "Mesh Relay", "Zero Hardware"],
  },
  {
    icon: Building2,
    label: "LGU-Native Design",
    description:
      "Built around real Philippine LGU workflows: barangay-level triage, BDRRMC compliance, and municipal resource dispatch. Not a Silicon Valley SaaS retrofit — designed from the ground up for Filipino responders.",
    highlights: ["Barangay Triage", "BDRRMC", "Municipal Dispatch", "Filipino-First"],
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

export default function WhySection() {
  return (
    <section id="why" className="relative py-28 overflow-hidden">
      {/* Background */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/6 to-transparent" />
      <div className="absolute bottom-1/3 right-0 w-[500px] h-[500px] bg-gradient-radial from-resibo-emerald/4 via-transparent to-transparent rounded-full blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mb-16"
        >
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-[0.2em] text-resibo-emerald/80 bg-resibo-emerald/8 border border-resibo-emerald/15 mb-6">
            Why EdgeResQ
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1] mb-6">
            <span className="text-text-primary">Software-Defined Disaster Response.</span>{" "}
            <br />
            <span className="text-gradient-emerald">No Towers. No Hardware. No Hallucinations.</span>
          </h2>
          <p className="text-lg text-text-secondary leading-relaxed">
            EdgeResQ replaces fragile infrastructure with intelligent software. Every layer — from intake to dispatch — is designed 
            to be resilient, explainable, and verifiable.
          </p>
        </motion.div>

        {/* Differentiator Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {differentiators.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.label}
                variants={cardVariants}
                className="group relative liquid-glass p-8 hover:scale-[1.01] hover:shadow-[0_12px_40px_rgba(52,211,153,0.05)] hover:border-resibo-emerald/20 transition-all duration-300"
              >
                {/* Floating liquid blobs inside card for depth */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20 group-hover:opacity-40 transition-opacity duration-300">
                  <div className="liquid-blob w-32 h-32 -top-12 -left-12 bg-resibo-emerald/20" />
                  <div className="liquid-blob w-24 h-24 -bottom-8 -right-8 bg-resibo-blue/15" style={{ animationDelay: '-6s' }} />
                </div>

                {/* Emerald accent top */}
                <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-resibo-emerald/30 to-transparent" />

                {/* Icon */}
                <div className="relative z-10 w-10 h-10 rounded-xl bg-resibo-emerald/10 border border-resibo-emerald/20 flex items-center justify-center mb-5">
                  <Icon className="w-5 h-5 text-resibo-emerald" />
                </div>

                {/* Label */}
                <h3 className="relative z-10 text-base font-semibold text-text-primary mb-3">{item.label}</h3>

                {/* Description */}
                <p className="relative z-10 text-sm text-text-secondary leading-relaxed mb-5">{item.description}</p>

                {/* Highlight Tags */}
                <div className="relative z-10 flex flex-wrap gap-1.5">
                  {item.highlights.map((h) => (
                    <span
                      key={h}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-resibo-emerald/8 text-resibo-emerald/70 border border-resibo-emerald/10"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
