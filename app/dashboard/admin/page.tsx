import { UserCog } from "lucide-react";

import { CreateUserForm } from "@/components/admin/create-user-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AdminUsersPage() {
  await requireAdmin();

  const users = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { username: "asc" }],
    select: {
      id: true,
      username: true,
      role: true,
      createdAt: true,
    },
  });

  return (
    <div className="w-full max-w-6xl px-4 pb-8 sm:px-6">
      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card className="py-0">
          <CardHeader className="border-b py-6">
            <CardTitle className="flex items-center gap-2">
              <UserCog className="h-5 w-5 text-red-600" />
              Benutzerverwaltung
            </CardTitle>
            <CardDescription>
              Öffentliche Registrierung ist deaktiviert. Neue Logins werden ausschließlich hier erstellt.
            </CardDescription>
          </CardHeader>
          <CardContent className="py-6">
            <CreateUserForm />
          </CardContent>
        </Card>

        <Card className="py-0">
          <CardHeader className="border-b py-6">
            <CardTitle>Bestehende Konten</CardTitle>
            <CardDescription>
              Aktive Benutzer mit ihrer aktuellen Rolle.
            </CardDescription>
          </CardHeader>
          <CardContent className="py-6">
            <div className="space-y-3">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="flex flex-col gap-2 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium">{user.username}</p>
                    <p className="text-sm text-muted-foreground">
                      Erstellt am{" "}
                      {user.createdAt.toLocaleDateString("de-CH", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <span className="inline-flex w-fit rounded-full border px-3 py-1 text-xs font-semibold text-muted-foreground">
                    {user.role}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
