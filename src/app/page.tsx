import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";

export default async function Home() {
  const session = await auth();

  const [products, user] = await Promise.all([
    prisma.product.findMany({ orderBy: { price: "asc" } }),
    session?.user
      ? prisma.user.findUnique({
          where: { id: session.user.id },
          select: { balance: true },
        })
      : null,
  ]);

  const isAuthenticated = Boolean(session?.user);
  const balance = user?.balance ?? 0;

  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_-10%,color-mix(in_oklch,var(--primary)_25%,transparent),transparent_60%)]" />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-6 px-6 py-20 text-center">
          <span className="rounded-full border border-border/60 bg-secondary/60 px-4 py-1 text-xs font-medium text-muted-foreground">
            IT sohasidagi eng zamonaviy mukofotlar bozori
          </span>
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
            Kiberoningizni{" "}
            <span className="bg-gradient-to-r from-primary to-fuchsia-500 bg-clip-text text-transparent">
              real narsalarga
            </span>{" "}
            aylantiring
          </h1>
          <p className="max-w-xl text-muted-foreground">
            Sumka, mishka, fleshka va IT sohasida kerak bo&apos;ladigan boshqa
            mahsulotlarni to&apos;plagan kiberoningizga sotib oling.
          </p>
          {!isAuthenticated && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-primary to-fuchsia-500 text-primary-foreground hover:opacity-90"
              >
                <Link href="/register">Ro&apos;yxatdan o&apos;tish — 50 🪙 sovg&apos;a</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/reyting">Reytingni ko&apos;rish</Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl flex-1 px-6 py-14">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Bozor</h2>
            <p className="text-sm text-muted-foreground">
              {products.length} ta mahsulot mavjud
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isAuthenticated={isAuthenticated}
              balance={balance}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
