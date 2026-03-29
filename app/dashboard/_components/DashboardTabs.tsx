"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

// ─── Types ───────────────────────────────────────────────────────────────────

export type CourseRow = {
  id: string;
  title: string;
  category: string;
  level: string;
  status: string;
  price: number;
  duration: number;
  createdAt: string;
  enrollments: number;
  chapters: number;
};

export type EnrollmentRow = {
  id: string;
  userName: string;
  userEmail: string;
  courseTitle: string;
  enrolledAt: string;
};

export type ProgressRow = {
  userId: string;
  userName: string;
  userEmail: string;
  courseTitle: string;
  completed: number;
  total: number;
  enrolledAt: string;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, string> = {
    Published: "bg-green-100 text-green-800",
    Draft: "bg-yellow-100 text-yellow-800",
    Archived: "bg-gray-100 text-gray-800",
  };
  const labels: Record<string, string> = {
    Published: "Publié",
    Draft: "Brouillon",
    Archived: "Archivé",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${variants[status] ?? "bg-gray-100 text-gray-800"}`}>
      {labels[status] ?? status}
    </span>
  );
}

function LevelBadge({ level }: { level: string }) {
  const labels: Record<string, string> = {
    Beginner: "Débutant",
    Intermediate: "Intermédiaire",
    Advanced: "Avancé",
  };
  return <span className="text-xs text-muted-foreground">{labels[level] ?? level}</span>;
}

function ProgressBar({ value }: { value: number }) {
  const pct = Math.round(value);
  return (
    <div className="flex items-center gap-2 min-w-[100px]">
      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs tabular-nums w-8 text-right">{pct}%</span>
    </div>
  );
}

// ─── Courses Tab ─────────────────────────────────────────────────────────────

function CoursesTable({ courses }: { courses: CourseRow[] }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [level, setLevel] = useState("all");

  const filtered = courses.filter((c) => {
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.category.toLowerCase().includes(search.toLowerCase());
    const matchStatus = status === "all" || c.status === status;
    const matchLevel = level === "all" || c.level === level;
    return matchSearch && matchStatus && matchLevel;
  });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Input
          placeholder="Rechercher une formation..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            <SelectItem value="Published">Publié</SelectItem>
            <SelectItem value="Draft">Brouillon</SelectItem>
            <SelectItem value="Archived">Archivé</SelectItem>
          </SelectContent>
        </Select>
        <Select value={level} onValueChange={setLevel}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Niveau" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les niveaux</SelectItem>
            <SelectItem value="Beginner">Débutant</SelectItem>
            <SelectItem value="Intermediate">Intermédiaire</SelectItem>
            <SelectItem value="Advanced">Avancé</SelectItem>
          </SelectContent>
        </Select>
        {(search || status !== "all" || level !== "all") && (
          <Button variant="ghost" size="sm" onClick={() => { setSearch(""); setStatus("all"); setLevel("all"); }}>
            Réinitialiser
          </Button>
        )}
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Titre</TableHead>
              <TableHead>Catégorie</TableHead>
              <TableHead>Niveau</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="text-right">Prix</TableHead>
              <TableHead className="text-right">Durée</TableHead>
              <TableHead className="text-right">Inscrits</TableHead>
              <TableHead className="text-right">Chapitres</TableHead>
              <TableHead>Créé le</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center text-muted-foreground py-8">
                  Aucune formation trouvée
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium max-w-[200px] truncate">{c.title}</TableCell>
                  <TableCell className="text-sm">{c.category}</TableCell>
                  <TableCell><LevelBadge level={c.level} /></TableCell>
                  <TableCell><StatusBadge status={c.status} /></TableCell>
                  <TableCell className="text-right text-sm">{c.price === 0 ? "Gratuit" : `${c.price} €`}</TableCell>
                  <TableCell className="text-right text-sm">{c.duration}h</TableCell>
                  <TableCell className="text-right text-sm tabular-nums">{c.enrollments}</TableCell>
                  <TableCell className="text-right text-sm tabular-nums">{c.chapters}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.createdAt}</TableCell>
                  <TableCell>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/dashboard/courses/${c.id}`}>Gérer</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      <p className="text-xs text-muted-foreground">{filtered.length} formation(s)</p>
    </div>
  );
}

// ─── Enrollments Tab ─────────────────────────────────────────────────────────

function EnrollmentsTable({ enrollments }: { enrollments: EnrollmentRow[] }) {
  const [search, setSearch] = useState("");

  const filtered = enrollments.filter((e) => {
    const q = search.toLowerCase();
    return (
      e.userName.toLowerCase().includes(q) ||
      e.userEmail.toLowerCase().includes(q) ||
      e.courseTitle.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Input
          placeholder="Rechercher par utilisateur ou formation..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        {search && (
          <Button variant="ghost" size="sm" onClick={() => setSearch("")}>
            Réinitialiser
          </Button>
        )}
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Utilisateur</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Formation</TableHead>
              <TableHead>Date d&apos;inscription</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                  Aucune inscription trouvée
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-medium">{e.userName}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{e.userEmail}</TableCell>
                  <TableCell className="text-sm">{e.courseTitle}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{e.enrolledAt}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      <p className="text-xs text-muted-foreground">{filtered.length} inscription(s)</p>
    </div>
  );
}

// ─── Progress Tab ─────────────────────────────────────────────────────────────

function ProgressTable({ rows }: { rows: ProgressRow[] }) {
  const [search, setSearch] = useState("");
  const [minPct, setMinPct] = useState("all");

  const filtered = rows.filter((r) => {
    const q = search.toLowerCase();
    const matchSearch =
      r.userName.toLowerCase().includes(q) ||
      r.userEmail.toLowerCase().includes(q) ||
      r.courseTitle.toLowerCase().includes(q);
    const pct = r.total > 0 ? (r.completed / r.total) * 100 : 0;
    const matchPct =
      minPct === "all" ||
      (minPct === "0" && pct === 0) ||
      (minPct === "1" && pct > 0 && pct < 100) ||
      (minPct === "100" && pct === 100);
    return matchSearch && matchPct;
  });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Input
          placeholder="Rechercher par utilisateur ou formation..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <Select value={minPct} onValueChange={setMinPct}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Avancement" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les avancements</SelectItem>
            <SelectItem value="0">Non démarré (0%)</SelectItem>
            <SelectItem value="1">En cours (&gt;0%)</SelectItem>
            <SelectItem value="100">Terminé (100%)</SelectItem>
          </SelectContent>
        </Select>
        {(search || minPct !== "all") && (
          <Button variant="ghost" size="sm" onClick={() => { setSearch(""); setMinPct("all"); }}>
            Réinitialiser
          </Button>
        )}
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Utilisateur</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Formation</TableHead>
              <TableHead className="text-right">Leçons</TableHead>
              <TableHead>Progression</TableHead>
              <TableHead>Inscrit le</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  Aucun résultat
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((r, i) => {
                const pct = r.total > 0 ? (r.completed / r.total) * 100 : 0;
                return (
                  <TableRow key={i}>
                    <TableCell className="font-medium">{r.userName}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{r.userEmail}</TableCell>
                    <TableCell className="text-sm">{r.courseTitle}</TableCell>
                    <TableCell className="text-right text-sm tabular-nums">
                      {r.completed}/{r.total}
                    </TableCell>
                    <TableCell><ProgressBar value={pct} /></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{r.enrolledAt}</TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
      <p className="text-xs text-muted-foreground">{filtered.length} entrée(s)</p>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function DashboardTabs({
  courses,
  enrollments,
  progress,
}: {
  courses: CourseRow[];
  enrollments: EnrollmentRow[];
  progress: ProgressRow[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Données détaillées</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="courses">
          <TabsList className="mb-4">
            <TabsTrigger value="courses">Formations ({courses.length})</TabsTrigger>
            <TabsTrigger value="enrollments">Inscriptions ({enrollments.length})</TabsTrigger>
            <TabsTrigger value="progress">Évolution ({progress.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="courses">
            <CoursesTable courses={courses} />
          </TabsContent>
          <TabsContent value="enrollments">
            <EnrollmentsTable enrollments={enrollments} />
          </TabsContent>
          <TabsContent value="progress">
            <ProgressTable rows={progress} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
