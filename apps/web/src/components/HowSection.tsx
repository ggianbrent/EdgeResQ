"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { Smartphone, Shield, Cpu, Radio, AlertTriangle } from "lucide-react";

type LayerColor = "red" | "amber" | "emerald" | "neutral";

const engineLayers = [
  {
    id: "telemetry",
    title: "Device Telemetry",
    subtitle: "Smartphone Edge Diagnostics",
    description: "Smartphone sensors detect possible structural tremors while filtering false triggers.",
    icon: Smartphone,
    color: "red" as LayerColor,
    borderColor: "border-red-500/30",
    glowColor: "shadow-red-500/20",
    textColor: "text-red-400",
    bgGradient: "from-red-500/10 to-transparent",
    evidence: "Gyroscope & accelerometer log cross-reference",
  },
  {
    id: "verification",
    title: "Authoritative Data Verification",
    subtitle: "Trusted Feeds Validation",
    description: "Reports are validated using trusted sources including PHIVOLCS, NASA FIRMS, historical hazard datasets, and population density maps.",
    icon: Shield,
    color: "amber" as LayerColor,
    borderColor: "border-amber-400/30",
    glowColor: "shadow-amber-400/20",
    textColor: "text-amber-300",
    bgGradient: "from-amber-400/10 to-transparent",
    evidence: "PHIVOLCS Seismic / PAGASA Saturation API check",
  },
  {
    id: "reporting",
    title: "AI-Assisted Citizen Reporting",
    subtitle: "Gemini Structured Triage",
    description: "Citizens submit reports through a simple three-step workflow. Google Gemini structures reports, detects duplicates, and assists emergency triage.",
    icon: Cpu,
    color: "emerald" as LayerColor,
    borderColor: "border-resibo-emerald/30",
    glowColor: "shadow-resibo-emerald/20",
    textColor: "text-resibo-emerald",
    bgGradient: "from-resibo-emerald/10 to-transparent",
    evidence: "Gemini 2.5 Flash unstructured deduplication",
  },
  {
    id: "offline",
    title: "Offline Communication",
    subtitle: "LoRa Mesh Network Relays",
    description: "When internet connectivity is unavailable, reports are relayed through mesh networking and SMS fallback to maintain communication.",
    icon: Radio,
    color: "neutral" as LayerColor,
    borderColor: "border-white/20",
    glowColor: "shadow-white/10",
    textColor: "text-text-primary",
    bgGradient: "from-white/10 to-transparent",
    evidence: "25-byte serialized packet transmission nodes",
  },
];

export default function HowSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Track scroll within the 320vh tall section
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const [activeIdx, setActiveIdx] = useState(-1);

  useEffect(() => {
    return scrollYProgress.onChange((latest) => {
      if (latest <= 0.15) {
        setActiveIdx(-1); // Assembled initial
      } else if (latest <= 0.32) {
        setActiveIdx(0);  // Telemetry
      } else if (latest <= 0.49) {
        setActiveIdx(1);  // Verification
      } else if (latest <= 0.66) {
        setActiveIdx(2);  // Reporting
      } else if (latest <= 0.83) {
        setActiveIdx(3);  // Offline Comm
      } else {
        setActiveIdx(4);  // Assembled final
      }
    });
  }, [scrollYProgress]);

  // Transform scroll position into 3D isometric layer offsets (translateZ)
  // Stack height values when compressed (Initial: [45, 15, -15, -45])
  // Exploded heights values when scrolled: [120, 40, -40, -120]
  // Return back to compressed at the final step (Reassembled: [45, 15, -15, -45])
  const zLayer4 = useTransform(scrollYProgress, [0, 0.15, 0.3, 0.83, 0.92, 1], [45, 45, 160, 160, 45, 45]);
  const zLayer3 = useTransform(scrollYProgress, [0, 0.15, 0.3, 0.83, 0.92, 1], [15, 15, 100, 100, 15, 15]);
  const zLayer2 = useTransform(scrollYProgress, [0, 0.15, 0.3, 0.83, 0.92, 1], [-15, -15, 40, 40, -15, -15]);
  const zLayer1 = useTransform(scrollYProgress, [0, 0.15, 0.3, 0.83, 0.92, 1], [-45, -45, -20, -20, -45, -45]);

  const activeLayer = activeIdx >= 0 && activeIdx <= 3 ? engineLayers[activeIdx] : null;

  return (
    <section id="how" ref={containerRef} className="relative h-[320vh] bg-[#020205]">
      {/* Sticky viewport content container */}
      <div className="sticky top-0 flex h-screen w-full flex-col justify-center overflow-hidden px-6 py-12 md:py-24">
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.05]" />
        
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 md:grid-cols-2 relative z-10">
          
          {/* LEFT SIDE: Description details */}
          <div className="flex flex-col justify-center space-y-6 md:pr-8 min-h-[300px]">
            <div>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-[0.2em] text-amber-400 bg-amber-400/8 border border-amber-400/15 mb-4">
                Scroll-Driven Pipeline
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1] mb-2 text-text-primary">
                Drive the Data Fusion Pipeline
              </h2>
              <p className="text-xs text-text-secondary font-mono">
                Scroll down to explode the engine layers and watch raw device packets compile into verified triage outputs.
              </p>
            </div>

            <div className="relative h-[200px] w-full">
              <AnimatePresence mode="wait">
                {activeIdx === -1 && (
                  <motion.div
                    key="assembled-init"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="absolute inset-0 flex flex-col justify-center space-y-2.5"
                  >
                    <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">State: Assembled Core</span>
                    <h3 className="text-xl font-bold text-text-primary">Data Fusion Engine Core</h3>
                    <p className="text-xs text-text-secondary leading-relaxed font-mono">
                      All telemetry, network layers, and authoritative datasets are combined. Scroll down to separate the core layers and audit the structural engine components.
                    </p>
                  </motion.div>
                )}

                {activeIdx === 4 && (
                  <motion.div
                    key="assembled-final"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="absolute inset-0 flex flex-col justify-center space-y-2.5"
                  >
                    <span className="text-[10px] font-mono uppercase tracking-wider text-resibo-emerald font-bold">State: Consolidated</span>
                    <h3 className="text-xl font-bold text-text-primary">Triage Output Dispatched</h3>
                    <p className="text-xs text-text-secondary leading-relaxed font-mono">
                      The core reassembles. Real-time telemetry, PHIVOLCS sensors, and Gemini deduplication structure raw citizen reports into verified operations console incidents.
                    </p>
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-mono text-resibo-emerald">
                      <span className="h-1.5 w-1.5 rounded-full bg-resibo-emerald animate-pulse" />
                      <span>Pipeline fully integrated. Ready to dispatch.</span>
                    </div>
                  </motion.div>
                )}

                {activeLayer && (
                  <motion.div
                    key={activeLayer.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="absolute inset-0 flex flex-col justify-center space-y-2.5"
                  >
                    <span className={`text-[10px] font-mono uppercase tracking-wider font-bold ${activeLayer.textColor}`}>
                      Layer 0{activeIdx + 1} — {activeLayer.subtitle}
                    </span>
                    <h3 className="text-xl font-bold text-text-primary">{activeLayer.title}</h3>
                    <p className="text-xs text-text-secondary leading-relaxed font-mono">
                      {activeLayer.description}
                    </p>
                    <div className="rounded-lg border border-white/5 bg-white/[0.02] p-2.5 text-[10px] font-mono text-text-secondary">
                      <span className="text-text-muted block text-[8px] uppercase tracking-wider mb-0.5">Verification Evidence:</span>
                      {activeLayer.evidence}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* RIGHT SIDE: 3D Isometric Exploding Engine */}
          <div className="relative flex h-[350px] sm:h-[450px] w-full items-center justify-center" style={{ perspective: "1200px" }}>
            <div 
              className="relative w-full max-w-sm h-full flex items-center justify-center transition-transform duration-300"
              style={{
                transformStyle: "preserve-3d",
                transform: "rotateX(60deg) rotateZ(-45deg)",
              }}
            >
              {/* Layer 4: Offline Communication (Top) */}
              <motion.div
                style={{ z: zLayer4 }}
                className={`absolute w-56 h-36 rounded-2xl border bg-black/40 backdrop-blur-md flex flex-col justify-between p-3.5 shadow-2xl transition-all duration-300 ${
                  activeIdx === 3 ? "border-white/40 shadow-white/10" : "border-white/10"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="p-1 rounded-lg bg-white/10 text-white">
                    <Radio className="h-4 w-4" />
                  </div>
                  <span className="text-[9px] font-mono text-white/50">L04</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-white block">Offline Net</span>
                  <span className="text-[8px] font-mono text-white/40">LoRa Mesh</span>
                </div>
                {/* 3D figure inside card: connecting nodes grid */}
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 h-14 w-20 border border-white/5 bg-white/[0.01] rounded flex items-center justify-center overflow-hidden">
                  <div className="grid grid-cols-3 gap-2 p-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-white/40 animate-ping" />
                    <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                    <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
                    <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                    <span className="h-1.5 w-1.5 rounded-full bg-white/50 animate-pulse" />
                    <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                  </div>
                </div>
              </motion.div>

              {/* Layer 3: AI-Assisted Citizen Reporting */}
              <motion.div
                style={{ z: zLayer3 }}
                className={`absolute w-56 h-36 rounded-2xl border bg-black/40 backdrop-blur-md flex flex-col justify-between p-3.5 shadow-2xl transition-all duration-300 ${
                  activeIdx === 2 ? "border-resibo-emerald/40 shadow-resibo-emerald/10" : "border-white/10"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="p-1 rounded-lg bg-resibo-emerald/15 text-resibo-emerald">
                    <Cpu className="h-4 w-4" />
                  </div>
                  <span className="text-[9px] font-mono text-resibo-emerald/50">L03</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-text-primary block">Citizen Triage</span>
                  <span className="text-[8px] font-mono text-resibo-emerald/60">Gemini Flash</span>
                </div>
                {/* 3D figure inside card: floating chip code block */}
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 h-14 w-20 border border-resibo-emerald/10 bg-resibo-emerald/[0.02] rounded flex items-center justify-center overflow-hidden font-mono text-[7px] text-resibo-emerald/50 p-1">
                  {"{id: INC, status: OK}"}
                </div>
              </motion.div>

              {/* Layer 2: Authoritative Data Verification */}
              <motion.div
                style={{ z: zLayer2 }}
                className={`absolute w-56 h-36 rounded-2xl border bg-black/40 backdrop-blur-md flex flex-col justify-between p-3.5 shadow-2xl transition-all duration-300 ${
                  activeIdx === 1 ? "border-amber-400/40 shadow-amber-400/10" : "border-white/10"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="p-1 rounded-lg bg-amber-400/15 text-amber-300">
                    <Shield className="h-4 w-4" />
                  </div>
                  <span className="text-[9px] font-mono text-amber-400/50">L02</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-text-primary block">Data Verification</span>
                  <span className="text-[8px] font-mono text-amber-300/60">Feeds Overlay</span>
                </div>
                {/* 3D figure inside card: map overlay wireframe */}
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 h-14 w-20 border border-amber-400/10 bg-amber-400/[0.02] rounded flex items-center justify-center overflow-hidden">
                  <svg className="w-12 h-12 text-amber-400/30" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
                    <circle cx="50" cy="50" r="15" fill="none" stroke="currentColor" strokeWidth="1" />
                    <path d="M10 50 H90 M50 10 V90" stroke="currentColor" strokeWidth="0.8" />
                  </svg>
                </div>
              </motion.div>

              {/* Layer 1: Device Telemetry (Bottom) */}
              <motion.div
                style={{ z: zLayer1 }}
                className={`absolute w-56 h-36 rounded-2xl border bg-black/40 backdrop-blur-md flex flex-col justify-between p-3.5 shadow-2xl transition-all duration-300 ${
                  activeIdx === 0 ? "border-red-500/40 shadow-red-500/10" : "border-white/10"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="p-1 rounded-lg bg-red-500/15 text-red-400">
                    <Smartphone className="h-4 w-4" />
                  </div>
                  <span className="text-[9px] font-mono text-red-500/50">L01</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-text-primary block">Edge Telemetry</span>
                  <span className="text-[8px] font-mono text-red-400/60">Phone Accel</span>
                </div>
                {/* 3D figure inside card: wave oscilloscope */}
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 h-14 w-20 border border-red-500/10 bg-red-500/[0.02] rounded flex items-center justify-center overflow-hidden">
                  <svg className="w-16 h-8 text-red-500/30" viewBox="0 0 100 50">
                    <path d="M0 25 Q15 0 30 25 T60 25 T90 25 H100" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </div>
              </motion.div>
            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
}
