"use client";

import { ThemeToggle } from "@/components/ui/themeToggle";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export default function Home() {

  const router = useRouter();
  const { 
        data: session, 
    } = authClient.useSession();

    async function signOut() {
      await authClient.signOut({
        fetchOptions:{
          onSuccess: () => {
            router.push("/");
          }
        }
      })
    }

  return (
    <div>
      <ThemeToggle/>

      {session ? (
        <div>
          <p>{session.user.name} </p>
          <Button onClick={signOut}> Logout </Button>
        </div>
      ) :
        (<Button> Login </Button>)
      }
    </div>

  );
}
