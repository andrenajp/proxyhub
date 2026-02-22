import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function test() {
  const user = await prisma.user.findUnique({
    where: { email: "user@test.local" }
  });

  console.log("User found:", user ? "yes" : "no");

  if (user && user.passwordHash) {
    console.log("Password hash (first 30 chars):", user.passwordHash.slice(0, 30));

    const match = await bcrypt.compare("user123", user.passwordHash);
    console.log("Password 'user123' matches:", match);
  }

  await prisma.$disconnect();
}

test().catch(console.error);
