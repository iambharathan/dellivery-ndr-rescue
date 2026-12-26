import Link from "next/link";
import { db } from "@/db/client";
import { countWaiting } from "@/ops/chats";
import { requireUser } from "@/ops/session";
import { signOut } from "../login/actions";
import { NavLink } from "./nav-link";

export default async function OpsLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();
  const waiting = await countWaiting(db());
  return (
    <>
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-3 px-4 whitespace-nowrap sm:gap-6 sm:px-6">
          <Link href="/shipments" className="font-semibold tracking-tight max-sm:hidden">
            NDR Rescue
          </Link>
          <nav className="flex gap-3 text-[13px] sm:gap-6 sm:text-sm">
            <NavLink href="/shipments">
              Conversations
              {waiting > 0 && (
                <span
                  className="ml-1.5 rounded-full bg-bad px-1.5 py-0.5 text-xs font-medium text-white tabular-nums"
                  title="Customers who need a person"
                >
                  {waiting}
                </span>
              )}
            </NavLink>
            <NavLink href="/numbers">Numbers</NavLink>
            <Link href="/" className="text-muted hover:text-ink">
              Test delivery
            </Link>
          </nav>
          <form action={signOut} className="ml-auto flex items-center gap-3 text-[13px] text-muted sm:text-sm">
            <span className="max-sm:hidden">{user.username}</span>
            <button className="cursor-pointer underline underline-offset-4 hover:text-ink">Sign out</button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
      <footer className="mx-auto w-full max-w-6xl px-4 pb-8 text-xs sm:px-6 leading-5 text-muted">
        Nobody here is a real customer. The parcels come from the TMS sandbox, and visitors of this site, test runs and
        the sample customers of the pilot pack answer for them.
      </footer>
    </>
  );
}
