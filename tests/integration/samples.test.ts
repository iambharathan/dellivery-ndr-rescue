import { describe, expect, it } from "vitest";
import { receiveMessage, startConversation } from "@/chat/converse";
import type { ChatDeps } from "@/chat/store";
import { istDate } from "@/lib/ist";
import { parcelState } from "@/tms/types";
import { inParallel, play, summary, type Agent, type Tms } from "../../evals/play";
import { ourChats } from "../../evals/our-chats";
import { loadSamples } from "../../evals/samples";
import type { Fault } from "../../fake-tms/faults";
import { createChatWorld } from "../support/chat";

/** All 300 sample conversations of the organizers, or our own, through the database and the fake TMS. */
async function playAll(now: Date, lostReplies: Partial<Record<Fault, number>> = {}, samples = loadSamples()) {
  const world = await createChatWorld({ tms: { now: () => now }, timing: { replyTimeoutMs: 300 } });
  world.tms.faults.randomly(1, lostReplies, { onlyWrites: true });
  const deps: ChatDeps = { ...world.chatDeps, now: () => now };
  const deadline = () => ({ deadline: Date.now() + 30_000 });

  const agent: Agent = {
    async start(awb) {
      const started = await startConversation(deps, { tenantId: world.tenant.id, awb, channel: "eval" }, deadline());
      return { id: started!.conversationId, messages: started!.messages };
    },
    say: async (conversationId, text) => (await receiveMessage(deps, { conversationId, text }, deadline()))!.messages,
  };
  const tms: Tms = {
    createNdr: async ({ reason_code, language, customer_name }) =>
      world.tms.addNdr(world.apiKey, {
        reason_code,
        customer: { name: customer_name, phone: "9000000000", preferred_language: language },
      }),
    parcel: async (awb) => parcelState.parse(world.tms.shipment(world.apiKey, awb)),
  };
  const played = await inParallel(samples, 8, (sample) => play(sample, agent, tms, istDate(now)));
  return { played, summary: summary(played), calls: await world.calls() };
}

const at = (day: string) => new Date(`${day}T11:00:00+05:30`);

describe("the 300 sample conversations", () => {
  it.each([
    ["Monday", "2026-12-28"],
    ["Friday, when the day after tomorrow is a Sunday", "2026-12-25"],
    ["Saturday, when tomorrow is a Sunday", "2026-12-26"],
  ])("all end as they should on a %s", async (_, day) => {
    const { played, summary } = await playAll(at(day));
    expect(played).toHaveLength(300);
    expect(summary).toContain("300/300");
  });

  it("all end as they should when the TMS loses 4 of 10 replies, with one change per yes", async () => {
    const { summary, calls } = await playAll(at("2026-12-28"), { drop_after: 0.15, error_after: 0.15, hang_after: 0.1 });
    expect(summary).toContain("300/300");
    const lost = calls.filter((call) => call.method === "POST" && call.outcome === "no_answer").length;
    expect(lost).toBeGreaterThan(50);
  });
});

describe("289 conversations that we wrote ourselves", () => {
  // In the first run 96 of 112 and 159 of 177 were right, see docs/accuracy.md. Since then they are regression tests.
  it.each([
    ["first", 112],
    ["second", 177],
  ] as const)("the %s set ends as it should, all %i, with the rules alone", async (set, count) => {
    const { summary } = await playAll(at("2026-12-28"), {}, ourChats(set));
    expect(summary).toContain(`${count}/${count}`);
  });
});
