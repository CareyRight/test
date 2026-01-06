import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Seed requirements:
 * - Insert 30+ Russian motivational phrases
 * - Create one default Team ("Default Team", maxMembers 10)
 * - Create one ADMIN user linked to that team
 *
 * Env vars:
 * - SEED_ADMIN_TELEGRAM_USER_ID (default "000000000")
 * - SEED_ADMIN_NAME (default "Админ")
 */
async function main() {
  const adminTelegramUserId = process.env.SEED_ADMIN_TELEGRAM_USER_ID ?? "000000000";
  const adminName = process.env.SEED_ADMIN_NAME ?? "Админ";

  const motivationalPhrases: string[] = [
    "Сделай маленький шаг сегодня — завтра будет легче.",
    "Не жди идеального момента. Начни с того, что есть.",
    "Прогресс важнее идеальности.",
    "Лучше 10 минут каждый день, чем 2 часа раз в месяц.",
    "Ты ближе, чем вчера.",
    "Стабильность побеждает вдохновение.",
    "Сегодня — это твой шанс укрепить привычку.",
    "Не ускоряйся — продолжай.",
    "Одна отметка — это голос за твою цель.",
    "Сделай минимум — и это уже победа.",
    "Не сравнивай себя с другими. Сравнивай с собой вчера.",
    "Дисциплина — это забота о будущем себе.",
    "Даже 1% в день — это огромная дистанция за год.",
    "Цель не обязана быть большой, чтобы быть важной.",
    "Твой темп — нормальный, главное — не останавливаться.",
    "Сила в повторении.",
    "Сегодняшний труд — завтрашняя свобода.",
    "Сначала отметка — потом мотивация.",
    "Если трудно — упростись, но не бросай.",
    "Сделай это для себя. Ты этого достоин.",
    "Пусть будет не идеально, но регулярно.",
    "Результат — это сумма маленьких решений.",
    "Один день может многое изменить. Начни сегодня.",
    "Ничего страшного, если сбился. Страшно — не вернуться.",
    "Ты строишь систему, а не настроение.",
    "План на сегодня: один понятный шаг.",
    "Сделай минимум, чтобы сохранить цепочку.",
    "Маленькие победы создают большую уверенность.",
    "Ты не обязан всё успеть — но можешь сделать чуть больше, чем вчера.",
    "Постоянство — это суперсила.",
    "Сначала действие, потом вдохновение.",
    "Каждый день — новый шанс вернуться в ритм.",
    "Важно не сколько раз упал, а сколько раз поднялся.",
    "Твои цели растут вместе с твоими привычками.",
    "Сегодня ты тренируешь характер.",
    "Один шаг — и ты уже в движении.",
  ];

  // 1) Create or get Default Team
  const team = await prisma.team.upsert({
    where: { name: "Default Team" },
    update: {},
    create: {
      name: "Default Team",
      maxMembers: 10,
      createdByUserId: null,
    },
  });

  // 2) Create or get ADMIN user
  const adminUser = await prisma.user.upsert({
    where: { telegramUserId: adminTelegramUserId },
    update: {
      displayName: adminName,
      role: Role.ADMIN,
      teamId: team.id,
      isActive: true,
    },
    create: {
      telegramUserId: adminTelegramUserId,
      displayName: adminName,
      role: Role.ADMIN,
      teamId: team.id,
      isActive: true,
    },
  });

  // 3) Update team.createdByUserId to admin user (optional)
  if (!team.createdByUserId) {
    await prisma.team.update({
      where: { id: team.id },
      data: { createdByUserId: adminUser.id },
    });
  }

  // 4) Seed motivations (avoid duplicates by text)
  // Prisma doesn't support "upsert many" by non-unique field, so do a simple insert-if-not-exists loop.
  for (const text of motivationalPhrases) {
    const existing = await prisma.motivation.findFirst({ where: { text } });
    if (!existing) {
      await prisma.motivation.create({ data: { text, isActive: true } });
    }
  }

  console.log("✅ Seed completed");
  console.log("Team:", team.name, team.id);
  console.log("Admin:", adminUser.displayName, adminUser.telegramUserId);
  console.log("Motivations:", motivationalPhrases.length);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

