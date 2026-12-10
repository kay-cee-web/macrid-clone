/** An agent row exactly as the Laravel API sends it. */
export type AgentRow = {
  id: number | string;
  user_id?: number | null;
  tenant_id?: number | null;
  name?: string | null;
  instructions?: string | null;
  model?: string | null;
  is_active?: boolean | number | null;
  sending_enabled?: boolean | number | null;
  created_at?: string | null;
  updated_at?: string | null;
  /** Not a backend column yet; read tolerantly for when it lands. */
  category?: string | null;
  /** Written by `POST /agents/{id}/favorite`; both spellings are read. */
  favorite?: boolean | number | null;
  is_favorite?: boolean | number | null;
  /** Handoff v2: a role agent's key and label ("data_analyst", "Data Analyst"), else null. */
  role?: string | null;
  role_label?: string | null;
  /** Handoff v2: what it runs on its own — `{count: 2, summary: "Weekdays 8:00"}`. */
  ongoing?: { count?: number | string | null; summary?: string | null } | null;
};

/** The agent shape every screen uses. */
export type Agent = {
  id: string;
  name: string;
  /** The agent's brief. The backend calls it `instructions` too. */
  instructions: string;
  model: string | null;
  isActive: boolean;
  /** Kill switch: when false the agent still researches and drafts, but sends nothing. */
  sendingEnabled: boolean;
  /** Starred by the user. Toggled through `POST /agents/{id}/favorite`. */
  favorite: boolean;
  category: string;
  /** Set when a Workbench role card started it; "" otherwise. */
  role: string;
  roleLabel: string;
  /** How many things it runs on its own, and the first one's schedule ("Weekdays 8:00"). */
  ongoing: { count: number; summary: string };
  createdAt: string | null;
  updatedAt: string | null;
};

/** Fields that can be written back with POST/PUT /agents. */
export type AgentInput = Partial<Pick<Agent, "name" | "instructions" | "model" | "isActive" | "sendingEnabled">>;

/** Activity counters from GET /agents/{id}. */
export type AgentStats = {
  messages: number;
  actionsTotal: number;
  sentLast24h: number;
  blockedLast24h: number;
  lastActionAt: string | null;
};

export type ChatImage = { url: string; name: string };

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  at: string;
  images?: ChatImage[];
  /** A failed send, shown inline rather than as an agent reply. */
  error?: boolean;
};

/** What a chat turn cost. Balances are account-wide, not per agent. */
export type TokenUsage = {
  charged: number | null;
  remaining: number | null;
  /** The user's own AI key paid for the turn, so no Macrid tokens were used. */
  usingOwnKey: boolean;
};

export type ChatReply = {
  reply: string;
  /** The rewritten brief, when this turn changed the agent's own instructions. */
  instructions: string | null;
  usage: TokenUsage;
};
