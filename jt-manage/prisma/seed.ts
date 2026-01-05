import { PrismaClient, Role, PeriodType } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin12345", 10);
  const group = await prisma.group.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: "Default Group",
      maxMembers: 10,
    },
  });

  const admin = await prisma.user.upsert({
    where: { login: "admin" },
    update: {},
    create: {
      name: "Admin User",
      login: "admin",
      passwordHash,
      role: Role.ADMIN,
      groupId: group.id,
    },
  });

  const user1 = await prisma.user.create({
    data: {
      name: "Alice",
      login: "alice",
      passwordHash: await bcrypt.hash("password1", 10),
      role: Role.MEMBER,
      groupId: group.id,
    },
  });

  const user2 = await prisma.user.create({
    data: {
      name: "Bob",
      login: "bob",
      passwordHash: await bcrypt.hash("password2", 10),
      role: Role.MEMBER,
      groupId: group.id,
    },
  });

  const goal1 = await prisma.goal.create({
    data: {
      userId: user1.id,
      title: "Чтение книг",
      description: "Читать 10 страниц в день",
      periodType: PeriodType.WEEK,
      startDate: new Date(),
      unit: "pages",
      targetValue: 10,
      scheduleJson: { days: [1, 2, 3, 4, 5, 6, 0] },
      active: true,
    },
  });

  const goal2 = await prisma.goal.create({
    data: {
      userId: user2.id,
      title: "Пробежка",
      description: "Бегать по 3 км",
      periodType: PeriodType.MONTH,
      startDate: new Date(),
      unit: "km",
      targetValue: 3,
      scheduleJson: { days: [1, 3, 5] },
      active: true,
    },
  });

  const today = new Date();
  await prisma.checkin.createMany({
    data: [
      { goalId: goal1.id, date: today, value: 12 },
      { goalId: goal2.id, date: today, value: 2 },
    ],
    skipDuplicates: true,
  });

  const quotes = Array.from({ length: 30 }).map((_, idx) => ({ text: `Мотивационная цитата #${idx + 1}` }));
  await prisma.quote.createMany({ data: quotes, skipDuplicates: true });

  console.log("Seeded database with sample data", { admin: admin.login });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
