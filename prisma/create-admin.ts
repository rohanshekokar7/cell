import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_EMAIL || process.argv[2] || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || process.argv[3] || "";
  const name = process.env.ADMIN_NAME || process.argv[4] || "GES Super Admin";

  if (!email || !password || password.length < 8) {
    console.error(
      "Usage: ADMIN_EMAIL=... ADMIN_PASSWORD=... ADMIN_NAME=... npx tsx prisma/create-admin.ts\n" +
        "Or: npx tsx prisma/create-admin.ts <email> <password(min 8 chars)> [name]"
    );
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name,
      passwordHash,
      role: Role.SUPER_ADMIN,
      emailVerified: new Date(),
      failedLoginAttempts: 0,
      lockedUntil: null,
    },
    create: {
      name,
      email,
      passwordHash,
      role: Role.SUPER_ADMIN,
      emailVerified: new Date(),
    },
  });

  console.log(`Super Admin ready: ${user.email} (${user.id})`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
