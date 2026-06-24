"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import {
  BadgePlus,
  ChartColumn,
  FireExtinguisher,
  Siren,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  user: {
    name: string
    email: string
    role: "ADMIN" | "USER"
  }
}) {
  const navMain = [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: ChartColumn,
    },
    {
      title: "Eins\u00e4tze",
      url: "/dashboard/einsatz",
      icon: Siren,
      groupTitle: true,
      items: [
        {
          title: "Alle Eins\u00e4tze",
          url: "/dashboard/einsatz",
        },
        {
          title: "Einsatz erstellen",
          url: "/dashboard/einsatz/erstellen",
        },
      ],
    },
    {
      title: "\u00dcbungen",
      url: "/dashboard/uebung",
      icon: FireExtinguisher,
      groupTitle: true,
      items: [
        {
          title: "Alle \u00dcbungen",
          url: "/dashboard/uebung",
        },
        {
          title: "\u00dcbung erstellen",
          url: "/dashboard/uebung/erstellen",
        },
      ],
    },
    ...(user.role === "ADMIN"
      ? [
          {
            title: "Admin",
            url: "/dashboard/admin",
            icon: BadgePlus,
            items: [
              {
                title: "Benutzerkonten",
                url: "/dashboard/admin",
              },
            ],
          },
        ]
      : []),
  ]

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/dashboard">
                <div className="items-center justify-center rounded-lg">
                  <Image src="/Logo.png" alt="Logo" width={26} height={32} />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">Social Media Tool</span>
                  <span className="truncate text-xs">Feuerwehr Dornach</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
