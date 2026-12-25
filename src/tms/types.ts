import { z } from "zod";

/**
 * What the TMS sends and accepts, checked against the live sandbox (docs/tms-findings.md).
 * Replies are parsed, never trusted: an unexpected shape is an error here, not a crash later.
 */

export const SLOTS = ["morning", "afternoon", "evening"] as const;
export type Slot = (typeof SLOTS)[number];

const address = z.object({
  line1: z.string(),
  landmark: z.string().nullish().transform((v) => v ?? null),
  city: z.string(),
  pincode: z.string(),
});

/** One failed delivery from GET /v1/ndr. */
export const tmsNdr = z.object({
  ndr_id: z.string().min(1),
  awb: z.string().min(1),
  brand: z.string(),
  reason_code: z.string().min(1),
  courier_remark: z.string().nullish().transform((v) => v ?? ""),
  attempt_no: z.number().int(),
  attempted_at: z.iso.datetime({ offset: true }).transform((v) => new Date(v)),
  payment_mode: z.string(),
  cod_amount: z.number(),
  customer: z.object({
    name: z.string(),
    phone: z.string(),
    preferred_language: z.string().nullish().transform((v) => v ?? null),
  }),
  address,
  items: z.array(z.object({ sku: z.string(), name: z.string(), qty: z.number() })).default([]),
  /** Only present when one AWB is looked up. */
  status: z.string().optional(),
});
export type TmsNdr = z.infer<typeof tmsNdr>;

/** A page of the feed. Rows are parsed one by one, so a single bad row cannot hide the other 49. */
export const tmsNdrPage = z.object({
  data: z.array(z.unknown()),
  page: z.number().int(),
  per_page: z.number().int(),
  total: z.number().int(),
  next_page: z.number().int().nullable(),
});

/** The parcel is confirmed for return to the seller. */
export function isReturning(parcel: { status: string }): boolean {
  return parcel.status.startsWith("RTO");
}

/** The parcel's current state. Every write replies with it, and GET /v1/shipments/{awb} returns it. */
export const parcelState = z
  .object({
    awb: z.string(),
    status: z.string(),
    next_attempt: z.object({ date: z.string(), slot: z.string() }).nullish(),
    address,
    payment_mode: z.string(),
    payment_link: z.string().nullish(),
    opted_out: z.boolean(),
    timeline: z
      .array(z.object({ at: z.string(), event: z.string(), detail: z.string().nullish() }))
      .optional(),
  })
  .transform((s) => ({
    awb: s.awb,
    status: s.status,
    // The TMS leaves the old booking on a parcel that goes back to the seller. Nobody will deliver it.
    nextAttempt: isReturning(s) ? null : (s.next_attempt ?? null),
    address: s.address,
    paymentMode: s.payment_mode,
    paymentLink: s.payment_link ?? null,
    optedOut: s.opted_out,
    timeline: s.timeline ?? [],
  }));
export type ParcelState = z.infer<typeof parcelState>;

export const tmsPincode = z.object({
  pincode: z.string(),
  valid: z.boolean(),
  serviceable: z.boolean(),
});
export type TmsPincode = z.infer<typeof tmsPincode>;

/** The only changes we can ask the TMS to make. Checked before saving and again before sending. */
export const writeIntent = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("reattempt"),
    date: z.iso.date(),
    slot: z.enum(SLOTS),
    note: z.string().optional(),
  }),
  z.object({
    action: z.literal("address"),
    line1: z.string().trim().min(1),
    landmark: z.string().trim().min(1).nullable(),
    city: z.string().trim().min(1),
    pincode: z.string().regex(/^\d{6}$/),
  }),
  z.object({ action: z.literal("prepaid") }),
  z.object({ action: z.literal("rto"), reason: z.string().trim().min(1) }),
  z.object({ action: z.literal("opt_out") }),
]);
export type WriteIntent = z.infer<typeof writeIntent>;
