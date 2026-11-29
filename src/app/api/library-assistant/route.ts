import "server-only";

import { createClient } from "@/lib/supabase/server";
import { ASSISTANT_FALLBACK, ASSISTANT_SCOPE_MESSAGE, evaluateQuestion, createRateLimiter, mapProviderError } from "@/lib/assistant/core.mjs";
import { answerWithSystemUsageFaq, isLibraryPolicyQuestion, SYSTEM_USAGE_SCOPE_MESSAGE } from "@/lib/assistant/system-usage.mjs";
import { generatePolicyAnswer, generateSystemUsageAnswer } from "@/lib/assistant/gemini";

const allowRequest = createRateLimiter({ limit: 8, windowMs: 60_000 });
const JSON_HEADERS = { "Cache-Control": "no-store", "Content-Type": "application/json; charset=utf-8" };
const SAFE_UNAVAILABLE = "The AI assistant is temporarily unavailable. Please try again later or contact library staff.";

function json(body: object, status = 200) {
  return Response.json(body, { status, headers: JSON_HEADERS });
}

export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin) return json({ error: "This request could not be accepted." }, 403);
    if (request.headers.get("sec-fetch-site") === "cross-site") return json({ error: "This request could not be accepted." }, 403);
    if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return json({ error: "Send a JSON question." }, 415);

    const declaredLength = Number(request.headers.get("content-length") ?? 0);
    if (declaredLength > 4096) return json({ error: "Keep your question under 600 characters." }, 413);
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 4096) return json({ error: "Keep your question under 600 characters." }, 413);

    let payload: unknown;
    try { payload = JSON.parse(rawBody); } catch { return json({ error: "The question could not be read." }, 400); }
    const question = payload && typeof payload === "object" && "question" in payload && typeof payload.question === "string" ? payload.question.trim() : "";
    if (question.length < 3 || question.length > 600) return json({ error: "Enter a question between 3 and 600 characters." }, 400);

    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return json({ error: "Sign in with a student account to use the assistant." }, 401);
    if (user.app_metadata?.must_change_password === true) return json({ error: "Replace the temporary password before using the assistant." }, 403);

    const { data: profile, error: profileError } = await supabase.from("users")
      .select("role, account_status").eq("id", user.id).maybeSingle();
    if (profileError || profile?.role !== "student" || profile?.account_status !== "active") {
      return json({ error: "The assistant is available to active student accounts only." }, 403);
    }
    if (!allowRequest(user.id)) return json({ error: "You have reached the assistant request limit. Please wait a minute and try again." }, 429);

    const initialEvaluation = evaluateQuestion(question, []);
    if (initialEvaluation.kind === "invalid") return json({ error: "Enter a question between 3 and 600 characters." }, 400);
    if (["private", "injection", "restricted"].includes(initialEvaluation.kind)) {
      return json({ answer: ASSISTANT_SCOPE_MESSAGE, references: [], sourceType: "scope" });
    }

    if (initialEvaluation.kind === "usage") {
      const response = await answerWithSystemUsageFaq(question, initialEvaluation.usage, generateSystemUsageAnswer);
      return json({ ...response, references: [] });
    }

    if (!isLibraryPolicyQuestion(question)) {
      return json({ answer: SYSTEM_USAGE_SCOPE_MESSAGE, references: [], sourceType: "scope" });
    }

    const { data: policies, error: policyError } = await supabase.from("library_policies")
      .select("title,content,version,status,classification")
      .eq("status", "approved").eq("classification", "official")
      .order("title").order("version", { ascending: false }).limit(100);
    if (policyError) return json({ error: SAFE_UNAVAILABLE }, 503);

    const evaluation = evaluateQuestion(question, policies ?? []);
    if (evaluation.kind === "invalid") return json({ error: "Enter a question between 3 and 600 characters." }, 400);
    if (["private", "injection", "restricted"].includes(evaluation.kind)) {
      return json({ answer: ASSISTANT_SCOPE_MESSAGE, references: [], sourceType: "scope" });
    }
    if (evaluation.kind !== "answer" || evaluation.sources.length === 0) {
      return json({ answer: ASSISTANT_FALLBACK, references: [], sourceType: "official_policy_fallback" });
    }
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_FREE_TIER_CONFIRMED !== "yes") {
      return json({ error: "The AI assistant is not configured for approved free-tier use yet. Please contact the project team or library staff." }, 503);
    }

    const answer = await generatePolicyAnswer(question, evaluation.sources);
    if (!answer || answer.length > 2500) return json({ answer: "I couldn't prepare a reliable answer from the approved policy excerpts. Please contact library staff for current guidance.", references: [] });
    return json({ answer, references: evaluation.sources.map(({ title, version }) => ({ title, version })), sourceType: "official_policy_ai" });
  } catch (error) {
    const kind = mapProviderError(error);
    if (kind === "quota") return json({ error: "The AI assistant has reached its current provider limit. Please try again later or contact library staff." }, 429);
    return json({ error: SAFE_UNAVAILABLE }, 503);
  }
}
