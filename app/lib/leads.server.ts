import type { Env } from "~/lib/env";

import { LEAD_STATUSES, type LeadStatus } from "~/lib/lead-status";
export { LEAD_STATUSES, type LeadStatus };

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  inquiryType: string;
  message: string;
  status: LeadStatus;
  source: string;
  forwarded: boolean;
  createdAt: string;
}

export interface LeadInput {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  inquiryType?: string;
  message: string;
  source?: string;
  website?: string; // honeypot
}

/**
 * Oxygen workers are stateless, so the built-in store keeps recent leads in the
 * isolate memory (fine for demos and the mock.shop preview). For durable storage
 * set LEADS_WEBHOOK_URL to forward every lead to Master Brain / your CRM.
 */
const MAX_DEMO_LEADS = 200;
const memoryLeads: Lead[] = [];

export function validateLeadInput(input: Partial<LeadInput>): string | null {
  const name = String(input.name ?? "").trim();
  const email = String(input.email ?? "").trim();
  const message = String(input.message ?? "").trim();
  if (name.length < 2) return "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid email address.";
  if (message.length < 5) return "Please tell us a little about your inquiry.";
  if (name.length > 200 || email.length > 320 || message.length > 5000) return "One of the fields is too long.";
  return null;
}

export async function createLead(env: Env, input: LeadInput): Promise<Lead> {
  const lead: Lead = {
    id: crypto.randomUUID(),
    name: String(input.name).trim(),
    email: String(input.email).trim().toLowerCase(),
    phone: input.phone?.trim() || undefined,
    company: input.company?.trim() || undefined,
    inquiryType: input.inquiryType?.trim() || "General Inquiry",
    message: String(input.message).trim(),
    status: "new",
    source: input.source?.trim() || "storefront",
    forwarded: false,
    createdAt: new Date().toISOString(),
  };

  if (env.LEADS_WEBHOOK_URL) {
    try {
      const res = await fetch(env.LEADS_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: "lead.created", stack: "shopify-hydrogen-oxygen", lead }),
      });
      lead.forwarded = res.ok;
    } catch {
      lead.forwarded = false;
    }
  }

  memoryLeads.unshift(lead);
  if (memoryLeads.length > MAX_DEMO_LEADS) memoryLeads.length = MAX_DEMO_LEADS;
  return lead;
}

export function listLeads(status?: LeadStatus | "all"): Lead[] {
  return status && status !== "all" ? memoryLeads.filter((l) => l.status === status) : [...memoryLeads];
}

export function updateLeadStatus(id: string, status: LeadStatus): boolean {
  const lead = memoryLeads.find((l) => l.id === id);
  if (!lead || !LEAD_STATUSES.includes(status)) return false;
  lead.status = status;
  return true;
}

export function deleteLead(id: string): void {
  const i = memoryLeads.findIndex((l) => l.id === id);
  if (i >= 0) memoryLeads.splice(i, 1);
}

export function getLeadStats() {
  const byStatus = Object.fromEntries(LEAD_STATUSES.map((s) => [s, 0])) as Record<LeadStatus, number>;
  for (const l of memoryLeads) byStatus[l.status] += 1;
  const dayAgo = Date.now() - 86400000;
  return {
    total: memoryLeads.length,
    last24h: memoryLeads.filter((l) => Date.parse(l.createdAt) >= dayAgo).length,
    forwarded: memoryLeads.filter((l) => l.forwarded).length,
    byStatus,
  };
}
