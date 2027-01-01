import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { encrypt } from "@/lib/encryption";

const GRAPH = "https://graph.threads.net";

export async function GET(req: NextRequest, { params }: { params: Promise<{ platform: string }> }) {
  const done = (status: string) => {
    const res = NextResponse.redirect(`${process.env.APP_URL}/compose?connect=${status}`);
    res.cookies.delete({ name: "oauth_state", path: "/api/accounts" });
    return res;
  };
  const session = await auth();
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  if ((await params).platform !== "threads" || !session?.user?.id || !code || !state || state !== req.cookies.get("oauth_state")?.value)
    return done("failed");
  try {
    const short = await fetch(`${GRAPH}/oauth/access_token`, {
      method: "POST",
      body: new URLSearchParams({
        client_id: process.env.THREADS_APP_ID!,
        client_secret: process.env.THREADS_APP_SECRET!,
        grant_type: "authorization_code",
        redirect_uri: `${process.env.APP_URL}/api/accounts/callback/threads`,
        code,
      }),
    }).then((r) => r.json());
    // Meta's long-lived exchange is GET only, so this one URL carries secrets. Never log it.
    const long = await fetch(`${GRAPH}/access_token?${new URLSearchParams({
      grant_type: "th_exchange_token",
      client_secret: process.env.THREADS_APP_SECRET!,
      access_token: short.access_token,
    })}`).then((r) => r.json());
    // Read the ID as a string: the numeric user_id above can lose precision in JSON.
    const me = await fetch(`${GRAPH}/v1.0/me?fields=id`, {
      headers: { Authorization: `Bearer ${long.access_token}` },
    }).then((r) => r.json());
    if (!long.access_token || !me.id) return done("failed");
    const data = { accessToken: encrypt(long.access_token), tokenExpiresAt: new Date(Date.now() + long.expires_in * 1000) };
    const id = { userId: session.user.id, platform: "threads", platformUserId: String(me.id) };
    await prisma.account.upsert({ where: { userId_platform_platformUserId: id }, update: data, create: { ...id, ...data } });
    return done("ok");
  } catch {
    return done("failed");
  }
}
