import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { GoogleGenAI } from "@google/genai";
import {
  SYSTEM_USAGE_INSTRUCTION,
  SYSTEM_USAGE_MODEL,
  buildSystemUsageInput,
  matchSystemUsageQuestion,
  validateSystemUsageAnswer,
} from "../src/lib/assistant/system-usage.mjs";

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
  const question = "How do I search for a book by its author?";
  const usage = matchSystemUsageQuestion(question);
  assert.ok(usage, "The live system-use question must match a verified application FAQ.");
  const client = new GoogleGenAI({ apiKey: key });
  try {
    const interaction = await client.interactions.create({
      model: SYSTEM_USAGE_MODEL,
      system_instruction: SYSTEM_USAGE_INSTRUCTION,
      input: buildSystemUsageInput(question, usage),
      store: false,
      automatic_continuation: false,
      generation_config: { max_output_tokens: 120, temperature: 0.1 },
    }, { timeout_ms: 20_000, retries: { strategy: "none" } });
    const answer = typeof interaction.output_text === "string" ? interaction.output_text : "";
    const safeAnswer = validateSystemUsageAnswer(answer, usage);
    assert.ok(safeAnswer, "Live response must stay within verified system-use guidance and include the actual page name.");
    process.stdout.write(`PASS live Gemini request used ${SYSTEM_USAGE_MODEL} and synthetic-free verified system-use content; a grounded answer passed the safety gate. Generated text withheld.\n`);
  } catch (error) {
    const status = Number(error?.status ?? error?.statusCode ?? error?.code);
    process.stderr.write(`FAIL live Gemini request; safe provider status: ${Number.isFinite(status) ? status : "unavailable"}. No key or response text was printed.\n`);
    process.exitCode = 1;
  }
}
