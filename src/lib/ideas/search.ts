import type { Idea } from "@/types/idea";
import type { WorkbenchRole } from "@/types/workbenchRole";

/** Lower-cased and trimmed once, so every card compares against the same text. */
export const searchTerm = (query: string) => query.trim().toLowerCase();

const has = (parts: (string | undefined)[], term: string) => parts.join(" ").toLowerCase().includes(term);

/** A workflow matches on its title, what it does and what it gets done. */
export const ideaMatches = (idea: Idea & { category: string }, term: string) =>
  !term || has([idea.title, idea.description, idea.category, ...idea.outcomes], term);

/** A role matches on its label, what it's for and its outcomes. */
export const roleMatches = (role: WorkbenchRole, term: string) =>
  !term || has([role.label, role.about, role.category, ...role.outcomes], term);
