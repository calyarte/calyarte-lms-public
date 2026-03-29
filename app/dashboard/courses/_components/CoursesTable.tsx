"use client";

import { useState } from "react";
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
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { deleteCourse } from "../actions";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

type CourseRow = {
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

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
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
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${map[status] ?? "bg-gray-100 text-gray-800"}`}>
      {labels[status] ?? status}
    </span>
  );
}

const LEVEL_LABELS: Record<string, string> = {
  Beginner: "Débutant",
  Intermediate: "Intermédiaire",
  Advanced: "Avancé",
};

export function CoursesTable({ courses }: { courses: CourseRow[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [level, setLevel] = useState("all");
  const [deleting, setDeleting] = useState<string | null>(null);

  const filtered = courses.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch =
      c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
    const matchStatus = status === "all" || c.status === status;
    const matchLevel = level === "all" || c.level === level;
    return matchSearch && matchStatus && matchLevel;
  });

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Supprimer "${title}" ? Cette action est irréversible.`)) return;
    setDeleting(id);
    const result = await deleteCourse(id);
    setDeleting(null);
    if (result.status === "success") {
      toast.success(result.message);
      router.refresh();
    } else {
      toast.error(result.message);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Input
          placeholder="Rechercher..."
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
          <Button
            variant="ghost"
            size="sm"
            onClick={() => { setSearch(""); setStatus("all"); setLevel("all"); }}
          >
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
                <TableCell colSpan={10} className="text-center text-muted-foreground py-10">
                  Aucune formation trouvée.{" "}
                  <Link href="/dashboard/courses/create" className="underline hover:text-foreground">
                    Créer la première
                  </Link>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium max-w-[220px] truncate">{c.title}</TableCell>
                  <TableCell className="text-sm">{c.category}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {LEVEL_LABELS[c.level] ?? c.level}
                  </TableCell>
                  <TableCell><StatusBadge status={c.status} /></TableCell>
                  <TableCell className="text-right text-sm">
                    {c.price === 0 ? "Gratuit" : `${c.price} €`}
                  </TableCell>
                  <TableCell className="text-right text-sm">{c.duration}h</TableCell>
                  <TableCell className="text-right text-sm tabular-nums">{c.enrollments}</TableCell>
                  <TableCell className="text-right text-sm tabular-nums">{c.chapters}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.createdAt}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 justify-end">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/dashboard/courses/${c.id}`}>Gérer</Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        disabled={deleting === c.id}
                        onClick={() => handleDelete(c.id, c.title)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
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
