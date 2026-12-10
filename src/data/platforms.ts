/**
 * Services an idea or skill touches, each served by one or more workspace
 * connectors (`data/connectors`), the usual one first. Cards show the one
 * that's connected, else the first: email is Gmail until Outlook or SMTP is on.
 */
export const PLATFORMS = {
  google_maps: { name: "Google Maps", connectors: ["google_places"] },
  facebook: { name: "Facebook", connectors: ["facebook"] },
  // No LinkedIn, X, Instagram, TikTok or YouTube: the backend dropped its own
  // social connectors (handoff 2026-12-07). Posting goes through Creativeklux.
  creativeklux: { name: "Creativeklux", connectors: ["creativeklux"] },
  /** Websites, mobile apps and sales funnels (handoff v2). */
  woxelo: { name: "Woxelo", connectors: ["woxelo"] },
  /** Apps, software and games (handoff v2). */
  ebunode: { name: "Ebunode", connectors: ["ebunode"] },
  /** Posting to a channel the user runs, not the agent's own Telegram chat channel. */
  telegram: { name: "Telegram", connectors: ["telegram_channel"] },
  google_business: { name: "Google Business", connectors: ["gbp"] },
  email: { name: "Email", connectors: ["gmail", "outlook_mail", "smtp"] },
  /** Reading mail. Gmail's connection sends only, so it doesn't count here. */
  inbox: { name: "Inbox", connectors: ["mailbox", "outlook_mail"] },
  whatsapp: { name: "WhatsApp", connectors: ["whatsapp_business"] },
  sms: { name: "SMS", connectors: ["twilio"] },
  calendar: { name: "Calendar", connectors: ["calendar", "outlook_mail"] },
  slack: { name: "Slack", connectors: ["slack"] },
  jira: { name: "Jira", connectors: ["jira"] },
  github: { name: "GitHub", connectors: ["github"] },
  shopify: { name: "Shopify", connectors: ["shopify"] },
  /** The user's own payment accounts, read-only. Any one of them will do; Stripe stands for them on cards. */
  payments: { name: "a payment account", connectors: ["stripe", "paypal", "paystack", "flutterwave", "paddle", "lemonsqueezy"] },
  // No bank, image generation or email verification: none of the three is a
  // connection the user makes, so an idea that needs one carries `blocked`
  // and draws no logo rather than pointing at a card that can't exist.
} satisfies Record<string, { name: string; connectors: string[] }>;

export type PlatformId = keyof typeof PLATFORMS;
