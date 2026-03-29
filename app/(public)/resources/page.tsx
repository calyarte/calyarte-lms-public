import { prisma } from "@/lib/db";
import { FileText } from "lucide-react";
import { ResourcesClient } from "./_components/ResourcesClient";

export default async function ResourcesPage() {
  const resources = await prisma.resource.findMany({
    orderBy: { createdAt: "desc" },
  });

  const rows = resources.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    url: r.url,
    type: r.type as string,
    domain: r.domain,
  }));

  const domains = [...new Set(resources.map((r) => r.domain))].sort();

  return (
    <section className="py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-1">Ressources gratuites</h1>
        <p className="text-muted-foreground text-sm">
          Vidéos, articles, livres, podcasts et plus — sélectionnés par domaine
        </p>
      </div>

      {resources.length === 0 ? (
        <div className="flex flex-col items-center py-24 text-muted-foreground">
          <FileText size={40} className="mb-3 opacity-30" />
          <p>Aucune ressource disponible pour l&apos;instant.</p>
        </div>
      ) : (
        <ResourcesClient resources={rows} domains={domains} />
      )}
    </section>
  );
}
