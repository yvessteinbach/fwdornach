import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";

import { LoginForm } from "@/components/auth/login-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,rgba(220,38,38,0.16),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(251,191,36,0.18),transparent_28%),linear-gradient(180deg,rgba(15,23,42,0.03),transparent_100%)] px-4">
      <Card className="w-full max-w-md border-white/50 bg-background/90 py-0 shadow-xl backdrop-blur">
        <CardHeader className="border-b py-6">
          <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-red-600/10 text-red-600">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl">Anmeldung</CardTitle>
          <CardDescription>
            Zugriff auf das Social Media Tool erfolgt ausschliesslich über Benutzerkonten aus dem Admin Panel.
          </CardDescription>
        </CardHeader>
        <CardContent className="py-6">
          <LoginForm />
        </CardContent>
      </Card>
    </main>
  );
}
