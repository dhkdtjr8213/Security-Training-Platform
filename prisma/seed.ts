import bcrypt from "bcryptjs";
import { db } from "../src/lib/db";

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@example.internal";
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!password) {
    throw new Error("SEED_ADMIN_PASSWORD 환경 변수가 필요합니다.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await db.user.upsert({
    where: { email },
    update: { passwordHash },
    create: {
      email,
      name: "Security Admin",
      passwordHash,
      role: "SECURITY_MANAGER"
    }
  });

  await db.emailTemplate.upsert({
    where: { id: "default-security-notice" },
    update: {},
    create: {
      id: "default-security-notice",
      name: "기본 보안 알림",
      subject: "[중요] 보안 확인 요청",
      senderName: "Security Training",
      htmlBody:
        '<p>{{name}}님, 보안 확인이 필요합니다.</p><p><a href="{{linkUrl}}">확인하기</a></p><p><a href="{{attachmentUrl}}">첨부파일 확인</a></p><img src="{{openPixelUrl}}" alt="" width="1" height="1" />',
      textBody:
        "{{name}}님, 보안 확인이 필요합니다.\n확인: {{linkUrl}}\n첨부파일 확인: {{attachmentUrl}}\n신고: {{reportUrl}}"
    }
  });
}

main()
  .then(async () => {
    await db.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await db.$disconnect();
    process.exit(1);
  });
