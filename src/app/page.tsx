export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-4 px-6 py-16 font-sans">
      <h1 className="text-3xl font-semibold tracking-tight">Dellivery NDR Rescue</h1>
      <p className="text-lg leading-relaxed text-neutral-600">
        When a cash-on-delivery parcel fails, the customer gets a chat message in their own language. The agent agrees
        on a new slot, a corrected address or a prepaid switch, and writes the result back to the TMS exactly once.
      </p>
      <p className="text-sm text-neutral-500">
        Under construction. Working so far: the TMS connection and the failed-delivery feed.{" "}
        <a className="underline underline-offset-4" href="/api/health">
          Health check
        </a>
      </p>
    </main>
  );
}
