"use client";

import { useState, useTransition } from "react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { deleteCampaign } from "../actions";

type CampaignRow = {
  id: string;
  name: string;
  description: string;
  status: string;
  startDate: string;
  endDate: string;
  courseCount: number;
  createdAt: string;
};

const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  Published: { label: "Active", cls: "bg-green-100 text-green-800" },
  Draft: { label: "Brouillon", cls: "bg-yellow-100 text-yellow-800" },
  Archived: { label: "Archivée", cls: "bg-gray-100 text-gray-800" },
};

export function CampaignsTable({ campaigns }: { campaigns: CampaignRow[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [deleting, startDelete] = useTransition();

  const filtered = campaigns.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.description.toLowerCase().includes(search.toLowerCase())
  );

  function handleDelete(id: string, name: string) {
    if (!confirm(`Supprimer la campagne "${name}" ? Les formations associées ne seront pas supprimées.`)) return;
    startDelete(async () => {
      const result = await deleteCampaign(id);
      if (result.status === "success") {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <Input
          placeholder="Rechercher une campagne..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        {search && (
          <Button variant="ghost" size="sm" onClick={() => setSearch("")}>Réinitialiser</Button>
        )}
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nom</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="text-right">Formations</TableHead>
              <TableHead>Début</TableHead>
              <TableHead>Fin</TableHead>
              <TableHead>Créée le</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground py-10">
                  Aucune campagne.{" "}
                  <Link href="/dashboard/campaigns/create" className="underline hover:text-foreground">
                    Créer la première
                  </Link>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((c) => {
                const s = STATUS_LABELS[c.status] ?? { label: c.status, cls: "bg-gray-100 text-gray-800" };
                return (
                  <TableRow key={c.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{c.name}</p>
                        {c.description && (
                          <p className="text-xs text-muted-foreground truncate max-w-[240px]">{c.description}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.cls}`}>{s.label}</span>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{c.courseCount}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{c.startDate || "—"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{c.endDate || "—"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{c.createdAt}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 justify-end">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/dashboard/campaigns/${c.id}`}>Gérer</Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          disabled={deleting}
                          onClick={() => handleDelete(c.id, c.name)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
      <p className="text-xs text-muted-foreground">{filtered.length} campagne(s)</p>
    </div>
  );
}
