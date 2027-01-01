import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@/auth";

export async function GET(_: Request, { params }: { params: Promise<{ platform: string }> }) {
  if (!(await auth())) return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  if ((await params).platform !== "threads") return NextResponse.json({ error: "Not supported yet" }, { status: 404 });
  const state = randomBytes(24).toString("hex");
  const url = new URL("https://threads.net/oauth/authorize");
  url.search = new URLSearchParams({
    client_id: process.env.THREADS_APP_ID!,
    redirect_uri: `${process.env.APP_URL}/api/accounts/callback/threads`,
    scope: "threads_basic,threads_content_publish",
    response_type: "code",
    state,
  }).toString();
  const res = NextResponse.redirect(url);
  res.cookies.set("oauth_state", state, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 600, path: "/api/accounts" });
  return res;
}
