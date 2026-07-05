import Link from "next/link";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { KiberonBadge } from "@/components/kiberon-badge";
import { BuyButton } from "@/components/buy-button";

export function ProductCard({
  product,
  isAuthenticated,
  balance,
}: {
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    emoji: string;
  };
  isAuthenticated: boolean;
  balance: number;
}) {
  const canAfford = isAuthenticated && balance >= product.price;

  return (
    <Card className="group flex flex-col overflow-hidden border-border/60 bg-card/60 transition-colors hover:border-primary/50">
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-fuchsia-500/20 text-3xl">
          {product.emoji}
        </div>
        <Badge variant="secondary">{product.category}</Badge>
      </CardHeader>
      <CardContent className="flex-1 space-y-2">
        <h3 className="text-lg font-semibold leading-tight">{product.name}</h3>
        <p className="text-sm text-muted-foreground">{product.description}</p>
      </CardContent>
      <CardFooter className="flex flex-col items-stretch gap-3">
        <KiberonBadge amount={product.price} size="md" />
        {isAuthenticated ? (
          <BuyButton productId={product.id} canAfford={canAfford} />
        ) : (
          <Button asChild variant="outline" className="w-full">
            <Link href="/login">Sotib olish uchun kiring</Link>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
