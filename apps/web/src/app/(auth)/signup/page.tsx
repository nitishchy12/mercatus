"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/auth-context";

const passwordSchema = z.string().min(12, "Use at least 12 characters").max(128).regex(/[a-z]/, "Include a lowercase letter").regex(/[A-Z]/, "Include an uppercase letter").regex(/\d/, "Include a number");
const signupSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(100),
  email: z.string().trim().email("Enter a valid email address").transform((value) => value.toLowerCase()),
  password: passwordSchema,
  role: z.enum(["WORKER", "RECRUITER"]),
});

type SignupValues = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { role: "WORKER" },
  });
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(values: SignupValues) {
    setError(null);
    try {
      await signup(values);
      router.replace("/dashboard");
    } catch (requestError: unknown) {
      const message = requestError instanceof Error ? requestError.message : "Unable to create your account";
      setError(message);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <h1 className="text-3xl font-semibold">Create your account</h1>
      <p className="mt-2 text-muted-foreground">Join Mercatus as a worker or recruiter.</p>
      <form className="mt-8 space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <label className="block text-sm font-medium">Full name<input className="mt-1 w-full rounded-md border bg-background px-3 py-2" autoComplete="name" {...register("fullName")} /></label>
        {errors.fullName && <p className="text-sm text-destructive">{errors.fullName.message}</p>}
        <label className="block text-sm font-medium">Email<input className="mt-1 w-full rounded-md border bg-background px-3 py-2" type="email" autoComplete="email" {...register("email")} /></label>
        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
        <label className="block text-sm font-medium">Password<input className="mt-1 w-full rounded-md border bg-background px-3 py-2" type="password" autoComplete="new-password" {...register("password")} /></label>
        {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
        <label className="block text-sm font-medium">I am joining as<select className="mt-1 w-full rounded-md border bg-background px-3 py-2" {...register("role")}><option value="WORKER">Worker</option><option value="RECRUITER">Recruiter</option></select></label>
        {errors.role && <p className="text-sm text-destructive">{errors.role.message}</p>}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button className="w-full" type="submit" disabled={isSubmitting}>{isSubmitting ? "Creating account…" : "Create account"}</Button>
      </form>
      <p className="mt-6 text-sm text-muted-foreground">Already have an account? <Link className="text-primary underline underline-offset-4 hover:text-primary/80" href="/login">Sign in</Link></p>
    </main>
  );
}
