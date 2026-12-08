import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { UserRole } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

const SESSION_COOKIE_NAME = "fwdornach_session";
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7;

function normalizeUsername(username: string) {
  return username.trim().toLowerCase();
}

function assertPasswordLength(password: string) {
  if (password.length < 8) {
    throw new Error("Passwort muss mindestens 8 Zeichen lang sein.");
  }
}

function hashPassword(password: string, salt: string) {
  return scryptSync(password, salt, 64).toString("hex");
}

export function createPasswordHash(password: string) {
  const salt = randomBytes(16).toString("hex");

  return `${salt}:${hashPassword(password, salt)}`;
}

export function verifyPassword(password: string, storedHash: string) {
  const [salt, expectedHash] = storedHash.split(":");

  if (!salt || !expectedHash) {
    return false;
  }

  const actualHash = hashPassword(password, salt);

  return timingSafeEqual(
    Buffer.from(actualHash, "hex"),
    Buffer.from(expectedHash, "hex")
  );
}

function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

async function getSessionCookieValue() {
  const cookieStore = await cookies();

  return cookieStore.get(SESSION_COOKIE_NAME)?.value ?? null;
}

export const getCurrentSession = cache(async () => {
  const token = await getSessionCookieValue();

  if (!token) {
    return null;
  }

  const session = await prisma.session.findUnique({
    where: {
      tokenHash: hashSessionToken(token),
    },
    include: {
      user: true,
    },
  });

  if (!session || session.expiresAt <= new Date()) {
    return null;
  }

  return session;
});

export async function getCurrentUser() {
  const session = await getCurrentSession();

  return session?.user ?? null;
}

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireAdmin() {
  const user = await requireUser();

  if (user.role !== UserRole.ADMIN) {
    redirect("/dashboard");
  }

  return user;
}

export async function signIn(username: string, password: string) {
  const normalizedUsername = normalizeUsername(username);
  const user = await prisma.user.findUnique({
    where: {
      username: normalizedUsername,
    },
  });

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return null;
  }

  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  // Abgelaufene Sitzungen aufräumen, damit die Tabelle nicht endlos wächst.
  await prisma.session.deleteMany({
    where: { expiresAt: { lte: new Date() } },
  });

  await prisma.session.create({
    data: {
      tokenHash: hashSessionToken(token),
      expiresAt,
      userId: user.id,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    path: "/",
  });

  return {
    id: user.id,
    username: user.username,
    role: user.role,
  };
}

export async function signOut() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (token) {
    await prisma.session.deleteMany({
      where: {
        tokenHash: hashSessionToken(token),
      },
    });
  }

  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: new Date(0),
    path: "/",
  });
}

export async function createUserAccount({
  username,
  password,
  role,
}: {
  username: string;
  password: string;
  role: UserRole;
}) {
  const normalizedUsername = normalizeUsername(username);

  if (normalizedUsername.length < 3) {
    throw new Error("Benutzername muss mindestens 3 Zeichen lang sein.");
  }

  assertPasswordLength(password);

  return prisma.user.create({
    data: {
      username: normalizedUsername,
      passwordHash: createPasswordHash(password),
      role,
    },
    select: {
      id: true,
      username: true,
      role: true,
      createdAt: true,
    },
  });
}

/** Setzt ein neues Passwort und meldet den Benutzer auf anderen Geräten ab. */
export async function setUserPassword(userId: number, password: string) {
  assertPasswordLength(password);

  const currentSession = await getCurrentSession();

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: createPasswordHash(password) },
  });

  // Die eigene Sitzung bleibt bestehen.
  await prisma.session.deleteMany({
    where: { userId, id: { not: currentSession?.id } },
  });
}

export async function deleteUserAccount(userId: number) {
  await prisma.session.deleteMany({ where: { userId } });
  await prisma.user.delete({ where: { id: userId } });
}
