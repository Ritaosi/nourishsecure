import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Field, Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { signUpAction } from "@/app/(auth)/actions";

export const metadata = { title: "Create account" };

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <Card className="p-7">
      <h1 className="mb-1 text-[22px]">Create your account</h1>
      <p className="mb-6 text-sm text-text">Donate surplus food, claim resources, and earn points.</p>

      {error && (
        <p className="mb-4 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-[13px] text-danger">
          {error}
        </p>
      )}

      <form action={signUpAction} className="flex flex-col gap-4">
        <Field label="Full name" htmlFor="full_name">
          <Input id="full_name" name="full_name" type="text" required placeholder="Jordan Rivera" autoComplete="name" />
        </Field>
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" required placeholder="you@example.com" autoComplete="email" />
        </Field>
        <Field label="Password" htmlFor="password">
          <Input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            placeholder="At least 6 characters"
            autoComplete="new-password"
          />
        </Field>
        <Button type="submit" block className="mt-1">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-semibold text-accent">
          Sign in
        </Link>
      </p>
    </Card>
  );
}
