"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BookOpen,
  ExternalLink,
  FileText,
  Headphones,
  Newspaper,
  Search,
  Video,
  X,
  Package,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Resource = {
  id: string;
  title: string;
  description: string | null;
  url: string;
  type: string;
  domain: string;
};

const TYPE_CONFIG: Record<string, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  Video:   { label: "Vidéo",   icon: Video,      color: "text-red-600",    bg: "bg-red-50 dark:bg-red-950/40" },
  Audio:   { label: "Audio",   icon: Headphones, color: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-950/40" },
  Article: { label: "Article", icon: Newspaper,  color: "text-blue-600",   bg: "bg-blue-50 dark:bg-blue-950/40" },
  Book:    { label: "Livre",   icon: BookOpen,   color: "text-green-600",  bg: "bg-green-50 dark:bg-green-950/40" },
  Text:    { label: "Texte",   icon: FileText,   color: "text-orange-600", bg: "bg-orange-50 dark:bg-orange-950/40" },
  Other:   { label: "Autre",   icon: Package,    color: "text-gray-600",   bg: "bg-gray-100 dark:bg-gray-800" },
};

const TYPE_LABELS = Object.entries(TYPE_CONFIG).map(([value, { label }]) => ({ value, label }));

export function ResourcesClient({
  resources,
  domains,
}: {
  resources: Resource[];
  domains: string[];
}) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [domain, setDomain] = useState("all");

  const hasFilters = search !== "" || type !== "all" || domain !== "all";

  const filtered = resources.filter((r) => {
    const q = search.toLowerCase();
    const matchSearch =
      r.title.toLowerCase().includes(q) ||
      (r.description ?? "").toLowerCase().includes(q) ||
      r.domain.toLowerCase().includes(q);
    const matchType = type === "all" || r.type === type;
    const matchDomain = domain === "all" || r.domain === domain;
    return matchSearch && matchType && matchDomain;
  });

  function reset() {
    setSearch("");
    setType("all");
    setDomain("all");
  }

  return (
    <div className="flex flex-col gap-6">

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48 max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Rechercher une ressource…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select value={type} onValueChange={setType}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les types</SelectItem>
            {TYPE_LABELS.map((t) => (
              <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={domain} onValueChange={setDomain}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Domaine" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les domaines</SelectItem>
            {domains.map((d) => (
              <SelectItem key={d} value={d}>{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={reset} className="gap-1.5 text-muted-foreground">
            <X size={13} />
            Réinitialiser
          </Button>
        )}

        <span className="ml-auto text-sm text-muted-foreground">
          {filtered.length} ressource{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Resource list */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center py-20 text-muted-foreground text-center">
          <FileText size={36} className="mb-3 opacity-30" />
          <p className="font-medium">Aucune ressource trouvée</p>
          {hasFilters && (
            <button onClick={reset} className="text-sm underline mt-1 hover:text-foreground">
              Effacer les filtres
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y">
          {filtered.map((resource) => {
            const config = TYPE_CONFIG[resource.type] ?? TYPE_CONFIG.Other;
            const Icon = config.icon;
            return (
              <div key={resource.id} className="flex items-center gap-5 py-5 group">

                {/* Type icon */}
                <div className={cn(
                  "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                  config.bg
                )}>
                  <Icon size={20} className={config.color} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <Badge variant="secondary" className="text-[11px] px-1.5 py-0">
                      {resource.domain}
                    </Badge>
                    <span className={cn("text-[11px] font-medium", config.color)}>
                      {config.label}
                    </span>
                  </div>
                  <h3 className="font-semibold text-[15px] leading-snug group-hover:text-primary transition-colors line-clamp-1">
                    {resource.title}
                  </h3>
                  {resource.description && (
                    <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">
                      {resource.description}
                    </p>
                  )}
                </div>

                {/* CTA */}
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                  Accéder
                  <ExternalLink size={13} />
                </a>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
