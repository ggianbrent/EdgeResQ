"use client";

import { useState } from "react";
import { SimulationAPI } from "@/lib/api";

export default function SimulationRunner() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  async function onRun() {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const payload = {
        scenario: "flood",
        municipality: "Sample LGU",
      };
      const data = await SimulationAPI.run(payload);
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Simulation failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="p-4 border border-slate-700 rounded">
      <button
        onClick={onRun}
        disabled={loading}
        className="px-4 py-2 rounded bg-emerald-500 text-black disabled:opacity-60"
      >
        {loading ? "Running..." : "Run Simulation"}
      </button>

      {error && <p className="mt-3 text-red-400">Error: {error}</p>}
      {result && (
        <pre className="mt-3 text-xs bg-slate-900 p-3 rounded overflow-auto">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </section>
  );
}