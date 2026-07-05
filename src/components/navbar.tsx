import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { KiberonBadge } from "@/components/kiberon-badge";
import { LogoutButton } from "@/components/logout-button";
import { SpinWheelButton } from "@/components/spin-wheel-button";
import { msUntilNextSpin } from "@/lib/spin";

export async function Navbar() {
  const session = await auth();

  const user = session?.user
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { name: true, balance: true, lastSpinAt: true },
      })
    : null;

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-fuchsia-500 text-base">
            ⚡
          </span>
          <span className="text-lg">Kiberone Market</span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          <Button asChild variant="ghost" size="sm">
            <Link href="/">Bozor</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/reyting">Reyting</Link>
          </Button>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <KiberonBadge amount={user.balance} />
              <Button asChild variant="secondary" size="sm">
                <Link href="/profil">{user.name.split(" ")[0]}</Link>
              </Button>
              <LogoutButton />
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Kirish</Link>
              </Button>
              <Button
                asChild
                size="sm"
                className="bg-gradient-to-r from-primary to-fuchsia-500 text-primary-foreground hover:opacity-90"
              >
                <Link href="/register">Ro&apos;yxatdan o&apos;tish</Link>
              </Button>
            </>
          )}
          <SpinWheelButton
            isAuthenticated={Boolean(user)}
            initialWaitMs={msUntilNextSpin(user?.lastSpinAt ?? null)}
          />
        </div>
      </div>
    </header>
  );
}
