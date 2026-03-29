import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BookOpen, GraduationCap, TrendingUp, Users } from "lucide-react";
import Link from "next/link";

const features = [
  {
    icon: BookOpen,
    title: "Formations structurées",
    description:
      "Créez des formations avec chapitres et leçons. Contenu vidéo ou texte, organisé simplement. Vous pouvez également gérer vos formations par campagne.",
  },
  {
    icon: TrendingUp,
    title: "Suivi de progression",
    description:
      "Suivez l'avancement de chaque apprenant, chapitre par chapitre, en temps réel.",
  },
  {
    icon: Users,
    title: "Gestion des inscrits",
    description:
      "Gérez les inscriptions, assignez des apprenants et suivez leur évolution.",
  },
  {
    icon: GraduationCap,
    title: "Certificats de fin NFT",
    description:
      "Les apprenants obtiennent un certificat à la complétion de chaque formation ou d'une campagne de formation.",
  },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative py-24">
        <div className="flex flex-col items-center text-center space-y-6">
          <Badge variant="outline">Plateforme de formation en ligne</Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight max-w-3xl">
            Gérez vos formations simplement
          </h1>
          <p className="max-w-[600px] text-muted-foreground md:text-lg">
            Créez, publiez et suivez vos formations. Idéal pour la JCI, Africa
            TechUp Tour et toute organisation souhaitant former ses membres.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 mt-4">
            <Link
              className={buttonVariants({ size: "lg" })}
              href="/courses"
            >
              Découvrir les formations
            </Link>
            <Link
              className={buttonVariants({ size: "lg", variant: "outline" })}
              href="/login"
            >
              Se connecter
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-24">
        {features.map((f) => (
          <Card key={f.title}>
            <CardHeader className="pb-2">
              <f.icon size={24} className="text-primary mb-2" />
              <CardTitle className="text-base">{f.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>{f.description}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </section>
    </>
  );
}
