"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BookOpen, Clock, ExternalLink, Search, Users, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Course = {
  id: string;
  title: string;
  smallDescription: string;
  fileKey: string;
  category: string;
  level: string;
  type: string;
  platform: string | null;
  duration: number;
  price: number;
  slug: string;
  enrollments: number;
  chapters: number;
};

const LEVEL_LABELS: Record<string, string> = {
  Beginner: "Débutant",
  Intermediate: "Intermédiaire",
  Advanced: "Avancé",
};

export function CoursesClient({
  courses,
  categories,
}: {
  courses: Course[];
  categories: string[];
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [level, setLevel] = useState("all");

  const hasFilters = search !== "" || category !== "all" || level !== "all";

  const filtered = courses.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch =
      c.title.toLowerCase().includes(q) ||
      c.smallDescription.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q);
    const matchCategory = category === "all" || c.category === category;
    const matchLevel = level === "all" || c.level === level;
    return matchSearch && matchCategory && matchLevel;
  });

  function reset() {
    setSearch("");
    setCategory("all");
    setLevel("all");
  }

  return (
    <div className="flex flex-col gap-6">

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48 max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Rechercher une formation…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Catégorie" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les catégories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={level} onValueChange={setLevel}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Niveau" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les niveaux</SelectItem>
            <SelectItem value="Beginner">Débutant</SelectItem>
            <SelectItem value="Intermediate">Intermédiaire</SelectItem>
            <SelectItem value="Advanced">Avancé</SelectItem>
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={reset} className="gap-1.5 text-muted-foreground">
            <X size={13} />
            Réinitialiser
          </Button>
        )}

        <span className="ml-auto text-sm text-muted-foreground">
          {filtered.length} résultat{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Course list */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center text-muted-foreground">
          <BookOpen size={36} className="mb-3 opacity-30" />
          <p className="font-medium">Aucune formation trouvée</p>
          {hasFilters && (
            <button onClick={reset} className="text-sm underline mt-1 hover:text-foreground">
              Effacer les filtres
            </button>
          )}
        </div>
      ) : (
        <div>
          {filtered.map((course) => (
            <div
              key={course.id}
              className="flex items-center gap-5 py-5 group border-b"
            >
              {/* Thumbnail */}
              <div className="relative h-[72px] w-28 shrink-0 overflow-hidden rounded-lg bg-muted">
                {course.fileKey ? (
                  <Image
                    src={course.fileKey}
                    alt={course.title}
                    fill
                    className="object-cover transition-transform group-hover:scale-105"
                    unoptimized
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    <BookOpen size={22} className="opacity-30" />
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap gap-1.5 mb-1.5">
                  <Badge variant="secondary" className="text-[11px] px-1.5 py-0">
                    {course.category}
                  </Badge>
                  <Badge variant="outline" className="text-[11px] px-1.5 py-0">
                    {LEVEL_LABELS[course.level] ?? course.level}
                  </Badge>
                  {course.type === "External" && (
                    <Badge variant="outline" className="text-[11px] px-1.5 py-0 text-blue-600 border-blue-200">
                      <ExternalLink size={9} className="mr-1" />
                      {course.platform ?? "Externe"}
                    </Badge>
                  )}
                </div>

                <h3 className="font-semibold text-[15px] leading-snug group-hover:text-primary transition-colors line-clamp-1">
                  {course.title}
                </h3>
                <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">
                  {course.smallDescription}
                </p>

                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock size={11} />
                    {course.duration}h
                  </span>
                  <span className="flex items-center gap-1">
                    <Users size={11} />
                    {course.enrollments} inscrit{course.enrollments !== 1 ? "s" : ""}
                  </span>
                  {course.type === "Custom" && (
                    <span className="flex items-center gap-1">
                      <BookOpen size={11} />
                      {course.chapters} chapitre{course.chapters !== 1 ? "s" : ""}
                    </span>
                  )}
                </div>
              </div>

              {/* Price + CTA */}
              <div className="shrink-0 flex flex-row items-end gap-4 bottom-0">
                <span className={cn(
                  "font-semibold text-sm",
                  course.price === 0 && "text-green-600 dark:text-green-400"
                )}>
                  {course.price === 0 ? "Gratuit" : `${course.price} €`}
                </span>
                <Link
                  href={`/courses/${course.slug}`}
                  className={buttonVariants({ size: "sm" })}
                >
                  Voir
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
