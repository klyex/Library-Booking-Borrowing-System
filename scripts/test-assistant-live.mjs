import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { GoogleGenAI } from "@google/genai";

if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (match && process.env[match[1]] === undefined) {
      let value = match[2];
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      process.env[match[1]] = value;
    }
  }
}

const key = process.env.GEMINI_API_KEY;
if (!key || process.env.GEMINI_FREE_TIER_CONFIRMED !== "yes") {
  process.stderr.write("NOT RUN: Add a project-approved Gemini key and confirm its project is on the Free tier with billing disabled.\n");
  process.exitCode = 2;
} else {
  const fixture = "SYNTHETIC TEST FIXTURE ONLY (not an official library policy): In this fictional test, the imaginary book pickup point is called Blue Table.";
  const client = new GoogleGenAI({ apiKey: key });
  try {
    const interaction = await client.interactions.create({
      model: "gemini-3.5-flash-lite",
      system_instruction: "This is a live integration test using synthetic text only, not a library policy. Answer only from the clearly labeled fixture. State that the answer is a test fixture. Do not add any real library rule.",
      input: `Synthetic fixture:\n${fixture}\n\nQuestion: What is the fictional pickup point called?`,
      store: false,
      automatic_continuation: false,
      generation_config: { max_output_tokens: 80, temperature: 0 },
    }, { timeout_ms: 20_000, retries: { strategy: "none" } });
    const answer = typeof interaction.output_text === "string" ? interaction.output_text : "";
    assert.match(answer, /Blue Table/i, "Live response should use the synthetic fixture fact.");
    assert.match(answer, /test|synthetic|fictional/i, "Live response must identify the answer as a test fixture.");
    process.stdout.write("PASS live Gemini request used only an in-memory synthetic fixture; response was grounded and labeled as test-only. Response text withheld.\n");
  } catch (error) {
    const status = Number(error?.status ?? error?.statusCode ?? error?.code);
    process.stderr.write(`FAIL live Gemini request; safe provider status: ${Number.isFinite(status) ? status : "unavailable"}. No key or response text was printed.\n`);
    process.exitCode = 1;
  }
}
