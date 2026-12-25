import { setTimeout as sleep } from "node:timers/promises";
import { parcelState } from "@/tms/types";
import type { Agent, Tms } from "./play";

/** The agent behind the two test hooks, on any server: called exactly the way the evaluators call it. */
export function agentAt(appUrl: string, tmsApiKey: string): Agent {
  const post = async (path: string, body: unknown) => {
    const response = await fetch(new URL(path, appUrl), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) throw new Error(`POST ${path}: ${response.status} ${await response.text()}`);
    return response.json();
  };
  const texts = (messages: { text: string }[]) => messages.map((message) => message.text);
  return {
    async start(awb) {
      const started = await post("/api/eval/conversations", { awb, tms_api_key: tmsApiKey });
      return { id: started.conversation_id, messages: texts(started.messages) };
    },
    say: async (id, text) => texts((await post(`/api/eval/conversations/${id}/messages`, { text })).messages),
  };
}

/** The TMS sandbox itself. A small client of its own, so that the judge does not depend on the app's. */
export function sandbox(baseUrl: string, apiKey: string): Tms {
  const call = async (method: string, path: string, body?: unknown): Promise<unknown> => {
    for (let attempt = 1; ; attempt++) {
      const response = await fetch(new URL(path, baseUrl), {
        method,
        headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(30_000),
      });
      if (response.ok) return response.json();
      const canRetry = response.status === 429 || response.status >= 500;
      if (!canRetry || attempt === 10) throw new Error(`${method} ${path}: ${response.status} ${await response.text()}`);
      // The app shares this key's 30 calls a minute with us.
      await sleep((Number(response.headers.get("retry-after")) || 1) * 1_000 + Math.random() * 500);
    }
  };
  return {
    createNdr: async (input) => (await call("POST", "/v1/sandbox/ndr", input)) as { awb: string },
    parcel: async (awb) => parcelState.parse(await call("GET", `/v1/shipments/${awb}`)),
  };
}
