import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { receiveMessage, startConversation } from "@/chat/converse";
import { followUp } from "@/chat/follow-up";
import { endOptedOutChats } from "@/chat/opt-out";
import { conversations, optOuts } from "@/db/schema";
import { samePhoneKey } from "@/lib/phone";
import { ensureTenant } from "@/tms/tenants";
import { createChatWorld } from "../support/chat";

const customer = (phone: string) => ({ customer: { name: "Priya Sharma", phone, preferred_language: "en" } });
const PRIYA = customer("9840012345");
const RAHUL = customer("9840012346");

describe("STOP covers the customer, not only one parcel", () => {
  it("ends all other chats with this number, and tells the TMS about each parcel", async () => {
    const world = await createChatWorld();
    const [first, second, rahul] = [
      await world.start(PRIYA, "web"),
      await world.start(PRIYA, "web"),
      await world.start(RAHUL, "web"),
    ];
    expect(await first.say("STOP")).toContain("not send you any more messages");
    expect((await first.row()).status).toBe("opted_out");

    expect((await second.row()).status).toBe("opted_out");
    expect(await second.messages()).toHaveLength(1);
    expect(await second.timeline()).toEqual(["ndr.received", "chat.agent", "chat.opted_out", "write.saved"]);
    await world.sweep();
    expect(first.truth().opted_out).toBe(true);
    expect(second.truth().opted_out).toBe(true);

    // Nothing for anybody else, not even one digit away.
    expect((await rahul.row()).status).toBe("open");
    expect(rahul.truth().opted_out).toBe(false);
    expect(await rahul.say("yes")).toContain("Done!");
  });

  it("stays silent in the other chat, whatever the customer writes there", async () => {
    const world = await createChatWorld();
    const [first, second] = [await world.start(PRIYA, "web"), await world.start(PRIYA, "web")];
    await first.say("please stop sending me messages");
    expect(await second.say("yes")).toBe("");
    expect(second.bookings()).toBe(0);
  });

  it("starts no chat about a later parcel, and does not block it in the TMS", async () => {
    const world = await createChatWorld();
    await (await world.start(PRIYA, "web")).say("STOP");
    const later = await world.start(customer("+91 98400-12345"), "web");
    expect(later.opener).toEqual([]);
    expect((await later.row()).status).toBe("opted_out");
    // Our STOP means "do not write to me". The ops team may still book this one after a call.
    expect(later.truth().opted_out).toBe(false);
  });

  it("sends nothing more about a booking that was still on its way", async () => {
    const world = await createChatWorld();
    const [first, second] = [await world.start(PRIYA, "web"), await world.start(PRIYA, "web")];
    world.tms.faults.next("POST", /reattempt/, "drop_after");
    world.tms.faults.randomly(1, { hang_before: 1 });
    expect(await second.say("yes", { withinMs: 400 })).toContain("not confirmed");
    world.tms.faults.randomly(1, {});
    const before = (await second.messages()).length;

    await first.say("STOP");
    await world.sweep();
    expect(await second.messages()).toHaveLength(before);
    // They had agreed to this booking, so it stays, once.
    expect(second.bookings()).toBe(1);
    expect(second.truth().opted_out).toBe(true);
  });

  it("is finished by the background job when our server dies right after the STOP", async () => {
    const world = await createChatWorld();
    const [first, second] = [await world.start(PRIYA, "web"), await world.start(PRIYA, "web")];
    // Saved with the STOP itself. The rest did not happen.
    await world.db.insert(optOuts).values({ tenantId: world.tenant.id, phone: samePhoneKey("9840012345") });
    await world.db.update(conversations).set({ status: "opted_out" }).where(eq(conversations.id, first.conversationId));
    expect(await endOptedOutChats(world.db)).toBe(1);
    expect((await second.row()).status).toBe("opted_out");
    expect(await endOptedOutChats(world.db)).toBe(0);
  });

  it("never sends a reminder after a STOP", async () => {
    const world = await createChatWorld();
    const [first, second] = [await world.start(PRIYA, "web"), await world.start(PRIYA, "web")];
    await world.silentFor(500, second);
    // The STOP is saved, but the other chat has not been ended yet.
    await world.db.insert(optOuts).values({ tenantId: world.tenant.id, phone: samePhoneKey("9840012345") });
    await world.silentFor(0, first);
    await followUp(world.chatDeps, { waitMinutes: 120, deadline: Date.now() + 5_000 });
    expect(await second.messages()).toHaveLength(1);
    expect((await second.row()).status).toBe("opted_out");
  });

  it("ends with the account: another company may still write to this number", async () => {
    const world = await createChatWorld();
    await (await world.start(PRIYA, "web")).say("STOP");
    const apiKey = world.tms.createTenant();
    const other = await ensureTenant(world.db, { apiKey, kind: "own", name: "another company" });
    const { awb } = world.tms.addNdr(apiKey, PRIYA);
    const deadline = Date.now() + 5_000;
    const started = await startConversation(world.chatDeps, { tenantId: other.id, awb, channel: "web" }, { deadline });
    expect(started!.messages).toHaveLength(1);
    const answer = await receiveMessage(world.chatDeps, { conversationId: started!.conversationId, text: "yes" }, { deadline });
    expect(answer!.messages.join()).toContain("Done!");
  });
});

describe("STOP in a test run", () => {
  it("covers only its own parcel, because all parcels of the sandbox share one phone number", async () => {
    const world = await createChatWorld();
    const [first, second] = [await world.start(PRIYA), await world.start(PRIYA)];
    await first.say("STOP");
    expect(first.truth().opted_out).toBe(true);
    expect((await second.row()).status).toBe("open");
    expect(await second.say("yes")).toContain("Done!");
    expect((await world.start(PRIYA)).opener).toHaveLength(1);
  });

  it("holds even before the TMS has confirmed it", async () => {
    const world = await createChatWorld();
    const chat = await world.start();
    world.tms.faults.next("POST", /opt-out/, "hang_before", 99);
    await chat.say("STOP", { withinMs: 400 });
    expect(chat.truth().opted_out).toBe(false);
    expect((await world.startAgain(chat.awb)).opener).toEqual([]);
    expect((await world.startAgain(chat.awb)).opener).toEqual([]);
  });
});

describe("one phone number, typed in different ways", () => {
  it.each(["9840012345", "+91 98400 12345", "+91-98400-12345", "098400 12345", "(0) 98400.12345", "919840012345"])("%s", (typed) => {
    expect(samePhoneKey(typed)).toBe("9840012345");
  });
});
