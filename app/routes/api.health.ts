import type { Route } from "./+types/api.health";
import { envContext } from "~/lib/env";
import { getAdminMode } from "~/lib/admin-auth.server";
import { shouldUseMockShop } from "~/lib/shop";

export async function loader({ context }: Route.LoaderArgs) {
  const env = context.get(envContext);
  const mock = shouldUseMockShop(env);
  let storefront: "mock" | "ready" | "error" = mock ? "mock" : "ready";
  if (!mock) {
    try {
      const domain = (env.PUBLIC_STORE_DOMAIN || "").replace(/^https?:\/\//, "");
      const res = await fetch(`https://${domain}/api/2026-01/graphql.json`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Shopify-Storefront-Private-Token": env.PRIVATE_STOREFRONT_API_TOKEN || "",
        },
        body: JSON.stringify({ query: "{ shop { name } }" }),
      });
      if (!res.ok) storefront = "error";
    } catch {
      storefront = "error";
    }
  }
  const ok = storefront !== "error";
  return Response.json(
    {
      ok,
      status: ok ? "healthy" : "degraded",
      stack: "shopify-hydrogen-oxygen",
      storefront,
      storeMode: mock ? "demo-mock-shop" : "live",
      leadsWebhook: env.LEADS_WEBHOOK_URL ? "configured" : "unconfigured",
      admin: getAdminMode(env),
      timestamp: new Date().toISOString(),
    },
    { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
