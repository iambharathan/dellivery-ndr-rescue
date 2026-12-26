"use client";

import { useRouter } from "next/navigation";
import { usePolling } from "./use-polling";

/**
 * Keeps a page of the console up to date. Every few seconds it asks the server for one short text, the pulse, and
 * loads the page again only when that has changed.
 */
export function Live({ seen, parcel }: { /** The pulse when this page was made. */ seen: string; parcel?: string }) {
  const router = useRouter();
  const isAwake = usePolling(async () => {
    const response = await fetch(`/api/console/pulse${parcel ? `?parcel=${parcel}` : ""}`);
    // Signed out in the meantime? Then the page itself leads to the login.
    if (response.status === 401 || (response.ok && (await response.text()) !== seen)) router.refresh();
  }, 4);
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted" title="New messages and changes appear by themselves">
      <span className={`size-1.5 rounded-full ${isAwake ? "bg-good" : "bg-neutral-400"}`} />
      {isAwake ? "Live" : "Paused"}
    </span>
  );
}
