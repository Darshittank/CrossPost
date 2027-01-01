import { auth, signIn } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ComposerCard } from "@/components/composer-card";

export default async function Compose({ searchParams }: { searchParams: Promise<{ connect?: string }> }) {
  const session = await auth();
  const { connect } = await searchParams;
  const userId = session?.user?.id;
  const accounts = userId
    ? await prisma.account.findMany({ where: { userId }, select: { id: true, platformUserId: true } })
    : [];
  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:py-12 lg:py-16">
      <h1 className="font-[family-name:var(--head)] text-4xl font-bold sm:text-5xl">New post</h1>
      {connect && <p role="status">{connect === "ok" ? "Threads connected." : "Threads did not connect. Try again."}</p>}
      {!userId ? (
        <form action={async () => { "use server"; await signIn("google", { redirectTo: "/compose" }); }}>
          <button className="btn">Sign in with Google</button>
        </form>
      ) : (
        <>
          {accounts.length ? <ComposerCard accounts={accounts} /> : (
            <div className="rounded-3xl bg-[#fff6d6] p-8 text-center">
              <svg aria-hidden="true" viewBox="0 0 64 48" className="mx-auto mb-4 w-24"><path d="M2 22 62 2 44 46 30 30Z" fill="#4ecdc4" /><path d="M30 30 62 2 24 26v18Z" fill="#ff6b6b" /></svg>
              <p>No account yet. Connect Threads to write your first post.</p>
            </div>
          )}
          <a className="btn" href="/api/accounts/connect/threads">Connect Threads</a>
        </>
      )}
    </main>
  );
}
