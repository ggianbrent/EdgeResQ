import { z } from "zod";
import {
  ApiErrorSchema,
  ListIncidentsResponseSchema,
  SendSmsResponseSchema,
  RunSimulationResponseSchema,
} from "@/lib/schemas";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL!;
if (!API_BASE) throw new Error("Missing NEXT_PUBLIC_API_BASE_URL");

async function request(path: string, init?: RequestInit): Promise<unknown> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });

  const text = await res.text();
  let data: unknown = null;
  try { data = text ? JSON.parse(text) : null; } catch {}

  if (!res.ok) {
    const parsedErr = ApiErrorSchema.safeParse(data);
    if (parsedErr.success) {
      throw new Error(`${parsedErr.data.code}: ${parsedErr.data.message}`);
    }
    throw new Error(`HTTP ${res.status}: ${text || "Unknown error"}`);
  }

  return data;
}

function parseOrThrow<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    console.error(`[${label}] schema mismatch`, parsed.error.flatten(), data);
    throw new Error(`${label} response shape mismatch`);
  }
  return parsed.data;
}

export const IncidentAPI = {
  list: async () => {
    const data = await request("/api/incidents");
    return parseOrThrow(ListIncidentsResponseSchema, data, "GET /api/incidents");
  },
};

export const SmsAPI = {
  send: async (payload: { to: string; message: string }) => {
    const data = await request("/api/sms", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return parseOrThrow(SendSmsResponseSchema, data, "POST /api/sms");
  },
};

export const SimulationAPI = {
  run: async (payload: { scenario: string; municipality: string }) => {
    const data = await request("/api/simulation", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return parseOrThrow(RunSimulationResponseSchema, data, "POST /api/simulation");
  },
};