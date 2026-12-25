import Link from "next/link";
import { requireUser } from "@/ops/session";
import { signOut } from "../login/actions";

export default async function OpsLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();
  return (
    <>
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-4 px-6 whitespace-nowrap sm:gap-6">
          <Link href="/shipments" className="font-semibold tracking-tight">
            NDR Rescue
          </Link>
          <nav className="text-sm">
            <Link href="/shipments" className="text-muted hover:text-ink">
              Conversations
            </Link>
          </nav>
          <form action={signOut} className="ml-auto flex items-center gap-3 text-sm text-muted">
            <span className="max-sm:hidden">{user.username}</span>
            <button className="cursor-pointer underline underline-offset-4 hover:text-ink">Sign out</button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</main>
    </>
  );
}
