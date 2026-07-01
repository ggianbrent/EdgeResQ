"use client";

import { useMemo, useState, type ComponentType } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  Battery,
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock,
  Cpu,
  Database,
  Eye,
  FileCheck2,
  LayoutDashboard,
  MapPin,
  Moon,
  Mountain,
  Radio,
  RotateCcw,
  Satellite,
  Send,
  Shield,
  Smartphone,
  Sun,
  Truck,
  Wifi,
  WifiOff,
  Wind,
} from "lucide-react";

type Calamity = "Landslide" | "Typhoon" | "Earthquake";
type Severity = "Moderate" | "High" | "Critical";
type Connectivity = "Online" | "Mesh fallback" | "Offline queue";
type GpsQuality = "Precise" | "Approximate" | "Weak";
type BatteryLevel = "High" | "Medium" | "Low";
type SensorData = "Complete" | "Partial" | "Unavailable";
type PhotoMetadata = "Available" | "Missing";
type TimeOfDay = "Day" | "Night";
type FlowPhase = "intake" | "processing" | "console" | "audit";
type OperatorStatus = "Needs Review" | "Verified" | "Rejected" | "Dispatched";
type IconComponent = ComponentType<{ className?: string }>;

type JudgeControls = {
  gpsQuality: GpsQuality;
  connectivity: Connectivity;
  batteryLevel: BatteryLevel;
  sensorData: SensorData;
  photoMetadata: PhotoMetadata;
  timeOfDay: TimeOfDay;
  dataset: string;
};

type CitizenReport = {
  calamity: Calamity;
  location: string;
  resources: string[];
};

type FullReport = CitizenReport & JudgeControls & {
  severity: Severity;
  id: string;
  trustScore: number;
  status: OperatorStatus;
  coordinates: string;
  reporter: string;
  submittedAgo: string;
  verificationEvidence: string[];
  cautionEvidence: string[];
  aiAssessment?: string;
};

const calamities: Array<{
  type: Calamity;
  iconName: "Mountain" | "Wind" | "Activity";
  defaultSeverity: Severity;
  defaultLocation: string;
  allResources: string[];
  defaultResources: string[];
}> = [
  {
    type: "Landslide",
    iconName: "Mountain",
    defaultSeverity: "Critical",
    defaultLocation: "Brgy. San Isidro",
    allResources: ["Heavy equipment", "Medic team", "Search and rescue", "Structural engineer", "Food packs"],
    defaultResources: ["Heavy equipment", "Medic team"],
  },
  {
    type: "Typhoon",
    iconName: "Wind",
    defaultSeverity: "High",
    defaultLocation: "Brgy. Malanday",
    allResources: ["Road clearing", "Generator", "Medic team", "Chainsaws", "Evacuation bus", "Food packs"],
    defaultResources: ["Road clearing", "Generator", "Medic team"],
  },
  {
    type: "Earthquake",
    iconName: "Activity",
    defaultSeverity: "Critical",
    defaultLocation: "Brgy. Concepcion",
    allResources: ["Search and rescue", "Medic team", "Structural engineer", "Heavy equipment", "Blood supply", "Food packs"],
    defaultResources: ["Search and rescue", "Medic team"],
  },
];

const datasetOptions = ["Yolanda (TY2013)", "Landslide Simulation", "EQ Simulation", "Custom Sim"];

const locationCoordinates: Record<string, string> = {
  "Brgy. San Isidro": "14.6507 N, 121.1029 E",
  "Brgy. Malanday": "14.7069 N, 120.9570 E",
  "Brgy. Concepcion": "14.6502 N, 121.0486 E",
  "Brgy. Poblacion": "14.5547 N, 121.0244 E",
  "Brgy. Payatas": "14.7145 N, 121.1042 E",
};

const severityStylesDark: Record<Severity, string> = {
  Moderate: "border-resibo-emerald/25 bg-resibo-emerald/10 text-resibo-emerald",
  High: "border-amber-400/25 bg-amber-400/10 text-amber-300",
  Critical: "border-red-400/25 bg-red-500/10 text-red-300",
};

const statusStyles: Record<OperatorStatus, string> = {
  "Needs Review": "border-amber-400/25 bg-amber-400/10 text-amber-300",
  Verified: "border-resibo-emerald/25 bg-resibo-emerald/10 text-resibo-emerald",
  Rejected: "border-red-400/25 bg-red-500/10 text-red-300",
  Dispatched: "border-resibo-emerald/25 bg-resibo-emerald/10 text-resibo-emerald",
};

const mapDotStyles: Record<Calamity, string> = {
  Landslide: "bg-red-500 shadow-red-500/40",
  Typhoon: "bg-resibo-emerald shadow-resibo-emerald/40",
  Earthquake: "bg-amber-400 shadow-amber-400/40",
};

function CalamityIcon({ name, className }: { name: "Mountain" | "Wind" | "Activity"; className?: string }) {
  if (name === "Mountain") return <Mountain className={className} />;
  if (name === "Wind") return <Wind className={className} />;
  return <Activity className={className} />;
}

function calcSeverity(calamity: Calamity): Severity {
  return calamity === "Typhoon" ? "High" : "Critical";
}

function calcTrust(r: CitizenReport & JudgeControls): number {
  let score = calcSeverity(r.calamity) === "Critical" ? 82 : 76;
  if (r.connectivity === "Online") score += 8;
  if (r.connectivity === "Mesh fallback") score += 3;
  if (r.connectivity === "Offline queue") score -= 4;
  if (r.gpsQuality === "Precise") score += 7;
  if (r.gpsQuality === "Approximate") score += 1;
  if (r.gpsQuality === "Weak") score -= 10;
  if (r.sensorData === "Complete") score += 7;
  if (r.sensorData === "Partial") score += 1;
  if (r.sensorData === "Unavailable") score -= 9;
  if (r.photoMetadata === "Available") score += 4;
  if (r.photoMetadata === "Missing") score -= 7;
  if (r.batteryLevel === "Low") score -= 3;
  return Math.max(38, Math.min(98, score));
}

function buildEvidence(r: CitizenReport & JudgeControls) {
  const verificationEvidence: string[] = [
    r.calamity === "Earthquake" ? "Seismic feed cross-check" : r.calamity === "Landslide" ? "Slope slippage cross-check" : "Weather advisory cross-check",
    r.connectivity === "Online" ? "Live network delivery" : r.connectivity,
  ];
  const cautionEvidence: string[] = [];
  if (r.gpsQuality === "Precise") verificationEvidence.push("Precise GPS lock");
  if (r.gpsQuality === "Approximate") cautionEvidence.push("Approximate GPS radius");
  if (r.gpsQuality === "Weak") cautionEvidence.push("Weak GPS quality");
  if (r.sensorData === "Complete") verificationEvidence.push("Sensor telemetry attached");
  if (r.sensorData === "Partial") cautionEvidence.push("Partial sensor telemetry");
  if (r.sensorData === "Unavailable") cautionEvidence.push("Sensor data unavailable");
  if (r.photoMetadata === "Available") verificationEvidence.push("Photo metadata available");
  if (r.photoMetadata === "Missing") cautionEvidence.push("Photo metadata missing");
  if (r.batteryLevel === "Low") cautionEvidence.push("Low device battery");
  if (r.timeOfDay === "Night") cautionEvidence.push("Night report — visibility review needed");
  return { verificationEvidence, cautionEvidence };
}

function buildFullReport(citizen: CitizenReport, judge: JudgeControls): FullReport {
  const combined = { ...citizen, ...judge };
  const trustScore = calcTrust(combined);
  const { verificationEvidence, cautionEvidence } = buildEvidence(combined);
  return {
    ...combined,
    severity: calcSeverity(citizen.calamity),
    id: "INC-26-0730",
    trustScore,
    status: trustScore >= 86 ? "Verified" : "Needs Review",
    coordinates: locationCoordinates[citizen.location] ?? "14.6507 N, 121.1029 E",
    reporter: "Citizen phone simulator",
    submittedAgo: "just now",
    verificationEvidence,
    cautionEvidence,
  };
}

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.38, ease: "easeOut" as const } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
};

const consoleIn = {
  hidden: { scale: 0.9, opacity: 0, y: 24 },
  visible: { scale: 1, opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 160, damping: 22, delay: 0.1 } },
  exit: { scale: 0.94, opacity: 0, y: 8, transition: { duration: 0.22 } },
};

export default function PhoneToConsoleFlow() {
  const [judge, setJudge] = useState<JudgeControls>({
    gpsQuality: "Precise",
    connectivity: "Online",
    batteryLevel: "High",
    sensorData: "Complete",
    photoMetadata: "Available",
    timeOfDay: "Day",
    dataset: "Flood Simulation",
  });

  const [calamityIdx, setCalamityIdx] = useState(0);
  const calamityConfig = calamities[calamityIdx];
  const [location, setLocation] = useState(calamityConfig.defaultLocation);
  const [resources, setResources] = useState<string[]>(calamityConfig.defaultResources);

  const [phase, setPhase] = useState<FlowPhase>("intake");
  const [submittedReports, setSubmittedReports] = useState<FullReport[]>([]);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [auditStep, setAuditStep] = useState(0);

  const citizen: CitizenReport = { calamity: calamityConfig.type, location, resources };
  const previewReport = useMemo(
    () => buildFullReport(citizen, judge),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [calamityIdx, location, resources, judge]
  );
  const activeReport = useMemo(() => {
    return submittedReports.find((r) => r.id === selectedReportId) ?? previewReport;
  }, [submittedReports, selectedReportId, previewReport]);

  const queueItems = useMemo(() => {
    return submittedReports.map((r) => ({
      id: r.id,
      calamity: r.calamity,
      location: r.location,
      severity: r.severity,
      status: r.status,
      age: r.submittedAgo,
    }));
  }, [submittedReports]);

  function pickCalamity(idx: number) {
    setCalamityIdx(idx);
    setLocation(calamities[idx].defaultLocation);
    setResources(calamities[idx].defaultResources);
  }

  function toggleResource(r: string) {
    setResources((prev) => prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]);
  }

  function updateJudge<K extends keyof JudgeControls>(key: K, val: JudgeControls[K]) {
    setJudge((prev) => ({ ...prev, [key]: val }));
  }

  async function sendReport() {
    setPhase("processing");

    const rawCoords = locationCoordinates[location] ?? "14.6507 N, 121.1029 E";
    const lat = parseFloat(rawCoords.split(" ")[0]);
    const lon = parseFloat(rawCoords.split(", ")[1].split(" ")[0]);

    try {
      console.log("Transmission initialized. Hitting backend engine...");
      
      const response = await fetch("http://localhost:3000/api/incidents/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: citizen.calamity.toLowerCase(), // e.g. "typhoon"
          latitude: lat,
          longitude: lon,
          severity: calcSeverity(citizen.calamity).toLowerCase(),
          resourcesNeeded: citizen.resources
        })
      });

      const result = await response.json();
      console.log("LGU Backend Response:", result);

      if (result.success) {
        const realTrustScore = result.trustScore !== undefined 
          ? result.trustScore * 100 
          : (result.data?.trustScore * 100) || 40;
          
        const realStatus = (result.incidentState || result.data?.status) === "pending" 
          ? "Needs Review" 
          : "Verified";

        const { verificationEvidence, cautionEvidence } = buildEvidence({...citizen, ...judge});
        
        const liveReport: FullReport = {
          ...citizen,
          ...judge,
          severity: calcSeverity(citizen.calamity),
          id: result.incidentId || `INC-26-${String(730 + submittedReports.length).padStart(4, "0")}`,
          trustScore: realTrustScore,
          status: realStatus,
          coordinates: rawCoords,
          reporter: "Citizen Phone",
          submittedAgo: "just now",
          verificationEvidence,
          cautionEvidence,
          aiAssessment: result.assessment || result.data?.assessment // Catch Gemini's output!
        };

        setSubmittedReports((prev) => [...prev, liveReport]);
        setSelectedReportId(liveReport.id);
      } else {
        console.error("Backend rejected the payload.");
      }
    } catch (error) {
      console.error("Network failed. Is the backend running?", error);
      const fallback = buildFullReport(citizen, judge);
      setSubmittedReports((prev) => [...prev, { ...fallback, id: `INC-26-FALLBACK` }]);
      setSelectedReportId(`INC-26-FALLBACK`);
    }
  }

  function resetFlow() {
    setPhase("intake");
    setSelectedReportId(null);
  }

  function triggerVerify(reportId: string) {
    setPhase("audit");
    setIsVerifying(true);
    setAuditStep(0);
    
    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep += 1;
      if (currentStep <= 3) {
        setAuditStep(currentStep);
      } else {
        clearInterval(interval);
        setSubmittedReports((prev) =>
          prev.map((r) => (r.id === reportId ? { ...r, status: "Verified" } : r))
        );
        setIsVerifying(false);
      }
    }, 600);
  }

  function updateReportStatus(reportId: string, status: OperatorStatus) {
    setSubmittedReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status } : r))
    );
  }

  return (
    <section
      id="phone-console"
      className="relative flex flex-col overflow-hidden bg-[#020204]"
      style={{ height: "calc(100dvh - 4rem)", marginTop: "4rem" }}
    >
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.05]" />
      <div className="absolute left-1/2 top-0 h-[360px] w-[700px] -translate-x-1/2 rounded-full bg-gradient-radial from-resibo-emerald/6 via-transparent to-transparent blur-3xl pointer-events-none" />

      {/* TOP BAR — JUDGE CONTROLS */}
      <TopBar judge={judge} onUpdate={updateJudge} phase={phase} trustScore={activeReport.trustScore} activeStatus={activeReport.status} />

      {/* Starting point fullscreen experience recommendation note */}
      {phase === "intake" && (
        <div className="w-full bg-amber-400/10 border-b border-amber-400/20 px-4 py-2 flex items-center justify-between text-xs text-amber-300 font-mono shrink-0">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            <span>Note: For the best experience, please use a maximized browser window.</span>
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div className="relative z-10 flex flex-1 items-center justify-center overflow-hidden px-4 py-3 sm:px-6">
        <AnimatePresence mode="wait">
          {phase === "intake" && (
            <motion.div
              key="intake"
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, scale: 0.88, x: -80, transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] } }}
              className="flex w-full items-center justify-center"
            >
              <PhoneView
                calamityIdx={calamityIdx}
                location={location}
                resources={resources}
                trustScore={previewReport.trustScore}
                onPickCalamity={pickCalamity}
                onChangeLocation={setLocation}
                onToggleResource={toggleResource}
                onSend={sendReport}
                connectivity={judge.connectivity}
                timeOfDay={judge.timeOfDay}
              />
            </motion.div>
          )}

          {phase === "processing" && (
            <motion.div key="processing" variants={fadeUp} initial="hidden" animate="visible" exit="exit" className="w-full max-w-3xl">
              <ProcessingView report={activeReport} onOpenConsole={() => setPhase("console")} />
            </motion.div>
          )}

          {phase === "console" && (
            <motion.div key="console" variants={consoleIn} initial="hidden" animate="visible" exit="exit" className="flex h-full w-full max-w-7xl flex-col">
              <ConsoleView
                report={activeReport}
                queueItems={queueItems}
                operatorStatus={activeReport.status}
                mapDotClass={mapDotStyles[activeReport.calamity]}
                onAction={(status) => {
                  if (status === "Verified") {
                    triggerVerify(activeReport.id);
                  } else {
                    updateReportStatus(activeReport.id, status);
                  }
                }}
                onReset={resetFlow}
                onSelectReport={(id) => setSelectedReportId(id)}
              />
            </motion.div>
          )}

          {phase === "audit" && (
            <motion.div key="audit" variants={fadeUp} initial="hidden" animate="visible" exit="exit" className="w-full max-w-4xl">
              <AuditView
                report={activeReport}
                isVerifying={isVerifying}
                auditStep={auditStep}
                onSendAnother={() => {
                  setPhase("intake");
                  setSelectedReportId(null);
                }}
                onBackToConsole={() => {
                  setPhase("console");
                }}
                onLearnMore={() => {
                  if (document.fullscreenElement) {
                    document.exitFullscreen().catch(() => {});
                  }
                  setPhase("console");
                  setTimeout(() => {
                    const el = document.getElementById("hero");
                    if (el) {
                      el.scrollIntoView({ behavior: "smooth" });
                    }
                  }, 100);
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* BOTTOM STATUS BAR */}
      <div className="relative z-20 shrink-0 border-t border-white/[0.04] bg-black/50 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 sm:px-6">
          <div className="flex items-center gap-2 text-[10px] font-mono text-text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-resibo-emerald animate-pulse" />
            {phase === "intake" ? "Choose calamity, confirm location, pick resources — then send." : phase === "processing" ? "Report transmitted. Opening LGU console…" : "LGU console active. Take action on the report."}
          </div>
          {phase !== "intake" && (
            <button onClick={resetFlow} className="flex items-center gap-1.5 rounded-lg border border-white/8 bg-white/5 px-2.5 py-1.5 text-[10px] font-mono text-text-secondary transition hover:text-text-primary">
              <RotateCcw className="h-3 w-3" />Reset
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function TopBar({ judge, onUpdate, phase, trustScore, activeStatus }: {
  judge: JudgeControls;
  onUpdate: <K extends keyof JudgeControls>(key: K, val: JudgeControls[K]) => void;
  phase: FlowPhase;
  trustScore: number;
  activeStatus: OperatorStatus;
}) {
  return (
    <div className="relative z-20 shrink-0 border-b border-white/[0.05] bg-black/60 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/20 bg-amber-400/8 px-2.5 py-1 text-[9px] font-mono uppercase tracking-[0.18em] text-amber-400/80">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
              Judge Controls
            </span>
          </div>
          <div className="hidden h-4 w-px bg-white/10 sm:block" />
          <div className="flex flex-wrap items-center gap-2">
            <JudgeSelect icon={Satellite} label="GPS" value={judge.gpsQuality} options={["Precise", "Approximate", "Weak"]} onChange={(v) => onUpdate("gpsQuality", v as GpsQuality)} />
            <JudgeSelect icon={judge.connectivity === "Online" ? Wifi : judge.connectivity === "Mesh fallback" ? Radio : WifiOff} label="Net" value={judge.connectivity} options={["Online", "Mesh fallback", "Offline queue"]} onChange={(v) => onUpdate("connectivity", v as Connectivity)} />
            <JudgeSelect icon={Battery} label="Bat" value={judge.batteryLevel} options={["High", "Medium", "Low"]} onChange={(v) => onUpdate("batteryLevel", v as BatteryLevel)} />
            <JudgeSelect icon={Cpu} label="Sensors" value={judge.sensorData} options={["Complete", "Partial", "Unavailable"]} onChange={(v) => onUpdate("sensorData", v as SensorData)} />
            <JudgeSelect icon={Camera} label="Photo" value={judge.photoMetadata} options={["Available", "Missing"]} onChange={(v) => onUpdate("photoMetadata", v as PhotoMetadata)} />
            <JudgeSelect icon={judge.timeOfDay === "Day" ? Sun : Moon} label="Time" value={judge.timeOfDay} options={["Day", "Night"]} onChange={(v) => onUpdate("timeOfDay", v as TimeOfDay)} />
            <div className="hidden h-4 w-px bg-white/10 sm:block" />
            <JudgeSelect icon={Database} label="Dataset" value={judge.dataset} options={datasetOptions} onChange={(v) => onUpdate("dataset", v)} highlight={judge.dataset === "Yolanda (TY2013)"} />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <StatPill label="Trust" value={`${trustScore}`} icon={Shield} />
            <StatPill label="Status" value={activeStatus === "Needs Review" ? "Review" : activeStatus} icon={FileCheck2} />
            <StatPill label="Phase" value={phase === "intake" ? "Intake" : phase === "processing" ? "Verify" : "Console"} icon={Activity} />
          </div>
        </div>
      </div>
    </div>
  );
}

function JudgeSelect({ icon: Icon, label, value, options, onChange, highlight = false }: {
  icon: IconComponent; label: string; value: string; options: string[]; onChange: (v: string) => void; highlight?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] font-mono transition ${
          highlight
            ? "border-amber-400/25 bg-amber-400/8 hover:bg-amber-400/12"
            : "border-white/[0.08] bg-white/[0.04] hover:border-white/15 hover:bg-white/[0.07]"
        }`}
      >
        <Icon className={`h-3 w-3 ${highlight ? "text-amber-400" : "text-text-muted"}`} />
        <span className="text-text-muted">{label}</span>
        <span className={`font-semibold ${highlight ? "text-amber-300" : "text-text-primary"}`}>{value}</span>
        <ChevronDown className={`h-2.5 w-2.5 transition-transform ${highlight ? "text-amber-400" : "text-text-muted"} ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute left-0 top-[calc(100%+4px)] z-50 min-w-[160px] overflow-hidden rounded-xl border border-white/15 bg-[#111118] shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => { onChange(opt); setOpen(false); }}
              className={`w-full px-3 py-2 text-left text-[11px] font-mono transition hover:bg-white/[0.06] ${
                opt === value ? "text-resibo-emerald" : "text-text-secondary"
              }`}
            >
              {opt === value ? "• " : "  "}{opt}
              {opt === "Yolanda (TY2013)" && <span className="ml-2 rounded-full bg-amber-400/15 px-1.5 py-0.5 text-[8px] text-amber-400">Real data</span>}
              {opt !== "Yolanda (TY2013)" && opt.includes("Simulation") && <span className="ml-2 rounded-full bg-white/[0.05] px-1.5 py-0.5 text-[8px] text-text-muted">Sim</span>}
              {opt === "Custom Sim" && <span className="ml-2 rounded-full bg-white/[0.05] px-1.5 py-0.5 text-[8px] text-text-muted">Sim</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function StatPill({ label, value, icon: Icon }: { label: string; value: string; icon: IconComponent }) {
  return (
    <div className="hidden items-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-1.5 sm:flex">
      <Icon className="h-3 w-3 text-text-muted" />
      <span className="text-[9px] font-mono uppercase tracking-wider text-text-muted">{label}</span>
      <span className="font-mono text-[11px] font-bold text-text-primary">{value}</span>
    </div>
  );
}

function PhoneView({ calamityIdx, location, resources, trustScore, onPickCalamity, onChangeLocation, onToggleResource, onSend, connectivity, timeOfDay }: {
  calamityIdx: number; location: string; resources: string[]; trustScore: number;
  onPickCalamity: (i: number) => void; onChangeLocation: (l: string) => void;
  onToggleResource: (r: string) => void; onSend: () => void;
  connectivity: Connectivity; timeOfDay: TimeOfDay;
}) {
  const config = calamities[calamityIdx];

  return (
    <div className="phone-bezel-white flex w-[300px] flex-col overflow-hidden sm:w-[340px]" style={{ maxHeight: "calc(100dvh - 4rem - 52px - 40px - 16px)", minHeight: 0 }}>
      <div className="flex shrink-0 justify-center pb-1 pt-3">
        <div className="h-[18px] w-[72px] rounded-full bg-gray-900" />
      </div>

      <div className="flex shrink-0 items-center justify-between border-b border-gray-100 bg-white px-4 py-2.5">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500 text-white shadow-sm">
            <Smartphone className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[12px] font-bold text-gray-900">EdgeResQ</div>
            <div className="text-[8px] font-mono uppercase tracking-wider text-gray-400">Report Incident</div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-gray-400">
          {connectivity === "Online" ? <Wifi className="h-3.5 w-3.5 text-emerald-500" /> : connectivity === "Mesh fallback" ? <Radio className="h-3.5 w-3.5 text-emerald-500" /> : <WifiOff className="h-3.5 w-3.5 text-red-400" />}
          <span className="text-[10px] font-mono text-gray-400">{timeOfDay === "Night" ? "Night" : "Day"}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col overflow-y-auto bg-gray-50 p-3 gap-3">
        {/* Calamity */}
        <div>
          <label className="mb-2 block text-[10px] font-bold uppercase tracking-[0.12em] text-gray-500">
            What happened? <span className="text-red-400">*</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            {calamities.map((c, idx) => {
              const active = idx === calamityIdx;
              return (
                <button
                  key={c.type}
                  onClick={() => onPickCalamity(idx)}
                  className={`flex flex-col items-center gap-2 rounded-2xl border-2 py-2.5 transition-all ${active ? "border-emerald-400 bg-emerald-50 shadow-md shadow-emerald-100" : "border-gray-200 bg-white hover:border-gray-300"}`}
                >
                  <div className={`p-1.5 rounded-xl border ${active ? "border-emerald-200 bg-emerald-100 text-emerald-600" : "border-gray-100 bg-gray-50 text-gray-400"}`}>
                    <CalamityIcon name={c.iconName} className="h-6 w-6" />
                  </div>
                  <span className={`text-[10px] font-bold ${active ? "text-emerald-700" : "text-gray-600"}`}>{c.type}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Location — GPS auto-fill, manually editable */}
        <div>
          <label className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-gray-500">
            <MapPin className="h-3 w-3 text-emerald-500" />
            Location
            <span className="inline-flex items-center gap-1 ml-1 rounded-full bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[8px] font-mono text-emerald-500">
              <Satellite className="h-2 w-2" /> GPS
            </span>
          </label>
          <div className="relative">
            <MapPin className="absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-500 pointer-events-none" />
            <input
              type="text"
              value={location}
              onChange={(e) => onChangeLocation(e.target.value)}
              placeholder="Enter location…"
              className="w-full rounded-2xl border-2 border-gray-200 bg-white py-2.5 pl-9 pr-3.5 text-sm font-medium text-gray-800 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 placeholder:text-gray-400"
            />
          </div>
        </div>

        {/* Resources checklist */}
        <div>
          <label className="mb-2 block text-[10px] font-bold uppercase tracking-[0.12em] text-gray-500">
            What do you need? <span className="text-red-400">*</span>
          </label>
          <div className="space-y-1.5">
            {config.allResources.map((r) => {
              const checked = resources.includes(r);
              return (
                <button
                  key={r}
                  onClick={() => onToggleResource(r)}
                  className={`flex w-full items-center gap-2.5 rounded-xl border-2 px-3 py-2 text-left transition-all ${checked ? "border-emerald-300 bg-emerald-50 shadow-sm" : "border-gray-200 bg-white hover:border-gray-300"}`}
                >
                  <div className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 transition-all ${checked ? "border-emerald-500 bg-emerald-500" : "border-gray-300 bg-white"}`}>
                    {checked && (
                      <svg className="h-2.5 w-2.5 text-white" viewBox="0 0 10 10" fill="none">
                        <path d="M2 5l2.5 2.5L8 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                  <span className={`text-xs font-medium ${checked ? "text-emerald-800" : "text-gray-600"}`}>{r}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Pinned bottom: Trust + Send (always visible) ── */}
      <div className="shrink-0 bg-gray-50 border-t border-gray-100 px-3 py-2.5 flex flex-col gap-2">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 flex items-center justify-between">
          <div>
            <div className="text-[9px] font-mono uppercase tracking-wider text-emerald-500">Trust Score</div>
            <div className="text-[9px] text-emerald-600 mt-0.5">Based on telemetry</div>
          </div>
          <div className="font-mono text-3xl font-bold text-emerald-600">{trustScore}</div>
        </div>
        <button
          onClick={onSend}
          disabled={resources.length === 0}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 transition disabled:opacity-40 hover:shadow-emerald-500/35 active:scale-[0.98]"
        >
          <Send className="h-4 w-4" />
          Send Report
        </button>
      </div>

      <div className="shrink-0 border-t border-gray-100 bg-white py-2">
        <div className="mx-auto h-1 w-20 rounded-full bg-gray-300" />
      </div>
    </div>
  );
}

function ProcessingView({ report, onOpenConsole }: { report: FullReport; onOpenConsole: () => void }) {
  const syncText = report.connectivity === "Online" ? "Live network delivery confirmed" : report.connectivity === "Mesh fallback" ? "Mesh packet relayed to LGU console" : "Offline queue synced after reconnect";
  const checks: Array<{ label: string; icon: IconComponent }> = [
    { label: "Report payload received", icon: Smartphone },
    { label: syncText, icon: report.connectivity === "Online" ? Wifi : report.connectivity === "Mesh fallback" ? Radio : WifiOff },
    { label: "Telemetry & conditions verified", icon: Cpu },
    { label: `Trust score computed: ${report.trustScore}/100`, icon: Shield },
    { label: `${report.verificationEvidence.length} verification signals found`, icon: CheckCircle2 },
  ];

  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full border border-resibo-emerald/15 bg-resibo-emerald/8 px-3 py-1 text-[10px] font-mono uppercase tracking-[0.18em] text-resibo-emerald">Processing</span>
        <h2 className="mt-3 text-2xl font-bold text-text-primary sm:text-3xl">Report prepared for LGU triage.</h2>
        <p className="mt-2 text-sm text-text-secondary">The phone handoff becomes one incident record in the console queue.</p>
      </div>
      <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-5">
        {checks.map((check, i) => {
          const Icon = check.icon;
          return (
            <motion.div key={check.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="rounded-xl border border-white/6 bg-white/[0.03] p-3">
              <div className="mb-2 flex items-center justify-between">
                <Icon className="h-4 w-4 text-resibo-emerald" />
                <span className="font-mono text-[10px] text-text-muted">0{i + 1}</span>
              </div>
              <p className="text-[11px] leading-snug text-text-secondary">{check.label}</p>
            </motion.div>
          );
        })}
      </div>
      <motion.button initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.65 }} onClick={onOpenConsole} className="inline-flex items-center gap-2 rounded-xl bg-resibo-emerald text-black px-6 py-3 text-sm font-bold shadow-lg shadow-resibo-emerald/15 transition hover:scale-[1.02] active:scale-[0.98]">
        <LayoutDashboard className="h-4 w-4 text-black" />Open LGU Console
      </motion.button>
    </div>
  );
}

function ConsoleView({
  report,
  queueItems,
  operatorStatus,
  mapDotClass,
  onAction,
  onReset,
  onSelectReport,
}: {
  report: FullReport;
  queueItems: Array<{ id: string; calamity: string; location: string; severity: string; status: string; age: string }>;
  operatorStatus: OperatorStatus;
  mapDotClass: string;
  onAction: (s: OperatorStatus) => void;
  onReset: () => void;
  onSelectReport: (id: string) => void;
}) {
  const [activeSignal, setActiveSignal] = useState<string | null>(null);

  return (
    <div className="flex h-full flex-col gap-3 lg:flex-row">
      <aside className="glass-strong flex w-full shrink-0 flex-col overflow-hidden rounded-xl lg:w-[250px]">
        <div className="border-b border-border-subtle p-3">
          <h2 className="text-xs font-semibold text-text-primary">Incident Queue</h2>
          <p className="mt-0.5 text-[10px] text-text-muted">Your report enters the queue first.</p>
        </div>
        <div className="flex-1 space-y-2 overflow-y-auto p-2">
          {queueItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-center p-4">
              <span className="text-[10px] font-mono text-text-muted">No active incidents</span>
            </div>
          ) : (
            queueItems.map((item) => {
              const isActive = item.id === report.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectReport(item.id)}
                  className={`w-full text-left rounded-lg border p-2.5 transition-all block ${
                    isActive
                      ? "border-resibo-emerald/35 bg-resibo-emerald/8"
                      : "border-white/6 bg-white/[0.025] hover:border-white/12 hover:bg-white/[0.04]"
                  }`}
                >
                  <div className="mb-1.5 flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-[10px] text-text-primary">{item.id}</div>
                      <div className="text-xs font-medium text-text-primary">{item.calamity}</div>
                    </div>
                    <span className={`rounded-full border px-1.5 py-0.5 text-[8px] font-mono ${severityStylesDark[item.severity as Severity] ?? severityStylesDark.Moderate}`}>{item.severity}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-text-secondary">
                    <MapPin className="h-3 w-3 text-text-muted shrink-0" />
                    <span>{item.location}</span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="text-[9px] text-text-muted">{item.age}</span>
                    <span className={`rounded-full border px-1.5 py-0.5 text-[8px] font-mono ${statusStyles[item.status as OperatorStatus] ?? statusStyles["Needs Review"]}`}>{item.status}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      <div className="macos-chrome flex flex-1 flex-col overflow-hidden">
        <div className="flex items-center gap-2.5 border-b border-border-subtle bg-white/[0.02] px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
          <span className="h-2 w-2 rounded-full bg-[#fdbc40]" />
          <span className="h-2 w-2 rounded-full bg-[#28c840]" />
          <div className="flex-1 text-center text-[9px] font-mono uppercase tracking-[0.2em] text-text-muted">LGU Response Surface</div>
          <Radio className="h-3.5 w-3.5 text-resibo-emerald" />
        </div>
        <div className={`relative flex-1 transition-colors duration-500 ${report.timeOfDay === "Night" ? "bg-[#05050b]" : "bg-[#080813]"}`}>
          <div className="absolute inset-0 bg-dot-pattern opacity-30" />
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <polygon points="10,22 30,14 45,20 38,38 15,42" fill="rgba(255,255,255,0.012)" stroke="rgba(255,255,255,0.025)" strokeWidth="0.5" />
            <polygon points="55,25 78,20 90,42 72,58 50,50" fill="rgba(255,255,255,0.012)" stroke="rgba(255,255,255,0.025)" strokeWidth="0.5" />
            <path d="M 4 78 Q 24 50 50 45 T 96 12" fill="none" stroke="rgba(52,211,153,0.08)" strokeWidth="10" />
          </svg>
          <div className="absolute left-[43%] top-[45%]">
            <div className="relative">
              <span className={`block h-4 w-4 rounded-full shadow-lg ${mapDotClass}`} />
              <span className={`absolute inset-0 h-4 w-4 rounded-full ${mapDotClass} animate-ping-slow`} />
              <span className="absolute left-6 top-1/2 -translate-y-1/2 whitespace-nowrap rounded bg-black/65 px-2 py-1 text-[10px] font-mono text-text-secondary">{report.location}</span>
            </div>
          </div>
          {operatorStatus === "Dispatched" && (
            <>
              <div className="absolute left-[18%] top-[66%] rounded-full border border-resibo-emerald/20 bg-black/70 px-3 py-2 text-xs text-text-secondary"><Truck className="mr-1 inline h-3.5 w-3.5 text-resibo-emerald" />Rescue Unit 2</div>
              <div className="absolute right-[14%] top-[30%] rounded-full border border-resibo-emerald/20 bg-black/70 px-3 py-2 text-xs text-text-secondary"><Clock className="mr-1 inline h-3.5 w-3.5 text-resibo-emerald" />ETA 8 min</div>
            </>
          )}
          <div className="absolute bottom-3 left-3 right-3 grid gap-2 md:grid-cols-3">
            <ConsoleHint icon={Eye} title="Review" text="Operator reviews report before dispatch." />
            <ConsoleHint icon={Shield} title="Evidence" text="Signals explain the trust score." />
            <ConsoleHint icon={Truck} title="Dispatch" text="Unit and ETA appear after action." />
          </div>
        </div>
      </div>

      <aside className="glass-strong flex w-full shrink-0 flex-col overflow-hidden rounded-xl lg:w-[290px]">
        <div className="border-b border-border-subtle p-3">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="font-mono text-[10px] text-text-muted">{report.id}</span>
            <span className={`rounded-full border px-2 py-0.5 text-[9px] font-mono ${statusStyles[operatorStatus]}`}>{operatorStatus}</span>
          </div>
          <h2 className="text-base font-bold text-text-primary">{report.calamity} Report</h2>
          <p className="mt-0.5 text-[11px] text-text-secondary">{report.location}</p>
        </div>
        
        <div className="flex-1 space-y-3 overflow-y-auto p-3">
          <div className="grid grid-cols-[72px_1fr] gap-2">
            <div className="rounded-xl border border-resibo-emerald/15 bg-resibo-emerald/8 p-2 text-center">
              <div className="font-mono text-2xl font-bold text-resibo-emerald">{report.trustScore}</div>
              <div className="text-[7px] font-mono uppercase tracking-wider text-text-muted">Trust</div>
            </div>
            <div className="space-y-1.5 text-[11px]">
              <DetailRow label="Location" value={report.location} />
              <DetailRow label="Coords" value={report.coordinates} />
              <DetailRow label="Source" value="Citizen phone" />
            </div>
          </div>

          {/* AI Rescue Audit Panel (What they have & What to send) */}
          {(operatorStatus === "Verified" || operatorStatus === "Dispatched") && (
            <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-2.5 space-y-2">
              <div className="flex items-center justify-between border-b border-white/5 pb-1">
                <div className="flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-amber-400" />
                  <span className="text-[9px] font-bold text-text-primary uppercase tracking-wider">AI Rescue Audit</span>
                </div>
                <span className="text-[7px] font-mono px-1.5 py-0.5 bg-amber-400/15 text-amber-400 rounded uppercase font-bold">VERIFIED</span>
              </div>
              
              <div className="space-y-2">
                <div>
                  <span className="text-[7px] font-mono text-text-muted uppercase tracking-wider block mb-0.5">
                    What they have at the moment
                  </span>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 rounded bg-black/30 p-1.5 text-[8px] font-mono text-text-secondary">
                    <div>
                      <span className="text-text-muted">GPS:</span> <span className="text-text-primary font-bold">{report.gpsQuality}</span>
                    </div>
                    <div>
                      <span className="text-text-muted">Net:</span> <span className="text-text-primary font-bold">{report.connectivity}</span>
                    </div>
                    <div>
                      <span className="text-text-muted">Bat:</span> <span className="text-text-primary font-bold">{report.batteryLevel}</span>
                    </div>
                    <div>
                      <span className="text-text-muted">Sensors:</span> <span className="text-text-primary font-bold">{report.sensorData}</span>
                    </div>
                    <div>
                      <span className="text-text-muted">EXIF:</span> <span className="text-text-primary font-bold">{report.photoMetadata}</span>
                    </div>
                    <div>
                      <span className="text-text-muted">Score:</span> <span className="text-amber-400 font-bold">{report.trustScore}%</span>
                    </div>
                  </div>
                </div>

                <div>
                  <span className="text-[7px] font-mono text-text-muted uppercase tracking-wider block mb-0.5">
                    What to send
                  </span>
                  <div className="rounded bg-white/[0.02] border border-white/10 p-1.5 text-[9px] space-y-1">
                    <div className="flex flex-wrap gap-1">
                      {report.resources.map((r) => (
                        <span key={r} className="rounded bg-white/5 border border-white/10 px-1 py-0.5 text-[8px] text-text-primary font-mono font-bold">
                          {r}
                        </span>
                      ))}
                    </div>
                    <p className="text-[8px] text-text-secondary leading-normal font-mono">
                      <span className="text-amber-400 font-bold">Deploy:</span> Verified assets to <span className="text-text-primary">{report.coordinates}</span>. Severity: <span className="text-red-400 font-bold">{report.severity}</span>.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div>
            <span className="mb-1.5 block text-[9px] font-mono uppercase tracking-wider text-text-muted">Resources</span>
            <div className="flex flex-wrap gap-1">
              {report.resources.map((r) => <span key={r} className="rounded border border-resibo-emerald/15 bg-resibo-emerald/10 px-1.5 py-0.5 text-[9px] text-resibo-emerald">{r}</span>)}
            </div>
          </div>
          <div>
            <span className="mb-1.5 block text-[9px] font-mono uppercase tracking-wider text-text-muted">Evidence (Click to audit)</span>
            <div className="space-y-1">
              {report.verificationEvidence.map((s) => (
                <SignalRow
                  key={s}
                  label={s}
                  positive
                  active={activeSignal === s}
                  onClick={() => setActiveSignal(activeSignal === s ? null : s)}
                />
              ))}
              {report.cautionEvidence.map((s) => (
                <SignalRow
                  key={s}
                  label={s}
                  active={activeSignal === s}
                  onClick={() => setActiveSignal(activeSignal === s ? null : s)}
                />
              ))}
            </div>
          </div>
          {operatorStatus === "Dispatched" && (
            <div className="rounded-xl border border-resibo-emerald/15 bg-resibo-emerald/8 p-2.5">
              <div className="mb-1 text-[9px] font-mono uppercase tracking-wider text-resibo-emerald">Dispatch</div>
              <p className="text-[11px] text-text-secondary">Rescue Unit 2 assigned. ETA 8 min.</p>
            </div>
          )}
        </div>

        <div className="border-t border-border-subtle p-2.5">
          <div className="grid grid-cols-2 gap-1.5">
            <ActionButton label="Verify" tone="emerald" active={operatorStatus === "Verified"} onClick={() => onAction("Verified")} />
            <ActionButton label="Review" tone="amber" active={operatorStatus === "Needs Review"} onClick={() => onAction("Needs Review")} />
            <ActionButton label="Reject" tone="red" active={operatorStatus === "Rejected"} onClick={() => onAction("Rejected")} />
            <ActionButton label="Dispatch" tone="emerald" active={operatorStatus === "Dispatched"} onClick={() => onAction("Dispatched")} />
            <button onClick={onReset} className="col-span-2 rounded-lg border border-white/8 bg-white/5 px-2.5 py-2 text-[11px] font-semibold text-text-secondary transition hover:text-text-primary">Reset to Intake</button>
          </div>
        </div>
      </aside>
    </div>
  );
}

function SignalRow({
  label,
  positive = false,
  active,
  onClick,
}: {
  label: string;
  positive?: boolean;
  active: boolean;
  onClick: () => void;
}) {
  const signalDetails: Record<string, string> = {
    "Slope slippage cross-check": "Slope: 34° | Saturation: 84% (Threshold: 70%)",
    "Weather advisory cross-check": "PAGASA Signal #3 | Rainfall: 54mm/hr",
    "PHIVOLCS Seismic Feed": "Station Match: Mag 5.2, Depth 10km",
    "Device Gyroscope": "Accel: 1.25G | Pitch: -8° | Delta Z: 1.1m",
    "Live network delivery": "Ping: 42ms | Route: Active LTE Cell",
    "Mesh fallback": "Hops: 2 | RSSI: -92dBm | Battery: 64%",
    "Offline queue": "Buffered: 14m ago | Sync: 1.4s",
    "GPS Altitude Check": "Altitude: 124m | HDOP: 1.1 (Precise)",
    "Meta Population Layer": "Density index: 1,240/km² (High risk)",
    "Report Clustering": "Cluster match: 3 reports in 500m radius",
  };

  const detailText = signalDetails[label] ?? "Verified payload telemetry.";

  return (
    <div
      onClick={onClick}
      className={`rounded-lg border transition-all duration-200 p-2 text-[10px] cursor-pointer flex flex-col gap-1.5 select-none ${
        active
          ? "border-amber-400/30 bg-amber-400/5 text-amber-300"
          : "border-white/6 bg-white/[0.025] text-text-secondary hover:border-white/12 hover:bg-white/[0.04]"
      }`}
    >
      <div className="flex items-center gap-1.5">
        {positive ? (
          <CheckCircle2 className="h-3 w-3 shrink-0 text-resibo-emerald" />
        ) : (
          <AlertTriangle className="h-3 w-3 shrink-0 text-amber-300" />
        )}
        <span className="flex-1 font-mono font-medium">{label}</span>
        <span className="text-[8px] opacity-50">{active ? "Hide" : "Audit"}</span>
      </div>
      {active && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="border-t border-white/5 pt-1.5 text-[9px] text-text-muted leading-relaxed font-mono"
        >
          {detailText}
        </motion.div>
      )}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-text-muted shrink-0">{label}</span>
      <span className="truncate text-right text-text-primary">{value}</span>
    </div>
  );
}

function ConsoleHint({ icon: Icon, title, text }: { icon: IconComponent; title: string; text: string }) {
  return (
    <div className="rounded-xl border border-white/6 bg-black/60 p-2.5 backdrop-blur-md">
      <div className="mb-1 flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-wider text-text-muted">
        <Icon className="h-3.5 w-3.5 text-resibo-emerald" />{title}
      </div>
      <p className="text-[10px] leading-relaxed text-text-secondary">{text}</p>
    </div>
  );
}

function ActionButton({ label, tone, active, onClick }: { label: string; tone: "emerald" | "amber" | "red"; active: boolean; onClick: () => void }) {
  const cls = tone === "emerald"
    ? active
      ? "border-resibo-emerald/50 bg-resibo-emerald/25 text-resibo-emerald shadow-[0_0_12px_rgba(16,185,129,0.2)]"
      : "border-resibo-emerald/20 bg-resibo-emerald/10 text-resibo-emerald hover:bg-resibo-emerald/15"
    : tone === "amber"
    ? active
      ? "border-amber-400/50 bg-amber-400/25 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.2)]"
      : "border-amber-400/20 bg-amber-400/10 text-amber-300 hover:bg-amber-400/15"
    : active
    ? "border-red-400/50 bg-red-500/25 text-red-300 shadow-[0_0_12px_rgba(248,113,113,0.2)]"
    : "border-red-400/20 bg-red-500/10 text-red-300 hover:bg-red-500/15";
  return <button onClick={onClick} className={`rounded-lg border px-2.5 py-2 text-[11px] font-semibold transition ${cls}`}>{label}</button>;
}

function AuditView({
  report,
  isVerifying,
  auditStep,
  onSendAnother,
  onBackToConsole,
  onLearnMore,
}: {
  report: FullReport;
  isVerifying: boolean;
  auditStep: number;
  onSendAnother: () => void;
  onBackToConsole: () => void;
  onLearnMore: () => void;
}) {
  const auditSteps = [
    "Reading hardware-anchored device logs...",
    "Cross-referencing external telemetry (PAGASA / PHIVOLCS)...",
    "Calculating sensor payload consistency...",
    "Generating structured audit & dispatch suggestions...",
  ];

  if (isVerifying) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center space-y-6 max-w-lg mx-auto">
        <div className="relative flex items-center justify-center h-20 w-20">
          <span className="absolute inset-0 rounded-full border-2 border-resibo-emerald/20 animate-ping" />
          <span className="absolute inset-2 rounded-full border-2 border-resibo-emerald/40 animate-pulse" />
          <Cpu className="h-10 w-10 text-resibo-emerald animate-spin" style={{ animationDuration: '6s' }} />
        </div>
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-[0.2em] text-resibo-emerald/80 bg-resibo-emerald/8 border border-resibo-emerald/15 mb-3">
            AI Verification Active
          </span>
          <h2 className="text-xl font-bold text-text-primary">Running Triage Verification</h2>
          <p className="text-xs text-text-secondary mt-1">Ingesting data telemetry packet...</p>
        </div>
        <div className="w-full space-y-2.5 pt-4 text-left border-t border-white/5">
          {auditSteps.map((stepText, idx) => {
            const isDone = idx < auditStep;
            const isCurrent = idx === auditStep;
            return (
              <div
                key={idx}
                className={`flex items-start gap-2.5 text-xs font-mono transition-all duration-300 ${
                  isDone ? "text-amber-400" : isCurrent ? "text-text-primary font-semibold" : "text-text-muted opacity-50"
                }`}
              >
                <span className="shrink-0 mt-0.5">
                  {isDone ? "•" : isCurrent ? ">" : "-"}
                </span>
                <span>{stepText}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="glass-strong rounded-2xl border border-white/10 p-6 space-y-6 max-w-xl mx-auto">
      <div className="text-center space-y-1">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-mono uppercase tracking-[0.2em] bg-amber-400/10 text-amber-300 border border-amber-400/25">
          Audit Verified
        </span>
        <h2 className="text-xl font-bold text-text-primary">AI Rescue Audit</h2>
        <p className="text-xs text-text-secondary">Incident triage analysis complete.</p>
      </div>

      <div className="space-y-4">
        {/* What They Have At The Moment */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-mono text-text-muted uppercase tracking-wider block">
            What they have at the moment
          </span>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl bg-black/40 border border-white/5 p-4 text-xs font-mono text-text-secondary">
            <div>
              <span className="text-text-muted">Calamity:</span> <span className="text-text-primary font-bold">{report.calamity}</span>
            </div>
            <div>
              <span className="text-text-muted">GPS Quality:</span> <span className="text-text-primary font-bold">{report.gpsQuality}</span>
            </div>
            <div>
              <span className="text-text-muted">Coordinates:</span> <span className="text-text-primary font-bold">{report.coordinates}</span>
            </div>
            <div>
              <span className="text-text-muted">Connectivity:</span> <span className="text-text-primary font-bold">{report.connectivity}</span>
            </div>
            <div>
              <span className="text-text-muted">Sensor Data:</span> <span className="text-text-primary font-bold">{report.sensorData}</span>
            </div>
            <div>
              <span className="text-text-muted">Photo EXIF:</span> <span className="text-text-primary font-bold">{report.photoMetadata}</span>
            </div>
            <div>
              <span className="text-text-muted">Battery Level:</span> <span className="text-text-primary font-bold">{report.batteryLevel}</span>
            </div>
            <div>
              <span className="text-text-muted">Trust Index:</span> <span className="text-amber-400 font-bold">{report.trustScore}%</span>
            </div>
          </div>
        </div>

        {/* What To Send */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-mono text-text-muted uppercase tracking-wider block">
            What to send
          </span>
          <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {report.resources.map((r) => (
                <span key={r} className="rounded bg-white/5 border border-white/10 px-2 py-1 text-xs text-text-primary font-mono font-bold">
                  {r}
                </span>
              ))}
            </div>
            <p className="text-xs text-text-secondary leading-relaxed font-mono">
              <span className="text-amber-400 font-bold">LGU Triage Action:</span>{" "}
              {report.aiAssessment 
                ? report.aiAssessment 
                : `Deploy verified assets to coordinates ${report.coordinates}. Priority: ${report.severity}.`}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/5">
        <button
          onClick={onSendAnother}
          className="rounded-xl border border-white/10 bg-white/5 py-3 text-xs font-bold text-text-secondary hover:text-text-primary transition cursor-pointer"
        >
          Send Another Report
        </button>
        <button
          onClick={onLearnMore}
          className="rounded-xl bg-amber-400 py-3 text-xs font-bold text-black shadow-lg shadow-amber-400/20 hover:scale-[1.02] active:scale-[0.98] transition cursor-pointer"
        >
          Learn More
        </button>
        <button
          onClick={onBackToConsole}
          className="col-span-2 rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-semibold text-text-secondary hover:text-text-primary transition cursor-pointer"
        >
          Back to LGU Console
        </button>
      </div>
    </div>
  );
}
