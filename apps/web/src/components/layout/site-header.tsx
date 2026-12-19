import Link from "next/link";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="border-b border-black bg-neutral-950 text-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link className="text-lg font-semibold tracking-tight" href="/">Mercatus</Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link className="text-neutral-300 transition-colors hover:text-white" href="/jobs">Explore jobs</Link>
          <Button asChild size="sm"><Link href="/signup">Get started</Link></Button>
        </nav>
      </div>
    </header>
  );
}
