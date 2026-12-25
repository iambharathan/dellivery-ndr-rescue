/**
 * The ways a call to the TMS can go wrong. The dangerous ones are those where the TMS did the work
 * but we never hear about it.
 */
export type Fault =
  /** 429 "too many requests", come back in a second. Nothing was done. */
  | "turned_away"
  /** 500, and nothing was done. */
  | "error_before"
  /** Done, but the reply is a 500. */
  | "error_after"
  /** Done, but the connection is cut before the reply. */
  | "drop_after"
  /** Done, but no reply ever comes. */
  | "hang_after"
  /** Not done, and no reply ever comes. */
  | "hang_before"
  /** No reply, and it is only done later: the request is still on its way when we give up on it. */
  | "late";

interface Planned {
  method: string;
  path: RegExp;
  fault: Fault;
  left: number;
}

/** Decides which calls go wrong: either exactly the ones a test names, or a repeatable random mix. */
export class FaultPlan {
  private planned: Planned[] = [];
  private chaos: { random: () => number; rates: Partial<Record<Fault, number>>; onlyWrites: boolean } | null = null;

  /** The next `times` calls that match will fail this way. */
  next(method: "GET" | "POST", path: RegExp, fault: Fault, times = 1): void {
    this.planned.push({ method, path, fault, left: times });
  }

  /** Random faults at the given rates. The same seed gives the same sequence. */
  randomly(seed: number, rates: Partial<Record<Fault, number>>, { onlyWrites = false } = {}): void {
    this.chaos = { random: mulberry32(seed), rates, onlyWrites };
  }

  clear(): void {
    this.planned = [];
    this.chaos = null;
  }

  pick(method: string, path: string): Fault | null {
    const planned = this.planned.find((p) => p.left > 0 && p.method === method && p.path.test(path));
    if (planned) {
      planned.left -= 1;
      return planned.fault;
    }
    if (!this.chaos || (this.chaos.onlyWrites && method !== "POST")) return null;
    // Creating test parcels is not what we test.
    if (path.startsWith("/v1/sandbox")) return null;
    let roll = this.chaos.random();
    for (const [fault, rate] of Object.entries(this.chaos.rates)) {
      if (roll < rate) return fault as Fault;
      roll -= rate;
    }
    return null;
  }
}

/** A small random generator with a seed, so a failing chaos run can be repeated exactly. */
export function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
