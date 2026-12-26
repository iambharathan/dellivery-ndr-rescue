import { expect, it } from "vitest";
import { countNumbers } from "@/ops/numbers";
import { loadStory } from "@/ops/story";
import { loadSamples, type Sample } from "../../evals/samples";
import { playCustomers } from "../../evals/sample-customers";
import { createChatWorld } from "../support/chat";

const samples = loadSamples();
const one = (action: Sample["gold"]["action"], reason_code: string) =>
  samples.find((sample) => sample.gold.action === action && sample.reason_code === reason_code)!;

it("nobody goes on talking on a phone that has just said STOP", async () => {
  const { chatDeps, tenant, start } = await createChatWorld();
  const [stop, yes] = [one("opt_out", "CUSTOMER_NOT_REACHABLE"), one("reattempt", "CUSTOMER_NOT_REACHABLE")];
  const customer = { name: "Asha Rao", phone: "9000000001", preferred_language: stop.language };
  await start({ customer }, "web");
  const other = await start({ customer }, "web");
  expect(await Array.fromAsync(playCustomers(chatDeps, tenant.id, [stop, yes]))).toHaveLength(1);
  expect((await other.messages()).map(({ sender }) => sender)).toEqual(["agent"]);
});

it("sample customers answer once in every chat that nobody has answered, and the timeline says who they are", async () => {
  const { db, chatDeps, tenant, start } = await createChatWorld();
  const chosen = [one("address_update", "ADDRESS_ISSUE"), one("no_reply", "CUSTOMER_NOT_REACHABLE"), one("rto", "CUSTOMER_REFUSED")];
  const chats = [];
  for (const { reason_code, language } of chosen) {
    chats.push(await start({ reason_code, customer: { name: "Asha Rao", phone: "9000000001", preferred_language: language } }, "web"));
  }
  const answered = await start({}, "web");
  await answered.say("hello");
  const testRun = await start({}, "eval");

  const play = () => Array.fromAsync(playCustomers(chatDeps, tenant.id, chosen), ({ awb }) => awb);
  expect(await play()).toEqual(chats.map(({ awb }) => awb));
  expect(await play()).toEqual([]);

  const [address, silent, refused] = chats;
  // They also took the delivery slot that the agent offered for the new address.
  expect(address!.bookings()).toBe(1);
  expect((await silent!.messages()).map(({ sender }) => sender)).toEqual(["agent"]);
  expect((await refused!.parcel()).status).toBe("RTO_CONFIRMED");
  expect(await testRun.messages()).toHaveLength(1);

  const { entries } = (await loadStory(db, (await refused!.parcel()).id))!;
  const notes = entries.filter((entry) => entry.type === "event" && entry.actor === "script");
  expect(notes).toEqual([expect.objectContaining({ summary: expect.stringContaining(chosen[2]!.conversation_id) })]);
  expect((await countNumbers(db, { channel: "web" })).total).toMatchObject({ contacted: 4, replied: 3, resolved: 2, rescued: 1 });
});
