"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function CreateUserForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("USER");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
          role,
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | { error?: string; user?: { username: string } }
        | null;

      if (!response.ok) {
        setError(data?.error ?? "Benutzer konnte nicht erstellt werden.");
        return;
      }

      setUsername("");
      setPassword("");
      setRole("USER");
      setMessage(`Benutzer ${data?.user?.username ?? ""} wurde erstellt.`);
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <Label htmlFor="new-username">Benutzername</Label>
        <Input
          id="new-username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="neuer-benutzer"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="new-password">Passwort</Label>
        <Input
          id="new-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Mindestens 8 Zeichen"
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Rolle</Label>
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger>
            <SelectValue placeholder="Rolle wählen" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="USER">Benutzer</SelectItem>
            <SelectItem value="ADMIN">Administrator</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {message ? <p className="text-sm text-emerald-600">{message}</p> : null}

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Erstelle Benutzer..." : "Benutzer erstellen"}
      </Button>
    </form>
  );
}
