"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type KeyboardEvent, type SubmitEvent } from "react";
import type { AnswerRow } from "@/agent/answers";
import { dayInWords } from "@/agent/dates-in-words";
import type { Language } from "@/agent/language";
import { usePolling } from "@/app/ui/use-polling";
import type { CALL_NEWS, ChatLine, CustomerChat } from "@/chat/customer";
import { istDate, istTime } from "@/lib/ist";
import { Call } from "./call";
import { PHONE_WORDS, type PhoneWords } from "./words";

/** A message that the server has not confirmed yet. */
interface Waiting {
  id: string;
  text: string;
  problem: string | null;
}

interface Props {
  token: string;
  /** The chat when the page was made. */
  initial: CustomerChat;
  /** Where to find help after STOP. */
  contact: string;
  /** For test deliveries: messages to send with one tap. */
  ideas?: Record<Language, string[]>;
  /** Something else on the page shows the same parcel, so load the page again when there is news. */
  hasCompany?: boolean;
}

/** The chat the way the customer has it on their phone. */
export function Phone({ token, initial, contact, ideas, hasCompany = false }: Props) {
  const router = useRouter();
  const [chat, setChat] = useState(initial);
  const [sent, setSent] = useState<Waiting[]>([]);
  /** They have picked up the phone, and did it here. If they did it on another page, this one just stops ringing. */
  const [hasPickedUp, setPickedUp] = useState(false);
  const queue = useRef(Promise.resolve());
  const words = PHONE_WORDS[chat.language];
  const address = `/api/chat/${token}`;

  const show = (news: CustomerChat) => {
    // An answer to an older question can arrive later than a newer one.
    setChat((before) => (lastEvent(news) < lastEvent(before) ? before : news));
    if (!news.call) setPickedUp(false);
    if (hasCompany) router.refresh();
  };

  usePolling(async () => {
    const seen = chat.isTyping ? "" : `?seen=${chat.pulse}`;
    const response = await fetch(address + seen);
    if (response.status === 200) show(await response.json());
  }, 3);

  /** It arrives even if they close the page now. */
  const post = (body: { id: string; text: string } | { call: (typeof CALL_NEWS)[number] }) =>
    fetch(address, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), keepalive: true });

  /** One after the other, so that "Flat 302" cannot overtake "Shanti Apartments". */
  const send = (text: string, id: string = crypto.randomUUID()) => {
    const change = (problem: string | null) =>
      setSent((all) => [...all.filter((message) => message.id !== id), { id, text, problem }]);
    change(null);
    queue.current = queue.current.then(async () => {
      try {
        const response = await post({ id, text });
        if (response.ok) show(await response.json());
        else change(response.status === 429 ? words.tooMany : words.notSent);
      } catch {
        change(words.notSent);
      }
    });
  };

  /** What has become of a call. */
  const report = async (call: (typeof CALL_NEWS)[number]) => {
    setPickedUp(call === "answered");
    const response = await post({ call }).catch(() => null);
    if (response?.ok) show(await response.json());
    // No connection. If it still rings, they can try once more.
    else setPickedUp(false);
  };

  const waiting = sent.filter(({ id }) => !chat.lines.some((line) => line.clientId === id));
  const isTyping = chat.isTyping || waiting.some(({ problem }) => !problem);
  const isOnThePhone = chat.call !== null && (chat.call.isRinging || hasPickedUp);

  return (
    <section lang={LANG[chat.language]} aria-label="Chat" className="relative flex h-full min-h-0 flex-col overflow-hidden bg-wa-wall text-[15px] text-[#111b21] [--color-brand:var(--color-wa-head)]">
      {chat.call && isOnThePhone && (
        <Call call={chat.call} words={words} isAnswered={hasPickedUp} isBusy={isTyping} report={(news) => void report(news)} say={send} />
      )}
      <header className="flex items-center gap-3 bg-wa-head px-4 py-2.5 text-white">
        <span aria-hidden className="grid size-10 place-items-center rounded-full bg-white text-lg font-semibold text-wa-head">
          D
        </span>
        <div>
          <h1 className="leading-6 font-medium">Dellivery</h1>
          <p className="text-xs leading-4 text-white/85">{isTyping ? words.typing : words.online}</p>
        </div>
      </header>

      {/* Turned around, so that it opens at the last message and stays there. */}
      <div tabIndex={0} role="log" inert={isOnThePhone} className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto px-3 py-4 outline-offset-[-2px] sm:px-5">
        <div className="flex flex-col gap-1.5">
          <Lines lines={chat.lines} language={chat.language} words={words} />
          {waiting.map(({ id, text, problem }) => (
            <Unsent key={id} text={text} problem={problem} again={() => send(text, id)} />
          ))}
          {isTyping && <Dots label={words.typing} />}
          {waiting.length === 0 && !isTyping && <Answers rows={chat.answers} choose={send} />}
        </div>
      </div>

      {chat.hasStopped ? (
        <p className="bg-white/70 px-5 py-4 text-center text-sm text-[#54656f]">{words.stopped(contact)}</p>
      ) : (
        <div inert={isOnThePhone}>
          {ideas && <Ideas texts={ideas[chat.language]} choose={send} />}
          <WriteBox words={words} send={send} />
        </div>
      )}
    </section>
  );
}

/** Every message and every call leaves an entry on the timeline, and the pulse begins with the number of the last one. */
const lastEvent = ({ pulse }: CustomerChat) => Number.parseInt(pulse);
/** For the browser: the right letters, hyphens and voice. */
const LANG: Record<Language, string> = { en: "en-IN", hinglish: "hi-Latn", hi: "hi", ta: "ta" };

// --- The messages -----------------------------------------------------------------------------------

function Lines({ lines, language, words }: { lines: ChatLine[]; language: Language; words: PhoneWords }) {
  const today = istDate(new Date());
  return lines.map((line, i) => {
    const day = istDate(new Date(line.at));
    const isNewDay = i === 0 || day !== istDate(new Date(lines[i - 1]!.at));
    return (
      <div key={line.id} className="contents">
        {isNewDay && (
          <p suppressHydrationWarning className="my-1.5 self-center rounded-lg bg-white px-3 py-1 text-xs text-[#54656f] shadow-sm">
            {day === today ? words.today : dayInWords(day, language, new Date())}
          </p>
        )}
        <Bubble isMine={line.from === "customer"} time={istTime(new Date(line.at)).slice(0, 5)}>
          {line.from === "team" && <strong className="block text-sm font-medium text-desk">{words.team}</strong>}
          <WithLinks text={line.text} />
        </Bubble>
      </div>
    );
  });
}

function Bubble({ isMine, time, children }: { isMine: boolean; /** Null while it is on its way. */ time: string | null; children: React.ReactNode }) {
  return (
    <div className={`max-w-[85%] rounded-lg px-2.5 py-1.5 leading-[1.4] shadow-sm ${isMine ? "self-end rounded-tr-none bg-wa-mine" : "self-start rounded-tl-none bg-white"}`}>
      <span className="wrap-break-word whitespace-pre-line">{children}</span>
      <span className="float-right mt-2 ml-3 text-[11px] leading-4 text-[#667781]">
        {time}
        {isMine && (
          <span aria-hidden className={`ml-1 tracking-[-0.35em] ${time ? "text-[#53bdeb]" : ""}`}>
            {time ? "✓✓" : "✓"}
          </span>
        )}
      </span>
    </div>
  );
}

function Unsent({ text, problem, again }: { text: string; problem: string | null; again: () => void }) {
  return (
    <>
      <Bubble isMine time={null}>
        {text}
      </Bubble>
      {problem && (
        <button type="button" onClick={again} className="cursor-pointer self-end text-xs text-bad underline underline-offset-2">
          {problem}
        </button>
      )}
    </>
  );
}

/** The payment link, for example. */
function WithLinks({ text }: { text: string }) {
  return text.split(/(https?:\/\/[^\s]*[^\s.,)])/).map((part, i) =>
    i % 2 === 0 ? (
      part
    ) : (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-[#027eb5] underline underline-offset-2">
        {part}
      </a>
    ),
  );
}

function Dots({ label }: { label: string }) {
  return (
    <p aria-label={label} className="flex w-fit gap-1 rounded-lg rounded-tl-none bg-white px-3.5 py-3 shadow-sm">
      {[0, 200, 400].map((delay) => (
        <span key={delay} style={{ animationDelay: `${delay}ms` }} className="size-1.5 animate-pulse rounded-full bg-[#8696a0]" />
      ))}
    </p>
  );
}

// --- Answering --------------------------------------------------------------------------------------

function Answers({ rows, choose }: { rows: AnswerRow[]; choose: (text: string) => void }) {
  if (rows.length === 0) return null;
  return (
    <div className="mt-0.5 flex w-[85%] flex-col gap-2 self-start">
      {rows.map(({ title, answers }, i) => (
        <div key={i}>
          {title && <p className="mb-1 px-1 text-xs text-[#54656f]">{title}</p>}
          <div className="flex gap-1.5">
            {answers.map(({ label, says }) => (
              <button
                key={says}
                type="button"
                onClick={() => choose(says)}
                className="flex-1 cursor-pointer rounded-lg bg-white px-2 py-2 text-[15px] font-medium text-[#027eb5] shadow-sm first-letter:uppercase hover:bg-[#f0f7fb]"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Ideas({ texts, choose }: { texts: string[]; choose: (text: string) => void }) {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto px-3 pt-2 pb-1.5 sm:px-4">
      <span lang="en" className="shrink-0 pr-1 text-xs text-[#54656f]">
        Try
      </span>
      {texts.map((text) => (
        <button
          key={text}
          type="button"
          title={text}
          onClick={() => choose(text)}
          className="max-w-56 shrink-0 cursor-pointer truncate rounded-full border border-[#d1ccc2] px-3 py-1 text-sm text-[#3b4a54] hover:bg-white"
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function WriteBox({ words, send }: { words: PhoneWords; send: (text: string) => void }) {
  const [text, setText] = useState("");
  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!text.trim()) return;
    send(text.trim());
    setText("");
  };
  const sendOnEnter = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Shift and Enter is a new line. And whoever writes Hindi or Tamil may need Enter to finish a word.
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  };
  return (
    <form onSubmit={submit} className="flex items-end gap-2 px-3 pt-1 pb-3 sm:px-4">
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={sendOnEnter}
        rows={1}
        maxLength={1000}
        enterKeyHint="send"
        aria-label={words.write}
        placeholder={words.write}
        // Smaller letters make an iPhone zoom in.
        className="field-sizing-content max-h-32 min-h-11 flex-1 resize-none rounded-3xl bg-white px-4 py-2.5 text-base leading-6 shadow-sm outline-offset-0"
      />
      <button aria-label={words.send} title={words.send} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-wa-head text-white hover:bg-[#017561]">
        <svg aria-hidden viewBox="0 0 24 24" className="size-5 fill-current">
          <path d="M3 20.5v-6.7l8.5-1.8L3 10.2V3.5L21.5 12z" />
        </svg>
      </button>
    </form>
  );
}
