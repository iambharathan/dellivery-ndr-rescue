import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** ARCHITECTURE.md makes promises about which part of the code may do what. Here they are checked, so that they stay true. */

const files = readdirSync("src", { recursive: true, encoding: "utf8" })
  .filter((path) => /\.tsx?$/.test(path))
  .map((path) => ({ path, folder: path.split("/")[0]!, code: readFileSync(`src/${path}`, "utf8") }));

const filesWith = (pattern: RegExp) => files.filter(({ code }) => pattern.test(code)).map(({ path }) => path);

/** What a file imports. Types do not count: they are gone when the code runs. */
function importsOf(code: string): string[] {
  return [...code.matchAll(/^(?:import|export)\s+(type\s)?([^;]*?)from\s+"([^"]+)"/gms)]
    .filter(([, type, names]) => !type && !/^\{(\s*type\s+[^,}]+,?)+\s*\}\s*$/.test(names!))
    .map(([, , , from]) => from!);
}

describe("the parts of the app", () => {
  it.each<[string, string[]]>([
    ["lib", []],
    ["db", ["lib"]],
    ["tms", ["db", "lib"]],
    ["agent", ["lib", "tms"]],
    ["ai", ["agent", "db", "lib", "tms"]],
    ["ingest", ["db", "lib", "tms"]],
    ["writes", ["db", "lib", "tms"]],
    ["chat", ["agent", "ai", "db", "ingest", "lib", "tms", "writes"]],
    ["ops", ["agent", "chat", "db", "lib"]],
  ])("src/%s uses only %j", (folder, allowed) => {
    const used = files
      .filter((file) => file.folder === folder)
      .flatMap(({ code }) => importsOf(code))
      .filter((from) => from.startsWith("@/"))
      .map((from) => from.split("/")[1]!);
    expect(used.length).toBeGreaterThanOrEqual(allowed.length);
    expect([...new Set(used)].filter((name) => name !== folder).sort()).toEqual(allowed);
  });

  it("the brain has no database, no network, no clock and no dice", () => {
    const brain = files.filter(({ folder }) => folder === "agent");
    const outside = brain.flatMap(({ code }) => importsOf(code)).filter((from) => !from.startsWith("."));
    expect([...new Set(outside)].sort()).toEqual(["@/lib/env", "@/lib/ist", "@/tms/types", "zod"]);
    for (const { path, code } of brain) expect(code, path).not.toMatch(/Date\.now\(|new Date\(\)|Math\.random|\bfetch\(/);
  });

  it("one line of code changes something in the TMS, and one talks to it at all", () => {
    expect(filesWith(/\btms\.write\(/)).toEqual(["writes/settle.ts"]);
    expect(files.flatMap(({ code }) => code.match(/\btms\.write\(/g) ?? [])).toHaveLength(1);
    // The pages in the browser ask our own server. Nobody else calls anybody.
    expect(filesWith(/\bfetch\(/).filter((path) => !path.startsWith("app/"))).toEqual(["tms/client.ts"]);
  });

  it("one file talks to the AI company", () => {
    expect(filesWith(/from "openai/)).toEqual(["ai/model.ts"]);
  });

  it("everything that is logged is masked first", () => {
    expect(filesWith(/\bconsole\.(log|info|warn|error|debug)\(/)).toEqual(["lib/log.ts"]);
  });

  it("every page and every button of the console asks who you are", () => {
    const doors = files.filter(({ path }) => /^app\/\(ops\)\/.*(page\.tsx|actions\.ts)$/.test(path));
    expect(doors.length).toBeGreaterThanOrEqual(7);
    for (const { path, code } of doors) expect(code, path).toContain("await requireUser()");
  });
});
