import { createContext } from "react-router";

export type Env = {
  MOCK_SHOP?: string;
  PRIVATE_STOREFRONT_API_TOKEN?: string;
  PUBLIC_CHECKOUT_DOMAIN?: string;
  PUBLIC_STORE_DOMAIN?: string;
  PUBLIC_STOREFRONT_ID?: string;
  PUBLIC_CUSTOMER_ACCOUNT_API_CLIENT_ID?: string;
  SESSION_SECRET?: string;
  SHOP_ID?: string;
  /** Password protecting /admin. Without it /admin is open in dev and locked in production. */
  ADMIN_PASSWORD?: string;
  /** Optional webhook (e.g. Master Brain, HighLevel, Zapier) that receives every lead as JSON. */
  LEADS_WEBHOOK_URL?: string;
  /** Optional shared token to protect /api/stats for Master Brain Live Ops Hub. */
  MASTER_BRAIN_STATS_TOKEN?: string;
};

export const envContext = createContext<Env>();
