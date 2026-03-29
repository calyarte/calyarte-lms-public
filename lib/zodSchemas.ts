import { z } from "zod";

export const courseLevels = ["Beginner", "Intermediate", "Advanced"] as const;

export const courseStatus = ["Draft", "Published", "Archived"] as const;

export const courseTypes = ["Custom", "External"] as const;

export const courseCategories = [
  "Development",
  "Business",
  "Leadership",
  "Marketing",
  "Design",
  "Data & IA",
  "Management",
  "Communication",
] as const;

export const courseSchema = z
  .object({
    type: z.enum(courseTypes).default("Custom"),
    title: z.string().min(3, "Minimum 3 caractères").max(100),
    description: z.string().min(3, "Minimum 3 caractères"),
    smallDescription: z.string().min(3, "Minimum 3 caractères").max(200),
    fileKey: z.string().optional().default(""),
    externalUrl: z.string().optional().default(""),
    platform: z.string().optional().default(""),
    price: z.coerce.number().min(0),
    duration: z.coerce.number().min(1, "Minimum 1h").max(500),
    level: z.enum(courseLevels, { message: "Niveau requis" }),
    category: z.enum(courseCategories, { message: "Catégorie requise" }),
    slug: z.string().min(3, "Minimum 3 caractères"),
    status: z.enum(courseStatus),
  })
  .superRefine((data, ctx) => {
    if (data.type === "Custom" && !data.fileKey) {
      ctx.addIssue({
        code: "custom",
        message: "L'image de couverture est requise",
        path: ["fileKey"],
      });
    }
    if (data.type === "External" && !data.externalUrl) {
      ctx.addIssue({
        code: "custom",
        message: "L'URL de la formation externe est requise",
        path: ["externalUrl"],
      });
    }
  });

export type CourseSchemaType = z.infer<typeof courseSchema>;

export const campaignSchema = z.object({
  name: z.string().min(3, "Minimum 3 caractères").max(100),
  description: z.string().optional().default(""),
  status: z.enum(courseStatus),
  startDate: z.string().optional().default(""),
  endDate: z.string().optional().default(""),
});

export type CampaignSchemaType = z.infer<typeof campaignSchema>;

export const chapterSchema = z.object({
  title: z.string().min(1, "Titre requis"),
});

export type ChapterSchemaType = z.infer<typeof chapterSchema>;

export const lessonSchema = z.object({
  title: z.string().min(1, "Titre requis"),
  content: z.string().optional(),
  videoUrl: z.string().optional(),
  type: z.enum(["Video", "Text"]),
  order: z.coerce.number().min(0),
  duration: z.coerce.number().optional(),
});

export type LessonSchemaType = z.infer<typeof lessonSchema>;
