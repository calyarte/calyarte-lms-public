"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BookOpen, Pencil, Trash2, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useTransition } from "react";
import { toast } from "sonner";
import { deleteCourse } from "../actions";

type CourseCardProps = {
  course: {
    id: string;
    title: string;
    fileKey: string;
    status: string;
    category: string;
    level: string;
    _count: { enrollments: number; chapters: number };
  };
};

const statusColors: Record<string, string> = {
  Published: "bg-green-100 text-green-800",
  Draft: "bg-yellow-100 text-yellow-800",
  Archived: "bg-gray-100 text-gray-800",
};

export function CourseCard({ course }: CourseCardProps) {
  const [pending, startTransition] = useTransition();

  function handleDelete() {
    if (!confirm("Supprimer cette formation ?")) return;
    startTransition(async () => {
      const result = await deleteCourse(course.id);
      if (result.status === "error") toast.error(result.message);
      else toast.success(result.message);
    });
  }

  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="relative h-40 w-full bg-muted">
        {course.fileKey ? (
          <Image
            src={course.fileKey}
            alt={course.title}
            fill
            className="object-cover"
            unoptimized
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
            Pas de miniature
          </div>
        )}
      </div>

      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base line-clamp-2">{course.title}</CardTitle>
          <span
            className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[course.status] ?? ""}`}
          >
            {course.status}
          </span>
        </div>
        <div className="flex gap-2 flex-wrap mt-1">
          <Badge variant="outline">{course.category}</Badge>
          <Badge variant="outline">{course.level}</Badge>
        </div>
      </CardHeader>

      <CardContent className="text-sm text-muted-foreground flex gap-4 pb-2">
        <span className="flex items-center gap-1">
          <BookOpen size={14} />
          {course._count.chapters} chapitre(s)
        </span>
        <span className="flex items-center gap-1">
          <Users size={14} />
          {course._count.enrollments} inscrit(s)
        </span>
      </CardContent>

      <CardFooter className="flex gap-2 mt-auto">
        <Link
          href={`/dashboard/courses/${course.id}`}
          className="flex-1"
        >
          <Button variant="outline" className="w-full" size="sm">
            <Pencil size={14} className="mr-1" />
            Gérer
          </Button>
        </Link>
        <Button
          variant="destructive"
          size="sm"
          onClick={handleDelete}
          disabled={pending}
        >
          <Trash2 size={14} />
        </Button>
      </CardFooter>
    </Card>
  );
}
