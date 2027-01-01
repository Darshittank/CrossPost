import { decrypt } from "@/lib/encryption";
import type { PlatformAdapter } from "./types";

const API = "https://graph.threads.net/v1.0";

async function post(path: string, token: string, params: Record<string, string>): Promise<string> {
  const res = await fetch(`${API}/${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: new URLSearchParams(params),
    signal: AbortSignal.timeout(20_000),
  });
  const json = await res.json();
  if (!res.ok || !json.id) throw new Error(json.error?.message ?? `Threads returned ${res.status}`);
  return json.id;
}

export const threadsAdapter: PlatformAdapter = {
  async publish(account, content, mediaUrls = []) {
    try {
      if (mediaUrls.length) throw new Error("Media posts are not supported yet");
      if (account.tokenExpiresAt && account.tokenExpiresAt < new Date())
        throw new Error("Threads access expired. Reconnect the account.");
      const token = decrypt(account.accessToken);
      const creationId = await post(`${account.platformUserId}/threads`, token, { media_type: "TEXT", text: content });
      const id = await post(`${account.platformUserId}/threads_publish`, token, { creation_id: creationId });
      return { success: true, platformPostId: id };
    } catch (e) {
      return { success: false, error: e instanceof Error ? e.message : "Publishing failed" };
    }
  },
};
