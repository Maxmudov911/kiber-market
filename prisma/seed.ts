import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

const products = [
  {
    name: "Kiber sumka",
    description: "Noutbukingiz uchun mustahkam va zamonaviy IT-sumka.",
    price: 180,
    category: "Aksessuar",
    emoji: "🎒",
  },
  {
    name: "Wireless mishka",
    description: "Tez va sezgir simsiz kompyuter sichqonchasi.",
    price: 130,
    category: "Periferiya",
    emoji: "🖱️",
  },
  {
    name: "USB flesh-karta 64GB",
    description: "Ma'lumotlaringizni tashish uchun tezkor flешka.",
    price: 90,
    category: "Xotira",
    emoji: "💾",
  },
  {
    name: "Mexanik klaviatura",
    description: "Dasturchilar uchun qulay mexanik klaviatura.",
    price: 260,
    category: "Periferiya",
    emoji: "⌨️",
  },
  {
    name: "Simsiz quloqchin",
    description: "Shovqinni bostiruvchi zamonaviy quloqchinlar.",
    price: 300,
    category: "Audio",
    emoji: "🎧",
  },
  {
    name: "Power bank 10000mAh",
    description: "Har doim quvvat zaxirasi hamyoningizda bo'lsin.",
    price: 170,
    category: "Aksessuar",
    emoji: "🔋",
  },
  {
    name: "Web-kamera Full HD",
    description: "Onlayn darslar va suhbatlar uchun aniq tasvir.",
    price: 220,
    category: "Periferiya",
    emoji: "📷",
  },
  {
    name: "Kiber futbolka",
    description: "Rasmiy Kiberone Market brendli premium futbolka.",
    price: 140,
    category: "Kiyim",
    emoji: "👕",
  },
  {
    name: "Noutbuk stend",
    description: "Ergonomik alyuminiy noutbuk ko'tarma stendi.",
    price: 160,
    category: "Aksessuar",
    emoji: "💻",
  },
  {
    name: "1 oylik onlayn kurs",
    description: "IT sohasidagi kursga bepul obuna (1 oy).",
    price: 450,
    category: "Ta'lim",
    emoji: "🎓",
  },
  {
    name: "USB-C hub (7 portli)",
    description: "HDMI, USB va kartа o'quvchini bitta portga jamlaydi.",
    price: 150,
    category: "Aksessuar",
    emoji: "🔌",
  },
  {
    name: "Simsiz zaryadlovchi",
    description: "Telefoningizni kabelsiz tezkor quvvatlang.",
    price: 120,
    category: "Aksessuar",
    emoji: "⚡",
  },
  {
    name: "Monitor uchun yorug'lik paneli",
    description: "Ko'zni charchatmaydigan ish stoli yoritgichi.",
    price: 190,
    category: "Aksessuar",
    emoji: "💡",
  },
  {
    name: "RGB sichqoncha pad",
    description: "Gamer va dasturchilar uchun keng RGB sichqoncha kilimchasi.",
    price: 70,
    category: "Aksessuar",
    emoji: "🎮",
  },
  {
    name: "Tashqi SSD disk 1TB",
    description: "Tezkor va ixcham tashqi ma'lumotlar ombori.",
    price: 420,
    category: "Xotira",
    emoji: "💽",
  },
  {
    name: "Video konferensiya mikrofoni",
    description: "Onlayn uchrashuvlar uchun aniq va toza ovoz.",
    price: 230,
    category: "Audio",
    emoji: "🎙️",
  },
  {
    name: "Grafik planshet",
    description: "Dizaynerlar va rassomlar uchun raqamli chizish plansheti.",
    price: 380,
    category: "Dizayn",
    emoji: "✏️",
  },
  {
    name: "Blue-light ko'zoynak",
    description: "Ekrandan charchagan ko'zlaringizni himoya qiladi.",
    price: 95,
    category: "Aksessuar",
    emoji: "🕶️",
  },
];

const demoUsers = [
  { name: "Sardor Aliyev", email: "sardor@demo.kiber", balance: 2450 },
  { name: "Madina Yusupova", email: "madina@demo.kiber", balance: 1980 },
  { name: "Jasur Rahimov", email: "jasur@demo.kiber", balance: 1620 },
  { name: "Dilnoza Karimova", email: "dilnoza@demo.kiber", balance: 1340 },
  { name: "Otabek Nazarov", email: "otabek@demo.kiber", balance: 980 },
  { name: "Zarina Tosheva", email: "zarina@demo.kiber", balance: 610 },
];

function randomCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) {
    s += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `KBR-${s}`;
}

async function main() {
  for (const product of products) {
    const existing = await prisma.product.findFirst({
      where: { name: product.name },
    });
    if (existing) {
      await prisma.product.update({ where: { id: existing.id }, data: product });
    } else {
      await prisma.product.create({ data: product });
    }
  }

  const passwordHash = await bcrypt.hash("kiberon123", 10);
  for (const demo of demoUsers) {
    const existing = await prisma.user.findUnique({
      where: { email: demo.email },
    });
    if (!existing) {
      await prisma.user.create({
        data: {
          name: demo.name,
          email: demo.email,
          passwordHash,
          code: randomCode(),
          balance: demo.balance,
        },
      });
    }
  }

  console.log("Seed tugadi: mahsulotlar va demo foydalanuvchilar qo'shildi.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
