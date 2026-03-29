"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { authClient } from "@/lib/auth-client";
import { Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

export default function VerifyRequest() {
  const router = useRouter();
  const [otp, setOTP] = useState("");
  const [emailPending, startTransition] = useTransition();
  const params = useSearchParams();
  const email = params.get("email") as string;
  const isOTPCompleted = otp.length === 6;

  function verifyOTP() {
    startTransition(async () => {
        console.log("Email:", email, "OTP:", otp);

      await authClient.signIn.emailOtp({
        email: email,
        otp: otp,
        fetchOptions: {
          onSuccess: () => {
            toast.success("Email vérifié. Bienvenue !");
            router.push(`/my-courses`);
          },
          onError: () => {
            toast.error("Erreur de vérification du mail/OTP.");
          },
        },
      });
    });
  }
  return (
    <Card className="w-full mx-auto">
      <CardHeader className="text-center">
        <CardTitle>Veuillez consultez vos mails.</CardTitle>
        <CardDescription>
          Nous avons envoyé un code de vérification à votre adresse email.
          Ouvrez le mail et coller ou saisissez le code ci dessous.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="flex flex-col items-center space-y-2">
          <InputOTP
            value={otp}
            onChange={(value) => setOTP(value)}
            maxLength={6}
            className="gap-É"
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
            </InputOTPGroup>
            <InputOTPGroup>
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
          <p className="text-sm text-muted-foreground">
            Entrer le code à 6 chiffres envoyé à votre mail.
          </p>
        </div>

        <Button
          onClick={verifyOTP}
          disabled={emailPending || !isOTPCompleted}
          className="w-full"
        >
          {emailPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>chargement...</span>
            </>
          ) : (
            <>Vérifier mon compte.</>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
