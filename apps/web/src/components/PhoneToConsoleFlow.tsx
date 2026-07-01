"use client";

import { useMemo, useState, type ComponentType } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  Battery,
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock,
  Cpu,
  Eye,
  FileCheck2,
  LayoutDashboard,
  MapPin,
  Moon,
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
} from "lucide-react";

type Scenario = "Flood response" | "Typhoon impact" | "Earthquake damage" | "Offline mesh" | "Low-confidence report";
type Calamity = "Flood" | "Typhoon" | "Earthquake";
type Severity = "Moderate" | "High" | "Critical";
type Connectivity = "Online" | "Mesh fallback" | "Offline queue";
type GpsQuality = "Precise" | "Approximate" | "Weak";
type BatteryLevel = "High" | "Medium" | "Low";
type SensorData = "Complete" | "Partial" | "Unavailable";
type PhotoMetadata = "Available" | "Missing";
type TimeOfDay = "Day" | "Night";
type FlowPhase = "intake" | "processing" | "console";
type OperatorStatus = "Needs Review" | "Verified" | "Rejected" | "Dispatched";
type IconComponent = ComponentType<{ className?: string }>;

type DraftReport = {
  scenario: Scenario;
  calamity: Calamity;
  location: string;
  severity: Severity;
  connectivity: Connectivity;
  gpsQuality: GpsQuality;
  batteryLevel: BatteryLevel;
  sensorData: SensorData;
  photoMetadata: PhotoMetadata;
  timeOfDay: TimeOfDay;
  resources: string[];
};

type SubmittedReport = DraftReport & {
  id: string;
  trustScore: number;
  status: OperatorStatus;
  coordinates: string;
  reporter: string;
  submittedAgo: string;
  verificationEvidence: string[];
  cautionEvidence: string[];
};

const scenarioOptions: Array<{
  scenario: Scenario;
  calamity: Calamity;
  location: string;
  severity: Severity;
  resources: string[];
  summary: string;
}> = [
  {
    scenario: "Flood response",
    calamity: "Flood",
    location: "Brgy. San Isidro",
    severity: "Critical",
    resources: ["Rescue boat", "Medic team", "Evacuation bus"],
    summary: "Rising water near a covered court and residential block.",
  },
  {
    scenario: "Typhoon impact",
    calamity: "Typhoon",
    location: "Brgy. Malanday",
    severity: "High",
    resources: ["Road clearing", "Generator", "Medic team"],
    summary: "Wind damage, blocked route, and power interruption.",
  },
  {
    scenario: "Earthquake damage",
    calamity: "Earthquake",
    location: "Brgy. Concepcion",
    severity: "Critical",
    resources: ["Search and rescue", "Medic team"],
    summary: "Structural damage report near a public facility.",
  },
  {
    scenario: "Offline mesh",
    calamity: "Typhoon",
    location: "Brgy. Poblacion",
    severity: "High",
    resources: ["Generator", "Road clearing"],
    summary: "Delayed report carried through mesh/offline delivery.",
  },
  {
    scenario: "Low-confidence report",
    calamity: "Flood",
    location: "Brgy. Payatas",
    severity: "Moderate",
    resources: ["Medic team"],
    summary: "Citizen report with weak telemetry and missing media evidence.",
  },
];

const resourcePackages = [
  { label: "Water rescue package", resources: ["Rescue boat", "Medic team", "Evacuation bus"] },
  { label: "Typhoon response package", resources: ["Road clearing", "Generator", "Medic team"] },
  { label: "Medical support", resources: ["Medic team"] },
  { label: "Evacuation support", resources: ["Evacuation bus", "Medic team"] },
  { label: "Search and rescue", resources: ["Search and rescue", "Medic team"] },
  { label: "Power support", resources: ["Generator", "Medic team"] },
];

const locations = [
  "Brgy. San Isidro",
  "Brgy. Malanday",
  "Brgy. Concepcion",
  "Brgy. Poblacion",
  "Brgy. Payatas",
];

const defaultDraft: DraftReport = {
  scenario: "Flood response",
  calamity: "Flood",
  location: "Brgy. San Isidro",
  severity: "Critical",
  connectivity: "Online",
  gpsQuality: "Precise",
  batteryLevel: "High",
  sensorData: "Complete",
  photoMetadata: "Available",
  timeOfDay: "Day",
  resources: ["Rescue boat", "Medic team", "Evacuation bus"],
};

const severityStyles: Record<Severity, string> = {
  Moderate: "border-resibo-blue/25 bg-resibo-blue/10 text-resibo-blue",
  High: "border-amber-400/25 bg-amber-400/10 text-amber-300",
  Critical: "border-red-400/25 bg-red-500/10 text-red-300",
};

const statusStyles: Record<OperatorStatus, string> = {
  "Needs Review": "border-amber-400/25 bg-amber-400/10 text-amber-300",
  Verified: "border-resibo-emerald/25 bg-resibo-emerald/10 text-resibo-emerald",
  Rejected: "border-red-400/25 bg-red-500/10 text-red-300",
  Dispatched: "border-resibo-blue/25 bg-resibo-blue/10 text-resibo-blue",
};

const mapDotStyles: Record<Calamity, string> = {
  Flood: "bg-resibo-cyan shadow-resibo-cyan/40",
  Typhoon: "bg-resibo-blue shadow-resibo-blue/40",
  Earthquake: "bg-amber-400 shadow-amber-400/40",
};

const locationCoordinates: Record<string, string> = {
  "Brgy. San Isidro": "14.6507 N, 121.1029 E",
  "Brgy. Malanday": "14.7069 N, 120.9570 E",
  "Brgy. Concepcion": "14.6502 N, 121.0486 E",
  "Brgy. Poblacion": "14.5547 N, 121.0244 E",
  "Brgy. Payatas": "14.7145 N, 121.1042 E",
};

const queueBacklog = [
  {
    id: "INC-26-0711",
    calamity: "Typhoon",
    location: "Brgy. Malanday",
    severity: "High",
    status: "Needs Review",
    age: "9 min ago",
  },
  {
    id: "INC-26-0712",
    calamity: "Earthquake",
    location: "Brgy. Concepcion",
    severity: "Critical",
    status: "Verified",
    age: "13 min ago",
  },
];

function calculateTrustScore(draft: DraftReport) {
  let score = draft.severity === "Critical" ? 82 : draft.severity === "High" ? 76 : 68;

  if (draft.connectivity === "Online") score += 8;
  if (draft.connectivity === "Mesh fallback") score += 3;
  if (draft.connectivity === "Offline queue") score -= 4;
  if (draft.gpsQuality === "Precise") score += 7;
  if (draft.gpsQuality === "Approximate") score += 1;
  if (draft.gpsQuality === "Weak") score -= 10;
  if (draft.sensorData === "Complete") score += 7;
  if (draft.sensorData === "Partial") score += 1;
  if (draft.sensorData === "Unavailable") score -= 9;
  if (draft.photoMetadata === "Available") score += 4;
  if (draft.photoMetadata === "Missing") score -= 7;
  if (draft.batteryLevel === "Low") score -= 3;

  return Math.max(38, Math.min(98, score));
}

function buildEvidence(draft: DraftReport) {
  const verificationEvidence = [
    draft.calamity === "Earthquake" ? "Seismic feed cross-check" : "Weather advisory cross-check",
    draft.connectivity === "Online" ? "Live network delivery" : draft.connectivity,
  ];
  const cautionEvidence: string[] = [];

  if (draft.gpsQuality === "Precise") verificationEvidence.push("Precise GPS lock");
  if (draft.gpsQuality === "Approximate") cautionEvidence.push("Approximate GPS radius");
  if (draft.gpsQuality === "Weak") cautionEvidence.push("Weak GPS quality");
  if (draft.sensorData === "Complete") verificationEvidence.push("Sensor telemetry attached");
  if (draft.sensorData === "Partial") cautionEvidence.push("Partial sensor telemetry");
  if (draft.sensorData === "Unavailable") cautionEvidence.push("Sensor data unavailable");
  if (draft.photoMetadata === "Available") verificationEvidence.push("Photo metadata available");
  if (draft.photoMetadata === "Missing") cautionEvidence.push("Photo metadata missing");
  if (draft.batteryLevel === "Low") cautionEvidence.push("Low device battery");
  if (draft.timeOfDay === "Night") cautionEvidence.push("Night report requires visibility review");

  return { verificationEvidence, cautionEvidence };
}

function buildReport(draft: DraftReport): SubmittedReport {
  const trustScore = calculateTrustScore(draft);
  const { verificationEvidence, cautionEvidence } = buildEvidence(draft);

  return {
    ...draft,
    id: "INC-26-0730",
    trustScore,
    status: trustScore >= 86 ? "Verified" : "Needs Review",
    coordinates: locationCoordinates[draft.location] ?? locationCoordinates["Brgy. San Isidro"],
    reporter: "Citizen phone simulator",
    submittedAgo: "just now",
    verificationEvidence,
    cautionEvidence,
  };
}

export default function PhoneToConsoleFlow() {
  const [draft, setDraft] = useState<DraftReport>(defaultDraft);
  const [phase, setPhase] = useState<FlowPhase>("intake");
  const [submittedReport, setSubmittedReport] = useState<SubmittedReport | null>(null);
  const [operatorStatus, setOperatorStatus] = useState<OperatorStatus>("Needs Review");
  const [sourceUpdate, setSourceUpdate] = useState("Citizen report intake is ready.");

  const previewReport = useMemo(() => buildReport(draft), [draft]);
  const activeReport = submittedReport ?? previewReport;
  const activeStatus = submittedReport ? operatorStatus : previewReport.status;
  const queueItems = [
    {
      id: activeReport.id,
      calamity: activeReport.calamity,
      location: activeReport.location,
      severity: activeReport.severity,
      status: activeStatus,
      age: activeReport.submittedAgo,
    },
    ...queueBacklog,
  ];

  function updateDraft<K extends keyof DraftReport>(key: K, value: DraftReport[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function chooseScenario(option: (typeof scenarioOptions)[number]) {
    setDraft((current) => ({ ...current, ...option }));
    setSourceUpdate(`${option.calamity} report prepared for ${option.location}.`);
  }

  function sendReport() {
    const nextReport = buildReport(draft);
    setSubmittedReport(nextReport);
    setOperatorStatus(nextReport.status);
    setSourceUpdate(
      nextReport.connectivity === "Offline queue"
        ? "Report queued locally, then synced to LGU triage."
        : "Report sent to LGU triage.",
    );
    setPhase("processing");
  }

  function openConsole() {
    setPhase("console");
    setSourceUpdate("LGU console received the report.");
  }

  function applyOperatorAction(status: OperatorStatus) {
    setOperatorStatus(status);

    if (status === "Verified") {
      setSourceUpdate("LGU verified the report and is preparing response options.");
    } else if (status === "Needs Review") {
      setSourceUpdate("LGU marked the report for manual review.");
    } else if (status === "Rejected") {
      setSourceUpdate("LGU rejected this report in the mock workflow.");
    } else {
      setSourceUpdate("Response dispatched. Rescue Unit 2 ETA: 8 minutes.");
    }
  }

  function resetFlow() {
    setDraft(defaultDraft);
    setPhase("intake");
    setSubmittedReport(null);
    setOperatorStatus("Needs Review");
    setSourceUpdate("Citizen report intake is ready.");
  }

  return (
    <section id="phone-console" className="relative min-h-screen overflow-hidden bg-[#040408] pt-24 pb-12">
      <div className="absolute inset-0 bg-grid-pattern opacity-20" />
      <div className="absolute left-1/2 top-14 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-gradient-radial from-resibo-emerald/8 via-transparent to-transparent blur-3xl" />

      <div className="relative z-10 mx-auto max-w-[1500px] px-4 sm:px-6">
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-resibo-emerald/15 bg-resibo-emerald/8 px-3 py-1 text-[10px] font-mono uppercase tracking-[0.2em] text-resibo-emerald/80">
              <span className="h-1.5 w-1.5 rounded-full bg-resibo-emerald animate-pulse" />
              Guided Report Flow
            </div>
            <h1 className="max-w-4xl text-3xl font-bold leading-tight tracking-tight text-text-primary sm:text-4xl lg:text-5xl">
              Citizen report intake and LGU response console.
            </h1>
          </div>

          <div className="grid grid-cols-3 gap-2 lg:min-w-[430px]">
            <Stat label="Phase" value={phase === "intake" ? "Intake" : phase === "processing" ? "Verify" : "Console"} icon={Activity} />
            <Stat label="Trust" value={`${activeReport.trustScore}`} icon={Shield} />
            <Stat label="Status" value={activeStatus === "Needs Review" ? "Review" : activeStatus} icon={FileCheck2} />
          </div>
        </div>

        {phase === "intake" && (
          <PhoneIntakeWorkspace
            draft={draft}
            report={previewReport}
            sourceUpdate={sourceUpdate}
            onChooseScenario={chooseScenario}
            onUpdate={updateDraft}
            onSend={sendReport}
            onReset={resetFlow}
          />
        )}

        {phase === "processing" && <ProcessingWorkspace report={activeReport} onOpenConsole={openConsole} />}

        {phase === "console" && (
          <ConsoleWorkspace
            report={activeReport}
            queueItems={queueItems}
            operatorStatus={activeStatus}
            sourceUpdate={sourceUpdate}
            mapDotClass={mapDotStyles[activeReport.calamity]}
            onAction={applyOperatorAction}
            onReset={resetFlow}
          />
        )}
      </div>
    </section>
  );
}

function Stat({ label, value, icon: Icon }: { label: string; value: string; icon: IconComponent }) {
  return (
    <div className="glass rounded-lg px-3 py-2">
      <div className="mb-1 flex items-center justify-between text-text-muted">
        <span className="text-[10px] font-mono uppercase tracking-wider">{label}</span>
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="truncate font-mono text-xl font-semibold text-text-primary">{value}</div>
    </div>
  );
}

function PhoneIntakeWorkspace({
  draft,
  report,
  sourceUpdate,
  onChooseScenario,
  onUpdate,
  onSend,
  onReset,
}: {
  draft: DraftReport;
  report: SubmittedReport;
  sourceUpdate: string;
  onChooseScenario: (option: (typeof scenarioOptions)[number]) => void;
  onUpdate: <K extends keyof DraftReport>(key: K, value: DraftReport[K]) => void;
  onSend: () => void;
  onReset: () => void;
}) {
  const selectedPackage =
    resourcePackages.find(
      (item) =>
        item.resources.length === draft.resources.length &&
        item.resources.every((resource) => draft.resources.includes(resource)),
    )?.label ?? resourcePackages[0].label;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-strong flex min-h-[700px] flex-col items-center justify-center rounded-xl px-4 py-6"
    >
      <div className="phone-bezel flex w-full max-w-[460px] flex-col overflow-hidden">
        <div className="flex justify-center pb-1 pt-3">
          <div className="h-4 w-16 rounded-full bg-black" />
        </div>

        <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-resibo-emerald">
              <Smartphone className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-text-primary">EdgeResQ</div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-text-muted">Citizen report intake</div>
            </div>
          </div>
        </div>

        <div className="flex max-h-[640px] min-h-[620px] flex-1 flex-col overflow-y-auto bg-[#07070b] p-5">
          <PhoneSummary report={report} />

          <div className="mt-5 space-y-4">
            <PhoneStepHeader title="Report setup" text="Configure the incident, report conditions, and response needs in one phone view." />

            <PhoneSelect
              label="Scenario"
              value={draft.scenario}
              options={scenarioOptions.map((option) => option.scenario)}
              onChange={(value) => {
                const option = scenarioOptions.find((item) => item.scenario === value);
                if (option) onChooseScenario(option);
              }}
            />

            <div className="grid grid-cols-2 gap-2">
              <PhoneSelect label="Location" value={draft.location} options={locations} onChange={(value) => onUpdate("location", value)} />
              <PhoneSelect label="Severity" value={draft.severity} options={["Moderate", "High", "Critical"]} onChange={(value) => onUpdate("severity", value as Severity)} />
              <PhoneSelect label="GPS" value={draft.gpsQuality} options={["Precise", "Approximate", "Weak"]} onChange={(value) => onUpdate("gpsQuality", value as GpsQuality)} />
              <PhoneSelect label="Connectivity" value={draft.connectivity} options={["Online", "Mesh fallback", "Offline queue"]} onChange={(value) => onUpdate("connectivity", value as Connectivity)} />
              <PhoneSelect label="Battery" value={draft.batteryLevel} options={["High", "Medium", "Low"]} onChange={(value) => onUpdate("batteryLevel", value as BatteryLevel)} />
              <PhoneSelect label="Sensors" value={draft.sensorData} options={["Complete", "Partial", "Unavailable"]} onChange={(value) => onUpdate("sensorData", value as SensorData)} />
              <PhoneSelect label="Metadata" value={draft.photoMetadata} options={["Available", "Missing"]} onChange={(value) => onUpdate("photoMetadata", value as PhotoMetadata)} />
              <PhoneSelect label="Time" value={draft.timeOfDay} options={["Day", "Night"]} onChange={(value) => onUpdate("timeOfDay", value as TimeOfDay)} />
            </div>

            <PhoneSelect
              label="Resource package"
              value={selectedPackage}
              options={resourcePackages.map((item) => item.label)}
              onChange={(value) => {
                const resourcePackage = resourcePackages.find((item) => item.label === value);
                if (resourcePackage) onUpdate("resources", resourcePackage.resources);
              }}
            />

            <div className="grid gap-2 text-xs">
              <PhoneMetric icon={Satellite} label="GPS" value={draft.gpsQuality} />
              <PhoneMetric icon={draft.connectivity === "Online" ? Wifi : draft.connectivity === "Mesh fallback" ? Radio : WifiOff} label="Connectivity" value={draft.connectivity} />
              <PhoneMetric icon={Battery} label="Battery" value={draft.batteryLevel} />
              <PhoneMetric icon={Cpu} label="Sensors" value={draft.sensorData} />
              <PhoneMetric icon={Camera} label="Metadata" value={draft.photoMetadata} />
              <PhoneMetric icon={draft.timeOfDay === "Day" ? Sun : Moon} label="Time" value={draft.timeOfDay} />
            </div>

            <div className="rounded-xl border border-resibo-emerald/15 bg-resibo-emerald/8 p-4 text-center">
              <div className="font-mono text-4xl font-bold text-resibo-emerald">{report.trustScore}</div>
              <div className="mt-1 text-[10px] font-mono uppercase tracking-wider text-text-muted">Trust preview</div>
            </div>

            <button
              onClick={onSend}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-resibo-emerald to-resibo-blue px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-resibo-emerald/15 transition hover:scale-[1.01] active:scale-[0.99]"
            >
              <Send className="h-4 w-4" />
              Send Report
            </button>
          </div>

          <div className="mt-4 rounded-xl border border-white/6 bg-black/30 p-3">
            <div className="mb-1 flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-text-muted">
              <Radio className="h-3.5 w-3.5" />
              Source update
            </div>
            <p className="text-xs leading-relaxed text-text-secondary">{sourceUpdate}</p>
          </div>
        </div>
      </div>

      <button
        onClick={onReset}
        className="mt-4 inline-flex items-center gap-2 rounded-lg border border-white/8 bg-white/5 px-3 py-2 text-xs text-text-secondary transition hover:text-text-primary"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Reset intake
      </button>
    </motion.div>
  );
}

function PhoneSummary({ report }: { report: SubmittedReport }) {
  return (
    <div className="rounded-2xl border border-white/6 bg-white/[0.03] p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted">Current report</span>
        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-mono ${severityStyles[report.severity]}`}>
          {report.severity}
        </span>
      </div>
      <div className="text-xl font-semibold text-text-primary">{report.scenario}</div>
      <div className="mt-2 flex items-center gap-1.5 text-sm text-text-secondary">
        <MapPin className="h-3.5 w-3.5 text-resibo-blue" />
        {report.location}
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {report.resources.map((resource) => (
          <span key={resource} className="rounded border border-resibo-blue/15 bg-resibo-blue/10 px-2 py-1 text-[10px] font-mono text-resibo-blue">
            {resource}
          </span>
        ))}
      </div>
    </div>
  );
}

function PhoneStepHeader({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-resibo-emerald">{title}</div>
      <p className="mt-1 text-xs leading-relaxed text-text-secondary">{text}</p>
    </div>
  );
}

function PhoneSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const labelId = `phone-select-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <div className="relative">
      <span className="mb-2 block text-[9px] font-mono uppercase tracking-wider text-text-muted" id={labelId}>
        {label}
      </span>
      <button
        type="button"
        aria-label={label}
        aria-labelledby={labelId}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.065] px-3 py-3 text-left text-sm font-medium text-text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_10px_24px_rgba(0,0,0,0.16)] outline-none transition hover:border-white/16 focus:border-resibo-emerald/45 focus:bg-white/[0.085]"
      >
        <span className="truncate">{value}</span>
        <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-white/60 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-xl border border-white/30 bg-white/75 p-1 shadow-[0_18px_44px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-2xl">
          <div className="max-h-56 overflow-y-auto">
            {options.map((option) => {
              const selected = option === value;

              return (
                <button
                  key={option}
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    onChange(option);
                    setOpen(false);
                  }}
                  className={`w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition ${
                    selected
                      ? "bg-resibo-blue/20 text-slate-950"
                      : "text-slate-800 hover:bg-white/65 hover:text-slate-950"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function PhoneMetric({ icon: Icon, label, value }: { icon: IconComponent; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-white/5 bg-white/[0.025] px-3 py-2">
      <span className="flex items-center gap-2 text-text-muted">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </span>
      <span className="truncate text-right text-text-primary">{value}</span>
    </div>
  );
}

function ProcessingWorkspace({ report, onOpenConsole }: { report: SubmittedReport; onOpenConsole: () => void }) {
  const syncText =
    report.connectivity === "Online"
      ? "Live network delivery confirmed"
      : report.connectivity === "Mesh fallback"
        ? "Mesh packet relayed to LGU console"
        : "Offline queue synced after reconnect";
  const checks: Array<{ label: string; icon: IconComponent }> = [
    { label: "Report payload received", icon: Smartphone },
    { label: syncText, icon: report.connectivity === "Online" ? Wifi : report.connectivity === "Mesh fallback" ? Radio : WifiOff },
    { label: "Telemetry and report conditions checked", icon: Cpu },
    { label: `Trust score generated: ${report.trustScore}/100`, icon: Shield },
    { label: `${report.verificationEvidence.length} verification signals found`, icon: CheckCircle2 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-strong flex min-h-[620px] flex-col justify-center rounded-xl p-5"
    >
      <div className="mx-auto max-w-3xl text-center">
        <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-resibo-emerald/15 bg-resibo-emerald/8 px-3 py-1 text-[10px] font-mono uppercase tracking-[0.18em] text-resibo-emerald">
          Processing
        </span>
        <h2 className="text-3xl font-bold text-text-primary">Report package prepared for LGU triage.</h2>
        <p className="mt-3 text-sm leading-relaxed text-text-secondary">
          The phone handoff becomes one incident record in the console queue.
        </p>
      </div>

      <div className="mx-auto mt-8 grid w-full max-w-5xl gap-3 md:grid-cols-5">
        {checks.map((check, index) => {
          const Icon = check.icon;

          return (
            <div key={check.label} className="rounded-xl border border-white/6 bg-white/[0.03] p-4">
              <div className="mb-3 flex items-center justify-between">
                <Icon className="h-5 w-5 text-resibo-emerald" />
                <span className="font-mono text-xs text-text-muted">0{index + 1}</span>
              </div>
              <p className="text-sm text-text-secondary">{check.label}</p>
            </div>
          );
        })}
      </div>

      <button
        onClick={onOpenConsole}
        className="mx-auto mt-8 inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-resibo-emerald to-resibo-blue px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-resibo-emerald/15 transition hover:scale-[1.01] active:scale-[0.99]"
      >
        <LayoutDashboard className="h-4 w-4" />
        Continue to LGU Console
      </button>
    </motion.div>
  );
}

function ConsoleWorkspace({
  report,
  queueItems,
  operatorStatus,
  sourceUpdate,
  mapDotClass,
  onAction,
  onReset,
}: {
  report: SubmittedReport;
  queueItems: Array<{ id: string; calamity: string; location: string; severity: string; status: string; age: string }>;
  operatorStatus: OperatorStatus;
  sourceUpdate: string;
  mapDotClass: string;
  onAction: (status: OperatorStatus) => void;
  onReset: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid gap-4 xl:grid-cols-[310px_minmax(0,1fr)_380px]"
    >
      <aside className="glass-strong min-h-[620px] rounded-xl">
        <div className="border-b border-border-subtle p-4">
          <h2 className="text-sm font-semibold text-text-primary">Incident Queue</h2>
          <p className="mt-1 text-xs text-text-muted">The submitted phone report enters the queue first.</p>
        </div>
        <div className="space-y-3 p-3">
          {queueItems.map((item, index) => (
            <div
              key={item.id}
              className={`rounded-lg border p-3 ${
                index === 0 ? "border-resibo-emerald/35 bg-resibo-emerald/8" : "border-white/6 bg-white/[0.025]"
              }`}
            >
              <div className="mb-2 flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-xs text-text-primary">{item.id}</div>
                  <div className="mt-1 text-sm font-medium text-text-primary">{item.calamity}</div>
                </div>
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-mono ${severityStyles[item.severity as Severity] ?? severityStyles.Moderate}`}>
                  {item.severity}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                <MapPin className="h-3.5 w-3.5 text-text-muted" />
                <span>{item.location}</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs text-text-muted">{item.age}</span>
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-mono ${statusStyles[item.status as OperatorStatus] ?? statusStyles["Needs Review"]}`}>
                  {item.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </aside>

      <div className="macos-chrome flex min-h-[620px] flex-col overflow-hidden">
        <div className="flex items-center gap-3 border-b border-border-subtle bg-white/[0.02] px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#fdbc40]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          <div className="flex-1 text-center text-[10px] font-mono uppercase tracking-[0.2em] text-text-muted">LGU Response Surface</div>
          <Radio className="h-4 w-4 text-resibo-emerald" />
        </div>

        <div className={`relative flex-1 transition-colors duration-500 ${report.timeOfDay === "Night" ? "bg-[#05050b]" : "bg-[#080813]"}`}>
          <div className="absolute inset-0 bg-dot-pattern opacity-30" />
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <polygon points="10,22 30,14 45,20 38,38 15,42" fill="rgba(255,255,255,0.012)" stroke="rgba(255,255,255,0.025)" strokeWidth="0.5" />
            <polygon points="55,25 78,20 90,42 72,58 50,50" fill="rgba(255,255,255,0.012)" stroke="rgba(255,255,255,0.025)" strokeWidth="0.5" />
            <path d="M 4 78 Q 24 50 50 45 T 96 12" fill="none" stroke="rgba(34,211,238,0.08)" strokeWidth="10" />
            <path d="M 18 18 L 72 72" fill="none" stroke="rgba(52,211,153,0.05)" strokeWidth="3" strokeDasharray="8 12" />
          </svg>

          <div className="absolute left-[43%] top-[45%]">
            <div className="relative">
              <span className={`block h-4 w-4 rounded-full shadow-lg ${mapDotClass}`} />
              <span className={`absolute inset-0 h-4 w-4 rounded-full ${mapDotClass} animate-ping-slow`} />
              <span className="absolute left-6 top-1/2 -translate-y-1/2 whitespace-nowrap rounded bg-black/65 px-2 py-1 text-[10px] font-mono text-text-secondary">
                {report.location}
              </span>
            </div>
          </div>

          {operatorStatus === "Dispatched" && (
            <>
              <div className="absolute left-[18%] top-[66%] rounded-full border border-resibo-emerald/20 bg-black/70 px-3 py-2 text-xs text-text-secondary">
                <Truck className="mr-1 inline h-3.5 w-3.5 text-resibo-emerald" />
                Rescue Unit 2
              </div>
              <div className="absolute right-[14%] top-[30%] rounded-full border border-resibo-blue/20 bg-black/70 px-3 py-2 text-xs text-text-secondary">
                <Clock className="mr-1 inline h-3.5 w-3.5 text-resibo-blue" />
                ETA 8 min
              </div>
            </>
          )}

          <div className="absolute bottom-4 left-4 right-4 grid gap-3 md:grid-cols-3">
            <ConsoleHint icon={Eye} title="Review" text="Operator sees report context before dispatch." />
            <ConsoleHint icon={Shield} title="Evidence" text="Signals explain why the score changed." />
            <ConsoleHint icon={Truck} title="Dispatch" text="Assigned unit and ETA appear after action." />
          </div>
        </div>
      </div>

      <aside className="glass-strong flex min-h-[620px] flex-col rounded-xl">
        <div className="border-b border-border-subtle p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-xs text-text-muted">{report.id}</span>
            <span className={`rounded-full border px-2 py-1 text-[10px] font-mono ${statusStyles[operatorStatus]}`}>{operatorStatus}</span>
          </div>
          <h2 className="text-2xl font-bold text-text-primary">{report.calamity} Report</h2>
          <p className="mt-3 text-sm leading-relaxed text-text-secondary">
            {report.scenario} submitted from {report.location}. The console shows the same report for verification and response.
          </p>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <div className="grid grid-cols-[112px_1fr] gap-3">
            <div className="rounded-xl border border-resibo-emerald/15 bg-resibo-emerald/8 p-3 text-center">
              <div className="font-mono text-4xl font-bold text-resibo-emerald">{report.trustScore}</div>
              <div className="mt-1 text-[9px] font-mono uppercase tracking-wider text-text-muted">Trust score</div>
            </div>
            <div className="space-y-2 text-sm">
              <DetailRow label="Location" value={report.location} />
              <DetailRow label="Coordinates" value={report.coordinates} />
              <DetailRow label="Source" value={report.reporter} />
            </div>
          </div>

          <div>
            <span className="mb-2 block text-[10px] font-mono uppercase tracking-wider text-text-muted">Resource needs</span>
            <div className="flex flex-wrap gap-2">
              {report.resources.map((resource) => (
                <span key={resource} className="rounded border border-resibo-blue/15 bg-resibo-blue/10 px-2 py-1 text-xs text-resibo-blue">
                  {resource}
                </span>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-2 block text-[10px] font-mono uppercase tracking-wider text-text-muted">Verification evidence</span>
            <div className="space-y-2">
              {report.verificationEvidence.map((signal) => (
                <SignalRow key={signal} label={signal} positive />
              ))}
              {report.cautionEvidence.map((signal) => (
                <SignalRow key={signal} label={signal} />
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-white/6 bg-white/[0.025] p-3">
            <div className="mb-2 text-[10px] font-mono uppercase tracking-wider text-text-muted">Citizen source update</div>
            <p className="text-sm text-text-secondary">{sourceUpdate}</p>
          </div>

          {operatorStatus === "Dispatched" && (
            <div className="rounded-xl border border-resibo-blue/15 bg-resibo-blue/8 p-3">
              <div className="mb-2 text-[10px] font-mono uppercase tracking-wider text-resibo-blue">Dispatch outcome</div>
              <p className="text-sm text-text-secondary">Rescue Unit 2 assigned. ETA 8 minutes. Citizen source updated.</p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 border-t border-border-subtle p-4">
          <ActionButton label="Verify" tone="emerald" onClick={() => onAction("Verified")} />
          <ActionButton label="Review" tone="amber" onClick={() => onAction("Needs Review")} />
          <ActionButton label="Reject" tone="red" onClick={() => onAction("Rejected")} />
          <ActionButton label="Dispatch" tone="blue" onClick={() => onAction("Dispatched")} />
          <button
            onClick={onReset}
            className="col-span-2 rounded-lg border border-white/8 bg-white/5 px-3 py-2.5 text-sm font-semibold text-text-secondary transition hover:text-text-primary"
          >
            Reset to Intake
          </button>
        </div>
      </aside>
    </motion.div>
  );
}

function SignalRow({ label, positive = false }: { label: string; positive?: boolean }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-white/6 bg-white/[0.025] px-3 py-2 text-xs text-text-secondary">
      {positive ? (
        <CheckCircle2 className="h-4 w-4 text-resibo-emerald" />
      ) : (
        <AlertTriangle className="h-4 w-4 text-amber-300" />
      )}
      <span>{label}</span>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-text-muted">{label}</span>
      <span className="truncate text-right text-text-primary">{value}</span>
    </div>
  );
}

function ConsoleHint({ icon: Icon, title, text }: { icon: IconComponent; title: string; text: string }) {
  return (
    <div className="rounded-xl border border-white/6 bg-black/60 p-3 backdrop-blur-md">
      <div className="mb-2 flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-text-muted">
        <Icon className="h-4 w-4 text-resibo-emerald" />
        {title}
      </div>
      <p className="text-xs leading-relaxed text-text-secondary">{text}</p>
    </div>
  );
}

function ActionButton({
  label,
  tone,
  onClick,
}: {
  label: string;
  tone: "emerald" | "amber" | "red" | "blue";
  onClick: () => void;
}) {
  const toneClass =
    tone === "emerald"
      ? "border-resibo-emerald/20 bg-resibo-emerald/10 text-resibo-emerald hover:bg-resibo-emerald/15"
      : tone === "amber"
        ? "border-amber-400/20 bg-amber-400/10 text-amber-300 hover:bg-amber-400/15"
        : tone === "red"
          ? "border-red-400/20 bg-red-500/10 text-red-300 hover:bg-red-500/15"
          : "border-resibo-blue/20 bg-resibo-blue/10 text-resibo-blue hover:bg-resibo-blue/15";

  return (
    <button onClick={onClick} className={`rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${toneClass}`}>
      {label}
    </button>
  );
}
