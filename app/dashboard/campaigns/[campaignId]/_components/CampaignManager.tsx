"use client";

import { useState, useTransition } from "react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, ExternalLink, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { addCourseToCampaign, removeCourseFromCampaign } from "../../actions";

type CampaignCourse = {
  campaignCourseId: string;
  courseId: string;
  title: string;
  category: string;
  level: string;
  status: string;
  type: string;
  platform: string;
  duration: number;
  enrollments: number;
  order: number;
};

type AvailableCourse = {
  id: string;
  title: string;
  category: string;
  type: string;
  status: string;
  platform: string;
};

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Published: "bg-green-100 text-green-800",
    Draft: "bg-yellow-100 text-yellow-800",
    Archived: "bg-gray-100 text-gray-800",
  };
  const labels: Record<string, string> = {
    Published: "Publié", Draft: "Brouillon", Archived: "Archivé",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${map[status] ?? "bg-gray-100 text-gray-800"}`}>
      {labels[status] ?? status}
    </span>
  );
}

function TypeIcon({ type }: { type: string }) {
  return type === "External"
    ? <ExternalLink size={12} className="text-blue-500 shrink-0" />
    : <BookOpen size={12} className="text-muted-foreground shrink-0" />;
}

const LEVEL_LABELS: Record<string, string> = {
  Beginner: "Débutant", Intermediate: "Intermédiaire", Advanced: "Avancé",
};

export function CampaignManager({
  campaignId,
  campaignCourses,
  availableCourses,
}: {
  campaignId: string;
  campaignCourses: CampaignCourse[];
  availableCourses: AvailableCourse[];
}) {
  const router = useRouter();
  const [removing, startRemove] = useTransition();
  const [adding, startAdd] = useTransition();
  const [search, setSearch] = useState("");

  const filtered = availableCourses.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.category.toLowerCase().includes(search.toLowerCase())
  );

  function handleRemove(courseId: string, title: string) {
    if (!confirm(`Retirer "${title}" de cette campagne ?`)) return;
    startRemove(async () => {
      const result = await removeCourseFromCampaign(campaignId, courseId);
      if (result.status === "success") {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  }

  function handleAdd(courseId: string) {
    startAdd(async () => {
      const result = await addCourseToCampaign(campaignId, courseId);
      if (result.status === "success") {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">

      {/* Formations dans la campagne */}
      <Card>
        <CardHeader>
          <CardTitle>Formations de la campagne</CardTitle>
          <CardDescription>
            {campaignCourses.length} formation(s) dans ce programme
          </CardDescription>
        </CardHeader>
        <CardContent>
          {campaignCourses.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              Aucune formation — ajoutez-en ci-dessous
            </p>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Formation</TableHead>
                    <TableHead>Catégorie</TableHead>
                    <TableHead>Niveau</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Inscrits</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {campaignCourses.map((cc) => (
                    <TableRow key={cc.campaignCourseId}>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <TypeIcon type={cc.type} />
                          <span className="font-medium text-sm truncate max-w-[180px]">{cc.title}</span>
                          {cc.type === "External" && cc.platform && (
                            <span className="text-xs text-muted-foreground">({cc.platform})</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{cc.category}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {LEVEL_LABELS[cc.level] ?? cc.level}
                      </TableCell>
                      <TableCell><StatusBadge status={cc.status} /></TableCell>
                      <TableCell className="text-right text-sm tabular-nums">{cc.enrollments}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          disabled={removing}
                          onClick={() => handleRemove(cc.courseId, cc.title)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Ajouter des formations */}
      <Card>
        <CardHeader>
          <CardTitle>Ajouter des formations</CardTitle>
          <CardDescription>
            {availableCourses.length} formation(s) disponibles à ajouter
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Input
            placeholder="Rechercher une formation..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />

          {filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              {availableCourses.length === 0
                ? "Toutes les formations sont déjà dans cette campagne"
                : "Aucune formation trouvée"}
            </p>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Formation</TableHead>
                    <TableHead>Catégorie</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <TypeIcon type={c.type} />
                          <span className="text-sm font-medium truncate max-w-[180px]">{c.title}</span>
                          {c.type === "External" && c.platform && (
                            <span className="text-xs text-muted-foreground">({c.platform})</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{c.category}</TableCell>
                      <TableCell><StatusBadge status={c.status} /></TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={adding}
                          onClick={() => handleAdd(c.id)}
                        >
                          <Plus size={13} className="mr-1" />
                          Ajouter
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
