import { prisma } from "./prisma";
import { threadsAdapter } from "./adapters/threads";
import type { PlatformAdapter, PublishResult } from "./adapters/types";

const adapters: Record<string, PlatformAdapter> = { threads: threadsAdapter };

export async function publishPost(postId: string): Promise<PublishResult> {
  // Atomic claim, so a cron run and a manual click can't publish the same post twice.
  const claim = await prisma.post.updateMany({
    where: { id: postId, status: { in: ["draft", "scheduled", "failed"] } },
    data: { status: "publishing", errorMessage: null },
  });
  if (!claim.count) return { success: false, error: "Post is already publishing or published" };
  const post = await prisma.post.findUniqueOrThrow({ where: { id: postId }, include: { account: true } });
  const result = adapters[post.platform]
    ? await adapters[post.platform].publish(post.account, post.content, post.mediaUrls)
    : { success: false, error: `${post.platform} is not supported yet` };
  await prisma.post.update({
    where: { id: postId },
    data: result.success
      ? { status: "published", platformPostId: result.platformPostId, publishedAt: new Date() }
      : { status: "failed", errorMessage: result.error },
  });
  return result;
}
