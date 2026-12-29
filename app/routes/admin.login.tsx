import { Form, data, redirect } from "react-router";

import type { Route } from "./+types/admin.login";
import { envContext } from "~/lib/env";
import { getAdminMode, isAdminAuthenticated, loginAdmin } from "~/lib/admin-auth.server";

export function meta(_: Route.MetaArgs) {
  return [{ title: "Admin Sign In | ClutchScale" }, { name: "robots", content: "noindex" }];
}

export async function loader({ request, context }: Route.LoaderArgs) {
  const env = context.get(envContext);
  if (await isAdminAuthenticated(request, env)) throw redirect("/admin");
  return { mode: getAdminMode(env) };
}

export async function action({ request, context }: Route.ActionArgs) {
  const env = context.get(envContext);
  const form = await request.formData();
  const headers = await loginAdmin(env, String(form.get("password") || ""));
  if (!headers) return data({ error: "Incorrect password." }, { status: 401 });
  return redirect("/admin", { headers });
}

export default function AdminLogin({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-center px-5 py-20">
      <div className="border-border rounded-2xl border p-6">
        <img src="/clutchscale-mark.svg" alt="ClutchScale" className="mb-4 h-10 w-10" />
        <h1 className="text-xl font-semibold">Admin Sign In</h1>
        {loaderData.mode === "locked" ? (
          <p className="mt-3 text-sm">
            The admin is locked because <code>ADMIN_PASSWORD</code> is not configured in the Oxygen environment.
          </p>
        ) : (
          <Form method="post" className="mt-4 space-y-3">
            <input type="password" name="password" required placeholder="Admin password" className="border-border w-full rounded-lg border px-3 py-2" />
            {actionData?.error && <p className="text-sm text-red-500">{actionData.error}</p>}
            <button className="bg-on-surface text-surface w-full rounded-xl px-4 py-2 text-sm font-semibold">Sign in</button>
          </Form>
        )}
      </div>
    </div>
  );
}
