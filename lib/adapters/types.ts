import type { Account } from "@prisma/client";
export interface PublishResult { success: boolean; platformPostId?: string; error?: string }
export interface PlatformAdapter {
  publish(account: Account, content: string, mediaUrls?: string[]): Promise<PublishResult>;
  refreshToken?(account: Account): Promise<Account>;
}
