import { AppWindow, Globe, Palette } from "lucide-react";
import type { Connector } from "@/types/connector";

/**
 * The Netsprin apps (handoff 2026-12-07). One click: the app's consent page,
 * then back to /autopilot/connections, connected. A free account there is
 * enough; what Dexisphere asks of it is paid with Dexisphere tokens at cost,
 * and the app's own plan limits still apply.
 *
 * The descriptions are the handoff's card text. The key field is the fallback
 * for "Use an API key instead", with each app's own hint from
 * `/automation-connections/presets` (probed 2026-12-08). Adding a preset the
 * backend offers is one entry here.
 */
const app = (help: string): Pick<Connector, "category" | "auth" | "store" | "fields"> => ({
  category: "apps",
  auth: "app",
  store: "apps",
  fields: [{ name: "secret", label: "API key", type: "password", required: true, help }],
});

export const APP_CONNECTORS: Connector[] = [
  {
    key: "creativeklux", name: "Creativeklux", Icon: Palette,
    ...app("Creativeklux → Settings → API keys (starts with ck_live_)"),
    description: "Design ad and social creatives, schedule and publish posts, run ads.",
  },
  {
    key: "woxelo", name: "Woxelo", Icon: Globe,
    ...app("Woxelo → Autopilot → API keys (starts with wx_live_)"),
    description: "Build and change websites, mobile apps and sales funnels.",
  },
  {
    key: "ebunode", name: "Ebunode", Icon: AppWindow,
    ...app("Ebunode → Ultragent → API keys (starts with eb_live_)"),
    description: "Build, change and publish apps, software and games.",
  },
];
