"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { buyProductAction, type BuyState } from "@/app/actions/market";

export function BuyButton({
  productId,
  canAfford,
}: {
  productId: string;
  canAfford: boolean;
}) {
  const boundAction = buyProductAction.bind(null, productId);
  const [state, formAction, isPending] = useActionState<BuyState, FormData>(
    boundAction,
    undefined,
  );

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.success) toast.success("Xarid muvaffaqiyatli amalga oshirildi! 🎉");
  }, [state]);

  return (
    <form action={formAction}>
      <Button
        type="submit"
        disabled={isPending || !canAfford}
        className="w-full bg-gradient-to-r from-primary to-fuchsia-500 text-primary-foreground hover:opacity-90 disabled:opacity-40"
      >
        {isPending ? "Yuborilmoqda..." : canAfford ? "Sotib olish" : "Kiberon yetarli emas"}
      </Button>
    </form>
  );
}
