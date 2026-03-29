"use client";

import { Button, buttonVariants } from "@/components/ui/button";
import { CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useTransition } from "react";
import { toast } from "sonner";
import { enrollInCourse } from "../actions";

type Props = {
  courseId: string;
  isEnrolled: boolean;
  isLoggedIn: boolean;
};

export function EnrollButton({ courseId, isEnrolled, isLoggedIn }: Props) {
  const [pending, startTransition] = useTransition();

  if (!isLoggedIn) {
    return (
      <Link href="/login" className={buttonVariants({ className: "w-full" })}>
        Se connecter pour s&apos;inscrire
      </Link>
    );
  }

  if (isEnrolled) {
    return (
      <div className="flex items-center justify-center gap-2 text-sm text-green-600 font-medium py-2">
        <CheckCircle2 size={16} />
        Inscrit à cette formation
      </div>
    );
  }

  function handleEnroll() {
    startTransition(async () => {
      const result = await enrollInCourse(courseId);
      if (result.status === "error") toast.error(result.message);
      else toast.success(result.message);
    });
  }

  return (
    <Button className="w-full" onClick={handleEnroll} disabled={pending}>
      {pending ? <Loader2 size={16} className="animate-spin mr-1" /> : null}
      S&apos;inscrire gratuitement
    </Button>
  );
}
