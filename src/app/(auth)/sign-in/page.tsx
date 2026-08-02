import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Field, Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { signInAction } from "@/app/(auth)/actions";

export const metadata = { title: "Sign in" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string; next?: string }>;
}) {
  const { error, message, next } = await searchParams;

  return (
    <Card className="p-7">
      <h1 className="mb-1 text-[22px]">Welcome back</h1>
      <p className="mb-6 text-sm text-text">Sign in to donate food or track your points.</p>

      {message && (
        <p className="mb-4 rounded-xl border border-accent-line bg-accent-soft px-4 py-3 text-[13px] text-[#cfe7d6]">
          {message}
        </p>
      )}
      {error && (
        <p className="mb-4 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-[13px] text-danger">
          {error}
        </p>
      )}

      <form action={signInAction} className="flex flex-col gap-4">
        <input type="hidden" name="next" value={next ?? "/"} />
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" required placeholder="you@example.com" autoComplete="email" />
        </Field>
        <Field label="Password" htmlFor="password">
          <Input id="password" name="password" type="password" required placeholder="••••••••" autoComplete="current-password" />
        </Field>
        <Button type="submit" block className="mt-1">
          Sign in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text">
        New here?{" "}
        <Link href="/sign-up" className="font-semibold text-accent">
          Create an account
        </Link>
      </p>
    </Card>
  );
}
