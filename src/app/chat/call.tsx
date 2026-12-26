"use client";

import { useEffect, useEffectEvent, useState, useSyncExternalStore } from "react";
import type { Key, Menu } from "@/agent/aloud";
import type { PhoneCall } from "@/chat/call";
import type { CALL_NEWS } from "@/chat/customer";
import type { PhoneWords } from "./words";

/**
 * The agent's call, like an incoming call on WhatsApp. The page reads the agent's words aloud, and the customer
 * answers with keys. A key sends an ordinary chat message, so this file knows nothing about parcels.
 */

interface Props {
  call: PhoneCall;
  words: PhoneWords;
  /** They have picked up. */
  isAnswered: boolean;
  /** The agent is working on its answer to the last key. */
  isBusy: boolean;
  report: (news: (typeof CALL_NEWS)[number]) => void;
  say: (text: string) => void;
}

export function Call({ call, words, isAnswered, isBusy, report, say }: Props) {
  const pickUp = () => {
    allowSpeech();
    report("answered");
  };
  return (
    <div
      role="dialog"
      aria-modal
      aria-label="Dellivery"
      // No button has the focus. Somebody may just be writing when it rings, and would pick up with Enter.
      tabIndex={-1}
      ref={takeFocus}
      className="absolute inset-0 z-10 flex flex-col overflow-y-auto bg-[#0b141a] text-white outline-none"
    >
      {isAnswered ? (
        <Talk call={call} words={words} isBusy={isBusy} say={say} hangUp={() => report("ended")} />
      ) : (
        <Ringing words={words} pickUp={pickUp} decline={() => report("declined")} miss={() => report("missed")} />
      )}
    </div>
  );
}

const takeFocus = (element: HTMLElement | null) => element?.focus();

function Ringing({ words, pickUp, decline, miss }: { words: PhoneWords; pickUp: () => void; decline: () => void; miss: () => void }) {
  const stopWaiting = useEffectEvent(miss);
  useEffect(() => {
    const silence = ring();
    const timer = setTimeout(() => stopWaiting(), RINGS_FOR_MS);
    return () => {
      silence();
      clearTimeout(timer);
    };
  }, []);
  return (
    <div className="flex flex-1 flex-col items-center justify-between gap-10 px-8 py-14">
      <div className="text-center">
        <h2 className="text-2xl font-medium">Dellivery</h2>
        <p className="mt-1 text-white/70">{words.incoming}</p>
      </div>
      <span aria-hidden className="relative grid size-28 place-items-center rounded-full bg-white text-5xl font-semibold text-wa-head">
        <span className="absolute inset-0 animate-ping rounded-full bg-white/20 [animation-duration:2s] motion-reduce:hidden" />
        <span className="relative">D</span>
      </span>
      <div className="flex w-full justify-around">
        <Round label={words.decline} colour="bg-[#e5383b] hover:bg-[#cf2f32]" onClick={decline} isDown />
        <Round label={words.pickUp} colour="bg-[#00a884] hover:bg-[#029171]" onClick={pickUp} />
      </div>
    </div>
  );
}

function Talk({ call, words, isBusy, say, hangUp }: { call: PhoneCall; words: PhoneWords; isBusy: boolean; say: (text: string) => void; hangUp: () => void }) {
  const { said, menu, speaks } = call;
  const hasVoice = useSyncExternalStore(whenVoicesChange, () => voiceFor(speaks) !== null, () => true);
  // Somebody who closes the page has hung up.
  const leave = useEffectEvent(hangUp);
  useEffect(() => {
    const close = () => leave();
    window.addEventListener("pagehide", close);
    return () => window.removeEventListener("pagehide", close);
  }, []);
  return (
    <div className="flex flex-1 flex-col gap-5 bg-inherit px-6 py-6">
      <header className="flex items-center gap-3">
        <span aria-hidden className="grid size-10 place-items-center rounded-full bg-white text-lg font-semibold text-wa-head">
          D
        </span>
        <div>
          <h2 className="leading-6 font-medium">Dellivery</h2>
          <Clock />
        </div>
      </header>
      {isBusy || !said ? (
        <p role="status" className="flex-1 text-lg text-white/70">
          {words.moment}
        </p>
      ) : (
        <Sentence key={said.id} text={said.text} voice={said.voice} menu={menu} speaks={speaks} words={words} say={say} hangUp={hangUp} />
      )}
      {!hasVoice && <p className="text-sm text-white/60">{words.noVoice}</p>}
      <div className="sticky bottom-0 -mb-4 flex justify-center bg-inherit pt-1 pb-4">
        <Round label={words.hangUp} colour="bg-[#e5383b] hover:bg-[#cf2f32]" onClick={hangUp} isDown />
      </div>
    </div>
  );
}

/** One sentence of the agent, and the keys that answer it. After a goodbye there are none, and the call ends by itself. */
function Sentence({
  text,
  voice,
  menu,
  speaks,
  words,
  say,
  hangUp,
}: { text: string; voice: string; menu: Menu | null; speaks: string; words: PhoneWords; say: (text: string) => void; hangUp: () => void }) {
  /** What we read aloud now, and what can be pressed. For the time of day, `title` is the day that they have chosen. */
  const [step, setStep] = useState({ title: null as string | null, menu, aloud: menu ? [voice, menu.voice] : [voice] });
  const goOn = useEffectEvent(() => {
    if (!step.menu) hangUp();
  });
  useEffect(() => readAloud(step.aloud, speaks, () => goOn()), [step, speaks]);

  const press = ({ label, says, then }: Key) => {
    if (then) setStep({ title: label, menu: then, aloud: [then.voice] });
    if (says) say(says);
  };
  // The same step once more is a new one, so it is read again.
  const repeat = () => setStep({ ...step });
  const onDigit = useEffectEvent((digit: string) => {
    const key = step.menu?.keys.find((one) => one.key === digit);
    if (key) press(key);
    if (digit === "0") repeat();
  });
  useEffect(() => {
    const listen = ({ key, repeat: isHeld, metaKey, ctrlKey, altKey }: KeyboardEvent) => {
      const isShortcut = metaKey || ctrlKey || altKey;
      if (/^\d$/.test(key) && !isHeld && !isShortcut) onDigit(key);
    };
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  return (
    <div className="flex flex-1 flex-col gap-5">
      <p role="status" className="flex-1 text-lg leading-relaxed">
        {text}
      </p>
      {step.menu && (
        <div className="flex flex-col gap-2">
          {step.title && <p className="px-1 text-sm text-white/70 first-letter:uppercase">{step.title}</p>}
          {step.menu.keys.map((key) => (
            <KeyButton key={key.key} digit={key.key} onClick={() => press(key)}>
              {key.label}
            </KeyButton>
          ))}
          <KeyButton digit="0" onClick={repeat}>
            {words.again}
          </KeyButton>
        </div>
      )}
    </div>
  );
}

function KeyButton({ digit, onClick, children }: { digit: string; onClick: () => void; children: string }) {
  return (
    <button type="button" onClick={onClick} className="flex cursor-pointer items-center gap-3.5 rounded-xl bg-white/10 px-3 py-2.5 text-left hover:bg-white/20">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/15 font-medium tabular-nums">{digit}</span>
      <span className="first-letter:uppercase">{children}</span>
    </button>
  );
}

function Round({
  label,
  colour,
  onClick,
  isDown = false,
}: { label: string; colour: string; onClick: () => void; /** The receiver lies down: end the call. */ isDown?: boolean }) {
  return (
    <button type="button" onClick={onClick} className="flex cursor-pointer flex-col items-center gap-2 text-sm text-white/80">
      <span className={`grid size-14 place-items-center rounded-full text-white ${colour}`}>
        <svg aria-hidden viewBox="0 0 24 24" className={`size-6 fill-current ${isDown ? "rotate-[135deg]" : ""}`}>
          <path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .57 3.6 1 1 0 0 1-.25 1z" />
        </svg>
      </span>
      {label}
    </button>
  );
}

function Clock() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setSeconds((so) => so + 1), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <p aria-hidden className="text-xs leading-4 text-white/70 tabular-nums">
      {Math.floor(seconds / 60)}:{`${seconds % 60}`.padStart(2, "0")}
    </p>
  );
}

// --- Sound ------------------------------------------------------------------------------------------

/** As long as the server lets it ring, see src/chat/call.ts. */
const RINGS_FOR_MS = 45_000;

/** Two short tones and a pause. Silent as long as the browser allows no sound, which is before the first click on the page. */
function ring(): () => void {
  if (!navigator.userActivation?.hasBeenActive) return () => {};
  navigator.vibrate?.(Array.from({ length: 15 }, () => [400, 200, 400, 2000]).flat());
  const audio = new AudioContext();
  const volume = new GainNode(audio, { gain: 0 });
  volume.connect(audio.destination);
  for (const frequency of [440, 480]) {
    const tone = new OscillatorNode(audio, { frequency });
    tone.connect(volume);
    tone.start();
  }
  for (let at = 0; at < RINGS_FOR_MS / 1000; at += 3) {
    for (const start of [at, at + 0.6]) {
      volume.gain.setValueAtTime(0.06, audio.currentTime + start);
      volume.gain.setValueAtTime(0, audio.currentTime + start + 0.4);
    }
  }
  return () => {
    navigator.vibrate?.(0);
    void audio.close();
  };
}

const whenVoicesChange = (tell: () => void): (() => void) => {
  globalThis.speechSynthesis?.addEventListener?.("voiceschanged", tell);
  return () => globalThis.speechSynthesis?.removeEventListener?.("voiceschanged", tell);
};

/**
 * Only voices that live on the device. The others send what they read to the maker of the browser, and we read out
 * names and addresses.
 */
function voiceFor(language: string): SpeechSynthesisVoice | null {
  const voices = (globalThis.speechSynthesis?.getVoices() ?? []).filter(({ localService, lang }) => localService && lang.toLowerCase().startsWith(language));
  return voices.find(({ lang }) => /in$/i.test(lang)) ?? voices.find((voice) => voice.default) ?? voices[0] ?? null;
}

/** An iPhone lets a page speak only after it has begun to speak during a tap. */
function allowSpeech(): void {
  globalThis.speechSynthesis?.speak(new SpeechSynthesisUtterance(""));
}

/**
 * Reads the texts aloud, one after the other, and tells us when it is done. Returns how to stop it.
 *
 * Without a voice they read it themselves. And some browsers say "done" at once and have not said a word, so we
 * always leave enough time to read.
 */
function readAloud(texts: string[], language: string, done: () => void): () => void {
  const voice = voiceFor(language);
  const canBeReadAt = Date.now() + 2_000 + texts.join(" ").length * 45;
  let timer: ReturnType<typeof setTimeout>;
  let isStopped = false;
  const finish = () => {
    if (!isStopped) timer = setTimeout(done, Math.max(0, canBeReadAt - Date.now()));
  };
  if (!voice) {
    finish();
    return () => clearTimeout(timer);
  }
  const speeches = texts.map((text) => Object.assign(new SpeechSynthesisUtterance(text), { voice, lang: voice.lang }));
  Object.assign(speeches.at(-1)!, { onend: finish, onerror: finish });
  // Some browsers swallow what comes right after a `cancel`.
  timer = setTimeout(() => speeches.forEach((speech) => speechSynthesis.speak(speech)), 100);
  return () => {
    isStopped = true;
    clearTimeout(timer);
    speechSynthesis.cancel();
  };
}
