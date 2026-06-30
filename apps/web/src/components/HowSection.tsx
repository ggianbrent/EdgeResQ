"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Smartphone, Cpu, LayoutDashboard } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Smartphone,
    label: "INTAKE",
    title: "Citizen Report Intake",
    description:
      "A citizen submits a report via the EdgeResQ client. Device sensors — GPS, accelerometer, barometer — attach telemetry to the payload automatically. Works offline or over degraded networks.",
    detail: "347 bytes payload · 25-byte LoRa fallback",
    color: "blue" as const,
  },
  {
    number: "02",
    icon: Cpu,
    label: "FUSION",
    title: "AI-Powered Verification",
    description:
      "Gemini 2.5 Flash ingests the report and cross-references PHIVOLCS seismic feeds, PAGASA weather alerts, and Meta population layers to run multi-signal verification.",
    detail: "< 2.4s end-to-end triage",
    color: "emerald" as const,
  },
  {
    number: "03",
    icon: LayoutDashboard,
    label: "DISPATCH",
    title: "Verified Incident Dispatch",
    description:
      "The dashboard receives a verified, triage-ready incident with pre-allocated resources and barangay-level routing. No duplicate dispatch. Zero false-positives.",
    detail: "100% verified response dispatch",
    color: "emerald" as const,
  },
];

export default function HowSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"],
  });

  const scaleY = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const elementHeight = rect.height;
      const scrolled = -rect.top + window.innerHeight / 2;
      const progress = scrolled / elementHeight;
      
      if (progress < 0.3) {
        setActiveStep(0);
      } else if (progress < 0.7) {
        setActiveStep(1);
      } else {
        setActiveStep(2);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section id="how" ref={containerRef} className="relative py-32 overflow-hidden">
      {/* Background grid */}
      <div className="absolute inset-0 bg-grid-pattern opacity-10" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/5 to-transparent" />

      <div className="relative z-10 max-w-5xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-24">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-[0.2em] text-resibo-blue/80 bg-resibo-blue/8 border border-resibo-blue/15 mb-6">
            Interactive Timeline
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.15] mb-6">
            <span className="text-text-primary">Watch the Data Flow</span>{" "}
            <br />
            <span className="text-gradient-blue">Driven by Your Scroll.</span>
          </h2>
          <p className="text-text-secondary max-w-xl mx-auto text-sm">
            Scroll down to watch reports ingest from the field, verify via the fusion engine, and route to the operations dashboard.
          </p>
        </div>

        {/* Timeline Container */}
        <div className="relative grid grid-cols-1 md:grid-cols-[60px_1fr] gap-8 max-w-3xl mx-auto">
          {/* Vertical scroll track line */}
          <div className="hidden md:flex flex-col items-center relative">
            <div className="w-1 h-full rounded-full bg-white/5 absolute top-4 bottom-4" />
            <motion.div
              style={{ scaleY, originY: 0 }}
              className="w-1 h-full rounded-full bg-gradient-to-b from-resibo-blue to-resibo-emerald absolute top-4 bottom-4"
            />
          </div>

          {/* Steps List */}
          <div className="space-y-24">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              const isBlue = step.color === "blue";
              const isActive = activeStep === idx;

              return (
                <div
                  key={step.label}
                  className={`flex flex-col md:flex-row gap-6 transition-all duration-500 ${
                    isActive ? "opacity-100 scale-100" : "opacity-35 scale-[0.98]"
                  }`}
                >
                  {/* Icon Indicator */}
                  <div className="flex-shrink-0">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
                        isActive
                          ? isBlue
                            ? "bg-resibo-blue/20 border border-resibo-blue/40 text-resibo-blue shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                            : "bg-resibo-emerald/20 border border-resibo-emerald/40 text-resibo-emerald shadow-[0_0_15px_rgba(52,211,153,0.3)]"
                          : "bg-white/5 border border-white/10 text-text-muted"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Step Description */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span
                        className={`text-xs font-mono font-bold transition-colors ${
                          isActive
                            ? isBlue
                              ? "text-resibo-blue"
                              : "text-resibo-emerald"
                            : "text-text-muted"
                        }`}
                      >
                        {step.number}
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted">
                        {step.label}
                      </span>
                    </div>

                    <h3 className="text-lg font-semibold text-text-primary mb-3">
                      {step.title}
                    </h3>
                    <p className="text-sm text-text-secondary leading-relaxed mb-4">
                      {step.description}
                    </p>

                    {/* Detail Badge */}
                    <span
                      className={`inline-flex items-center text-[10px] font-mono px-2.5 py-1 rounded-lg border transition-all duration-300 ${
                        isActive
                          ? isBlue
                            ? "bg-resibo-blue/8 text-resibo-blue/80 border-resibo-blue/20"
                            : "bg-resibo-emerald/8 text-resibo-emerald/80 border-resibo-emerald/20"
                          : "bg-white/5 text-text-muted/60 border-white/5"
                      }`}
                    >
                      {step.detail}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
