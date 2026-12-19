"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/auth-context";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").transform((value) => value.toLowerCase()),
  password: z.string().min(1, "Password is required").max(128),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(values: LoginValues) {
    setError(null);
    try {
      await login(values);
      router.replace("/dashboard");
    } catch {
      setError("Invalid email or password");
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <h1 className="text-3xl font-semibold">Welcome back</h1>
      <p className="mt-2 text-muted-foreground">Sign in to your Mercatus account.</p>
      <form className="mt-8 space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <label className="block text-sm font-medium">Email<input className="mt-1 w-full rounded-md border bg-background px-3 py-2" type="email" autoComplete="email" {...register("email")} /></label>
        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
        <label className="block text-sm font-medium">Password<input className="mt-1 w-full rounded-md border bg-background px-3 py-2" type="password" autoComplete="current-password" {...register("password")} /></label>
        {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button className="w-full" type="submit" disabled={isSubmitting}>{isSubmitting ? "Signing in…" : "Sign in"}</Button>
      </form>
      <p className="mt-6 text-sm text-muted-foreground">Need an account? <Link className="text-primary underline underline-offset-4 hover:text-primary/80" href="/signup">Sign up</Link></p>
    </main>
  );
}
