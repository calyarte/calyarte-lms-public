"use client";

import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/themeToggle";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import UserDropdown from "./UserDropdown";
import { cn } from "@/lib/utils";

const navLinks = [
  { name: "Accueil", href: "/" },
  { name: "Formations", href: "/courses" },
  { name: "Ressources", href: "/resources" },
];

export function NavBar() {
  const { data: session, isPending } = authClient.useSession();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 md:px-6 lg:px-8 grid grid-cols-3 min-h-16 items-center">

        {/* Logo — gauche */}
        <Link href="/" className="flex items-center font-bold text-sm">
          CalyarteLMS.
        </Link>

        {/* Nav links — centre */}
        <nav className="hidden md:flex items-center justify-center gap-6">
          {navLinks.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "text-sm font-medium transition-colors",
                pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        {/* Actions — droite */}
        <div className="flex items-center justify-end gap-2">
          <ThemeToggle />
          {isPending ? null : session ? (
            <>
              <Link
                href="/my-courses"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                Mes formations
              </Link>
              <UserDropdown
                email={session.user.email}
                name={session.user.name ?? ""}
                image={session.user.image ?? ""}
              />
            </>
          ) : (
            <Link href="/login" className={buttonVariants({ size: "sm" })}>
              Se connecter
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
