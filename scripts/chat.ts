import { createInterface } from "node:readline/promises";
import { parseArgs } from "node:util";
import { env } from "@/lib/env";
import { agentAt, sandbox } from "../evals/live";

/**
 * Play the customer yourself. Start the app first (pnpm dev), then for example:
 *   pnpm chat
 *   pnpm chat --reason ADDRESS_ISSUE --language ta --name Kavya
 * It creates a fresh failed delivery in the TMS sandbox and opens a chat about it.
 */
const { values } = parseArgs({
  options: {
    app: { type: "string", default: "http://localhost:3000" },
    reason: { type: "string", default: "CUSTOMER_NOT_REACHABLE" },
    language: { type: "string", default: "en" },
    name: { type: "string", default: "Asha Rao" },
  },
});
const { TMS_BASE_URL, TMS_API_KEY } = env();
if (!TMS_API_KEY) throw new Error("Set TMS_API_KEY in .env.local");

const tms = sandbox(TMS_BASE_URL, TMS_API_KEY);
const agent = agentAt(values.app, TMS_API_KEY);
const { awb } = await tms.createNdr({
  reason_code: values.reason,
  language: values.language,
  customer_name: values.name,
});
const { id, messages } = await agent.start(awb);
const show = (texts: string[]) => console.log(texts.map((text) => `\n${text}`).join("\n") || "\n(no answer)");

console.log(`Parcel ${awb}, ${values.reason}. An empty line ends the chat.`);
show(messages);
const input = createInterface({ input: process.stdin, output: process.stdout });
for (;;) {
  const text = await input.question("\nyou> ");
  if (text.trim() === "") break;
  show(await agent.say(id, text));
}
input.close();
const { status, nextAttempt, address, paymentMode, optedOut } = await tms.parcel(awb);
console.log("\nIn the TMS now:", { status, nextAttempt, address, paymentMode, optedOut });
