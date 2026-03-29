"use client";

import { CheckCircle2, Circle, Loader2, Video, FileText } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { toggleLessonComplete } from "../actions";

type Props = {
  lesson: {
    id: string;
    title: string;
    type: string;
    duration: number | null;
  };
  isDone: boolean;
  isEnrolled: boolean;
  courseSlug: string;
};

export function LessonItem({ lesson, isDone, isEnrolled, courseSlug }: Props) {
  const [pending, startTransition] = useTransition();

  function toggle() {
    if (!isEnrolled) return;
    startTransition(async () => {
      const result = await toggleLessonComplete(lesson.id, courseSlug, !isDone);
      if (result.status === "error") toast.error(result.message);
      else if (result.message === "Leçon complétée !") toast.success(result.message);
    });
  }

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
        isEnrolled ? "cursor-pointer hover:bg-muted/30" : "cursor-default"
      } ${isDone ? "text-muted-foreground" : ""}`}
      onClick={toggle}
    >
      {pending ? (
        <Loader2 size={16} className="animate-spin shrink-0 text-muted-foreground" />
      ) : isDone ? (
        <CheckCircle2 size={16} className="shrink-0 text-green-500" />
      ) : (
        <Circle size={16} className="shrink-0 text-muted-foreground" />
      )}

      <span className={`flex-1 ${isDone ? "line-through opacity-60" : ""}`}>
        {lesson.title}
      </span>

      <span className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
        {lesson.type === "Video" ? (
          <Video size={12} />
        ) : (
          <FileText size={12} />
        )}
        {lesson.duration ? `${lesson.duration}min` : null}
      </span>
    </div>
  );
}
