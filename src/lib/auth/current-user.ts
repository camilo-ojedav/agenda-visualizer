import { currentUser } from "@clerk/nextjs/server";
import { isClerkConfigured } from "@/lib/config";

export type AppUser = {
  id: string;
  name: string;
  email?: string;
  isDemo: boolean;
};

export async function getCurrentAppUser(): Promise<AppUser | null> {
  if (!isClerkConfigured) {
    return {
      id: "demo-admin",
      name: "Modo demo",
      email: "demo@local",
      isDemo: true,
    };
  }

  const user = await currentUser();
  if (!user) {
    return null;
  }

  const email = user.primaryEmailAddress?.emailAddress;
  const name =
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    email ||
    "Usuario";

  return { id: user.id, name, email, isDemo: false };
}
