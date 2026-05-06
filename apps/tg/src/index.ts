/**
 * Argus Lite — Telegram mini-app entrypoint.
 *
 * Flow:
 *   /start → onboarding (wallet via WalletConnect or smart-account)
 *   /mandates → list available mandates with TVL + agent count
 *   /deposit → 6-tap deposit (mandate, amount, confirm)
 *   /positions → user's deposits, expected APY, redeem CTA
 *   /attest <decision_id> → fetch + render an attestation card
 *
 * Real flows wired in v0.1; this module currently exports the bot factory.
 */
export { createBot } from "./bot.js";
