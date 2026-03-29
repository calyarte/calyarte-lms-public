"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronDown, ChevronRight, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  createChapter,
  createLesson,
  deleteChapter,
  deleteLesson,
  updateChapter,
} from "../actions";
import { LessonForm } from "./LessonForm";

type Lesson = {
  id: string;
  title: string;
  type: string;
  videoUrl: string | null;
  content: string | null;
  duration: number | null;
  order: number;
};

type Chapter = {
  id: string;
  title: string;
  order: number;
  lessons: Lesson[];
};

export function ChapterManager({
  courseId,
  chapters,
}: {
  courseId: string;
  chapters: Chapter[];
}) {
  const [newChapterTitle, setNewChapterTitle] = useState("");
  const [editingChapter, setEditingChapter] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [addingLessonTo, setAddingLessonTo] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function toggleExpand(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function handleAddChapter() {
    if (!newChapterTitle.trim()) return;
    startTransition(async () => {
      const result = await createChapter(courseId, newChapterTitle.trim());
      if (result.status === "error") toast.error(result.message);
      else {
        toast.success(result.message);
        setNewChapterTitle("");
      }
    });
  }

  function handleUpdateChapter(chapterId: string) {
    startTransition(async () => {
      const result = await updateChapter(chapterId, editTitle);
      if (result.status === "error") toast.error(result.message);
      else {
        toast.success(result.message);
        setEditingChapter(null);
      }
    });
  }

  function handleDeleteChapter(chapterId: string) {
    if (!confirm("Supprimer ce chapitre et toutes ses leçons ?")) return;
    startTransition(async () => {
      const result = await deleteChapter(courseId, chapterId);
      if (result.status === "error") toast.error(result.message);
      else toast.success(result.message);
    });
  }

  function handleDeleteLesson(lessonId: string) {
    if (!confirm("Supprimer cette leçon ?")) return;
    startTransition(async () => {
      const result = await deleteLesson(courseId, lessonId);
      if (result.status === "error") toast.error(result.message);
      else toast.success(result.message);
    });
  }

  return (
    <div className="space-y-3">
      {chapters.map((chapter) => (
        <div key={chapter.id} className="border rounded-lg overflow-hidden">
          {/* Chapter header */}
          <div className="flex items-center gap-2 p-3 bg-muted/40">
            <button
              type="button"
              onClick={() => toggleExpand(chapter.id)}
              className="text-muted-foreground hover:text-foreground"
            >
              {expanded.has(chapter.id) ? (
                <ChevronDown size={16} />
              ) : (
                <ChevronRight size={16} />
              )}
            </button>

            {editingChapter === chapter.id ? (
              <div className="flex flex-1 gap-2">
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="h-7 text-sm"
                  autoFocus
                />
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2"
                  disabled={pending}
                  onClick={() => handleUpdateChapter(chapter.id)}
                >
                  <Save size={14} />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2"
                  onClick={() => setEditingChapter(null)}
                >
                  <X size={14} />
                </Button>
              </div>
            ) : (
              <>
                <span className="flex-1 font-medium text-sm">{chapter.title}</span>
                <span className="text-xs text-muted-foreground">
                  {chapter.lessons.length} leçon(s)
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2"
                  onClick={() => {
                    setEditingChapter(chapter.id);
                    setEditTitle(chapter.title);
                  }}
                >
                  <Pencil size={14} />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2 text-destructive hover:text-destructive"
                  onClick={() => handleDeleteChapter(chapter.id)}
                  disabled={pending}
                >
                  <Trash2 size={14} />
                </Button>
              </>
            )}
          </div>

          {/* Lessons */}
          {expanded.has(chapter.id) && (
            <div className="p-3 space-y-2">
              {chapter.lessons
                .sort((a, b) => a.order - b.order)
                .map((lesson) => (
                  <div
                    key={lesson.id}
                    className="flex items-center gap-2 text-sm px-2 py-1.5 rounded border bg-background"
                  >
                    <span className="flex-1">{lesson.title}</span>
                    <span className="text-xs text-muted-foreground capitalize">
                      {lesson.type}
                    </span>
                    {lesson.duration && (
                      <span className="text-xs text-muted-foreground">
                        {lesson.duration}min
                      </span>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-1.5 text-destructive hover:text-destructive"
                      onClick={() => handleDeleteLesson(lesson.id)}
                      disabled={pending}
                    >
                      <Trash2 size={12} />
                    </Button>
                  </div>
                ))}

              {addingLessonTo === chapter.id ? (
                <LessonForm
                  courseId={courseId}
                  chapterId={chapter.id}
                  onSuccess={() => setAddingLessonTo(null)}
                  onCancel={() => setAddingLessonTo(null)}
                />
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full h-7 text-xs mt-1"
                  onClick={() => setAddingLessonTo(chapter.id)}
                >
                  <Plus size={12} className="mr-1" />
                  Ajouter une leçon
                </Button>
              )}
            </div>
          )}
        </div>
      ))}

      {/* Add chapter */}
      <div className="flex gap-2 mt-4">
        <Input
          placeholder="Titre du nouveau chapitre"
          value={newChapterTitle}
          onChange={(e) => setNewChapterTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAddChapter()}
        />
        <Button onClick={handleAddChapter} disabled={pending || !newChapterTitle.trim()}>
          <Plus size={16} className="mr-1" />
          Ajouter
        </Button>
      </div>
    </div>
  );
}
