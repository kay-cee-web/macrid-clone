/** `GET /value` (seen 2026-12-08): the period's numbers, the period before's, and how they're counted. */
export type ValueNumbers = {
  hoursSaved: number;
  moneyCollectedUsd: number;
  customersFollowedUp: number;
  runsCompleted: number;
  runsFailed: number;
  fixesAutomatic: number;
  fixesApproved: number;
};

export type ValueReport = { from: string; to: string; current: ValueNumbers; previous: ValueNumbers; method: string[] };
