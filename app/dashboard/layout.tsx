import type { Metadata } from "next";

import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Feuerwehr Dornach - Social Media Tool",
  description: "Created by Yves Steinbach uploaded and maintained in Sovora",
};

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireUser();

  return (
    <SidebarProvider>
      <AppSidebar user={{ name: user.username, role: user.role }} />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center px-4">
          <SidebarTrigger className="-ml-1" />
        </header>
        <div className="flex justify-center px-4 pb-10 sm:px-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
