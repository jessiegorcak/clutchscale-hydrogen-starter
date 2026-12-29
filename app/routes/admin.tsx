import { Form, data, redirect } from "react-router";

import type { Route } from "./+types/admin";
import { envContext } from "~/lib/env";
import { getAdminMode, requireAdmin } from "~/lib/admin-auth.server";
import { LEAD_STATUSES, type LeadStatus } from "~/lib/lead-status";
import { deleteLead, getLeadStats, listLeads, updateLeadStatus } from "~/lib/leads.server";
import { shouldUseMockShop } from "~/lib/shop";

export function meta(_: Route.MetaArgs) {
  return [{ title: "Admin · Storefront Leads | ClutchScale" }, { name: "robots", content: "noindex" }];
}

export async function loader({ request, context }: Route.LoaderArgs) {
  const env = context.get(envContext);
  await requireAdmin(request, env);
  const filter = (new URL(request.url).searchParams.get("status") || "all") as LeadStatus | "all";
  return {
    leads: listLeads(filter),
    stats: getLeadStats(),
    filter,
    adminMode: getAdminMode(env),
    webhook: Boolean(env.LEADS_WEBHOOK_URL),
    mock: shouldUseMockShop(env),
  };
}

export async function action({ request, context }: Route.ActionArgs) {
  const env = context.get(envContext);
  await requireAdmin(request, env);
  const form = await request.formData();
  const id = String(form.get("id") || "");
  const intent = String(form.get("intent") || "");
  if (!id) return data({ error: "Missing id" }, { status: 400 });
  if (intent === "delete") deleteLead(id);
  if (intent === "status") updateLeadStatus(id, String(form.get("status") || "") as LeadStatus);
  return redirect(request.headers.get("referer") || "/admin");
}

export default function Admin({ loaderData }: Route.ComponentProps) {
  const { leads, stats, filter, adminMode, webhook, mock } = loaderData;
  return (
    <div className="max-w-page px-margin mx-auto w-full py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src="/clutchscale-mark.svg" alt="ClutchScale" className="h-9 w-9" />
          <div>
            <h1 className="text-xl font-semibold">Storefront Leads</h1>
            <p className="text-on-surface-secondary text-xs">
              ClutchScale Admin · Hydrogen on Oxygen · {mock ? "Demo store (mock.shop)" : "Live store"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <a href="/" className="text-on-surface-secondary">← Store</a>
          {adminMode === "password" && (
            <Form method="post" action="/admin/logout">
              <button className="border-border rounded-lg border px-3 py-1.5">Sign out</button>
            </Form>
          )}
        </div>
      </header>

      {(!webhook || adminMode === "demo-open") && (
        <div className="mt-6 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm">
          {!webhook && "LEADS_WEBHOOK_URL is not set — leads are held in worker memory only (demo). Set it to forward every lead to Master Brain or your CRM. "}
          {adminMode === "demo-open" && "ADMIN_PASSWORD is not set — /admin is open in development only and locked in production."}
        </div>
      )}

      <section className="mt-6 grid gap-4 sm:grid-cols-4">
        {[
          ["Total leads", stats.total],
          ["Last 24h", stats.last24h],
          ["Forwarded", stats.forwarded],
          ["Won", stats.byStatus.won],
        ].map(([label, value]) => (
          <div key={String(label)} className="border-border rounded-2xl border p-4">
            <div className="text-on-surface-secondary text-xs uppercase tracking-wide">{label}</div>
            <div className="mt-1 text-3xl font-semibold">{value}</div>
          </div>
        ))}
      </section>

      <div className="mt-8 flex flex-wrap gap-2 text-sm">
        {(["all", ...LEAD_STATUSES] as const).map((s) => (
          <a
            key={s}
            href={s === "all" ? "/admin" : `/admin?status=${s}`}
            className={`rounded-full border px-3 py-1 capitalize ${filter === s ? "border-on-surface" : "border-border text-on-surface-secondary"}`}
          >
            {s}
          </a>
        ))}
      </div>

      <section className="border-border mt-4 overflow-x-auto rounded-2xl border">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-border text-on-surface-secondary border-b text-xs uppercase tracking-wide">
            <tr>
              <th className="px-4 py-3">Lead</th>
              <th className="px-4 py-3">Inquiry</th>
              <th className="px-4 py-3">Message</th>
              <th className="px-4 py-3">Received</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 && (
              <tr>
                <td colSpan={6} className="text-on-surface-secondary px-4 py-10 text-center">
                  No leads yet. Submit the form at <a href="/contact" className="underline">/contact</a>.
                </td>
              </tr>
            )}
            {leads.map((lead) => (
              <tr key={lead.id} className="border-border/70 border-b align-top">
                <td className="px-4 py-3">
                  <div className="font-medium">{lead.name}</div>
                  <a href={`mailto:${lead.email}`} className="text-xs underline">{lead.email}</a>
                  {lead.company && <div className="text-on-surface-secondary text-xs">{lead.company}</div>}
                </td>
                <td className="px-4 py-3">{lead.inquiryType}</td>
                <td className="max-w-xs px-4 py-3">{lead.message}</td>
                <td className="text-on-surface-secondary whitespace-nowrap px-4 py-3 text-xs">{new Date(lead.createdAt).toLocaleString("en-CA")}</td>
                <td className="px-4 py-3">
                  <Form method="post" className="flex items-center gap-2">
                    <input type="hidden" name="intent" value="status" />
                    <input type="hidden" name="id" value={lead.id} />
                    <select name="status" defaultValue={lead.status} className="border-border rounded-md border px-2 py-1 text-xs">
                      {LEAD_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <button className="border-border rounded-md border px-2 py-1 text-xs">Save</button>
                  </Form>
                </td>
                <td className="px-4 py-3">
                  <Form method="post">
                    <input type="hidden" name="intent" value="delete" />
                    <input type="hidden" name="id" value={lead.id} />
                    <button className="text-xs text-red-500 hover:underline">Delete</button>
                  </Form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
