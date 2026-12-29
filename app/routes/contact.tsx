import { Form, data, useNavigation } from "react-router";

import type { Route } from "./+types/contact";
import { envContext } from "~/lib/env";
import { createLead, validateLeadInput } from "~/lib/leads.server";

export function meta(_: Route.MetaArgs) {
  return [
    { title: "Contact & Wholesale Inquiries | ClutchScale Storefront" },
    { name: "description", content: "Get in touch about orders, wholesale, collaborations or custom storefront builds." },
  ];
}

export async function action({ request, context }: Route.ActionArgs) {
  const env = context.get(envContext);
  const form = await request.formData();
  const input = {
    name: String(form.get("name") || ""),
    email: String(form.get("email") || ""),
    phone: String(form.get("phone") || ""),
    company: String(form.get("company") || ""),
    inquiryType: String(form.get("inquiryType") || ""),
    message: String(form.get("message") || ""),
    website: String(form.get("website") || ""),
    source: "contact-page",
  };
  if (input.website) return data({ success: true, error: undefined });
  const error = validateLeadInput(input);
  if (error) return data({ success: false, error }, { status: 400 });
  await createLead(env, input);
  return data({ success: true, error: undefined });
}

const field =
  "border-border bg-surface text-on-surface focus-visible:outline-accent mt-1 w-full rounded-lg border px-3 py-2 outline-none focus-visible:outline-2";

export default function Contact({ actionData }: Route.ComponentProps) {
  const nav = useNavigation();
  const submitting = nav.state === "submitting";
  return (
    <div className="max-w-page px-margin mx-auto grid w-full gap-10 py-12 lg:grid-cols-5">
      <div className="space-y-4 lg:col-span-2">
        <p className="type-body-sm text-on-surface-secondary uppercase tracking-wide">ClutchScale Storefront</p>
        <h1 className="text-3xl font-semibold">Let&apos;s talk</h1>
        <p className="text-on-surface-secondary">
          Questions about an order, wholesale pricing, collaborations, or a custom Hydrogen build? Send us a note and
          we&apos;ll reply within one business day.
        </p>
      </div>
      <Form method="post" className="border-border space-y-4 rounded-2xl border p-6 lg:col-span-3">
        {actionData?.success && (
          <div className="rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm">
            Thanks! Your inquiry was received.
          </div>
        )}
        {actionData?.error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm">{actionData.error}</div>
        )}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            Full Name *
            <input required name="name" className={field} placeholder="Alex Rivera" />
          </label>
          <label className="block text-sm">
            Email *
            <input required type="email" name="email" className={field} placeholder="alex@company.com" />
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            Company
            <input name="company" className={field} placeholder="Apex Retail" />
          </label>
          <label className="block text-sm">
            Phone
            <input name="phone" className={field} placeholder="+1 (604) 555-0199" />
          </label>
        </div>
        <label className="block text-sm">
          Inquiry Type
          <select name="inquiryType" defaultValue="Order Support" className={field}>
            <option>Order Support</option>
            <option>Wholesale / B2B</option>
            <option>Collaboration</option>
            <option>Custom Storefront Build</option>
          </select>
        </label>
        <label className="block text-sm">
          Message *
          <textarea required rows={4} name="message" className={field} placeholder="How can we help?" />
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="bg-on-surface text-surface w-full rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
        >
          {submitting ? "Sending..." : "Send Inquiry"}
        </button>
      </Form>
    </div>
  );
}
