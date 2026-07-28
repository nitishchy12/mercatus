"use client";

import { Button } from "@/components/ui/button";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth/auth-context";

function DashboardContent() {
  const { user, logout } = useAuth();
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">{user?.role}</p>
      <h1 className="mt-2 text-4xl font-semibold">Welcome, {user?.fullName}</h1>
      <p className="mt-3 text-muted-foreground">Your authenticated dashboard is ready for profiles, jobs, and applications.</p>
      <Button className="mt-8" variant="outline" onClick={() => void logout()}>Sign out</Button>
    </main>
  );
}

export default function DashboardPage() {
  return <ProtectedRoute><DashboardContent /></ProtectedRoute>;
}
