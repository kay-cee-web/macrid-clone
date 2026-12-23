/** A public API key or a connected AI app — both come from GET /api-keys. */
export type ApiKey = {
  id: string;
  name: string;
  /** "settings" = a key the owner made; "mcp" = a connected AI app. */
  source: string;
  /** Already ends in "…", e.g. "dx_live_a1B2c3…"; never the whole key. */
  keyPrefix: string;
  /** The agent that answers when the key talks to "your agent"; "" = Main agent. */
  agentId: string;
  /** ISO date, or "" when never used. */
  lastUsedAt: string;
  useCount: number;
  revoked: boolean;
  createdAt: string;
};

/** The whole GET /api-keys payload: keys plus the URLs the tab shows. */
export type ApiKeysLoad = {
  keys: ApiKey[];
  /** Most keys allowed (settings and MCP together). */
  limit: number;
  docsUrl: string;
  apiUrl: string;
  mcpUrl: string;
};

/** A freshly created key, with the full secret shown once. */
export type CreatedApiKey = ApiKey & { secret: string };
