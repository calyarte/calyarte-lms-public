"use client";

import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  courseCategories,
  courseLevels,
  courseSchema,
  CourseSchemaType,
  courseStatus,
} from "@/lib/zodSchemas";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  BookOpen,
  ExternalLink,
  Loader2,
  Plus,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import slugify from "slugify";
import { CreateCourse } from "./actions";
import { cn } from "@/lib/utils";

const LEVEL_LABELS: Record<string, string> = {
  Beginner: "Débutant",
  Intermediate: "Intermédiaire",
  Advanced: "Avancé",
};

const STATUS_LABELS: Record<string, string> = {
  Draft: "Brouillon",
  Published: "Publié",
  Archived: "Archivé",
};

export default function CourseCreationPage() {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const form = useForm<CourseSchemaType>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(courseSchema) as any,
    defaultValues: {
      type: "Custom",
      title: "",
      description: "",
      smallDescription: "",
      fileKey: "",
      externalUrl: "",
      platform: "",
      price: 0,
      duration: 1,
      level: "Beginner",
      category: undefined,
      status: "Draft",
      slug: "",
    },
  });

  const courseType = form.watch("type");

  function onSubmit(values: CourseSchemaType) {
    startTransition(async () => {
      const result = await CreateCourse(values);
      if (result.status === "success") {
        toast.success(result.message);
        router.push("/dashboard/courses");
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">

        {/* ── Header ───────────────────────────────────────────────────── */}
        <div className="flex items-center gap-3">
          <Link href="/dashboard/courses" className={buttonVariants({ variant: "ghost", size: "icon" })}>
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-xl font-semibold">Nouvelle formation</h1>
            <p className="text-sm text-muted-foreground">
              Remplissez les informations puis publiez
            </p>
          </div>
        </div>

        {/* ── Type picker ──────────────────────────────────────────────── */}
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <div className="grid grid-cols-2 gap-3 max-w-xl">
                {(["Custom", "External"] as const).map((t) => {
                  const active = field.value === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => field.onChange(t)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg border px-4 py-3 text-left transition-all",
                        active
                          ? "border-primary/60 bg-primary/5 ring-1 ring-primary/20"
                          : "border-border bg-card hover:bg-muted/50"
                      )}
                    >
                      <div className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-md",
                        active ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                      )}>
                        {t === "Custom" ? <BookOpen size={16} /> : <ExternalLink size={16} />}
                      </div>
                      <div>
                        <p className="text-sm font-medium leading-tight">
                          {t === "Custom" ? "Personnalisée" : "Externe"}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {t === "Custom" ? "Chapitres & leçons" : "Lien tiers"}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* ── Main layout ──────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 items-start">

          {/* ── LEFT — contenu principal ─────────────────────────────── */}
          <div className="rounded-xl border bg-card">

            {/* Titre + Slug */}
            <div className="p-6 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Identification
              </p>

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Titre <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ex : Introduction au DevOps"
                        className="text-[15px] h-10"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex gap-2 items-end">
                <FormField
                  control={form.control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>Slug <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input
                          placeholder="introduction-au-devops"
                          className="font-mono text-sm"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                  onClick={() => {
                    const slug = slugify(form.getValues("title"), { lower: true, strict: true });
                    form.setValue("slug", slug, { shouldValidate: true });
                  }}
                >
                  <Sparkles size={13} className="mr-1.5" />
                  Générer
                </Button>
              </div>
            </div>

            <Separator />

            {/* Descriptions */}
            <div className="p-6 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Description
              </p>

              <FormField
                control={form.control}
                name="smallDescription"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between mb-1.5">
                      <FormLabel className="mb-0">
                        Accroche <span className="text-destructive">*</span>
                      </FormLabel>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {field.value?.length ?? 0}/200
                      </span>
                    </div>
                    <FormControl>
                      <Textarea
                        placeholder="Résumé visible dans les cartes et listes…"
                        className="resize-none min-h-[80px]"
                        maxLength={200}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Description complète <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Objectifs, contenu, prérequis, public visé…"
                        className="min-h-[160px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Source externe (si External) */}
            {courseType === "External" && (
              <>
                <Separator />
                <div className="p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Source externe
                    </p>
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                      <ExternalLink size={9} className="mr-1" />
                      Externe
                    </Badge>
                  </div>

                  <FormField
                    control={form.control}
                    name="externalUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>URL <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <Input placeholder="https://www.coursera.org/learn/…" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="platform"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Plateforme</FormLabel>
                          <FormControl>
                            <Input placeholder="Coursera, Udemy…" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="fileKey"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Miniature</FormLabel>
                          <FormControl>
                            <Input placeholder="https://… (optionnel)" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* ── RIGHT — sidebar ──────────────────────────────────────── */}
          <div className="flex flex-col gap-4 lg:sticky lg:top-4">

            {/* Couverture — Custom seulement */}
            {courseType === "Custom" && (
              <div className="rounded-xl border bg-card p-5 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Couverture
                </p>
                <FormField
                  control={form.control}
                  name="fileKey"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>URL de l&apos;image <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input placeholder="https://images.unsplash.com/…" {...field} />
                      </FormControl>
                      <FormDescription className="text-xs">Unsplash, CDN…</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {/* Classification */}
            <div className="rounded-xl border bg-card p-5 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Classification
              </p>

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Catégorie <span className="text-destructive">*</span></FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Choisir…" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {courseCategories.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="level"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Niveau <span className="text-destructive">*</span></FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Choisir…" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {courseLevels.map((l) => (
                          <SelectItem key={l} value={l}>{LEVEL_LABELS[l]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="duration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Durée (h)</FormLabel>
                      <FormControl>
                        <Input type="number" min={1} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Prix (€)</FormLabel>
                      <FormControl>
                        <Input type="number" min={0} placeholder="0" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Publication */}
            <div className="rounded-xl border bg-card p-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Publication
              </p>
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {courseStatus.map((s) => (
                          <SelectItem key={s} value={s}>
                            {STATUS_LABELS[s]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2">
              <Button type="submit" disabled={pending} className="w-full">
                {pending
                  ? <Loader2 size={14} className="animate-spin mr-2" />
                  : <Plus size={14} className="mr-2" />
                }
                Créer la formation
              </Button>
              <Link
                href="/dashboard/courses"
                className={cn(buttonVariants({ variant: "ghost" }), "w-full justify-center text-muted-foreground")}
              >
                Annuler
              </Link>
            </div>

          </div>
        </div>
      </form>
    </Form>
  );
}
