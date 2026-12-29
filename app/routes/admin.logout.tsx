import { redirect } from "react-router";
import type { Route } from "./+types/admin.logout";
import { envContext } from "~/lib/env";
import { logoutAdmin } from "~/lib/admin-auth.server";

export async function action({ context }: Route.ActionArgs) {
  return redirect("/admin/login", { headers: await logoutAdmin(context.get(envContext)) });
}

export async function loader() {
  return redirect("/admin");
}
