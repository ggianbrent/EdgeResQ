"use client";

import { motion } from "framer-motion";
import { ArrowDown, ArrowUp } from "lucide-react";

export default function HeroSection() {
  return (
    <section id="hero" className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-grid-pattern opacity-40" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[600px] bg-gradient-radial from-resibo-emerald/6 via-transparent to-transparent rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[400px] bg-gradient-radial from-resibo-blue/5 via-transparent to-transparent rounded-full blur-3xl" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-medium text-text-secondary mb-8"
        >
          <svg className="w-3 h-3 text-resibo-emerald" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
          Data Fusion Engine for LGU Disaster Response
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.08] mb-8"
        >
          <span className="text-gradient-hero">Zero Infrastructure.</span>
          <br />
          <span className="text-gradient-hero">Zero False Positives.</span>
          <br />
          <span className="text-gradient-emerald">Total Response Visibility.</span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg sm:text-xl text-text-secondary max-w-2xl mx-auto mb-12 leading-relaxed"
        >
          EdgeResQ is a software-defined disaster response engine that turns unverified citizen reports 
          into hardware-anchored, AI-audited rescue dispatches — in under 3 seconds.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <a
            href="#phone-console"
            className="group flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-resibo-emerald to-resibo-blue text-white font-semibold text-sm shadow-lg shadow-resibo-emerald/20 hover:shadow-resibo-emerald/30 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
          >
            Try the Simulator
            <ArrowUp className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
          </a>
          <a
            href="#problem"
            className="flex items-center gap-2 px-8 py-3.5 rounded-xl glass text-text-secondary text-sm font-medium hover:text-text-primary hover:border-border-medium transition-all duration-200"
          >
            Learn More
          </a>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="mt-20"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowDown className="w-5 h-5 text-text-muted mx-auto" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
