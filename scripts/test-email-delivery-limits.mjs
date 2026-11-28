import { randomBytes, randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

// This hosted check makes one synthetic sign-up request and one reset-email
// request. It never prints credentials or addresses. The sign-up may create
// an unconfirmed synthetic Auth user if the provider accepts the request.
if (process.env.RUN_SYNTHETIC_EMAIL_LIMIT_TESTS !== "yes") {
  throw new Error("Set RUN_SYNTHETIC_EMAIL_LIMIT_TESTS=yes to allow these synthetic hosted Auth requests.");
}

const envPath = resolve(process.cwd(), ".env.local");
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (match && process.env[match[1]] === undefined) {
      let value = match[2];
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      process.env[match[1]] = value;
    }
  }
}

const { NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key } = process.env;
const resetEmail = process.env.PHASE5_STUDENT_EMAIL;
if (!url || !key || !resetEmail?.endsWith("@example.test")) {
  throw new Error("Set the Supabase public values and synthetic student email in ignored .env.local.");
}

const supabase = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
});

const signupEmail = `phase5-signup-${randomUUID()}@example.test`;
const signupPassword = randomBytes(32).toString("base64url");
const signup = await supabase.auth.signUp({ email: signupEmail, password: signupPassword });
process.stdout.write(`Student signup request: ${signup.error ? `error code ${signup.error.code ?? "unclassified"}` : "request accepted by Auth; confirmation delivery not verified"}\n`);
process.stdout.write(`Signup session issued: ${signup.data.session ? "yes" : "no"}\n`);

const recovery = await supabase.auth.resetPasswordForEmail(resetEmail);
process.stdout.write(`Password recovery request: ${recovery.error ? `error code ${recovery.error.code ?? "unclassified"}` : "no API error; email delivery not verified"}\n`);
process.stdout.write("No credentials, tokens, email addresses or response bodies were printed.\n");
