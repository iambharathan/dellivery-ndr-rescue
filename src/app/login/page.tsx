import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-6 py-16">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">NDR Rescue console</h1>
        <p className="text-sm text-muted">For the Dellivery operations team. It shows customer data.</p>
      </div>
      <LoginForm />
    </main>
  );
}
