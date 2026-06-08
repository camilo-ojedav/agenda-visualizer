import { adminEmails, isClerkConfigured } from "@/lib/config";
import { getCurrentAppUser, type AppUser } from "./current-user";

export type AdminCheck =
  | { ok: true; user: AppUser }
  | { ok: false; reason: "signed-out" | "forbidden" };

export async function checkAdmin(): Promise<AdminCheck> {
  const user = await getCurrentAppUser();

  // Modo demo (sin Clerk): se permite editar para desarrollo local.
  if (!isClerkConfigured) {
    return user ? { ok: true, user } : { ok: false, reason: "signed-out" };
  }

  if (!user) {
    return { ok: false, reason: "signed-out" };
  }

  // Si no se definió allowlist, cualquier sesión válida es admin
  // (la UI muestra una advertencia para que configures ADMIN_EMAILS).
  if (adminEmails.length === 0) {
    return { ok: true, user };
  }

  const email = user.email?.toLowerCase();
  if (email && adminEmails.includes(email)) {
    return { ok: true, user };
  }

  return { ok: false, reason: "forbidden" };
}

export async function requireAdmin(): Promise<AppUser> {
  const result = await checkAdmin();
  if (!result.ok) {
    throw new Error(
      result.reason === "signed-out" ? "No autenticado" : "No autorizado",
    );
  }
  return result.user;
}
