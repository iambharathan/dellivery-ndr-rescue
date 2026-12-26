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
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 whitespace-nowrap sm:h-14 sm:px-6 sm:py-0">
          <Link href="/shipments" className="font-semibold tracking-tight">
            NDR Rescue
          </Link>
          {/* On a phone, a line of its own. */}
          <nav className="flex gap-5 text-sm max-sm:order-last max-sm:w-full sm:gap-6">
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
            <NavLink href="/accuracy">Accuracy</NavLink>
            <NavLink href="/brands">Brands</NavLink>
            <Link href="/" className="text-muted hover:text-ink max-sm:hidden">
              Test delivery
            </Link>
          </nav>
          <form action={signOut} className="ml-auto flex items-center gap-3 text-sm text-muted">
            <span>{user.username}</span>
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
