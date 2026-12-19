import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <span className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
        Mercatus
      </span>
      <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
        Find the right work. Hire the right people.
      </h1>
      <p className="max-w-xl text-muted-foreground">
        Mercatus connects workers, recruiters, and teams in one place to post jobs,
        build profiles, and manage applications end to end.
      </p>
      <div className="flex gap-3">
        <Button size="lg" asChild>
          <Link href="/signup">Get started</Link>
        </Button>
        <Button size="lg" variant="outline" asChild>
          <Link href="/jobs">Browse jobs</Link>
        </Button>
      </div>
    </main>
  );
}
