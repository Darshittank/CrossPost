"use client";
import { useEffect, useState } from "react";
import { CharacterRing } from "./character-ring";

export function ComposerCard({ accounts }: { accounts: { id: string; platformUserId: string }[] }) {
  const [accountId, setAccountId] = useState(accounts[0].id);
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const count = [...content].length;

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  async function publish() {
    setBusy(true);
    try {
      const created = await fetch("/api/posts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accountId, content }) });
      const post = await created.json();
      if (!created.ok) throw new Error(post.error);
      const result = await (await fetch(`/api/posts/${post.id}/publish`, { method: "POST" })).json();
      if (!result.success) throw new Error(result.error);
      setContent("");
      setToast({ ok: true, text: "Published to Threads." });
    } catch (e) {
      setToast({ ok: false, text: e instanceof Error ? e.message : "Publishing failed." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4 rounded-3xl border border-[#ebe5d3] bg-[#fffaec] p-4 shadow-[0_4px_24px_rgba(0,0,0,0.06)] sm:p-6 lg:p-8">
      <label className="block font-bold">Account
        <select className="field mt-1 min-h-[44px]" value={accountId} onChange={(e) => setAccountId(e.target.value)}>
          {accounts.map((a) => <option key={a.id} value={a.id}>Threads {a.platformUserId}</option>)}
        </select>
      </label>
      <textarea aria-label="Post text" className="field min-h-[12rem] text-lg" value={content} onChange={(e) => setContent(e.target.value)} placeholder="What do you want to say?" />
      <div className="flex flex-wrap items-center justify-between">
        <CharacterRing count={count} limit={500} />
        <button className="btn" onClick={publish} disabled={busy || !content.trim() || count > 500}>{busy ? "Publishing…" : "Publish now"}</button>
      </div>
      {toast && (
        <div role={toast.ok ? "status" : "alert"} className={`fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 max-w-[calc(100%-2rem)] rounded-xl border-l-4 bg-[#fff9e8] p-4 shadow-lg ${toast.ok ? "border-green-700" : "border-red-700"}`}>{toast.text}</div>
      )}
    </section>
  );
}
