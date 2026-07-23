import type { Metadata } from "next";
import "../globals.css";

import { AppSidebar } from "@/components/app-sidebar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { ModeToggle } from "@/components/theme/modetoggle";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Feuerwehr Dornach - Social Media Tool",
  description: "Created by Yves Steinbach uploaded and maintained in Sovora",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireUser();

  return (
    <SidebarProvider>
      <AppSidebar
        user={{
          name: user.username,
          email: user.role === "ADMIN" ? "Administrator" : "Benutzer",
          role: user.role,
        }}
      />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center">
          <div className="w-full flex flex-row items-center justify-between gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <div className="px-4">
              <ModeToggle />
            </div>
          </div>
        </header>
        <div className="flex align-center justify-center">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
