import { PrismaClient } from "../lib/generated/prisma";
import { hashAdminPassword } from "../lib/admin-auth";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // ─── Admin (AdminUser table — custom auth) ────────────────────────────────
  const adminEmail = "admin@lms.dev";
  const adminPlainPassword = "Admin1234!";

  const hashedAdminPassword = await hashAdminPassword(adminPlainPassword);

  const admin = await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash: hashedAdminPassword,
      name: "Administrateur",
    },
  });

  // ─── Admin User record (for course ownership) ─────────────────────────────
  // Courses reference the User table via userId — we keep a User record for the admin
  const adminUserId = "admin-seed-001";
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      id: adminUserId,
      name: "Administrateur",
      email: adminEmail,
      emailVerified: true,
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });

  // ─── Regular user ─────────────────────────────────────────────────────────
  const userId = "user-seed-001";
  const userEmail = "user@lms.dev";

  await prisma.user.upsert({
    where: { email: userEmail },
    update: {},
    create: {
      id: userId,
      name: "Utilisateur Test",
      email: userEmail,
      emailVerified: true,
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });

  // ─── Demo course ──────────────────────────────────────────────────────────
  const course = await prisma.course.upsert({
    where: { slug: "introduction-au-devops" },
    update: {},
    create: {
      title: "Introduction au DevOps",
      smallDescription: "Apprenez les fondamentaux du DevOps : CI/CD, Docker, et déploiement.",
      description:
        "Ce cours couvre les bases du DevOps moderne. Vous apprendrez à conteneuriser des applications avec Docker, à mettre en place des pipelines CI/CD, et à déployer sur le cloud.",
      fileKey: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800",
      price: 0,
      duration: 6,
      level: "Beginner",
      category: "Development",
      slug: "introduction-au-devops",
      status: "Published",
      userId: adminUserId,
    },
  });

  // Chapitre 1
  const chapter1 = await prisma.chapter.upsert({
    where: { id: "chapter-seed-001" },
    update: {},
    create: {
      id: "chapter-seed-001",
      title: "Les bases de Docker",
      order: 0,
      courseId: course.id,
    },
  });

  // Leçons du chapitre 1
  for (const [index, lesson] of [
    { title: "Qu'est-ce que Docker ?", type: "Text" as const, content: "Docker est une plateforme de conteneurisation..." },
    { title: "Installer Docker", type: "Text" as const, content: "Pour installer Docker sur votre machine..." },
    { title: "Premiers conteneurs", type: "Video" as const, videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
  ].entries()) {
    await prisma.lesson.upsert({
      where: { id: `lesson-seed-ch1-${index}` },
      update: {},
      create: {
        id: `lesson-seed-ch1-${index}`,
        title: lesson.title,
        type: lesson.type,
        content: "content" in lesson ? lesson.content : null,
        videoUrl: "videoUrl" in lesson ? lesson.videoUrl : null,
        order: index,
        chapterId: chapter1.id,
      },
    });
  }

  // Chapitre 2
  const chapter2 = await prisma.chapter.upsert({
    where: { id: "chapter-seed-002" },
    update: {},
    create: {
      id: "chapter-seed-002",
      title: "CI/CD avec GitHub Actions",
      order: 1,
      courseId: course.id,
    },
  });

  await prisma.lesson.upsert({
    where: { id: "lesson-seed-ch2-0" },
    update: {},
    create: {
      id: "lesson-seed-ch2-0",
      title: "Introduction aux pipelines CI/CD",
      type: "Text",
      content: "Un pipeline CI/CD automatise le processus de build, test et déploiement...",
      order: 0,
      chapterId: chapter2.id,
    },
  });

  // Inscription du user au cours
  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId, courseId: course.id } },
    update: {},
    create: {
      userId,
      courseId: course.id,
    },
  });

  // Progression : user a complété la 1ère leçon
  await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId: "lesson-seed-ch1-0" } },
    update: {},
    create: {
      userId,
      lessonId: "lesson-seed-ch1-0",
      completed: true,
      completedAt: new Date(),
    },
  });

  // ─── Ressources gratuites ─────────────────────────────────────────────────
  const resources = [
    { title: "The Linux Command Line", description: "Livre gratuit complet sur la ligne de commande Linux", url: "https://linuxcommand.org/tlcl.php", type: "Book", domain: "Development" },
    { title: "JavaScript.info", description: "Le tutoriel JavaScript moderne le plus complet", url: "https://javascript.info", type: "Article", domain: "Development" },
    { title: "Harvard CS50 – Introduction to Computer Science", description: "Cours d'introduction à l'informatique par Harvard, disponible gratuitement", url: "https://cs50.harvard.edu/x/", type: "Video", domain: "Development" },
    { title: "Fireship – 100 Seconds of Code", description: "Playlist YouTube d'explication rapide de concepts tech", url: "https://www.youtube.com/@Fireship", type: "Video", domain: "Development" },
    { title: "The Lean Startup – Résumé", description: "Résumé du livre fondateur sur les startups modernes", url: "https://leanstartup.co/", type: "Article", domain: "Business" },
    { title: "Y Combinator Startup School", description: "Cours vidéo gratuit sur la création d'entreprise", url: "https://www.startupschool.org/", type: "Video", domain: "Business" },
    { title: "How Great Leaders Inspire Action – Simon Sinek", description: "TED Talk fondamental sur le leadership et le Golden Circle", url: "https://www.ted.com/talks/simon_sinek_how_great_leaders_inspire_action", type: "Video", domain: "Leadership" },
    { title: "Leaders Eat Last (résumé audio)", description: "Résumé audio du livre de Simon Sinek sur le leadership servant", url: "https://www.blinkist.com/en/books/leaders-eat-last-en", type: "Audio", domain: "Leadership" },
    { title: "Google Analytics Academy", description: "Formations gratuites certifiantes sur l'analyse web et marketing", url: "https://analytics.google.com/analytics/academy/", type: "Video", domain: "Marketing" },
    { title: "Hubspot Marketing Blog", description: "Articles et guides pratiques sur le marketing digital", url: "https://blog.hubspot.com/marketing", type: "Article", domain: "Marketing" },
    { title: "Kaggle – Free Machine Learning Courses", description: "Cours pratiques gratuits sur Python, ML, Deep Learning", url: "https://www.kaggle.com/learn", type: "Video", domain: "Data & IA" },
    { title: "fast.ai – Practical Deep Learning", description: "Formation top-down sur le deep learning, entièrement gratuite", url: "https://www.fast.ai/", type: "Video", domain: "Data & IA" },
  ];

  for (const r of resources) {
    await prisma.resource.upsert({
      where: { id: `resource-seed-${resources.indexOf(r)}` },
      update: {},
      create: {
        id: `resource-seed-${resources.indexOf(r)}`,
        ...r,
        type: r.type as "Video" | "Audio" | "Article" | "Book" | "Text" | "Other",
      },
    });
  }

  console.log("✅ Seed terminé !");
  console.log("");
  console.log("─── Comptes créés ───────────────────────────────────────");
  console.log(`👑 Admin   : ${adminEmail}  /  ${adminPlainPassword}  → tab Admin`);
  console.log(`👤 User    : ${userEmail}   /  connexion OTP ou GitHub`);
  console.log("─────────────────────────────────────────────────────────");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
