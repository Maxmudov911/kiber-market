"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { SPIN_SEGMENTS, msUntilNextSpin, pickSpinSegmentIndex } from "@/lib/spin";

export type SpinState =
  | { error: string; waitMs?: number }
  | { success: true; segmentIndex: number; reward: number }
  | undefined;

export async function spinAction(
  _prevState: SpinState,
  _formData: FormData,
): Promise<SpinState> {
  const session = await auth();
  if (!session?.user) {
    return { error: "Baraban aylantirish uchun avval tizimga kiring." };
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) {
    return { error: "Foydalanuvchi topilmadi." };
  }

  const waitMs = msUntilNextSpin(user.lastSpinAt);
  if (waitMs > 0) {
    return { error: "Baraban 24 soatda faqat 1 marta aylanadi.", waitMs };
  }

  const segmentIndex = pickSpinSegmentIndex();
  const reward = SPIN_SEGMENTS[segmentIndex].value;

  await prisma.user.update({
    where: { id: user.id },
    data: {
      balance: { increment: reward },
      lastSpinAt: new Date(),
    },
  });

  revalidatePath("/");
  revalidatePath("/profil");
  revalidatePath("/reyting");

  return { success: true, segmentIndex, reward };
}
