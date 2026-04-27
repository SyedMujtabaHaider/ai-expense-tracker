import "dotenv/config";

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

type DefaultCategory = {
  name: string;
  icon: string;
};

const DEFAULT_CATEGORIES: DefaultCategory[] = [
  { name: "Food", icon: "🍔" },
  { name: "Rent", icon: "🏠" },
  { name: "Transport", icon: "🚗" },
  { name: "Utilities", icon: "💡" },
  { name: "Shopping", icon: "🛍️" },
  { name: "Health", icon: "🩺" },
  { name: "Entertainment", icon: "🎬" },
  { name: "Education", icon: "📚" },
  { name: "Travel", icon: "✈️" },
  { name: "Other", icon: "📌" },
];

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString || connectionString.trim().length === 0) {
    throw new Error("DATABASE_URL is required to run seeds.");
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
    log: ["error", "warn"],
  });
  try {
    for (const cat of DEFAULT_CATEGORIES) {
      const existing = await prisma.category.findFirst({
        where: { isDefault: true, userId: null, name: cat.name },
        select: { id: true },
      });
      if (existing) {
        continue;
      }
      await prisma.category.create({
        data: { name: cat.name, icon: cat.icon, isDefault: true, userId: null },
      });
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err: unknown) => {
  console.error(err);
  process.exitCode = 1;
});

