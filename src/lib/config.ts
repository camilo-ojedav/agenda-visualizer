export const isClerkConfigured =
  Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
  Boolean(process.env.CLERK_SECRET_KEY);

export const isDatabaseConfigured = Boolean(process.env.DATABASE_URL);

/**
 * Correos autorizados para editar la agenda. Solo estas cuentas (de Clerk)
 * pueden entrar al panel /admin y guardar cambios.
 */
export const adminEmails = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

export const appMode = {
  auth: isClerkConfigured ? "clerk" : "demo",
  storage: isDatabaseConfigured ? "neon" : "local",
} as const;
