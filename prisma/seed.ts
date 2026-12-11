import { PrismaClient, Prisma, Role, Permissions } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

const userData: Prisma.UserCreateInput[] = [
  {
    email: "admin@saloonleo.lk",
    firstName : "Admin",
    lastName : "admin",
    password : "$2b$12$wEej5MbjYS2TPoXKWKzuh.4iz25oW07/kWPMYagvLa3xTrGHrnT62",
    role : Role.ADMIN,
    permissions : [Permissions.ALL]
  }
];

export async function main() {
  for (const u of userData) {
    await prisma.user.create({ data: u });
  }
}

main();