import { z } from "zod";

export const ApiErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.unknown().optional(),
});

export const IncidentSchema = z.object({
  id: z.string(),
  title: z.string(),
  status: z.string(), // tighten later to enum if stable
  createdAt: z.string().optional(),
});

export const ListIncidentsResponseSchema = z.array(IncidentSchema);

export const SendSmsResponseSchema = z.object({
  ok: z.boolean(),
  messageId: z.string().optional(),
  error: z.string().optional(),
});

export const RunSimulationResponseSchema = z.object({
  ok: z.boolean(),
  score: z.number().optional(),
  recommendations: z.array(z.string()).optional(),
  error: z.string().optional(),
});