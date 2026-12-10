import { AppWindow, Globe, Palette, Plug } from "lucide-react";
import type { Connector } from "@/types/connector";

/**
 * The Netsprin apps (handoff v2, 2026-12-09): ordinary OAuth connectors that
 * `GET /connectors` lists under `apps`. Connect opens the app's own consent
 * page in a popup, where a free account is enough; the popup posts the same
 * `dexisphere-connector` message as Google's. Work done there is paid with
 * Dexisphere tokens, and the app's own plan limits still apply. Disconnect is
 * `DELETE /connectors/{key}`, which switches the key off in the app too.
 *
 * "Any API" (`custom_api`) sits with them: not a connection of its own but
 * the list of HTTPS APIs the user added, managed in a dialog on
 * `/connectors/apis`; `/connectors` reports how many there are.
 *
 * The descriptions are the handoff's card text.
 */
const app = (key: string): Pick<Connector, "key" | "category" | "auth" | "connect"> => ({
  key,
  category: "apps",
  auth: "oauth",
  connect: `/connectors/${key}/redirect`,
});

export const APP_CONNECTORS: Connector[] = [
  {
    ...app("creativeklux"), name: "Creativeklux", Icon: Palette,
    description: "Design ad and social creatives, schedule and publish posts, run ads.",
  },
  {
    ...app("woxelo"), name: "Woxelo", Icon: Globe,
    description: "Build and change websites, mobile apps and sales funnels.",
  },
  {
    ...app("ebunode"), name: "Ebunode", Icon: AppWindow,
    description: "Build, change and publish apps, software and games.",
  },
  {
    key: "custom_api", name: "Any API", category: "apps", auth: "custom_api", Icon: Plug,
    description: "Add any HTTPS API once, then ask your agent to use it.",
  },
];
