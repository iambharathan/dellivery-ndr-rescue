import type { Metadata } from "next";
import { README } from "../ui/readme";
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
      <p className="text-sm text-muted">
        Looking at the project? The test login is in the{" "}
        <a href={README} className="underline underline-offset-4 hover:text-ink">
          README
        </a>
        .
      </p>
    </main>
  );
}
