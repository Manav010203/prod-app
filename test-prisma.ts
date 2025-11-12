import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany();
  console.log("Connected with Database")
  console.log(users);
}

main().finally(() => prisma.$disconnect());
