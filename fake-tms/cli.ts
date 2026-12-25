import { FakeTms } from "./server";

/**
 * Runs the fake TMS on its own, for trying the app by hand: `pnpm tms:fake`.
 * Set LOSE=0.3 to lose the reply of 3 writes in 10.
 */
const tms = new FakeTms({ rateLimit: 30 });
const url = await tms.start(4010);
const apiKey = tms.createTenant(120);
const lose = Number(process.env.LOSE ?? 0);
if (lose > 0) {
  tms.faults.randomly(Date.now(), { error_after: lose / 3, drop_after: lose / 3, hang_after: lose / 3 }, { onlyWrites: true });
}
console.log(`Fake TMS on ${url}\n  TMS_BASE_URL=${url}\n  TMS_API_KEY=${apiKey}\n  lost replies: ${lose * 100}%`);
