/** Shared looks of things that are clicked and typed in. */

const BUTTON = "cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium whitespace-nowrap disabled:cursor-default disabled:opacity-50";
export const BUTTONS = {
  /** The one thing to do here. */
  main: `${BUTTON} border border-ink bg-ink text-white hover:bg-black`,
  other: `${BUTTON} border border-line bg-card hover:border-ink`,
  /** Cannot be undone. */
  danger: `${BUTTON} border border-bad bg-bad text-white hover:bg-red-800`,
};

export const FIELD = "w-full rounded-md border border-line bg-card px-3 py-1.5 text-sm";
