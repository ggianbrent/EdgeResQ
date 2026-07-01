import { Hono } from "hono";
import { ok, fail } from "../utils/http";

type Incident = {
  id: string;
  title: string;
  status: "new" | "triaged" | "resolved" | string;
  createdAt: string;
};

const incidentStore = new Map<string, Incident>();

export const incidentRouter = new Hono();

incidentRouter.get("/", (c) => {
  try {
    const incidents = Array.from(incidentStore.values());
    return ok(c, incidents, 200);
  } catch (err) {
    return fail(c, 500, "INTERNAL_ERROR", "Failed to fetch incidents", String(err));
  }
});

incidentRouter.get("/:id", (c) => {
  try {
    const id = c.req.param("id");
    if (!id) return fail(c, 400, "BAD_REQUEST", "Incident id is required");

    const incident = incidentStore.get(id);
    if (!incident) return fail(c, 404, "NOT_FOUND", "Incident not found", { id });

    return ok(c, incident, 200);
  } catch (err) {
    return fail(c, 500, "INTERNAL_ERROR", "Failed to fetch incident", String(err));
  }
});

incidentRouter.post("/", async (c) => {
  try {
    const body = await c.req.json().catch(() => null);

    if (!body?.title || typeof body.title !== "string") {
      return fail(c, 400, "BAD_REQUEST", "title is required and must be a string");
    }

    const id = crypto.randomUUID();
    const incident: Incident = {
      id,
      title: body.title.trim(),
      status: typeof body.status === "string" ? body.status : "new",
      createdAt: new Date().toISOString(),
    };

    incidentStore.set(id, incident);
    return ok(c, incident, 201);
  } catch (err) {
    return fail(c, 500, "INTERNAL_ERROR", "Failed to create incident", String(err));
  }
});

incidentRouter.patch("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    if (!id) return fail(c, 400, "BAD_REQUEST", "Incident id is required");

    const existing = incidentStore.get(id);
    if (!existing) return fail(c, 404, "NOT_FOUND", "Incident not found", { id });

    const body = await c.req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return fail(c, 400, "BAD_REQUEST", "Invalid JSON body");
    }

    const updated: Incident = {
      ...existing,
      title: typeof body.title === "string" ? body.title : existing.title,
      status: typeof body.status === "string" ? body.status : existing.status,
    };

    incidentStore.set(id, updated);
    return ok(c, updated, 200);
  } catch (err) {
    return fail(c, 500, "INTERNAL_ERROR", "Failed to update incident", String(err));
  }
});

incidentRouter.delete("/:id", (c) => {
  try {
    const id = c.req.param("id");
    if (!id) return fail(c, 400, "BAD_REQUEST", "Incident id is required");

    const exists = incidentStore.has(id);
    if (!exists) return fail(c, 404, "NOT_FOUND", "Incident not found", { id });

    incidentStore.delete(id);
    return ok(c, { ok: true, id }, 200);
  } catch (err) {
    return fail(c, 500, "INTERNAL_ERROR", "Failed to delete incident", String(err));
  }
});