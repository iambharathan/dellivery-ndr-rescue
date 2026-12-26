"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { LANGUAGES, type Language } from "@/agent/language";
import { CHOICES, languageFor, STANDARD, TONES, type BrandPolicy, type Choice, type Tone } from "@/agent/policy";
import { Ago } from "@/app/ui/ago";
import { BUTTONS } from "@/app/ui/styles";
import { Outcome, useSubmit } from "@/app/ui/submit";
import { LANGUAGE_NAMES, policyText } from "@/ops/labels";
import { saveSettings } from "./actions";

export interface Preview {
  tone: Tone;
  language: Language;
  mayPayOnline: boolean;
  /** The first message, and the one after a new slot is booked. */
  first: string;
  done: string;
}

const TONE_TEXT: Record<Tone, { name: string; example: string }> = {
  friendly: { name: "Friendly", example: "“Hi Asha”, “Done!”" },
  formal: { name: "Formal", example: "“Dear Asha”, “Your delivery is confirmed.”" },
  casual: { name: "Casual", example: "“Hey Asha! 👋”, “Yay, all done! 🎉”" },
};

const CHOICE_TEXT: Record<Choice, { name: string; otherwise: string }> = {
  address: { name: "Correct the address", otherwise: "The agent asks for the new address, and a person checks and saves it." },
  prepaid: { name: "Switch to online payment", otherwise: "The agent says that this order can only be paid in cash." },
  rto: { name: "Send the parcel back", otherwise: "The agent never offers it. If the customer wants it, a person decides." },
};

export function BrandForm({
  brand,
  saved,
  changed,
  previews,
  canTry,
}: {
  brand: string;
  saved: BrandPolicy;
  changed: { by: string; at: Date } | null;
  previews: Preview[];
  /** The test deliveries belong to this brand. */
  canTry: boolean;
}) {
  const [policy, setPolicy] = useState(saved);
  const { result, isPending, form } = useSubmit(async (given) => {
    const outcome = await saveSettings(brand, given);
    if (outcome.ok && given.has("standard")) setPolicy(STANDARD);
    return outcome;
  });
  const toggle = <T extends string>(list: T[], one: T) => (list.includes(one) ? list.filter((other) => other !== one) : [...list, one]);
  const isStandard = policyText(saved) === null;

  return (
    <div className="grid items-start gap-6 md:grid-cols-[1fr_19rem]">
      <form {...form} className="flex flex-col gap-6 rounded-lg border border-line bg-card p-5">
        <div>
          <h2 className="font-semibold">{brand}</h2>
          <p className="text-sm text-muted">
            {changed ? (
              <>
                Changed by {changed.by}, <Ago since={changed.at} /> ago
              </>
            ) : (
              "Nobody has changed anything yet"
            )}
          </p>
        </div>

        <Group title="Tone">
          {TONES.map((tone) => (
            <Option key={tone} name={TONE_TEXT[tone].name} hint={TONE_TEXT[tone].example}>
              <input type="radio" name="tone" value={tone} checked={policy.tone === tone} onChange={() => setPolicy({ ...policy, tone })} className={BOX} />
            </Option>
          ))}
        </Group>

        <Group title="The agent may do this without a person">
          <Always name="Book a new slot" />
          {CHOICES.map((choice) => (
            <Option key={choice} name={CHOICE_TEXT[choice].name} hint={policy.may.includes(choice) ? undefined : CHOICE_TEXT[choice].otherwise}>
              <input
                type="checkbox"
                name="may"
                value={choice}
                checked={policy.may.includes(choice)}
                onChange={() => setPolicy({ ...policy, may: toggle(policy.may, choice) })}
                className={BOX}
              />
            </Option>
          ))}
          <Always name="Stop all messages after STOP" />
        </Group>

        <Group title="Languages it writes" hint="The agent reads all four. If one is off, it answers in the nearest language that is on.">
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {LANGUAGES.map((language) => (
              <Option key={language} name={LANGUAGE_NAMES[language]}>
                <input
                  type="checkbox"
                  name="languages"
                  value={language}
                  checked={policy.languages.includes(language)}
                  onChange={() => setPolicy({ ...policy, languages: toggle(policy.languages, language) })}
                  className={BOX}
                />
              </Option>
            ))}
          </div>
        </Group>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <button disabled={isPending} className={BUTTONS.main}>
              {isPending ? "Saving…" : "Save"}
            </button>
            {!isStandard && (
              <button name="standard" value="yes" disabled={isPending} className={BUTTONS.other}>
                Back to standard
              </button>
            )}
          </div>
          <Outcome result={result} />
        </div>
      </form>
      <Example policy={policy} previews={previews}>
        {canTry && (
          <Link href="/" className="w-fit text-sm text-muted underline underline-offset-4 hover:text-ink">
            Be the customer of {brand}
          </Link>
        )}
      </Example>
    </div>
  );
}

const BOX = "mt-0.5 size-4 shrink-0 accent-ink";

function Group({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{title}</legend>
      {hint && <p className="-mt-1.5 mb-0.5 text-sm text-muted">{hint}</p>}
      {children}
    </fieldset>
  );
}

function Option({ name, hint, children }: { name: string; hint?: string | undefined; /** The box itself. */ children: ReactNode }) {
  return (
    <label className="flex w-fit cursor-pointer gap-2.5 text-sm has-disabled:cursor-default">
      {children}
      <span>
        {name}
        {hint && <span className="block text-muted">{hint}</span>}
      </span>
    </label>
  );
}

/** No brand can switch this off. */
function Always({ name }: { name: string }) {
  return (
    <p className="flex gap-2.5 text-sm">
      <span aria-hidden className="mt-0.5 w-4 text-center text-good">
        ✓
      </span>
      <span>
        {name} <span className="text-muted">(always)</span>
      </span>
    </p>
  );
}

/** What a customer would read, before anybody saves anything. */
function Example({ policy, previews, children }: { policy: BrandPolicy; previews: Preview[]; children: ReactNode }) {
  const [customer, setCustomer] = useState<Language>("en");
  const language = languageFor(customer, policy);
  const preview = previews.find(
    (one) => one.tone === policy.tone && one.language === language && one.mayPayOnline === policy.may.includes("prepaid"),
  );
  if (!preview) return null;
  return (
    <section className="flex flex-col gap-4 rounded-lg border border-line bg-card p-5">
      <div className="flex flex-col gap-1">
        <h2 className="font-semibold">What Asha reads</h2>
        <p className="text-sm text-muted">She had no cash at home when the courier came.</p>
      </div>
      <label className="flex items-center gap-2 text-sm">
        She writes
        <select value={customer} onChange={(event) => setCustomer(event.target.value as Language)} className="rounded-md border border-line bg-card px-2 py-1">
          {LANGUAGES.map((one) => (
            <option key={one} value={one}>
              {LANGUAGE_NAMES[one]}
            </option>
          ))}
        </select>
      </label>
      <div lang={language === "hinglish" ? "hi-Latn" : language} className="flex flex-col gap-2 text-sm">
        <p className={BUBBLE}>{preview.first}</p>
        <p className="self-center text-xs text-muted" lang="en">
          When the new slot is booked
        </p>
        <p className={BUBBLE}>{preview.done}</p>
      </div>
      {children}
    </section>
  );
}

const BUBBLE = "rounded-xl bg-brand-soft px-3.5 py-2 leading-relaxed whitespace-pre-line";
