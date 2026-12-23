import { CircleAlert, CircleCheck, TriangleAlert, type LucideIcon } from "lucide-react";
import type { NotificationLevel } from "@/types/notification";

/**
 * How each notification level looks (handoff 2026-12-23): success a green
 * check, info a blue dot (no icon, the tile itself), warning an amber triangle,
 * error a red circle. Shared by the bell's list and Home's live activity.
 */
export const LEVEL_LOOK: Record<NotificationLevel, { Icon: LucideIcon | null; tone: string }> = {
  success: { Icon: CircleCheck, tone: "bg-good-soft text-good" },
  info: { Icon: null, tone: "bg-accent-soft text-accent" },
  warning: { Icon: TriangleAlert, tone: "bg-warn-soft text-warn" },
  error: { Icon: CircleAlert, tone: "bg-bad-soft text-bad" },
};
