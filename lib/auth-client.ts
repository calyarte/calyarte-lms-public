import { createAuthClient } from "better-auth/react";
import { emailOTPClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [emailOTPClient()],
});

// signIn.emailAndPassword est disponible nativement dans better-auth
// quand emailAndPassword: { enabled: true } est configuré côté serveur
export const { signIn, signUp, signOut, useSession } = authClient;
