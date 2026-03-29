"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, X } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { createLesson } from "../actions";

type Props = {
  courseId: string;
  chapterId: string;
  onSuccess: () => void;
  onCancel: () => void;
};

export function LessonForm({ courseId, chapterId, onSuccess, onCancel }: Props) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"Video" | "Text">("Text");
  const [videoUrl, setVideoUrl] = useState("");
  const [content, setContent] = useState("");
  const [duration, setDuration] = useState("");
  const [pending, startTransition] = useTransition();

  function handleSubmit() {
    if (!title.trim()) return;
    startTransition(async () => {
      const result = await createLesson(courseId, chapterId, {
        title: title.trim(),
        type,
        videoUrl: videoUrl || undefined,
        content: content || undefined,
        duration: duration ? Number(duration) : undefined,
      });
      if (result.status === "error") toast.error(result.message);
      else {
        toast.success(result.message);
        onSuccess();
      }
    });
  }

  return (
    <div className="border rounded-md p-3 space-y-3 bg-muted/20">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Nouvelle leçon</span>
        <Button size="sm" variant="ghost" className="h-6 px-1" onClick={onCancel}>
          <X size={14} />
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="col-span-2 space-y-1">
          <Label className="text-xs">Titre</Label>
          <Input
            placeholder="Titre de la leçon"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-8 text-sm"
            autoFocus
          />
        </div>

        <div className="space-y-1">
          <Label className="text-xs">Type</Label>
          <Select value={type} onValueChange={(v) => setType(v as "Video" | "Text")}>
            <SelectTrigger className="h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Text">Texte</SelectItem>
              <SelectItem value="Video">Vidéo</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label className="text-xs">Durée (min)</Label>
          <Input
            placeholder="Ex: 10"
            type="number"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className="h-8 text-sm"
          />
        </div>

        {type === "Video" && (
          <div className="col-span-2 space-y-1">
            <Label className="text-xs">URL vidéo</Label>
            <Input
              placeholder="https://..."
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              className="h-8 text-sm"
            />
          </div>
        )}

        {type === "Text" && (
          <div className="col-span-2 space-y-1">
            <Label className="text-xs">Contenu</Label>
            <Textarea
              placeholder="Contenu de la leçon..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="text-sm min-h-[80px]"
            />
          </div>
        )}
      </div>

      <Button
        size="sm"
        className="w-full"
        onClick={handleSubmit}
        disabled={pending || !title.trim()}
      >
        {pending ? <Loader2 size={14} className="animate-spin mr-1" /> : null}
        Créer la leçon
      </Button>
    </div>
  );
}
