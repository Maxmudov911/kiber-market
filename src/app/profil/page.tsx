import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { KiberonBadge } from "@/components/kiberon-badge";
import { CopyField } from "@/components/copy-field";

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      purchases: {
        include: { product: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!user) {
    redirect("/login");
  }

  const higherRanked = await prisma.user.count({
    where: { balance: { gt: user.balance } },
  });
  const rank = higherRanked + 1;

  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <div className="grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
        <Avatar className="h-20 w-20">
          <AvatarFallback className="bg-gradient-to-br from-primary/30 to-fuchsia-500/30 text-2xl">
            {initials(user.name)}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-2xl font-bold">{user.name}</h1>
          <p className="text-muted-foreground">{user.email}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Balans
            </CardTitle>
          </CardHeader>
          <CardContent>
            <KiberonBadge amount={user.balance} size="lg" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Reytingdagi o&apos;rin
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">#{rank}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Shaxsiy kodingiz</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <CopyField value={user.code} />
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Xaridlar tarixi</CardTitle>
        </CardHeader>
        <CardContent>
          {user.purchases.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Hozircha xaridlar yo&apos;q. Bozorga o&apos;ting va kiberoningizga
              mahsulot tanlang!
            </p>
          ) : (
            <ul className="divide-y divide-border/60">
              {user.purchases.map((purchase) => (
                <li key={purchase.id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{purchase.product.emoji}</span>
                    <div>
                      <p className="font-medium">{purchase.product.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(purchase.createdAt).toLocaleDateString("uz-UZ")}
                      </p>
                    </div>
                  </div>
                  <KiberonBadge amount={purchase.price} size="sm" />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
      <Separator className="mt-8" />
    </div>
  );
}
