import { prisma } from "@/lib/db";
import {
  ADMIN_COOKIE,
  createAdminSession,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email et mot de passe requis" },
        { status: 400 }
      );
    }

    const admin = await prisma.adminUser.findUnique({ where: { email } });

    if (!admin) {
      return NextResponse.json(
        { message: "Email ou mot de passe incorrect" },
        { status: 401 }
      );
    }

    const valid = await verifyAdminPassword(password, admin.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { message: "Email ou mot de passe incorrect" },
        { status: 401 }
      );
    }

    const token = await createAdminSession(admin.id);

    const res = NextResponse.json({
      message: "Connexion réussie",
      admin: { id: admin.id, name: admin.name, email: admin.email },
    });

    res.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 jours
    });

    return res;
  } catch (e) {
    console.error("[admin/login]", e);
    return NextResponse.json(
      { message: "Erreur serveur", detail: String(e) },
      { status: 500 }
    );
  }
}
