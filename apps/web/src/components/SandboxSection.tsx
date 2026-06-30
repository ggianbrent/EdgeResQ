"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CloudLightning,
  Mountain,
  Droplets,
  Wifi,
  WifiOff,
  Radio,
  Sun,
  Moon,
  Shield,
  MapPin,
  CheckCircle2,
  Terminal,
  MousePointerClick,
} from "lucide-react";

/* ─── Types ─── */
type Calamity = "typhoon" | "earthquake" | "flood";
type GridStatus = "online" | "mesh-drop" | "offline";
type TimeOfDay = "day" | "night";

interface AuditResult {
  incidentId: string;
  trustScore: number;
  calamity: Calamity;
  gridStatus: GridStatus;
  triageTime: string;
  location: string;
  barangay: string;
  resources: string[];
  auditSummary: string;
  verifiedSignals: string[];
}

/* ─── Mock Data Generator (Memoized manually based on configurations) ─── */
const MOCK_AUDITS: Record<string, AuditResult> = {
  "typhoon-online-day": {
    incidentId: "INC-2024-7841",
    trustScore: 100,
    calamity: "typhoon",
    gridStatus: "online",
    triageTime: "1.7s",
    location: "14.5995° N, 120.9842° E",
    barangay: "Brgy. San Isidro",
    resources: ["Rescue Boat", "Medical Kit", "Emergency Shelter"],
    auditSummary: "Gemini 2.5 Flash verified daytime typhoon impact. Cross-referenced PAGASA wind speed data (≥120 kph) with citizen-reported structural damage. Real-time delivery confirmed. Trust anchored to device accelerometer + GPS telemetry.",
    verifiedSignals: ["PAGASA Wind Advisory", "Device Accelerometer", "GPS Lock", "Photo Metadata"],
  },
  "typhoon-online-night": {
    incidentId: "INC-2024-7841",
    trustScore: 100,
    calamity: "typhoon",
    gridStatus: "online",
    triageTime: "1.7s",
    location: "14.5995° N, 120.9842° E",
    barangay: "Brgy. San Isidro",
    resources: ["Rescue Boat", "Medical Kit", "Emergency Shelter"],
    auditSummary: "Gemini 2.5 Flash verified nighttime typhoon impact. Cross-referenced PAGASA wind speed data (≥120 kph) with citizen-reported structural damage. Real-time delivery confirmed. Trust anchored to device accelerometer + GPS telemetry.",
    verifiedSignals: ["PAGASA Wind Advisory", "Device Accelerometer", "GPS Lock", "Photo Metadata"],
  },
  "typhoon-mesh-drop-day": {
    incidentId: "INC-2024-7842",
    trustScore: 96,
    calamity: "typhoon",
    gridStatus: "mesh-drop",
    triageTime: "2.8s",
    location: "14.6507° N, 121.0495° E",
    barangay: "Brgy. Malanday",
    resources: ["Rescue Boat", "Medical Kit"],
    auditSummary: "Gemini 2.5 Flash verified daytime typhoon impact. LoRa mesh failover confirmed delivery via 25-byte packet. Trust anchored to device accelerometer + GPS telemetry.",
    verifiedSignals: ["PAGASA Wind Advisory", "Device Accelerometer", "GPS Lock"],
  },
  "typhoon-mesh-drop-night": {
    incidentId: "INC-2024-7842",
    trustScore: 96,
    calamity: "typhoon",
    gridStatus: "mesh-drop",
    triageTime: "2.8s",
    location: "14.6507° N, 121.0495° E",
    barangay: "Brgy. Malanday",
    resources: ["Rescue Boat", "Medical Kit"],
    auditSummary: "Gemini 2.5 Flash verified nighttime typhoon impact. LoRa mesh failover confirmed delivery via 25-byte packet. Trust anchored to device accelerometer + GPS telemetry.",
    verifiedSignals: ["PAGASA Wind Advisory", "Device Accelerometer", "GPS Lock"],
  },
  "typhoon-offline-day": {
    incidentId: "INC-2024-7843",
    trustScore: 92,
    calamity: "typhoon",
    gridStatus: "offline",
    triageTime: "4.1s",
    location: "14.5547° N, 121.0244° E",
    barangay: "Brgy. Poblacion",
    resources: ["Rescue Boat", "Emergency Shelter"],
    auditSummary: "Report queued offline on device, synchronized immediately on network reconnect. Hardware verified via device GPS altitude + temporal clustering.",
    verifiedSignals: ["GPS Altitude Check", "Report Clustering"],
  },
  "typhoon-offline-night": {
    incidentId: "INC-2024-7843",
    trustScore: 92,
    calamity: "typhoon",
    gridStatus: "offline",
    triageTime: "4.1s",
    location: "14.5547° N, 121.0244° E",
    barangay: "Brgy. Poblacion",
    resources: ["Rescue Boat", "Emergency Shelter"],
    auditSummary: "Report queued offline on device, synchronized immediately on network reconnect. Hardware verified via device GPS altitude + temporal clustering.",
    verifiedSignals: ["GPS Altitude Check", "Report Clustering"],
  },

  "earthquake-online-day": {
    incidentId: "INC-2024-7844",
    trustScore: 100,
    calamity: "earthquake",
    gridStatus: "online",
    triageTime: "1.7s",
    location: "14.6091° N, 120.9799° E",
    barangay: "Brgy. Concepcion",
    resources: ["Search & Rescue Unit", "Structural Engineer", "Medical Kit"],
    auditSummary: "Gemini 2.5 Flash correlated citizen shake report with PHIVOLCS seismic feed (Intensity V+). Daylight aerial assessment recommended. Trust hardware-verified via device gyroscope + barometric pressure delta.",
    verifiedSignals: ["PHIVOLCS Seismic Feed", "Device Gyroscope", "Barometric Sensor", "Temporal Match"],
  },
  "earthquake-online-night": {
    incidentId: "INC-2024-7844",
    trustScore: 100,
    calamity: "earthquake",
    gridStatus: "online",
    triageTime: "1.7s",
    location: "14.6091° N, 120.9799° E",
    barangay: "Brgy. Concepcion",
    resources: ["Search & Rescue Unit", "Structural Engineer", "Medical Kit"],
    auditSummary: "Gemini 2.5 Flash correlated citizen shake report with PHIVOLCS seismic feed (Intensity V+). Low-light conditions factored into resource allocation. Trust hardware-verified via device gyroscope + barometric pressure delta.",
    verifiedSignals: ["PHIVOLCS Seismic Feed", "Device Gyroscope", "Barometric Sensor", "Temporal Match"],
  },
  "earthquake-mesh-drop-day": {
    incidentId: "INC-2024-7844",
    trustScore: 96,
    calamity: "earthquake",
    gridStatus: "mesh-drop",
    triageTime: "2.8s",
    location: "14.6091° N, 120.9799° E",
    barangay: "Brgy. Concepcion",
    resources: ["Search & Rescue Unit", "Medical Kit"],
    auditSummary: "PHIVOLCS correlation matched. Mesh relay bridged connectivity gaps to route structured telemetry packet. High-confidence seismic trigger.",
    verifiedSignals: ["PHIVOLCS Seismic Feed", "Device Gyroscope", "Barometric Sensor"],
  },
  "earthquake-mesh-drop-night": {
    incidentId: "INC-2024-7844",
    trustScore: 96,
    calamity: "earthquake",
    gridStatus: "mesh-drop",
    triageTime: "2.8s",
    location: "14.6091° N, 120.9799° E",
    barangay: "Brgy. Concepcion",
    resources: ["Search & Rescue Unit", "Medical Kit"],
    auditSummary: "PHIVOLCS correlation matched. Mesh relay bridged connectivity gaps to route structured telemetry packet. High-confidence seismic trigger.",
    verifiedSignals: ["PHIVOLCS Seismic Feed", "Device Gyroscope", "Barometric Sensor"],
  },
  "earthquake-offline-day": {
    incidentId: "INC-2024-7844",
    trustScore: 92,
    calamity: "earthquake",
    gridStatus: "offline",
    triageTime: "4.1s",
    location: "14.6091° N, 120.9799° E",
    barangay: "Brgy. Concepcion",
    resources: ["Search & Rescue Unit"],
    auditSummary: "PHIVOLCS feed verified seismic event. Device queued shake telemetry, synced instantly when dashboard connection was restored.",
    verifiedSignals: ["PHIVOLCS Seismic Feed", "Device Gyroscope"],
  },
  "earthquake-offline-night": {
    incidentId: "INC-2024-7844",
    trustScore: 92,
    calamity: "earthquake",
    gridStatus: "offline",
    triageTime: "4.1s",
    location: "14.6091° N, 120.9799° E",
    barangay: "Brgy. Concepcion",
    resources: ["Search & Rescue Unit"],
    auditSummary: "PHIVOLCS feed verified seismic event. Device queued shake telemetry, synced instantly when dashboard connection was restored.",
    verifiedSignals: ["PHIVOLCS Seismic Feed", "Device Gyroscope"],
  },

  "flood-online-day": {
    incidentId: "INC-2024-7841",
    trustScore: 100,
    calamity: "flood",
    gridStatus: "online",
    triageTime: "1.7s",
    location: "14.5995° N, 120.9842° E",
    barangay: "Brgy. San Isidro",
    resources: ["Rescue Boat", "Evacuation Bus", "Water Purifier"],
    auditSummary: "Gemini 2.5 Flash analyzed flood extent using Meta Data for Good population density overlays. Water level report matches PAGASA rainfall data (>50mm/hr).",
    verifiedSignals: ["PAGASA Rainfall Data", "GPS Altitude Check", "Meta Population Layer"],
  },
  "flood-online-night": {
    incidentId: "INC-2024-7841",
    trustScore: 100,
    calamity: "flood",
    gridStatus: "online",
    triageTime: "1.7s",
    location: "14.5995° N, 120.9842° E",
    barangay: "Brgy. San Isidro",
    resources: ["Rescue Boat", "Evacuation Bus", "Water Purifier"],
    auditSummary: "Gemini 2.5 Flash analyzed flood extent using Meta Data for Good population density overlays. Water level report matches PAGASA rainfall data (>50mm/hr).",
    verifiedSignals: ["PAGASA Rainfall Data", "GPS Altitude Check", "Meta Population Layer"],
  },
  "flood-mesh-drop-day": {
    incidentId: "INC-2024-7842",
    trustScore: 96,
    calamity: "flood",
    gridStatus: "mesh-drop",
    triageTime: "2.8s",
    location: "14.6507° N, 121.0495° E",
    barangay: "Brgy. Malanday",
    resources: ["Rescue Boat", "Water Purifier"],
    auditSummary: "LoRa mesh routed emergency water level indicators from isolated barangay. AI verified temporal consistency with PAGASA radar telemetry.",
    verifiedSignals: ["PAGASA Rainfall Data", "GPS Altitude Check"],
  },
  "flood-mesh-drop-night": {
    incidentId: "INC-2024-7842",
    trustScore: 96,
    calamity: "flood",
    gridStatus: "mesh-drop",
    triageTime: "2.8s",
    location: "14.6507° N, 121.0495° E",
    barangay: "Brgy. Malanday",
    resources: ["Rescue Boat", "Water Purifier"],
    auditSummary: "LoRa mesh routed emergency water level indicators from isolated barangay. AI verified temporal consistency with PAGASA radar telemetry.",
    verifiedSignals: ["PAGASA Rainfall Data", "GPS Altitude Check"],
  },
  "flood-offline-day": {
    incidentId: "INC-2024-7843",
    trustScore: 92,
    calamity: "flood",
    gridStatus: "offline",
    triageTime: "4.1s",
    location: "14.5547° N, 121.0244° E",
    barangay: "Brgy. Poblacion",
    resources: ["Rescue Boat"],
    auditSummary: "Offline intake logs verified. Coordinates overlap with historically documented flood basin maps. Report pushed immediately on reconnect.",
    verifiedSignals: ["GPS Altitude Check", "Report Clustering"],
  },
  "flood-offline-night": {
    incidentId: "INC-2024-7843",
    trustScore: 92,
    calamity: "flood",
    gridStatus: "offline",
    triageTime: "4.1s",
    location: "14.5547° N, 121.0244° E",
    barangay: "Brgy. Poblacion",
    resources: ["Rescue Boat"],
    auditSummary: "Offline intake logs verified. Coordinates overlap with historically documented flood basin maps. Report pushed immediately on reconnect.",
    verifiedSignals: ["GPS Altitude Check", "Report Clustering"],
  },
};

/* ─── Calamity / Grid Helper Functions ─── */
function CalamityIcon({ type, className }: { type: Calamity; className?: string }) {
  switch (type) {
    case "typhoon": return <CloudLightning className={className} />;
    case "earthquake": return <Mountain className={className} />;
    case "flood": return <Droplets className={className} />;
  }
}

function GridIcon({ status, className }: { status: GridStatus; className?: string }) {
  switch (status) {
    case "online": return <Wifi className={className} />;
    case "mesh-drop": return <Radio className={className} />;
    case "offline": return <WifiOff className={className} />;
  }
}

/* ─── Incident Dots ─── */
function IncidentDots({ calamity }: { calamity: Calamity }) {
  const dots = [
    { top: "25%", left: "30%", delay: 0 },
    { top: "42%", left: "52%", delay: 0.2 },
    { top: "60%", left: "38%", delay: 0.4 },
    { top: "32%", left: "68%", delay: 0.6 },
    { top: "52%", left: "22%", delay: 0.8 },
  ];
  const color = calamity === "typhoon" ? "bg-resibo-blue" : calamity === "earthquake" ? "bg-amber-400" : "bg-resibo-cyan";
  const pulseColor = calamity === "typhoon" ? "bg-resibo-blue/30" : calamity === "earthquake" ? "bg-amber-400/30" : "bg-resibo-cyan/30";

  return (
    <>
      {dots.map((dot, i) => (
        <div key={i} className="absolute z-10" style={{ top: dot.top, left: dot.left }}>
          <div className="relative">
            <div className={`w-2.5 h-2.5 rounded-full ${color} shadow-lg`} />
            <div className={`absolute inset-0 w-2.5 h-2.5 rounded-full ${pulseColor} animate-ping-slow`} style={{ animationDelay: `${dot.delay}s` }} />
          </div>
        </div>
      ))}
    </>
  );
}

export default function SandboxSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  // States controlled by user configuration dropdowns
  const [calamity, setCalamity] = useState<Calamity>("typhoon");
  const [grid, setGrid] = useState<GridStatus>("online");
  const [time, setTime] = useState<TimeOfDay>("day");

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const totalHeight = rect.height - window.innerHeight;
      if (totalHeight <= 0) return;
      const scrolled = -rect.top;
      const progress = Math.max(0, Math.min(1, scrolled / totalHeight));
      setScrollProgress(progress);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Determine current active phase based on scroll progress
  // Locked sandbox has 3 distinct steps/scroll phases
  const currentStep = scrollProgress < 0.33 ? 1 : scrollProgress < 0.66 ? 2 : 3;

  // Retrieve matching configuration audit results
  const key = `${calamity}-${grid}-${time}`;
  const audit: AuditResult = MOCK_AUDITS[key] || MOCK_AUDITS["typhoon-online-day"];

  // Generate logs corresponding to the current scroll phase
  const getStageLogs = () => {
    const base = [
      `[00:00.00] INTAKE  › Payload received (347 bytes)`,
      `[00:00.12] INTAKE  › Device telemetry: GPS ✓  Accel ✓  Baro ✓`,
      `[00:00.18] INTAKE  › Category: ${calamity.toUpperCase()}`,
    ];
    const meshLogs =
      grid === "mesh-drop"
        ? [`[00:00.24] MESH    › Cell tower unreachable. LoRa failover initiated.`, `[00:00.31] MESH    › 25-byte packet relayed via mesh node MN-047.`]
        : grid === "offline"
        ? [`[00:00.24] OFFLINE › No connectivity. Queuing report locally.`, `[00:00.31] OFFLINE › Reconnect detected. Syncing 1 cached report.`]
        : [`[00:00.24] NETWORK › Real-time delivery confirmed (LTE).`];
    const fusion = [
      `[00:00.42] FUSION  › Gemini 2.5 Flash inference started.`,
      `[00:00.68] FUSION  › Cross-referencing ${calamity === "earthquake" ? "PHIVOLCS seismic" : "PAGASA weather"} feed...`,
      `[00:00.91] FUSION  › Meta Data for Good population layer applied.`,
      `[00:01.14] FUSION  › Trust score computed: multi-signal verification.`,
      `[00:01.32] FUSION  › Structured audit generated. Status: VERIFIED ✓`,
    ];
    const dispatch = [
      `[00:01.48] DISPATCH › Incident pushed to LGU Dashboard.`,
      `[00:01.55] DISPATCH › Resources pre-allocated. Barangay routing complete.`,
      `[00:01.70] DISPATCH › Pipeline complete. Total triage: < 2.4s.`,
    ];

    if (currentStep === 1) {
      return base;
    } else if (currentStep === 2) {
      return [...base, ...meshLogs, ...fusion.slice(0, 3)];
    } else {
      return [...base, ...meshLogs, ...fusion, ...dispatch];
    }
  };

  const logs = getStageLogs();

  return (
    <div id="sandbox" ref={containerRef} className="relative h-[320vh] bg-[#030307]">
      {/* Sticky viewport content - Hijacks user view during the 3 scroll phases */}
      <div className="sticky top-0 h-screen w-full flex flex-col justify-center overflow-hidden py-10 px-6">
        
        {/* Interactive background fluid blobs for liquid-glass effect */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-gradient-radial from-resibo-emerald/5 via-transparent to-transparent rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-gradient-radial from-resibo-blue/5 via-transparent to-transparent rounded-full blur-3xl" />
          <div className="absolute inset-0 bg-grid-pattern opacity-10" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full flex flex-col h-[90vh] justify-between">
          
          {/* Header & Configuration Bar */}
          <div>
            <div className="text-center mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-[0.2em] text-resibo-emerald/80 bg-resibo-emerald/8 border border-resibo-emerald/15 mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-resibo-emerald animate-pulse" />
                Live Scroll Simulator
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                <span className="text-text-primary">Scroll to Drive the</span>{" "}
                <span className="text-gradient-emerald">Data Fusion Pipeline</span>
              </h2>
            </div>

            {/* God Mode Config - Liquid Glass Bar */}
            <div className="liquid-glass p-3.5 max-w-3xl mx-auto mb-4">
              {/* Floating fluid blobs behind selection bar */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
                <div className="liquid-blob w-32 h-32 -top-12 bg-resibo-emerald/10" />
                <div className="liquid-blob w-32 h-32 -bottom-12 right-0 bg-resibo-blue/10" style={{ animationDelay: "-3s" }} />
              </div>

              <div className="relative z-10 flex flex-wrap items-center gap-4 justify-between px-2">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2">
                    <label className="text-[10px] font-mono text-text-muted uppercase tracking-wider">Calamity</label>
                    <select
                      value={calamity}
                      onChange={(e) => setCalamity(e.target.value as Calamity)}
                      className="config-select bg-white/5 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:border-resibo-emerald/30 font-mono transition-colors"
                    >
                      <option value="typhoon">🌀 Typhoon</option>
                      <option value="earthquake">🏔️ Earthquake</option>
                      <option value="flood">🌊 Flood</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-[10px] font-mono text-text-muted uppercase tracking-wider">Grid</label>
                    <select
                      value={grid}
                      onChange={(e) => setGrid(e.target.value as GridStatus)}
                      className="config-select bg-white/5 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:border-resibo-emerald/30 font-mono transition-colors"
                    >
                      <option value="online">📶 Online</option>
                      <option value="mesh-drop">📡 Mesh Drop</option>
                      <option value="offline">❌ Offline</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-[10px] font-mono text-text-muted uppercase tracking-wider">Time</label>
                    <select
                      value={time}
                      onChange={(e) => setTime(e.target.value as TimeOfDay)}
                      className="config-select bg-white/5 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:border-resibo-emerald/30 font-mono transition-colors"
                    >
                      <option value="day">☀️ Day</option>
                      <option value="night">🌙 Night</option>
                    </select>
                  </div>
                </div>

                {/* Interactive Status Indicator Badge */}
                <div className="flex items-center gap-2 text-xs font-mono text-text-secondary">
                  <span className="w-2 h-2 rounded-full bg-resibo-emerald animate-ping" />
                  <span>Config Sandbox Active</span>
                </div>
              </div>
            </div>

            {/* Pipeline Stage Bar */}
            <div className="max-w-3xl mx-auto px-4 mb-4">
              <div className="flex items-center gap-2 w-full">
                {[
                  { id: 1, label: "01 Intake Intake" },
                  { id: 2, label: "02 AI Fusion Fusion" },
                  { id: 3, label: "03 Dispatch Verified Dispatch" },
                ].map((s) => {
                  const isActive = currentStep >= s.id;
                  const isCurrent = currentStep === s.id;
                  return (
                    <div key={s.id} className="flex-1 flex flex-col gap-1">
                      <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 rounded-full ${
                            isActive
                              ? s.id === 1
                                ? "bg-resibo-blue"
                                : "bg-resibo-emerald"
                              : "bg-transparent"
                          }`}
                          style={{ width: isActive ? "100%" : "0%" }}
                        />
                      </div>
                      <span
                        className={`text-[9px] font-mono uppercase tracking-wider transition-colors duration-300 ${
                          isCurrent
                            ? "text-resibo-emerald font-bold"
                            : isActive
                            ? "text-text-secondary"
                            : "text-text-muted/40"
                        }`}
                      >
                        {s.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Simulator Grid (Phone + Dashboard) */}
          <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4 items-stretch flex-1 min-h-[360px] max-w-6xl mx-auto w-full mb-4">
            
            {/* Phone Simulator */}
            <div className="flex justify-center items-center">
              <div className="phone-bezel w-[230px] overflow-hidden flex flex-col h-full max-h-[420px] justify-between">
                <div className="flex justify-center pt-2 pb-1">
                  <div className="w-16 h-4 bg-black rounded-full" />
                </div>
                
                {/* Phone Header */}
                <div className="px-3 py-1.5 border-b border-border-subtle flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded flex items-center justify-center bg-white/5 border border-white/10 text-resibo-emerald">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                      </svg>
                    </div>
                    <span className="text-[10px] font-bold text-text-primary">EdgeResQ</span>
                  </div>
                  <span className="text-[8px] font-mono text-text-muted">Intake Client</span>
                </div>

                {/* Phone screen flow changes based on current step */}
                <div className="px-3 py-3 flex-1 flex flex-col justify-center relative overflow-hidden bg-[#07070b]">
                  {currentStep === 1 ? (
                    <div className="space-y-3">
                      <div>
                        <label className="text-[8px] font-mono text-text-muted uppercase tracking-wider block mb-1">Calamity Mode</label>
                        <div className="flex items-center gap-2 bg-white/5 rounded-lg px-2.5 py-2 border border-border-subtle">
                          <CalamityIcon type={calamity} className="w-3.5 h-3.5 text-resibo-emerald" />
                          <span className="text-xs text-text-primary capitalize">{calamity}</span>
                        </div>
                      </div>

                      <div>
                        <label className="text-[8px] font-mono text-text-muted uppercase tracking-wider block mb-1">Telemetry Coordinates</label>
                        <div className="flex items-center gap-2 bg-white/5 rounded-lg px-2.5 py-2 border border-border-subtle">
                          <MapPin className="w-3.5 h-3.5 text-resibo-blue" />
                          <span className="text-xs text-text-primary truncate">14.5995° N, 120.9842° E</span>
                        </div>
                      </div>

                      <div>
                        <label className="text-[8px] font-mono text-text-muted uppercase tracking-wider block mb-1">Required Resources</label>
                        <div className="space-y-1">
                          {(calamity === "typhoon" ? ["Rescue Boat", "Medical Kit"] : calamity === "earthquake" ? ["Search & Rescue", "Structural Engineer"] : ["Evacuation Bus", "Water Purifier"]).map((r) => (
                            <div key={r} className="flex items-center gap-1.5 bg-white/[0.02] rounded px-2 py-1 text-[10px] text-text-secondary border border-white/5">
                              <span className="w-1 h-1 rounded-full bg-resibo-emerald" />
                              {r}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-[8px] font-mono text-text-muted">
                        <GridIcon status={grid} className="w-3 h-3" />
                        <span className="uppercase tracking-wider">
                          {grid === "online" ? "Connected (LTE)" : grid === "mesh-drop" ? "LoRa Mesh Failover" : "Queued Offline"}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center space-y-3">
                      <div className="w-12 h-12 rounded-full bg-resibo-emerald/10 border border-resibo-emerald/20 flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6 text-resibo-emerald" />
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-text-primary">Report Dispatched</h3>
                        <p className="text-[9px] text-text-secondary mt-1">
                          {grid === "online" ? "Uploaded in real-time" : grid === "mesh-drop" ? "Transmitted via LoRa mesh" : "Queued — synced on failover"}
                        </p>
                      </div>

                      <div className="bg-white/5 border border-white/5 rounded-xl p-2.5 w-full">
                        <div className="flex items-center justify-between text-[8px] font-mono text-text-muted uppercase tracking-wider mb-1">
                          <span>Trust Score</span>
                          <Shield className="w-3 h-3 text-resibo-emerald" />
                        </div>
                        <div className="flex items-baseline justify-center gap-0.5">
                          <span className="text-2xl font-bold font-mono text-gradient-emerald">{audit.trustScore}</span>
                          <span className="text-[9px] text-text-muted">/100</span>
                        </div>
                        <div className="mt-1 flex items-center justify-center gap-1">
                          <span className="w-1 h-1 rounded-full bg-resibo-emerald animate-pulse" />
                          <span className="text-[8px] text-resibo-emerald font-mono uppercase tracking-wider">HARDWARE VERIFIED</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Bar */}
                <div className="py-2 border-t border-border-subtle">
                  <div className="w-20 h-1 bg-white/20 rounded-full mx-auto" />
                </div>
              </div>
            </div>

            {/* Dashboard Operations Console */}
            <div className="macos-chrome overflow-hidden flex flex-col flex-1">
              {/* Window Header */}
              <div className="flex items-center gap-3 px-3 py-2 border-b border-border-subtle bg-white/[0.02]">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#fdbc40]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                </div>
                <div className="flex-1 text-center">
                  <span className="text-[10px] font-mono text-text-muted uppercase tracking-wider">EdgeResQ Operations Console</span>
                </div>
                <div className="flex items-center gap-2 text-text-muted">
                  {time === "night" ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
                  <GridIcon status={grid} className="w-3 h-3" />
                </div>
              </div>

              {/* Map/Console Area */}
              <div className={`flex-1 relative transition-colors duration-500 ${time === "night" ? "bg-[#06060c]" : "bg-[#0a0a14]"}`}>
                <div className="absolute inset-0 bg-dot-pattern opacity-30" />
                
                {/* SVG Map details */}
                <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  <polygon points="10%,20% 25%,12% 40%,15% 45%,28% 30%,40% 12%,35%" fill="rgba(255,255,255,0.01)" stroke="rgba(255,255,255,0.025)" strokeWidth="0.5" />
                  <polygon points="55%,30% 70%,22% 85%,25% 90%,45% 75%,60% 50%,55%" fill="rgba(255,255,255,0.01)" stroke="rgba(255,255,255,0.025)" strokeWidth="0.5" />
                  <polygon points="20%,50% 38%,45% 48%,55% 42%,70% 25%,75%" fill="rgba(255,255,255,0.008)" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
                  <line x1="15%" y1="20%" x2="50%" y2="35%" stroke="rgba(255,255,255,0.025)" strokeWidth="0.5" />
                  <line x1="55%" y1="25%" x2="30%" y2="60%" stroke="rgba(255,255,255,0.025)" strokeWidth="0.5" />
                  <line x1="20%" y1="55%" x2="75%" y2="50%" stroke="rgba(255,255,255,0.025)" strokeWidth="0.5" />
                  <path d="M 5% 80% Q 25% 50% 50% 44% T 95% 12%" fill="none" stroke="rgba(59,130,246,0.06)" strokeWidth="8" />
                </svg>

                {/* Map status indicators during Fusion / Dispatch */}
                {currentStep >= 2 && <IncidentDots calamity={calamity} />}

                {/* Scan line effect during step 2 */}
                {currentStep === 2 && (
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-resibo-emerald/40 to-transparent" style={{ animation: "scan-line 1.5s linear infinite" }} />
                  </div>
                )}

                {/* Live indicators */}
                <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                  <div className="flex gap-1.5">
                    <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5 text-[9px] font-mono text-text-muted uppercase">
                      Calamity: {calamity}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5 text-[9px] font-mono text-text-muted uppercase">
                      Grid: {grid}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5 text-[9px] font-mono text-text-muted uppercase">
                    Time: {time}
                  </span>
                </div>

                {/* Overlay Results Dashboard Panel - Liquid Glass */}
                <AnimatePresence>
                  {currentStep === 3 && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="absolute top-10 right-2 bottom-2 w-[290px] liquid-glass flex flex-col"
                    >
                      {/* Floating fluid blobs behind panel details */}
                      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
                        <div className="liquid-blob w-24 h-24 -top-8 -left-8 bg-resibo-emerald/20" />
                        <div className="liquid-blob w-24 h-24 -bottom-8 -right-8 bg-resibo-blue/20" />
                      </div>

                      <div className="relative z-10 p-3.5 flex-1 flex flex-col justify-between overflow-y-auto space-y-3.5">
                        <div className="flex items-center justify-between border-b border-white/5 pb-2">
                          <span className="text-[10px] font-bold text-text-primary">AI Rescue Audit</span>
                          <span className="text-[8px] font-mono px-1.5 py-0.5 bg-resibo-emerald/15 text-resibo-emerald rounded uppercase">VERIFIED</span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <span className="text-[8px] font-mono text-text-muted uppercase block">Incident ID</span>
                            <span className="text-xs font-mono text-text-primary">{audit.incidentId}</span>
                          </div>
                          <div>
                            <span className="text-[8px] font-mono text-text-muted uppercase block">Trust Score</span>
                            <span className="text-xs font-bold text-resibo-emerald">{audit.trustScore}%</span>
                          </div>
                          <div>
                            <span className="text-[8px] font-mono text-text-muted uppercase block">Triage Speed</span>
                            <span className="text-xs font-mono text-resibo-emerald font-bold">{audit.triageTime}</span>
                          </div>
                          <div>
                            <span className="text-[8px] font-mono text-text-muted uppercase block">Barangay</span>
                            <span className="text-xs text-text-primary truncate block">{audit.barangay}</span>
                          </div>
                        </div>

                        <div>
                          <span className="text-[8px] font-mono text-text-muted uppercase block mb-1">Dispatched Resources</span>
                          <div className="flex flex-wrap gap-1">
                            {audit.resources.map((r) => (
                              <span key={r} className="text-[8px] px-1.5 py-0.5 rounded bg-resibo-blue/10 text-resibo-blue border border-resibo-blue/10 font-mono">
                                {r}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <span className="text-[8px] font-mono text-text-muted uppercase block mb-1">Signals Verified</span>
                          <div className="space-y-0.5">
                            {audit.verifiedSignals.map((s) => (
                              <div key={s} className="flex items-center gap-1 text-[8px] text-text-secondary font-mono">
                                <span className="w-1 h-1 rounded-full bg-resibo-emerald" />
                                {s}
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="border-t border-white/5 pt-2">
                          <span className="text-[8px] font-mono text-text-muted uppercase block mb-0.5">AI Summary</span>
                          <p className="text-[9px] text-text-secondary leading-normal">{audit.auditSummary}</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Guide Prompt Overlay inside the map console */}
                <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between px-3 py-1.5 rounded-lg bg-black/60 border border-white/5 backdrop-blur-md">
                  <div className="flex items-center gap-2">
                    <MousePointerClick className="w-3.5 h-3.5 text-resibo-emerald animate-bounce" />
                    <span className="text-[9px] font-mono text-text-secondary">
                      {currentStep === 1 && "Phase 1: Setup Scenario. Scroll down to send report."}
                      {currentStep === 2 && "Phase 2: Ingest & Verification. Keep scrolling."}
                      {currentStep === 3 && "Phase 3: Dispatch Verified. Scroll to unlock."}
                    </span>
                  </div>
                  <div className="text-[8px] font-mono text-text-muted">
                    Scroll progress: {Math.round(scrollProgress * 100)}%
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Terminal / Live Pipeline Logs - Liquid Glass */}
          <div className="liquid-glass p-3 max-h-[160px] flex flex-col justify-between">
            <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
              <div className="liquid-blob w-32 h-32 -bottom-12 bg-purple-500/10" style={{ animationDelay: "-6s" }} />
            </div>

            <div className="relative z-10 flex items-center gap-2 border-b border-white/5 pb-1.5 mb-2 px-1">
              <Terminal className="w-3.5 h-3.5 text-text-muted" />
              <span className="text-[9px] font-mono text-text-muted uppercase tracking-wider">Live Pipeline Audit Logs</span>
            </div>

            <div className="relative z-10 flex-1 overflow-y-auto px-1 font-mono text-[10px] space-y-1 leading-normal text-text-secondary">
              {logs.map((line, idx) => {
                const color = line.includes("INTAKE")
                  ? "text-resibo-blue"
                  : line.includes("FUSION")
                  ? "text-amber-400"
                  : "text-resibo-emerald";
                return (
                  <div key={idx} className="flex gap-2">
                    <span className="text-text-muted">{line.substring(0, 10)}</span>
                    <span className={color}>{line.substring(10, 19)}</span>
                    <span>{line.substring(19)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
