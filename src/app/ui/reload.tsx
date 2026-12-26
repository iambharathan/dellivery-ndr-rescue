"use client";

import { useRouter } from "next/navigation";
import { usePolling } from "./use-polling";

/** Loads the page again every half minute, for as long as somebody looks at it. */
export function Reload() {
  const router = useRouter();
  usePolling(async () => router.refresh(), 30);
  return null;
}
