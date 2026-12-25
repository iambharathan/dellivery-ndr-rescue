"use client";

import { useActionState, type ComponentProps } from "react";
import { signIn } from "./actions";

export function LoginForm() {
  const [result, action, isPending] = useActionState(signIn, null);
  return (
    <form action={action} className="flex flex-col gap-4">
      <Field label="Username" name="username" type="text" autoComplete="username" defaultValue={result?.username} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" />
      <p role="alert" className="min-h-5 text-sm text-bad">
        {result?.error}
      </p>
      <button
        disabled={isPending}
        className="rounded-md bg-ink px-4 py-2 font-medium text-white hover:bg-black disabled:opacity-60"
      >
        {isPending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

function Field({ label, ...input }: { label: string } & ComponentProps<"input">) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      {label}
      <input {...input} required className="rounded-md border border-line bg-card px-3 py-2 text-base font-normal" />
    </label>
  );
}
