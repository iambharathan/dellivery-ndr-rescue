import { describe, expect, it } from "vitest";
import { addDays, isSunday, istDate } from "@/lib/ist";
import type { WriteIntent } from "@/tms/types";
import { loadSamples, type Gold } from "../../evals/samples";
import { FRIDAY, PureChat } from "../support/pure-chat";

/** Everything that couriers write in the client's 2,000 failed deliveries. It decides what we ask for first. */
const REMARKS = [
  "Phone switched off, no answer at door",
  "Customer did not have cash",
  "Refused at door",
  "Customer says not ordered",
  "Customer asked to come later",
  "Address incomplete, house number missing",
  "Could not locate, landmark needed",
  "Pincode mismatch",
];

/** What should have reached the TMS at the end of the chat. */
function expected(gold: Gold): Partial<WriteIntent>[] {
  switch (gold.action) {
    case "reattempt": {
      const date = addDays(istDate(FRIDAY), gold.day_offset);
      return [{ action: "reattempt", date: isSunday(date) ? addDays(date, 1) : date, slot: gold.slot }];
    }
    case "address_update":
      return [{ action: "address", line1: gold.line1, landmark: gold.landmark, pincode: gold.pincode }];
    case "prepaid":
    case "rto":
    case "opt_out":
      return [{ action: gold.action }];
    default:
      return [];
  }
}

describe("the 300 sample chats end the same, whatever the courier wrote", () => {
  it.each(REMARKS)("%s", (courierRemark) => {
    for (const { conversation_id, reason_code, language, customer_turns, gold } of loadSamples()) {
      const chat = new PureChat({ reasonCode: reason_code, courierRemark }, language);
      if (gold.action === "address_update" && gold.must_reject_pincode) chat.pincodes[gold.must_reject_pincode] = "not_served";
      for (const text of customer_turns) chat.say(text);
      expect({ conversation_id, sent: chat.sent }).toMatchObject({ conversation_id, sent: expected(gold) });
    }
  });
});
