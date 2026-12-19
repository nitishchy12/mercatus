"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth/auth-context";
import { marketplaceApi } from "@/lib/api/marketplace";
import { useEffect, useState } from "react";

function DashboardContent() {
  const { user, logout } = useAuth();
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => { if (user) void (user.role === "WORKER" ? marketplaceApi.myApplications() : marketplaceApi.myJobs()).then((items) => setCount(items.length)); }, [user]);
  const worker = user?.role === "WORKER";
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">{user?.role}</p>
      <h1 className="mt-2 text-4xl font-semibold">Welcome, {user?.fullName}</h1>
      <div className="mt-6 rounded-lg border p-5"><p className="text-sm text-muted-foreground">{worker ? "Applications" : "Jobs posted"}</p><p className="text-3xl font-semibold">{count ?? "—"}</p></div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild><Link href={worker ? "/jobs" : "/jobs/new"}>{worker ? "Explore Jobs" : "Post a Job"}</Link></Button>
        <Button asChild variant="outline"><Link href={worker ? "/applications" : "/jobs"}>{worker ? "My Applications" : "My Jobs"}</Link></Button>
        <Button asChild variant="outline"><Link href="/profile">Profile</Link></Button>
      </div>
      <Button className="mt-8" variant="outline" onClick={() => void logout()}>Sign out</Button>
    </main>
  );
}

export default function DashboardPage() {
  return <ProtectedRoute><DashboardContent /></ProtectedRoute>;
}
