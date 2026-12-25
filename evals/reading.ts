import type { Reading } from "@/agent/reading";

const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

/** A reading in one short line, for example "yes evening" or "+1 morning Flat 302 / SBI ATM / 560038". */
export function gist({ says, day, slot, address }: Reading): string {
  // Naming a day or a slot already says that the parcel is wanted.
  const heard = says.filter((say) => say !== "deliver" || (!day && (!slot || slot === "any")));
  return [
    heard.join("+"),
    day?.kind === "in_days" ? `+${day.days}` : "",
    day?.kind === "weekday" ? DAYS[day.weekday] : "",
    day?.kind === "date" ? `${day.day}${day.month ? `/${day.month}` : ""}` : "",
    day?.kind === "later" ? "later" : "",
    slot ?? "",
    address ? [address.line1, address.landmark, address.pincode].map((part) => part ?? "-").join(" / ") : "",
  ]
    .filter(Boolean)
    .join(" ");
}
