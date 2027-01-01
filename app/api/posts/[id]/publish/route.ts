import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { publishPost } from "@/lib/publish-service";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  const { id } = await params;
  if (!(await prisma.post.findFirst({ where: { id, userId: session.user.id } })))
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  const result = await publishPost(id);
  return NextResponse.json(result, { status: result.success ? 200 : 502 });
}
