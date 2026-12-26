import { z } from "zod";
import { SLOTS, writeIntent } from "@/tms/types";
import type { BrandPolicy } from "./policy";

/**
 * What the agent remembers between two messages. Stored as JSON with the conversation.
 *
 * The most important part is `question`. It holds the exact changes that a plain "yes" will make in
 * the TMS, and the text of our question is written from the same data (see messages.ts). So what the
 * customer read and what gets booked can never differ.
 */

/**
 * What an address can lack. Also the question we ask to get it.
 * "address" is all of it, and "house" is the number and the street. Who has given one of the two is asked for the other.
 */
export const ADDRESS_PARTS = ["address", "house", "number", "street", "landmark", "pincode"] as const;
export type AddressPart = (typeof ADDRESS_PARTS)[number];

const refusedTimes = z.array(z.object({ date: z.iso.date().nullable(), slot: z.enum(SLOTS).nullable() }));

const question = z.discriminatedUnion("ask", [
  z.object({
    ask: z.literal("yes_no"),
    /** The changes a plain "yes" makes, in the order they are sent. */
    offer: z.array(writeIntent).min(1),
    /** True for our own suggestion, false when we read the customer's own wish back to them. */
    ours: z.boolean(),
    /** We asked "deliver it, or send it back?". Then "no" means the second one. */
    orReturn: z.boolean().default(false),
    /** Show the address we have too: the courier could not find it, and the customer has not corrected it. */
    showAddress: z.boolean().default(false),
  }),
  /** Which day and time? `without` has the times that they have refused, so that we do not name them again. */
  z.object({ ask: z.literal("day"), without: refusedTimes.optional() }),
  z.object({ ask: z.enum([...ADDRESS_PARTS, "change"]) }),
]);
export type Question = z.infer<typeof question>;
export type YesNoQuestion = Extract<Question, { ask: "yes_no" }>;

export const agentState = z.object({
  /** What the customer has told us and we have not booked yet. Our own suggestions are never in here. */
  draft: z.object({
    date: z.iso.date().optional(),
    slot: z.enum(SLOTS).optional(),
    prepaid: z.literal(true).optional(),
    address: z
      .object({
        line1: z.string().optional(),
        /** We ask only once for the number or the street alone. What they do not tell us then, there is not, or we have it. */
        asked: z.array(z.enum(["number", "street"])).optional(),
        /** They call this part wrong, and we have not asked for the right one yet. */
        wrong: z.enum(["number", "landmark", "pincode"]).optional(),
        /** Null: we asked, and there is none. */
        landmark: z.string().nullable().optional(),
        city: z.string().optional(),
        pincode: z.string().optional(),
      })
      .optional(),
  }),
  /** Days and times of day that do not suit the customer. We never propose them again. */
  refused: refusedTimes.optional(),
  /** The part of the address that is wrong or missing, until it is fixed. */
  addressIssue: z.enum(ADDRESS_PARTS).nullable(),
  /** The customer said so themselves. Otherwise only the courier did. */
  addressWrong: z.boolean(),
  /** The last pincode that we had to refuse. A customer who insists on it needs a person. */
  refusedPincode: z.string().optional(),
  /** The address on the parcel before this chat has changed it, for "deliver to the old address after all". */
  addressBefore: z.object({ line1: z.string(), landmark: z.string().nullable(), city: z.string(), pincode: z.string() }).optional(),
  /** How often we have asked for the address. */
  addressAsks: z.number().int(),
  question: question.nullable(),
  /** Messages in a row that we did not understand. */
  stuck: z.number().int(),
  /** We have asked the same question again: how often in a row, and whether they have said yes to it before. */
  again: z.object({ times: z.number().int(), heardYes: z.boolean() }).optional(),
  /** Somebody else has this phone. We say nothing more about the parcel. */
  isWrongPerson: z.boolean().optional(),
});
export type AgentState = z.infer<typeof agentState>;

/**
 * open         we are waiting for the customer
 * resolved     the TMS confirmed a re-attempt or a return
 * needs_human  a person must look. The agent still helps with clear requests until one takes over
 * closed       ended politely after abuse. A real request opens it again
 * opted_out    the customer said STOP: we never write again
 * superseded   a newer conversation about the same parcel replaced this one
 */
export const CHAT_STATUSES = ["open", "resolved", "needs_human", "closed", "opted_out", "superseded"] as const;
export type ChatStatus = (typeof CHAT_STATUSES)[number];

/** Everything the agent may say about a parcel comes from here, and nothing else. */
export interface Facts {
  awb: string;
  customerName: string;
  brand: string;
  items: string[];
  amount: number;
  isCod: boolean;
  paymentLink: string | null;
  address: { line1: string; landmark: string | null; city: string; pincode: string };
  /** The booking the TMS has confirmed. */
  booked: { date: string; slot: (typeof SLOTS)[number] } | null;
  isReturning: boolean;
  reasonCode: string;
  courierRemark: string;
  failedAt: Date;
  /** What the brand wants from us. */
  policy: BrandPolicy;
}

/** The part of the address we have just asked for, so that "Hanuman temple" is read as a landmark. */
export function askedPart(question: Question | null): AddressPart | null {
  return ADDRESS_PARTS.find((part) => part === question?.ask) ?? null;
}
