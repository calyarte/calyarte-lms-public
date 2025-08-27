import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./db";
import { env } from "./env";
import { emailOTP } from "better-auth/plugins";
import { resend } from "./resend";
// If your Prisma file is located elsewhere, you can change the path

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql", // or "mysql", "postgresql", ...etc
  }),

  socialProviders: {
    github: {
      clientId: env.AUTH_GITHUB_CLIENT_ID,
      clientSecret: env.AUTH_GITHUB_SECRET,
    },
  },
  plugins: [
    emailOTP({
      async sendVerificationOTP({ email, otp, type }) {
        if (type === "sign-in") {
          // Send the OTP for sign in
        } else if (type === "email-verification") {
          const { data, error } = await resend.emails.send({
            from: "Calyarte LMS <onboarding@resend.dev>",
            to: [email],
            subject: "Calyarte LMS - Verifier votre email",
            
            html: `<p>Votre OTP est : <strong> ${otp} </strong></p>`
          });
        } else {
          // Send the OTP for password reset
        }
      },
    }),
  ],

  logger: console,
});
