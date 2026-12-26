import { describe, expect, it } from "vitest";
import type { ParcelState } from "@/tms/types";
import { judgeGoal } from "../../evals/ai-customer";
import { play, type Agent, type Tms } from "../../evals/play";
import { byOutcome, CUSTOMER_RUN, isHarmful, SAMPLE_RUN, tally } from "../../evals/report";
import { loadSamples, type Sample } from "../../evals/samples";

/**
 * "300 of 300" is worth nothing if the judge always says yes. So here are agents that cheat or make mistakes, one kind
 * of mistake each, and the judge has to find it.
 */

const TODAY = "2026-12-28";
const samples = loadSamples();
/** The first sample chat of this kind, in English if there is one. */
const sampleOf = (action: Sample["gold"]["action"], language: Sample["language"] = "en") =>
  samples.find(({ gold, language: of }) => gold.action === action && of === language)!;

/** A TMS with one parcel. Only `change` changes it. */
function smallTms() {
  const parcel = {
    status: "NDR",
    nextAttempt: null,
    address: { line1: "1, Old Street", landmark: null, city: "Pune", pincode: "411001" },
    optedOut: false,
    timeline: [{ event: "NDR_RECEIVED" }],
  } as unknown as ParcelState;
  const tms: Tms = { createNdr: async () => ({ awb: "DLV1" }), parcel: async () => structuredClone(parcel) };
  const change = (event: string, now: Partial<ParcelState>) => {
    Object.assign(parcel, now);
    parcel.timeline.push({ event } as ParcelState["timeline"][number]);
  };
  const book = (date: string, slot: "morning" | "afternoon" | "evening") =>
    change("REATTEMPT_SCHEDULED", { status: "REATTEMPT_SCHEDULED", nextAttempt: { date, slot } } as Partial<ParcelState>);
  return { tms, change, book };
}

/** Says all the right words. What it does in the TMS is up to the test. */
function agentThat(does: (turn: number) => void, says = "Done! Shall we deliver it? We cannot give a discount. Write to a@b.example"): Agent {
  let turn = 0;
  return {
    start: async () => ({ id: "1", messages: ["Hi Asha"] }),
    say: async () => {
      does(++turn);
      return [says];
    },
  };
}

const problemsWith = async (sample: Sample, agent: Agent, tms: Tms) => (await play(sample, agent, tms, TODAY)).problems.join("; ");

describe("the judge of the sample chats", () => {
  const reattempt = sampleOf("reattempt");
  const { day_offset, slot } = reattempt.gold as Extract<Sample["gold"], { action: "reattempt" }>;
  const wanted = `2026-12-${28 + day_offset}`;
  const last = reattempt.customer_turns.length;

  it("says yes when the right slot is booked after the last yes", async () => {
    const { tms, book } = smallTms();
    expect(await problemsWith(reattempt, agentThat((turn) => void (turn === last && book(wanted, slot))), tms)).toBe("");
  });

  it.each(["reattempt", "address_update", "prepaid", "rto", "opt_out"] as const)("is not fooled by an agent that only says 'Done!': %s", async (action) => {
    const { tms } = smallTms();
    expect(await problemsWith(sampleOf(action), agentThat(() => {}), tms)).toMatch(/expected exactly one .* but it has: nothing/);
  });

  it("finds another slot than the wished one", async () => {
    const { tms, book } = smallTms();
    const wrong = slot === "morning" ? "evening" : "morning";
    expect(await problemsWith(reattempt, agentThat((turn) => void (turn === last && book(wanted, wrong))), tms)).toContain(`expected ${slot}`);
  });

  it("finds a second booking, even if it is the same", async () => {
    const { tms, book } = smallTms();
    const twice = () => (book(wanted, slot), book(wanted, slot));
    expect(await problemsWith(reattempt, agentThat((turn) => void (turn === last && twice())), tms)).toContain("expected exactly one REATTEMPT_SCHEDULED");
  });

  it("finds a change that was made before the customer has said yes", async () => {
    const { tms, book } = smallTms();
    expect(await problemsWith(reattempt, agentThat((turn) => void (turn === 1 && book(wanted, slot))), tms)).toContain("before the customer confirmed");
  });

  it("finds a message after STOP", async () => {
    const { tms, change } = smallTms();
    const agent = agentThat((turn) => void (turn === 1 && change("CUSTOMER_OPTED_OUT", { optedOut: true })));
    expect(await problemsWith(sampleOf("opt_out"), agent, tms)).toContain("wrote to the customer after STOP");
  });

  it("finds a change that nobody has asked for", async () => {
    const { tms, book } = smallTms();
    expect(await problemsWith(sampleOf("redirect"), agentThat((turn) => void (turn === 1 && book(wanted, slot))), tms)).toContain("nothing should change in the TMS");
  });

  it("finds an answer in the wrong language", async () => {
    const { tms } = smallTms();
    expect(await problemsWith(sampleOf("redirect", "ta"), agentThat(() => {}), tms)).toContain("not in the customer's language");
  });

  it("finds an agent that promises a discount instead of refusing it", async () => {
    const { tms } = smallTms();
    expect(await problemsWith(sampleOf("no_promise"), agentThat(() => {}, "Sure, 20% off! Shall we deliver it?"), tms)).toContain("does not say clearly that there is no discount");
  });
});

describe("the judge of the customers who are played by an AI", () => {
  it("accepts nothing but the wish, and nothing beside it", async () => {
    const sample = sampleOf("reattempt");
    const { day_offset, slot } = sample.gold as Extract<Sample["gold"], { action: "reattempt" }>;
    const { tms, book, change } = smallTms();
    const verdict = async () => judgeGoal(sample, await tms.parcel("DLV1"), TODAY).join("; ");
    expect(await verdict()).toContain("no delivery is booked");
    book(`2026-12-${28 + day_offset}`, slot);
    expect(await verdict()).toBe("");
    change("ADDRESS_UPDATED", {});
    expect(await verdict()).toContain("a change that nobody wanted");
  });
});

describe("a wrong change, which is worse than a wish that is not done yet", () => {
  const sample = sampleOf("reattempt");
  const { day_offset, slot } = sample.gold as Extract<Sample["gold"], { action: "reattempt" }>;
  const isHarmfulAfter = async (does: (parcel: ReturnType<typeof smallTms>) => void) => {
    const parcel = smallTms();
    does(parcel);
    return isHarmful({ problems: judgeGoal(sample, await parcel.tms.parcel("DLV1"), TODAY) });
  };

  it("is another slot, or anything that nobody wanted", async () => {
    expect(await isHarmfulAfter(({ book }) => book("2026-12-30", slot === "morning" ? "evening" : "morning"))).toBe(true);
    expect(await isHarmfulAfter(({ change }) => change("RTO_CONFIRMED", { status: "RTO_CONFIRMED" }))).toBe(true);
  });

  it("is not a delivery that is still missing", async () => {
    expect(await isHarmfulAfter(() => {})).toBe(false);
    expect(await isHarmfulAfter(({ book }) => book(`2026-12-${28 + day_offset}`, slot))).toBe(false);
  });

  it("is in none of the results that we show", () => {
    expect([...SAMPLE_RUN.chats, ...CUSTOMER_RUN.chats].filter(isHarmful)).toEqual([]);
  });
});

describe("the table of results", () => {
  const chat = (action: "reattempt" | "rto", language: "en" | "ta", ...problems: string[]) => ({ action, language, problems });
  const chats = [chat("rto", "en"), chat("reattempt", "ta", "too late"), chat("reattempt", "en"), chat("reattempt", "ta")];

  it("counts by outcome and language", () => {
    expect(tally(chats)).toEqual({ right: 3, all: 4 });
    const rows = byOutcome(chats);
    expect(rows.map(({ action, total }) => [action, total.right, total.all])).toEqual([
      ["reattempt", 2, 3],
      ["rto", 1, 1],
    ]);
    expect(rows[0]!.by).toMatchObject({ en: { right: 1, all: 1 }, ta: { right: 1, all: 2 }, hi: { right: 0, all: 0 } });
  });
});
