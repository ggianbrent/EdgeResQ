import { IncidentAPI } from "@/lib/api";

export default async function IncidentsPage() {
  let incidents: any[] = [];
  let error: string | null = null;

  try {
    incidents = await IncidentAPI.list();
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load incidents";
  }

  if (error) {
    return <div className="p-6 text-red-400">Error: {error}</div>;
  }

  if (!incidents.length) {
    return <div className="p-6 text-slate-400">No incidents yet.</div>;
  }

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold mb-4">Incidents</h1>
      <ul className="space-y-3">
        {incidents.map((incident, i) => (
          <li key={incident.id ?? i} className="border border-slate-700 rounded p-3">
            <p className="font-semibold">{incident.title ?? "Untitled Incident"}</p>
            <p className="text-sm text-slate-400">{incident.status ?? "unknown"}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}