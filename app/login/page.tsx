import { redirect } from "next/navigation";
import Image from "next/image";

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
      <Card className="w-full max-w-md bg-card/90 py-0 shadow-xl backdrop-blur">
        <CardHeader className="border-b py-6">
          <Image src="/Logo.png" alt="Feuerwehr Dornach" width={44} height={55} className="mb-4" />
          <CardTitle className="text-2xl">Anmeldung</CardTitle>
          <CardDescription>
            Social Media Tool der Feuerwehr Dornach.
          </CardDescription>
        </CardHeader>
        <CardContent className="py-6">
          <LoginForm />
        </CardContent>
      </Card>
    </main>
  );
}
