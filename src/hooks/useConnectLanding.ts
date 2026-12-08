"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { CONNECTORS_BY_KEY } from "@/data/connectors";

/**
 * Where one-click connect lands (handoff 2026-12-07): `?connected=<app>`, or
 * `?connect_error=<message>&app=<app>`. Says which, in the backend's words for
 * a failure, drops the query so a reload doesn't say it again, and calls
 * `onLanded` to read the connections afresh.
 */
export function useConnectLanding(onLanded: () => void) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const handled = useRef(false);
  const connected = params.get("connected");
  const failure = params.get("connect_error");
  const app = params.get("app");

  useEffect(() => {
    if (handled.current || (!connected && failure === null)) return;
    handled.current = true;
    const name = CONNECTORS_BY_KEY[connected ?? app ?? ""]?.name ?? "The app";
    if (connected) toast.success(`${name} is connected.`);
    else toast.error(failure || `${name} didn't connect. Try again.`);
    router.replace(pathname, { scroll: false });
    onLanded();
  }, [connected, failure, app, pathname, router, onLanded]);
}
