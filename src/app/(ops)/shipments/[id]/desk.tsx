"use client";

import { unstable_rethrow } from "next/navigation";
import { startTransition, useActionState, useRef, useState, type KeyboardEvent, type ReactNode, type SubmitEvent } from "react";
import { BUTTONS, FIELD } from "@/app/ui/styles";
import type { DeskResult } from "@/chat/desk";
import type { Translated } from "@/db/schema";
import type { WriteIntent } from "@/tms/types";
import { changeParcel, closeChat, giveUpStuck, handBack, retryStuck, sendMessage, takeOver } from "./actions";

/** Everything on the conversation page that a person can click. What it does is decided in src/chat/desk.ts. */

function useDesk(action: (form: FormData) => Promise<DeskResult>) {
  const [result, run, isPending] = useActionState(async (_: DeskResult | null, form: FormData): Promise<DeskResult> => {
    try {
      return await action(form);
    } catch (error) {
      unstable_rethrow(error);
      return { ok: false, problem: "We could not reach the server. Please check the conversation before you try again." };
    }
  }, null);
  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    // React itself would empty the form after every try, also after one that did not work.
    event.preventDefault();
    const form = new FormData(event.currentTarget, event.nativeEvent.submitter);
    startTransition(() => run(form));
  };
  return { result, isPending, form: { action: run, onSubmit } };
}

function Outcome({ result }: { result: DeskResult | null }) {
  const text = result?.ok ? result.note : result?.problem;
  return (
    <p role="status" className={`text-sm empty:hidden ${result?.ok ? "text-good" : "text-bad"}`}>
      {text}
    </p>
  );
}

// --- Who has the chat -------------------------------------------------------------------------------

export function TakeOver({ chatId, isUrgent, children }: { chatId: string; isUrgent: boolean; /** Who has it now. */ children: ReactNode }) {
  const { result, isPending, form } = useDesk(() => takeOver(chatId));
  return (
    <form {...form} className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">{children}</p>
        <button disabled={isPending} className={isUrgent ? BUTTONS.main : BUTTONS.other}>
          {isPending ? "One moment…" : "Take over"}
        </button>
      </div>
      <Outcome result={result} />
    </form>
  );
}

export function HandBack({ chatId, isAllowed, children }: { chatId: string; isAllowed: boolean; /** What the agent will do. */ children: ReactNode }) {
  const back = useDesk(() => handBack(chatId));
  const close = useDesk((form) => closeChat(chatId, form));
  return (
    <div className="flex flex-col gap-4">
      {isAllowed && (
        <form {...back.form} className="flex flex-col items-start gap-3">
          {children}
          <button disabled={back.isPending || close.isPending} className={BUTTONS.other}>
            {back.isPending ? "One moment…" : "Give it back to the agent"}
          </button>
          <Outcome result={back.result} />
        </form>
      )}
      <details open={!isAllowed} className="text-sm">
        <summary className="w-fit cursor-pointer text-muted hover:text-ink">Or close it with a note</summary>
        <form {...close.form} className="flex flex-col items-start gap-2 pt-3">
          <input
            name="note"
            required
            maxLength={300}
            aria-label="A note for your colleagues"
            placeholder="Called them, they pick it up at the hub"
            className={FIELD}
          />
          <button disabled={back.isPending || close.isPending} className={BUTTONS.other}>
            {close.isPending ? "One moment…" : "Close the chat"}
          </button>
          <Outcome result={close.result} />
        </form>
      </details>
    </div>
  );
}

// --- Writing to the customer ------------------------------------------------------------------------

export function Composer({ chatId, suggestion, quickReplies }: { chatId: string; suggestion: Translated | null; quickReplies: { label: string; text: string }[] }) {
  const [text, setText] = useState("");
  /** The text that we have asked them to think about again. */
  const [doubtful, setDoubtful] = useState<string | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const { result, isPending, form } = useDesk(async (given) => {
    const outcome = await sendMessage(chatId, given);
    if (outcome.ok) setText("");
    setDoubtful(!outcome.ok && outcome.canInsist ? text : null);
    return outcome;
  });
  const fill = (words: string) => {
    setText(words);
    box.current?.focus();
  };
  const sendOnEnter = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Shift and Enter is a new line. And whoever writes Hindi or Tamil may need Enter to finish a word.
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (!isPending && text.trim()) event.currentTarget.form?.requestSubmit();
  };
  const isDoubtful = doubtful !== null && doubtful === text;

  return (
    <div className="flex flex-col gap-3">
      {suggestion && text === "" && (
        <div className="flex items-start justify-between gap-4 rounded-md bg-desk-soft px-3.5 py-2.5 text-sm">
          <div>
            <p className="text-xs leading-5 text-desk">The agent would answer</p>
            <p className="whitespace-pre-line">{suggestion.text}</p>
            {suggestion.english && <p className="mt-1.5 whitespace-pre-line text-muted">{suggestion.english}</p>}
          </div>
          <button type="button" onClick={() => fill(suggestion.text)} className={BUTTONS.other}>
            Use it
          </button>
        </div>
      )}
      <form {...form} className="flex flex-col gap-2">
        <div className="flex items-end gap-3">
          <textarea
            ref={box}
            name="text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={sendOnEnter}
            readOnly={isPending}
            rows={2}
            maxLength={1000}
            aria-label="Your message to the customer"
            placeholder="Write to the customer. Enter sends it, Shift and Enter starts a new line."
            className={`${FIELD} flex-1 resize-y leading-6`}
          />
          {isDoubtful ? (
            <button name="isSure" value="yes" disabled={isPending} className={BUTTONS.danger}>
              {isPending ? "Sending…" : "Send it anyway"}
            </button>
          ) : (
            <button disabled={isPending || !text.trim()} className={BUTTONS.main}>
              {isPending ? "Sending…" : "Send"}
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {quickReplies.map(({ label, text: words }) => (
            <button key={label} type="button" onClick={() => fill(words)} className="cursor-pointer text-sm text-muted underline underline-offset-4 hover:text-ink">
              {label}
            </button>
          ))}
        </div>
        {(isDoubtful || !doubtful) && <Outcome result={result} />}
      </form>
    </div>
  );
}

// --- Changes in the TMS -----------------------------------------------------------------------------

export interface SlotChoice {
  day: string;
  slots: { value: string; text: string }[];
}

interface Address {
  line1: string;
  landmark: string;
  city: string;
  pincode: string;
}

export function BookForm({ chatId, choices, chosen }: { chatId: string; choices: SlotChoice[]; chosen: string }) {
  return (
    <Change chatId={chatId} action="reattempt" button="Book it">
      <select name="when" required defaultValue={chosen} aria-label="Day and time" className={FIELD}>
        <option value="" disabled>
          Choose a day and a time
        </option>
        {choices.map(({ day, slots }) => (
          <optgroup key={day} label={day}>
            {slots.map(({ value, text }) => (
              <option key={value} value={value}>
                {day}, {text}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </Change>
  );
}

export function AddressForm({ chatId, address }: { chatId: string; address: Address }) {
  return (
    <Change chatId={chatId} action="address" button="Save the address">
      <Field label="House and street" name="line1" defaultValue={address.line1} />
      <Field label="Landmark, if there is one" name="landmark" defaultValue={address.landmark} required={false} />
      <div className="grid grid-cols-2 gap-2">
        <Field label="City" name="city" defaultValue={address.city} />
        <Field label="Pincode" name="pincode" defaultValue={address.pincode} inputMode="numeric" pattern="\s*[0-9]{6}\s*" title="Six digits" />
      </div>
    </Change>
  );
}

export function PrepaidForm({ chatId }: { chatId: string }) {
  return (
    <Change chatId={chatId} action="prepaid" button="Send a payment link">
      <p className="text-sm text-muted">The customer gets a link and pays online instead of in cash.</p>
    </Change>
  );
}

export function ReturnForm({ chatId }: { chatId: string }) {
  return (
    <Change chatId={chatId} action="rto" button="Send it back" sure="This cannot be undone. The parcel goes back to the seller.">
      <Field label="Reason" name="reason" defaultValue="Customer does not want it" maxLength={200} />
    </Change>
  );
}

export function OptOutForm({ chatId }: { chatId: string }) {
  return (
    <Change chatId={chatId} action="opt_out" button="Stop all messages" sure="This cannot be undone. Nobody can write to this customer again, not even you.">
      <p className="text-sm text-muted">For customers who have asked for it, for example on the phone.</p>
    </Change>
  );
}

function Field({ label, ...input }: { label: string } & React.ComponentProps<"input">) {
  return (
    <label className="flex flex-col gap-1 text-xs text-muted">
      {label}
      <input required {...input} className={`${FIELD} text-ink`} />
    </label>
  );
}

/** One change in the TMS. With `sure`, it takes a second click. */
function Change({ chatId, action, button, sure, children }: { chatId: string; action: WriteIntent["action"]; button: string; sure?: string; children: ReactNode }) {
  const [isAsking, setAsking] = useState(false);
  const { result, isPending, form } = useDesk((given) => {
    if (sure && !isAsking) {
      setAsking(true);
      return Promise.resolve({ ok: true });
    }
    setAsking(false);
    return changeParcel(chatId, action, given);
  });
  return (
    <form {...form} className="flex flex-col items-start gap-3">
      <fieldset disabled={isPending} className="flex w-full flex-col gap-2">
        {children}
      </fieldset>
      {isAsking && <p className="text-sm text-bad">{sure}</p>}
      <div className="flex gap-2">
        <button disabled={isPending} className={isAsking ? BUTTONS.danger : BUTTONS.other}>
          {isPending ? "Waiting for the TMS…" : isAsking ? `Yes, ${button.charAt(0).toLowerCase()}${button.slice(1)}` : button}
        </button>
        {isAsking && (
          <button type="button" onClick={() => setAsking(false)} className={BUTTONS.other}>
            Cancel
          </button>
        )}
      </div>
      <Outcome result={result} />
    </form>
  );
}

/** For a change that the TMS never answered clearly. */
export function StuckForm({ chatId, canGiveUp }: { chatId: string; canGiveUp: boolean }) {
  const retry = useDesk(() => retryStuck(chatId));
  const giveUp = useDesk(() => giveUpStuck(chatId));
  const isPending = retry.isPending || giveUp.isPending;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <form {...retry.form}>
          <button disabled={isPending} className={BUTTONS.main}>
            {retry.isPending ? "Asking the TMS…" : "Check and try again"}
          </button>
        </form>
        {canGiveUp && (
          <form {...giveUp.form}>
            <button disabled={isPending} className={BUTTONS.other}>
              {giveUp.isPending ? "Asking the TMS…" : "Give up on it"}
            </button>
          </form>
        )}
      </div>
      <Outcome result={giveUp.result ?? retry.result} />
    </div>
  );
}
