"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { GithubIcon, Loader, Loader2, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition, useState } from "react";
import { toast } from "sonner";

export function LoginForm(){

        const router = useRouter();
        const [githubPending, startGithubTransition] = useTransition();
        const [emailPending, startEmailTransition] = useTransition()
        const [email, setEmail] = useState("");

    async function signInWithGithub(){
        startGithubTransition(async () => {
            await authClient.signIn.social({
            provider: 'github',
            callbackURL: "/",
            fetchOptions: {
                onSuccess: () => {
                    toast.success('Connexion réussi. Vous serez redirigé à l\'accueil')
                },
                onError: (error) => {
                    toast.error(error.error.message)
                }
            }

        })
        })
    }

    function signInWithEmail(){
        startEmailTransition(async () => {
            await authClient.emailOtp.sendVerificationOtp({
                email: email,
                type: "email-verification",
                fetchOptions: {
                    onSuccess: () => {
                        toast.success('Email envoyé');
                        router.push(`/verify-request?email=${email}`)
                    },
                    onError: () => {
                        toast.error("Erreur d'envoie du mail");
                    }
                }

            })
        })
    }

    return (
        <Card>
                    <CardHeader>
                        <CardTitle>
                          Bienvenue !
                        </CardTitle>
                          <CardDescription>
                            Connectez vous avec votre compte email
                          </CardDescription>
                    </CardHeader>

                    <CardContent className="flex flex-col gap-4">
                        <Button 
                        onClick={signInWithGithub} 
                        disabled= {githubPending}
                        className="w-full" variant="outline">

                            { githubPending ? (
                                <>
                                <Loader className="size-4 animate-spin" />
                                <span>chargement...</span>
                                </>
                            ) : (
                                <>
                                <GithubIcon className="size-4"  />
                            Se connecter avec github
                                </>
                            ) }

                            
                        </Button>
                        <div className="relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:flex after:items-center after:z-0 after:border-t after:border-border">
                            <span className="relative z-10 bg-card px-2 text-muted-foreground">ou continuer avec</span>
                        </div>

                        <div className="grid gap-3">
                            <div className="grid gap-2">
                                <Label htmlFor="Email" >Email</Label>
                                <Input value={email} 
                                onChange={(e) => setEmail(e.target.value)}
                                type="email" placeholder="dev.calyart@gmail.com"></Input>
                                <Button onClick={signInWithEmail} 
                                disabled={emailPending}>
                                    { emailPending ? (
                                <>
                                <Loader2 className="size-4 animate-spin" />
                                <span>chargement...</span>
                                </>
                            ) : (
                                <>
                                <Send className="size-4" />
                                Continuer avec email
                                </>
                            ) }
                                </Button>
                            </div>

                        </div>
                    </CardContent>
                </Card>
    )
}