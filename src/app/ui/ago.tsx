"use client";

import { useEffect, useState } from "react";
import { duration } from "@/ops/labels";

/** "12 min", counted from a moment in the past. It goes on counting while the page is open. */
export function Ago({ since }: { since: Date }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 20_000);
    return () => clearInterval(timer);
  }, []);
  // The server and the browser may count one minute apart. That is no mistake.
  return (
    <time dateTime={since.toISOString()} suppressHydrationWarning>
      {duration(Math.max(0, now - since.getTime()))}
    </time>
  );
}
