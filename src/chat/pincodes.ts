import { and, eq, gt, sql } from "drizzle-orm";
import type { Db } from "@/db/client";
import { pincodes } from "@/db/schema";
import type { PincodeCheck } from "@/agent/decide";
import type { TmsClient } from "@/tms/client";
import { TmsNoAnswer, TmsRejected } from "@/tms/errors";

/** The customer is waiting for a reply, so do not wait long. The TMS checks it again when we write. */
const MAX_WAIT_MS = 20_000;

/** Does Dellivery deliver to this pincode? The TMS decides, and we remember its answer for a day. */
export async function checkPincode(
  { db, tms }: { db: Db; tms: TmsClient },
  pincode: string,
  deadline: number,
): Promise<PincodeCheck> {
  const known = await db.query.pincodes.findFirst({
    where: and(eq(pincodes.pincode, pincode), gt(pincodes.checkedAt, sql`now() - interval '1 day'`)),
  });
  if (known) return known.serviceable ? "served" : "not_served";

  try {
    const answer = await tms.checkPincode(pincode, { deadline: Math.min(deadline, Date.now() + MAX_WAIT_MS) });
    const serviceable = answer.valid && answer.serviceable;
    await db
      .insert(pincodes)
      .values({ pincode, serviceable })
      .onConflictDoUpdate({ target: pincodes.pincode, set: { serviceable, checkedAt: sql`now()` } });
    return serviceable ? "served" : "not_served";
  } catch (error) {
    if (error instanceof TmsNoAnswer || error instanceof TmsRejected) return "unknown";
    throw error;
  }
}
