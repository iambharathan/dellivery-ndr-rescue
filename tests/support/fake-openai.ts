import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { onTestFinished } from "vitest";
import { openAi, type AskModel } from "@/ai/model";
import type { Answer } from "@/ai/prompt";

/** What the fake model does with a request: fill in the form, or go wrong in one of the usual ways. */
type Behaviour = Partial<Answer> | "refuse" | "cut off" | "nonsense" | "hang" | { status: number; code: string };

const EMPTY: Answer = { language: "english", says: [], day: null, date: null, slot: null, address: null, understood: true };

/** A server that answers like OpenAI's Responses API, and remembers everything that was sent to it. */
export async function fakeOpenAi(behave: (prompt: string) => Behaviour) {
  const requests: string[] = [];
  const server = createServer((request, response) => {
    void read(request).then((body) => {
      requests.push(body);
      const { input } = JSON.parse(body) as { input: { content: string }[] };
      const behaviour = behave(input[1]!.content);
      if (behaviour === "hang") return;
      if (typeof behaviour === "object" && "status" in behaviour) {
        return send(response, behaviour.status, { error: { message: "Something about the text", code: behaviour.code } });
      }
      send(response, 200, reply(behaviour));
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  onTestFinished(async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  });
  const baseURL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const ask: AskModel = openAi({ apiKey: "sk-test-not-a-real-key", model: "gpt-6-luna", baseURL, timeoutMs: 300 });
  return { ask, requests };
}

function reply(behaviour: Partial<Answer> | "refuse" | "cut off" | "nonsense") {
  const content =
    behaviour === "refuse"
      ? { type: "refusal", refusal: "I cannot help with that." }
      : {
          type: "output_text",
          annotations: [],
          text: behaviour === "nonsense" ? "Sure! The customer says yes." : behaviour === "cut off" ? '{"lang' : JSON.stringify({ ...EMPTY, ...behaviour }),
        };
  return {
    id: "resp_1",
    object: "response",
    status: behaviour === "cut off" ? "incomplete" : "completed",
    incomplete_details: behaviour === "cut off" ? { reason: "max_output_tokens" } : null,
    output: [{ type: "message", id: "msg_1", role: "assistant", status: "completed", content: [content] }],
    usage: {
      input_tokens: 1_800,
      input_tokens_details: { cached_tokens: 1_700, cache_write_tokens: 0 },
      output_tokens: 45,
      output_tokens_details: { reasoning_tokens: 0 },
      total_tokens: 1_845,
    },
  };
}

function send(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body));
}

async function read(request: IncomingMessage): Promise<string> {
  let body = "";
  for await (const chunk of request) body += String(chunk);
  return body;
}
