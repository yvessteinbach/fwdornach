import { Palette, UserCog, Users } from "lucide-react";

import { CreateUserForm } from "@/components/admin/create-user-form";
import { UserList } from "@/components/admin/user-list";
import { PageHeader } from "@/components/page-header";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { formatDisplayDate } from "@/lib/dashboard-format";
import { prisma } from "@/lib/prisma";

export default async function EinstellungenPage() {
  const currentUser = await requireUser();
  const isAdmin = currentUser.role === "ADMIN";

  // Die Kontoliste wird nur für Admins geladen.
  const users = isAdmin
    ? await prisma.user.findMany({
        orderBy: [{ role: "asc" }, { username: "asc" }],
        select: { id: true, username: true, role: true, createdAt: true },
      })
    : [];

  return (
    <div className="w-full max-w-5xl">
      <PageHeader title="Einstellungen" description="Darstellung und Konten verwalten." />

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="size-5 text-primary" />
              Darstellung
            </CardTitle>
            <CardDescription>Das Farbschema gilt für diesen Browser.</CardDescription>
          </CardHeader>
          <CardContent>
            <ThemeSwitcher />
          </CardContent>
        </Card>

        {isAdmin ? (
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCog className="size-5 text-primary" />
                  Neues Konto
                </CardTitle>
                <CardDescription>
                  Die öffentliche Registrierung ist deaktiviert.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CreateUserForm />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="size-5 text-primary" />
                  Bestehende Konten
                </CardTitle>
                <CardDescription>{users.length} Benutzer mit ihrer Rolle.</CardDescription>
              </CardHeader>
              <CardContent>
                <UserList
                  currentUserId={currentUser.id}
                  users={users.map((user) => ({
                    id: user.id,
                    username: user.username,
                    role: user.role,
                    createdAt: formatDisplayDate(user.createdAt.toISOString()),
                  }))}
                />
              </CardContent>
            </Card>
          </div>
        ) : null}
      </div>
    </div>
  );
}
