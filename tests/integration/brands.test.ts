import { describe, expect, it } from "vitest";
import { STANDARD } from "@/agent/policy";
import { startConversation } from "@/chat/converse";
import { changeAsDesk, handBack, takeOver } from "@/chat/desk";
import { brandPolicies } from "@/db/schema";
import { listBrands, savePolicy } from "@/ops/brands";
import { loadStory } from "@/ops/story";
import { ensureTenant } from "@/tms/tenants";
import { createChatWorld } from "../support/chat";

const BRAND = "Snitch";
const failed = (preferred_language: string, reason_code = "CUSTOMER_NOT_REACHABLE", brand = BRAND) => ({
  brand,
  reason_code,
  courier_remark: reason_code === "ADDRESS_ISSUE" ? "Address incomplete, house number missing" : "Phone switched off, no answer at door",
  customer: { name: "Priya Sharma", phone: `9${Math.random().toString().slice(2, 11)}`, preferred_language },
});

/** A world with one brand that we know already, and Meera from the team. */
async function createBrand() {
  const world = await createChatWorld();
  const meera = await world.person("meera");
  const chat = await world.start(failed("ta"), "web");
  return {
    ...world,
    meera,
    chat,
    save: (wish: Partial<Record<keyof typeof STANDARD, unknown>>, brand = BRAND) => savePolicy(world.db, meera, brand, { ...STANDARD, ...wish }),
  };
}

describe("the settings of a brand", () => {
  it("count from the next message on, also in a chat that has begun", async () => {
    const { chat, save, start } = await createBrand();
    expect(chat.opener[0]).toMatch(/^வணக்கம் Priya/);
    expect(await save({ tone: "formal", languages: ["en"] })).toBeNull();
    expect(await chat.say("நாளை மாலை வாங்க")).toMatch(/^Please check:/);
    expect(await chat.say("ஆமா")).toMatch(/^Your delivery is confirmed\./);
    expect((await chat.row()).language).toBe("en");
    expect(chat.bookings()).toBe(1);

    expect((await start(failed("ta"), "web")).opener[0]).toMatch(/^Dear Priya/);
    expect(await save({})).toBeNull();
    expect((await start(failed("ta"), "web")).opener[0]).toMatch(/^வணக்கம் Priya/);
  });

  it("do not touch other brands, and never a test run over the API", async () => {
    const { save, start } = await createBrand();
    await save({ tone: "formal", may: [], languages: ["en"] });
    expect((await start(failed("hi", undefined, "Plum"), "web")).opener[0]).toMatch(/^नमस्ते Priya/);

    const test = await start(failed("ta", "CUSTOMER_REFUSED"), "eval");
    expect(test.opener[0]).toMatch(/^வணக்கம் Priya/);
    await test.say("வேண்டாம், திருப்பி அனுப்புங்க");
    await test.say("ஆமா");
    expect(test.truth().status).toBe("RTO_CONFIRMED");
  });

  it("belong to our own TMS account. Another account with the same brand keeps the standard", async () => {
    const { db, tms, save, start, chatDeps } = await createBrand();
    const apiKey = tms.createTenant();
    const other = await ensureTenant(db, { apiKey, kind: "eval", name: "somebody else" });
    await save({ tone: "casual" });
    const { awb } = tms.addNdr(apiKey, failed("en"));
    // Not even if it were no test run.
    const theirs = await startConversation(chatDeps, { tenantId: other.id, awb, channel: "web" }, { deadline: Date.now() + 10_000 });
    expect(theirs!.messages[0]).toMatch(/^Hi Priya,/);
    expect((await start(failed("en"), "web")).opener[0]).toMatch(/^Hey Priya!/);
    expect((await listBrands(db)).map(({ parcels }) => parcels)).toEqual([2]);
  });

  it("show who changed them, and stand beside every parcel of the brand", async () => {
    const { db, chat, save, start } = await createBrand();
    await start(failed("en", undefined, "Plum"), "web");
    expect((await listBrands(db)).map(({ name, parcels, policy, changed }) => ({ name, parcels, policy, changed }))).toEqual([
      { name: "Plum", parcels: 1, policy: STANDARD, changed: null },
      { name: BRAND, parcels: 1, policy: STANDARD, changed: null },
    ]);
    const cashOnly = { may: ["rto", "address"] };
    await save(cashOnly);
    const [, snitch] = await listBrands(db);
    // In our own order, whatever the form sends.
    expect(snitch).toMatchObject({ policy: { ...STANDARD, may: ["address", "rto"] }, changed: { by: "meera", at: expect.any(Date) } });
    expect((await loadStory(db, (await chat.parcel()).id))!.policy.may).toEqual(["address", "rto"]);
  });

  it.each([
    [{ languages: [] }, "Please choose at least one language."],
    [{ tone: "rude" }, expect.any(String)],
    [{ may: ["refund"] }, expect.any(String)],
    [{ languages: ["en", "fr"] }, expect.any(String)],
  ])("cannot be %j", async (wish, problem) => {
    const { db, save } = await createBrand();
    expect(await save(wish)).toEqual(problem);
    expect(await db.select().from(brandPolicies)).toEqual([]);
  });

  it("cannot be saved for a brand that we do not know", async () => {
    const { db, save } = await createBrand();
    expect(await save({}, "Nobody")).toBe("We have no parcels of this brand.");
    expect(await db.select().from(brandPolicies)).toEqual([]);
  });
});

describe("what the brand leaves to a person", () => {
  it("a new address: the agent has asked for everything, and the person only has to check and save", async () => {
    const { save, start, meera, chatDeps } = await createBrand();
    await save({ may: ["prepaid", "rto"] });
    const chat = await start(failed("en", "ADDRESS_ISSUE"), "web");
    await chat.say("Flat 302, Shanti Apartments, near City Mall, Pune 411021");
    expect(await chat.row()).toMatchObject({ status: "needs_human" });
    expect(chat.truth().address.line1).not.toContain("Shanti");

    // The form of the desk takes what it shows from here.
    const { address } = (await chat.row()).state.draft;
    expect(address).toMatchObject({ line1: "Flat 302, Shanti Apartments", landmark: "City Mall", pincode: "411021" });
    await takeOver(chatDeps, meera, chat.conversationId);
    const { line1, landmark, city, pincode } = { city: "Pune", ...address } as Record<"line1" | "landmark" | "city" | "pincode", string>;
    expect(await changeAsDesk(chatDeps, meera, chat.conversationId, { action: "address", line1, landmark, city, pincode })).toMatchObject({ ok: true });
    expect(chat.truth().address).toMatchObject({ line1: "Flat 302, Shanti Apartments", pincode: "411021" });

    // After that, the agent goes on as always.
    expect(await handBack(chatDeps, meera, chat.conversationId)).toMatchObject({ ok: true });
    expect((await chat.messages()).at(-1)!.text).toContain("Shall we deliver");
    await chat.say("yes");
    expect(chat.bookings()).toBe(1);
  });

  it("a return: nothing goes to the TMS until a person has decided", async () => {
    const { save, start, meera, chatDeps } = await createBrand();
    await save({ may: ["address", "prepaid"] });
    const chat = await start(failed("en", "CUSTOMER_REFUSED"), "web");
    expect(chat.opener.join()).not.toMatch(/send it back/i);
    expect(await chat.say("I don't want it, send it back")).toContain("passed this on to our team");
    expect(await chat.say("yes")).toContain("team");
    expect(chat.truth().status).toBe("NDR");
    await takeOver(chatDeps, meera, chat.conversationId);
    await changeAsDesk(chatDeps, meera, chat.conversationId, { action: "rto", reason: "Customer does not want it" });
    expect(chat.truth().status).toBe("RTO_CONFIRMED");
  });
});
