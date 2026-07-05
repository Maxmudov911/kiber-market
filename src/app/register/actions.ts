"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { prisma } from "@/lib/prisma";
import { signIn } from "@/auth";
import { generateUniqueUserCode } from "@/lib/codes";

const SIGNUP_BONUS = 50;

const schema = z.object({
  name: z.string().trim().min(2, "Ismingizni kiriting").max(50),
  email: z.string().trim().email("Email manzil noto'g'ri"),
  password: z.string().min(6, "Parol kamida 6 belgidan iborat bo'lsin").max(100),
});

export type RegisterState = { error?: string } | undefined;

export async function registerAction(
  _prevState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const parsed = schema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ma'lumotlar noto'g'ri" };
  }

  const { name, password } = parsed.data;
  const email = parsed.data.email.toLowerCase();

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return { error: "Bu email bilan foydalanuvchi allaqachon ro'yxatdan o'tgan" };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const code = await generateUniqueUserCode();

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      code,
      balance: SIGNUP_BONUS,
    },
  });

  try {
    await signIn("credentials", { email, password, redirectTo: "/" });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Ro'yxatdan o'tildi, lekin kirishda xatolik. /login orqali kiring." };
    }
    throw error;
  }
}
