import { ADMIN_COOKIE, deleteAdminSession } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const token = req.cookies.get(ADMIN_COOKIE)?.value;

  if (token) {
    await deleteAdminSession(token);
  }

  const res = NextResponse.json({ message: "Déconnecté" });
  res.cookies.set(ADMIN_COOKIE, "", { maxAge: 0, path: "/" });
  return res;
}
