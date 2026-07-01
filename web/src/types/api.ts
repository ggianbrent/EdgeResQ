export interface Incident {
  id: string;
  title: string;
  status: "new" | "triaged" | "resolved" | string;
  createdAt?: string;
}

export type ListIncidentsResponse = Incident[];

export interface SendSmsRequest {
  to: string;
  message: string;
}
export interface SendSmsResponse {
  ok: boolean;
  messageId?: string;
  error?: string;
}

export interface RunSimulationRequest {
  scenario: string;
  municipality: string;
}
export interface RunSimulationResponse {
  ok: boolean;
  score?: number;
  recommendations?: string[];
  error?: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}