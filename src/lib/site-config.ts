/**
 * @module src/lib/site-config.ts
 * @description Centralized public contact, official correspondence, and platform branding defaults.
 */

export const SUPPORT_EMAIL =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || "contact@sikshalive.online";

export const OFFICIAL_EMAIL =
  process.env.NEXT_PUBLIC_OFFICIAL_EMAIL?.trim() || "admin@sikshalive.online";
