import { combine, needsSecondReader, type SecondReading } from "@/agent/combine";
import { afterWrites, decide, openChat, type Decision, type PincodeCheck, type WriteOutcome } from "@/agent/decide";
import { type Language } from "@/agent/language";
import { write } from "@/agent/messages";
import { languageFor, STANDARD } from "@/agent/policy";
import { read } from "@/agent/read";
import { askedPart } from "@/agent/state";
import type { Facts } from "@/agent/state";
import type { WriteIntent } from "@/tms/types";

/** Friday 25 December 2026, 15:00 in India. Tomorrow is Saturday, then comes a Sunday. */
export const FRIDAY = new Date("2026-12-25T15:00:00+05:30");

export const PARCEL: Facts = {
  awb: "DLV100",
  customerName: "Priya Sharma",
  brand: "boAt",
  items: ["Wireless earbuds"],
  amount: 1299,
  isCod: true,
  paymentLink: null,
  address: { line1: "108, Civil Lines", landmark: null, city: "Mumbai", pincode: "400013" },
  booked: null,
  isReturning: false,
  reasonCode: "CUSTOMER_NOT_REACHABLE",
  courierRemark: "Phone switched off, no answer at door",
  failedAt: new Date("2026-12-25T11:00:00+05:30"),
  policy: STANDARD,
};

/**
 * A chat without a database or a TMS: the reader, the rules and the texts, and a TMS that says yes to
 * everything unless told otherwise. For testing what the agent says and what it would change.
 */
export class PureChat {
  facts: Facts;
  now = FRIDAY;
  language: Language;
  last: Decision;
  /** Every change that reached the "TMS". */
  readonly sent: WriteIntent[] = [];
  /** What the TMS says about pincodes. Everything is served by default. */
  pincodes: Record<string, PincodeCheck> = {};
  /** What the AI makes of a message. Without it, the rules read alone. */
  secondReader: (text: string) => SecondReading | null = () => null;
  /** The next results of a write, instead of "confirmed". */
  nextOutcomes: Partial<WriteOutcome>[] = [];

  constructor(facts: Partial<Facts> = {}, language: Language = "en") {
    this.facts = { ...PARCEL, ...facts };
    this.language = languageFor(language, this.facts.policy);
    this.last = openChat(this.facts, this.now);
  }

  get text(): string {
    return write(this.last.reply, { language: this.language, facts: this.facts, now: this.now });
  }

  say(text: string): this {
    const { state, status } = this.last;
    const rules = read(text, { asked: askedPart(state.question), names: [this.facts.brand, ...this.facts.items] });
    const reading = combine(rules, needsSecondReader(rules, text) ? this.secondReader(text) : null, state.question);
    this.language = languageFor(reading.language ?? this.language, this.facts.policy);
    const pincode = this.pincodes[reading.address?.pincode ?? ""] ?? "served";
    this.last = decide({ state, status, reading, facts: this.facts, now: this.now, pincode });
    if (this.last.changes.length > 0) {
      const { rule } = this.last;
      const outcomes = this.last.changes.map((change): WriteOutcome => ({
        change,
        status: "confirmed",
        code: null,
        ...this.nextOutcomes.shift(),
      }));
      for (const outcome of outcomes) if (outcome.status === "confirmed") this.apply(outcome.change);
      this.last = { ...afterWrites({ ...this.last, facts: this.facts, now: this.now }, outcomes), rule };
    }
    return this;
  }

  private apply(change: WriteIntent): void {
    this.sent.push(change);
    switch (change.action) {
      case "reattempt":
        this.facts = { ...this.facts, booked: { date: change.date, slot: change.slot } };
        break;
      case "address":
        this.facts = { ...this.facts, address: { ...change } };
        break;
      case "prepaid":
        this.facts = { ...this.facts, isCod: false, paymentLink: `https://pay.dellivery.example/${this.facts.awb}` };
        break;
      case "rto":
        this.facts = { ...this.facts, isReturning: true, booked: null };
    }
  }
}
