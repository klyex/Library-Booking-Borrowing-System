import { NextResponse, type NextRequest } from "next/server";
import { roleHome } from "@/lib/auth/authorization";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const supabase = await createClient();
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).maybeSingle();
        return NextResponse.redirect(new URL(roleHome(profile?.role ?? ""), request.url));
      }
    }
  }
  return NextResponse.redirect(new URL("/login?message=The%20link%20could%20not%20be%20verified.%20Request%20a%20new%20one.", request.url));
}
