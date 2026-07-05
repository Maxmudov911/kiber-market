"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export type BuyState = { error?: string; success?: boolean } | undefined;

export async function buyProductAction(
  productId: string,
  _prevState: BuyState,
  _formData: FormData,
): Promise<BuyState> {
  const session = await auth();
  if (!session?.user) {
    return { error: "Sotib olish uchun avval tizimga kiring." };
  }

  const [product, user] = await Promise.all([
    prisma.product.findUnique({ where: { id: productId } }),
    prisma.user.findUnique({ where: { id: session.user.id } }),
  ]);

  if (!product) return { error: "Mahsulot topilmadi." };
  if (!user) return { error: "Foydalanuvchi topilmadi." };

  if (user.balance < product.price) {
    return {
      error: `Kiberon yetarli emas. Kerak: ${product.price}, mavjud: ${user.balance}.`,
    };
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { balance: { decrement: product.price } },
    }),
    prisma.purchase.create({
      data: { userId: user.id, productId: product.id, price: product.price },
    }),
  ]);

  revalidatePath("/");
  revalidatePath("/profil");
  revalidatePath("/reyting");

  return { success: true };
}
