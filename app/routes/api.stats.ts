import type { Route } from "./+types/api.stats";
import { envContext } from "~/lib/env";
import { getLeadStats } from "~/lib/leads.server";
import { shouldUseMockShop } from "~/lib/shop";

export async function loader({ request, context }: Route.LoaderArgs) {
  const env = context.get(envContext);
  if (env.MASTER_BRAIN_STATS_TOKEN) {
    const auth = request.headers.get("authorization") || "";
    if (auth !== `Bearer ${env.MASTER_BRAIN_STATS_TOKEN}`) return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const stats = getLeadStats();
  return Response.json(
    {
      ok: true,
      stack: "shopify-hydrogen-oxygen",
      storeMode: shouldUseMockShop(env) ? "demo-mock-shop" : "live",
      leadsCount: stats.total,
      leadsLast24h: stats.last24h,
      leadsForwarded: stats.forwarded,
      leadsByStatus: stats.byStatus,
      timestamp: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
