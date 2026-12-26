import type { Metadata } from "next";
import Link from "next/link";
import { openChat } from "@/agent/decide";
import { LANGUAGES } from "@/agent/language";
import { write } from "@/agent/messages";
import { STANDARD, TONES } from "@/agent/policy";
import { suggestSlot } from "@/agent/slots";
import type { Facts } from "@/agent/state";
import { TEST_BRAND } from "@/chat/try-it";
import { db } from "@/db/client";
import { listBrands, type Brand } from "@/ops/brands";
import { policyText } from "@/ops/labels";
import { requireUser } from "@/ops/session";
import { BrandForm, type Preview } from "./brand-form";

export const metadata: Metadata = { title: "Brands" };

export default async function BrandsPage({ searchParams }: PageProps<"/brands">) {
  await requireUser();
  const [{ brand: wanted }, brands] = await Promise.all([searchParams, listBrands(db())]);
  const chosen = brands.find(({ name }) => name === wanted);
  // On a phone, the list comes first and the settings of one brand after a tap.
  const brand = chosen ?? brands[0];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Brands</h1>
        <p className="max-w-3xl leading-7 text-muted">
          How the agent writes for each brand, and what it may change without a person. API test runs always use the standard settings.
        </p>
      </div>
      {brand ? (
        <div className="grid items-start gap-6 lg:grid-cols-[13rem_1fr]">
          <nav aria-label="Brands" className={`rounded-lg border border-line bg-card py-1.5 ${chosen ? "max-lg:hidden" : ""}`}>
            {brands.map((one) => (
              <Row key={one.name} brand={one} isOpen={one === brand} />
            ))}
          </nav>
          <div className={`flex min-w-0 flex-col gap-4 ${chosen ? "" : "max-lg:hidden"}`}>
            <Link href="/brands" className="w-fit text-sm text-muted hover:text-ink lg:hidden">
              ← Brands
            </Link>
            <BrandForm
              key={brand.name}
              brand={brand.name}
              saved={brand.policy}
              changed={brand.changed}
              previews={previewsFor(brand.name)}
              canTry={brand.name === TEST_BRAND}
            />
          </div>
        </div>
      ) : (
        <p className="rounded-lg border border-line bg-card px-5 py-8 text-center text-sm text-muted">
          No parcels yet. The brands come with the first failed deliveries from the TMS.
        </p>
      )}
    </div>
  );
}

function Row({ brand: { name, policy }, isOpen }: { brand: Brand; isOpen: boolean }) {
  return (
    <Link
      href={`/brands?brand=${encodeURIComponent(name)}`}
      aria-current={isOpen ? "page" : undefined}
      className={`block border-l-2 border-transparent px-4 py-2 text-sm hover:bg-paper ${isOpen ? "lg:border-ink lg:bg-paper" : ""}`}
    >
      <span className="font-medium">{name}</span>
      <span className="block text-xs leading-5 text-muted">{policyText(policy) ?? "Standard"}</span>
    </Link>
  );
}

/** What a customer without cash at home would read, for everything that can be chosen on this page. */
function previewsFor(brand: string): Preview[] {
  const now = new Date();
  const slot = suggestSlot(now, "morning");
  return TONES.flatMap((tone) =>
    LANGUAGES.flatMap((language) =>
      [true, false].map((mayPayOnline): Preview => {
        const facts: Facts = {
          ...EXAMPLE,
          brand,
          failedAt: now,
          policy: { ...STANDARD, tone, may: mayPayOnline ? ["prepaid"] : [] },
        };
        const voice = { language, facts, now };
        const booked = { ...voice, facts: { ...facts, booked: slot } };
        return {
          tone,
          language,
          mayPayOnline,
          first: write(openChat(facts, now).reply, voice),
          done: write([{ say: "done", changes: [{ action: "reattempt", ...slot }] }], booked),
        };
      }),
    ),
  );
}

const EXAMPLE: Omit<Facts, "brand" | "failedAt" | "policy"> = {
  awb: "",
  customerName: "Asha Rao",
  items: ["Gift box"],
  amount: 799,
  isCod: true,
  paymentLink: null,
  address: { line1: "", landmark: null, city: "", pincode: "" },
  booked: null,
  isReturning: false,
  reasonCode: "COD_NOT_READY",
  courierRemark: "",
};
