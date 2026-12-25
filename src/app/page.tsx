import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-5 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Dellivery NDR Rescue</h1>
      <p className="text-lg leading-relaxed text-muted">
        When a cash-on-delivery parcel cannot be delivered, the customer gets a chat message in their own language. The
        agent agrees on a new slot, a corrected address or online payment, and writes the result into the TMS exactly
        once, even when the TMS loses its own reply.
      </p>
      <p>
        <Link href="/shipments" className="inline-block rounded-md bg-ink px-4 py-2 font-medium text-white hover:bg-black">
          Open the console
        </Link>
      </p>
      <p className="text-sm text-muted">
        Under construction. Working so far: the agent in English, Hinglish, Hindi and Tamil, the TMS write-back, the test
        hooks and the timeline of every parcel.
      </p>
    </main>
  );
}
