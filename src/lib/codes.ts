import { prisma } from "@/lib/prisma";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomCode(): string {
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return `KBR-${code}`;
}

export async function generateUniqueUserCode(): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt++) {
    const code = randomCode();
    const existing = await prisma.user.findUnique({ where: { code } });
    if (!existing) return code;
  }
  throw new Error("Kod generatsiya qilib bo'lmadi, qaytadan urinib ko'ring.");
}
