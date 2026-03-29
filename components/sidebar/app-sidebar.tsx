"use client";

import * as React from "react";
import {
  IconBook,
  IconDashboard,
  IconHelp,
  IconInnerShadowTop,
  IconSettings,
  IconFlag,
} from "@tabler/icons-react";

import { NavMain } from "@/components/sidebar/nav-main";
import { NavSecondary } from "@/components/sidebar/nav-secondary";
import { NavUser } from "@/components/sidebar/nav-user";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Link from "next/link";

const navMain = [
  {
    title: "Tableau de bord",
    url: "/dashboard",
    icon: IconDashboard,
    exact: true,
  },
  {
    title: "Formations",
    url: "/dashboard/courses",
    icon: IconBook,
  },
  {
    title: "Campagnes",
    url: "/dashboard/campaigns",
    icon: IconFlag,
  },
];

const navSecondary = [
  {
    title: "Paramètres",
    url: "#",
    icon: IconSettings,
  },
  {
    title: "Aide",
    url: "#",
    icon: IconHelp,
  },
];

type Admin = { name: string; email: string };

export function AppSidebar({
  admin,
  ...props
}: React.ComponentProps<typeof Sidebar> & { admin: Admin }) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <Link href="/dashboard">
                <IconInnerShadowTop className="!size-5" />
                <span className="text-base font-semibold">CALYARTE LMS.</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={navMain} />
        <NavSecondary items={navSecondary} className="mt-auto" />
      </SidebarContent>

      <SidebarFooter>
        <NavUser admin={admin} />
      </SidebarFooter>
    </Sidebar>
  );
}
