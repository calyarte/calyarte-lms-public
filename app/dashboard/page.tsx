import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { BookOpen, GraduationCap, TrendingUp, Users } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { EnrollmentChart } from "./_components/EnrollmentChart";
import { DashboardTabs, type CourseRow, type EnrollmentRow, type ProgressRow } from "./_components/DashboardTabs";

const MONTHS_FR = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"];

function formatDate(d: Date) {
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export default async function DashboardPage() {
  const session = await getAdminSession();
  if (!session) redirect("/login");

  // ─── Stats ──────────────────────────────────────────────────────────────────
  const [totalCourses, publishedCourses, totalEnrollments, totalUsers] =
    await Promise.all([
      prisma.course.count(),
      prisma.course.count({ where: { status: "Published" } }),
      prisma.enrollment.count(),
      prisma.user.count(),
    ]);

  // ─── Chart: inscriptions par mois (6 derniers mois) ──────────────────────
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const recentEnrollments = await prisma.enrollment.findMany({
    where: { createdAt: { gte: sixMonthsAgo } },
    select: { createdAt: true },
  });

  const monthMap: Record<string, number> = {};
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    monthMap[key] = 0;
  }
  for (const e of recentEnrollments) {
    const key = `${e.createdAt.getFullYear()}-${e.createdAt.getMonth()}`;
    if (key in monthMap) monthMap[key]++;
  }
  const chartData = Object.entries(monthMap).map(([key, count]) => {
    const [year, month] = key.split("-").map(Number);
    return { month: `${MONTHS_FR[month]} ${year}`, inscriptions: count };
  });

  // ─── Tab 1: courses ──────────────────────────────────────────────────────
  const coursesRaw = await prisma.course.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { enrollments: true, chapters: true } },
    },
  });

  const coursesData: CourseRow[] = coursesRaw.map((c) => ({
    id: c.id,
    title: c.title,
    category: c.category,
    level: c.level,
    status: c.status,
    price: c.price,
    duration: c.duration,
    createdAt: formatDate(c.createdAt),
    enrollments: c._count.enrollments,
    chapters: c._count.chapters,
  }));

  // ─── Tab 2: enrollments ───────────────────────────────────────────────────
  const enrollmentsRaw = await prisma.enrollment.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, email: true } },
      course: { select: { title: true } },
    },
  });

  const enrollmentsData: EnrollmentRow[] = enrollmentsRaw.map((e) => ({
    id: e.id,
    userName: e.user.name,
    userEmail: e.user.email,
    courseTitle: e.course.title,
    enrolledAt: formatDate(e.createdAt),
  }));

  // ─── Tab 3: progress per enrollment ──────────────────────────────────────
  const enrollmentsWithProgress = await prisma.enrollment.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, name: true, email: true } },
      course: {
        select: {
          title: true,
          chapters: {
            select: { _count: { select: { lessons: true } } },
          },
        },
      },
    },
  });

  const allCompleted = await prisma.lessonProgress.findMany({
    where: { completed: true },
    select: {
      userId: true,
      lesson: { select: { chapter: { select: { courseId: true } } } },
    },
  });

  // Build map: `${userId}-${courseId}` → count
  const completedMap: Record<string, number> = {};
  for (const p of allCompleted) {
    const key = `${p.userId}-${p.lesson.chapter.courseId}`;
    completedMap[key] = (completedMap[key] ?? 0) + 1;
  }

  const progressData: ProgressRow[] = enrollmentsWithProgress.map((e) => {
    const totalLessons = e.course.chapters.reduce(
      (sum, ch) => sum + ch._count.lessons,
      0
    );
    const completedLessons = completedMap[`${e.user.id}-${e.courseId}`] ?? 0;
    return {
      userId: e.user.id,
      userName: e.user.name,
      userEmail: e.user.email,
      courseTitle: e.course.title,
      completed: completedLessons,
      total: totalLessons,
      enrolledAt: formatDate(e.createdAt),
    };
  });

  const stats = [
    {
      label: "Formations créées",
      value: totalCourses,
      sub: `${publishedCourses} publiée(s)`,
      icon: BookOpen,
      color: "text-blue-500",
    },
    {
      label: "Inscriptions totales",
      value: totalEnrollments,
      sub: "Tous cours confondus",
      icon: TrendingUp,
      color: "text-green-500",
    },
    {
      label: "Utilisateurs",
      value: totalUsers,
      sub: "Inscrits sur la plateforme",
      icon: Users,
      color: "text-purple-500",
    },
    {
      label: "Formations publiées",
      value: publishedCourses,
      sub: `sur ${totalCourses} au total`,
      icon: GraduationCap,
      color: "text-orange-500",
    },
  ];

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Tableau de bord</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Bienvenue,{" "}
            {session.admin.name && session.admin.name.length > 0
              ? session.admin.name
              : session.admin.email.split("@")[0]}
          </p>
        </div>
        <Link href="/dashboard/courses/create" className={buttonVariants()}>
          Nouvelle formation
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardDescription>{stat.label}</CardDescription>
              <stat.icon size={18} className={stat.color} />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold tabular-nums">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chart */}
      <EnrollmentChart data={chartData} />

      {/* Tabs */}
      <DashboardTabs
        courses={coursesData}
        enrollments={enrollmentsData}
        progress={progressData}
      />
    </>
  );
}
