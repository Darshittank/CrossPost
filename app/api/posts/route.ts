import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  return NextResponse.json(await prisma.post.findMany({ where: { userId: session.user.id }, orderBy: { createdAt: "desc" }, take: 50 }));
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const content = typeof body?.content === "string" ? body.content.trim() : "";
  if (!content || [...content].length > 500)
    return NextResponse.json({ error: "Write between 1 and 500 characters" }, { status: 400 });
  const account = await prisma.account.findFirst({ where: { id: String(body.accountId), userId: session.user.id } });
  if (!account) return NextResponse.json({ error: "Choose a connected account" }, { status: 400 });
  const post = await prisma.post.create({
    data: { userId: session.user.id, accountId: account.id, platform: account.platform, content },
  });
  return NextResponse.json(post, { status: 201 });
}
