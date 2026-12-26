import type { ReactNode } from "react";
import { Tile, Tiles } from "@/app/ui/tile";
import { costPerRescue, rupees } from "@/ops/cost";
import { duration } from "@/ops/labels";
import { percent, type Numbers } from "@/ops/numbers";

/** The numbers that the head of operations asked for. How they are counted: src/ops/numbers.ts. */
export function KeyNumbers({ numbers, children }: { numbers: Numbers; /** Stands below the time to resolve. */ children: ReactNode }) {
  const { contacted, replied, resolved, rescued, by_agent, to_resolve } = numbers;
  const cost = costPerRescue(numbers);
  return (
    <Tiles>
      <Tile label="Contacted" value={contacted.toLocaleString("en-IN")}>
        {replied} of them replied
      </Tile>
      <Tile label="Resolved" value={resolved.toLocaleString("en-IN")}>
        {resolved === 0 ? "Slot or return confirmed by the TMS" : `${by_agent} by the agent alone`}
      </Tile>
      <Tile label="Rescued" value={percent(rescued, contacted)}>
        {rescued} parcels go out again{cost !== null && `, for ${rupees(cost)} each`}
      </Tile>
      <Tile label="Time to resolve" value={to_resolve === null ? "–" : duration(to_resolve * 1000)}>
        {children}
      </Tile>
    </Tiles>
  );
}
