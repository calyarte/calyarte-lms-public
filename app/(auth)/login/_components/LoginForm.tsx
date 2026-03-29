"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { authClient } from "@/lib/auth-client";
import { Loader2, Send, ShieldCheck } from "lucide-react";
import { IconBrandGithub } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

export function LoginForm() {
  const router = useRouter();

  // ── Admin (email + password) ──
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminPending, startAdminTransition] = useTransition();

  // ── User (OTP) ──
  const [userEmail, setUserEmail] = useState("");
  const [otpPending, startOtpTransition] = useTransition();
  const [githubPending, startGithubTransition] = useTransition();

  function handleAdmin() {
    startAdminTransition(async () => {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: adminEmail, password: adminPassword }),
      });

      if (res.ok) {
        toast.success("Connexion réussie");
        router.push("/dashboard");
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error(data.message ?? "Email ou mot de passe incorrect");
      }
    });
  }

  function signInWithOtp() {
    startOtpTransition(async () => {
      await authClient.emailOtp.sendVerificationOtp({
        email: userEmail,
        type: "sign-in",
        fetchOptions: {
          onSuccess: () => {
            toast.success("Code envoyé par email");
            router.push(`/verify-request?email=${encodeURIComponent(userEmail)}`);
          },
          onError: () => {
            toast.error("Erreur lors de l'envoi du code");
          },
        },
      });
    });
  }

  function signInWithGithub() {
    startGithubTransition(async () => {
      await authClient.signIn.social({
        provider: "github",
        callbackURL: "/my-courses",
        fetchOptions: {
          onError: (ctx) => {
            toast.error(ctx.error.message);
          },
        },
      });
    });
  }

  return (
    <Tabs defaultValue="user" className="w-full">
      <TabsList className="grid w-full grid-cols-2 mb-2">
        <TabsTrigger value="user">Utilisateur</TabsTrigger>
        <TabsTrigger value="admin">
          <ShieldCheck size={14} className="mr-1" />
          Admin
        </TabsTrigger>
      </TabsList>

      {/* ── User tab ── */}
      <TabsContent value="user">
        <Card>
          <CardHeader>
            <CardTitle>Bienvenue !</CardTitle>
            <CardDescription>Connectez-vous ou créez votre compte</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Button
              onClick={signInWithGithub}
              disabled={githubPending}
              variant="outline"
              className="w-full"
            >
              {githubPending ? (
                <Loader2 size={16} className="animate-spin mr-1" />
              ) : (
                <IconBrandGithub size={16} className="mr-1" />
              )}
              Continuer avec GitHub
            </Button>

            <div className="relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:flex after:items-center after:z-0 after:border-t after:border-border">
              <span className="relative z-10 bg-card px-2 text-muted-foreground">
                ou avec email
              </span>
            </div>

            <div className="grid gap-2">
              <Label>Email</Label>
              <Input
                type="email"
                placeholder="vous@exemple.com"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && signInWithOtp()}
              />
              <Button onClick={signInWithOtp} disabled={otpPending || !userEmail}>
                {otpPending ? (
                  <Loader2 size={16} className="animate-spin mr-1" />
                ) : (
                  <Send size={16} className="mr-1" />
                )}
                Recevoir un code par email
              </Button>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* ── Admin tab ── */}
      <TabsContent value="admin">
        <Card>
          <CardHeader>
            <CardTitle>Espace administrateur</CardTitle>
            <CardDescription>Accès réservé aux administrateurs</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid gap-2">
              <Label>Email</Label>
              <Input
                type="email"
                placeholder="admin@exemple.com"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label>Mot de passe</Label>
              <Input
                type="password"
                placeholder="••••••••"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdmin()}
              />
            </div>
            <Button
              onClick={handleAdmin}
              disabled={adminPending || !adminEmail || !adminPassword}
            >
              {adminPending ? (
                <Loader2 size={16} className="animate-spin mr-1" />
              ) : (
                <ShieldCheck size={16} className="mr-1" />
              )}
              Se connecter
            </Button>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
