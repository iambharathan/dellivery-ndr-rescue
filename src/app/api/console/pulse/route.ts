import { z } from "zod";
import { db } from "@/db/client";
import { pulse } from "@/chat/pulse";
import { currentUser } from "@/ops/session";

/** "Has anything changed?" See src/app/ui/live.tsx. */
export async function GET(request: Request) {
  if (!(await currentUser())) return new Response("Please sign in", { status: 401 });
  const parcel = z.uuid().optional().safeParse(new URL(request.url).searchParams.get("parcel") ?? undefined);
  if (!parcel.success) return new Response("Unknown parcel", { status: 400 });
  return new Response(await pulse(db(), parcel.data), { headers: { "cache-control": "no-store" } });
}
