import Link from "next/link";
import { TryForm } from "./try/try-form";
import { README } from "./ui/readme";

/** For the form: the TMS sandbox may need a few tries to make a test delivery. */
export const maxDuration = 60;

export default function Home() {
  return (
    <main className="mx-auto grid w-full max-w-5xl flex-1 content-center items-center gap-x-16 gap-y-10 px-6 py-12 lg:grid-cols-[1fr_24rem]">
      <div className="flex flex-col gap-6">
        <h1 className="text-4xl font-semibold tracking-tight">Dellivery NDR Rescue</h1>
        <p className="max-w-xl text-lg leading-relaxed">
          When a cash-on-delivery parcel could not be delivered, an agent writes to the customer in their own language. They agree on a new
          day, a corrected address, online payment or a return.
        </p>
        <p className="max-w-xl leading-relaxed text-muted">
          The result goes into the TMS exactly once, even when the TMS loses its own reply. The operations team sees every conversation, and can
          take over any of them.
        </p>
        <p className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/shipments" className="rounded-md border border-ink px-4 py-2 font-medium hover:bg-ink hover:text-white">
            Open the console
          </Link>
          <a href={README} className="text-sm text-muted underline underline-offset-4 hover:text-ink">
            The test login is in the README
          </a>
        </p>
      </div>
      <TryForm />
    </main>
  );
}
