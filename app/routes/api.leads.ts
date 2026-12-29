import type { Route } from "./+types/api.leads";
import { envContext } from "~/lib/env";
import { isAdminAuthenticated } from "~/lib/admin-auth.server";
import { createLead, listLeads, validateLeadInput, type LeadInput } from "~/lib/leads.server";

export async function action({ request, context }: Route.ActionArgs) {
  if (request.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405 });
  const env = context.get(envContext);
  let body: Partial<LeadInput>;
  const type = request.headers.get("content-type") || "";
  if (type.includes("application/json")) {
    body = (await request.json().catch(() => ({}))) as Partial<LeadInput>;
  } else {
    const form = await request.formData();
    body = Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v)])) as Partial<LeadInput>;
  }
  if (body.website) return Response.json({ ok: true }, { status: 202 });
  const error = validateLeadInput(body);
  if (error) return Response.json({ ok: false, error }, { status: 400 });
  const lead = await createLead(env, { ...(body as LeadInput), source: body.source || "api" });
  return Response.json({ ok: true, id: lead.id, status: lead.status, forwarded: lead.forwarded }, { status: 201 });
}

export async function loader({ request, context }: Route.LoaderArgs) {
  const env = context.get(envContext);
  if (!(await isAdminAuthenticated(request, env))) return Response.json({ error: "Unauthorized" }, { status: 401 });
  return Response.json({ ok: true, leads: listLeads("all") }, { headers: { "Cache-Control": "no-store" } });
}
