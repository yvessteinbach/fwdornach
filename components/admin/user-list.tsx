"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Trash2 } from "lucide-react";

import { EditDialog } from "@/components/edit-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type UserEntry = {
  id: number;
  username: string;
  role: "ADMIN" | "USER";
  createdAt: string;
};

type Action = { type: "password" | "delete"; user: UserEntry };

function UserActionDialog({
  action: { type, user },
  onClose,
  onDone,
}: {
  action: Action;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isDelete = type === "delete";

  const submit = async () => {
    if (!isDelete && password !== confirmation) {
      setError("Die beiden Kennwörter stimmen nicht überein.");
      return;
    }

    setError(null);
    setIsSaving(true);

    try {
      const response = await fetch(`/api/users/${user.id}`, {
        method: isDelete ? "DELETE" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: isDelete ? undefined : JSON.stringify({ password }),
      });

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(result?.error ?? "Aktion fehlgeschlagen.");
        return;
      }

      onDone(
        isDelete
          ? `Benutzer ${user.username} wurde gelöscht.`
          : `Das Kennwort von ${user.username} wurde geändert.`
      );
    } catch {
      setError("Aktion fehlgeschlagen.");
    } finally {
      setIsSaving(false);
    }
  };

  const passwordField = (id: string, label: string, value: string, setValue: (v: string) => void) => (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="password"
        autoComplete="new-password"
        placeholder="Mindestens 8 Zeichen"
        minLength={8}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        required
      />
    </div>
  );

  return (
    <EditDialog
      title={isDelete ? "Benutzer löschen" : `Kennwort für ${user.username}`}
      saveLabel={isDelete ? "Löschen" : "Kennwort ändern"}
      destructive={isDelete}
      error={error}
      isSaving={isSaving}
      onClose={onClose}
      onSave={submit}
    >
      {isDelete ? (
        <p className="text-sm text-muted-foreground">
          Soll das Konto <strong className="text-foreground">{user.username}</strong> wirklich
          gelöscht werden? Das lässt sich nicht rückgängig machen.
        </p>
      ) : (
        <>
          {passwordField("neues-kennwort", "Neues Kennwort", password, setPassword)}
          {passwordField("kennwort-wiederholen", "Kennwort wiederholen", confirmation, setConfirmation)}
        </>
      )}
    </EditDialog>
  );
}

export function UserList({ users, currentUserId }: { users: UserEntry[]; currentUserId: number }) {
  const router = useRouter();
  const [action, setAction] = useState<Action | null>(null);
  const [message, setMessage] = useState("");

  const open = (type: Action["type"], user: UserEntry) => {
    setMessage("");
    setAction({ type, user });
  };

  return (
    <>
      <ul className="divide-y">
        {users.map((user) => (
          <li key={user.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold uppercase">
              {user.username.slice(0, 2)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{user.username}</p>
              <p className="truncate text-xs text-muted-foreground">
                {user.role === "ADMIN" ? "Administrator" : "Benutzer"} · seit {user.createdAt}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Kennwort ändern"
              aria-label={`Kennwort von ${user.username} ändern`}
              onClick={() => open("password", user)}
            >
              <KeyRound />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              title={user.id === currentUserId ? "Eigenes Konto" : "Löschen"}
              aria-label={`${user.username} löschen`}
              disabled={user.id === currentUserId}
              onClick={() => open("delete", user)}
            >
              <Trash2 />
            </Button>
          </li>
        ))}
      </ul>

      {message ? (
        <p role="status" className="mt-4 text-sm text-emerald-600">
          {message}
        </p>
      ) : null}

      {action ? (
        <UserActionDialog
          action={action}
          onClose={() => setAction(null)}
          onDone={(text) => {
            setAction(null);
            setMessage(text);
            router.refresh();
          }}
        />
      ) : null}
    </>
  );
}
