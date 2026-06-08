import Link from "next/link";
import { SignIn, SignOutButton, UserButton } from "@clerk/nextjs";
import { ShieldAlert, TestTube2 } from "lucide-react";
import { AdminBoard } from "@/features/agenda/admin-board";
import { checkAdmin } from "@/lib/auth/require-admin";
import { adminEmails, isClerkConfigured } from "@/lib/config";
import { listBlocksInRange } from "@/lib/db/blocks-repository";
import { getSettings } from "@/lib/db/settings-repository";
import { publicWeekStart } from "@/lib/domain/agenda";
import {
  formatWeekRange,
  isValidIso,
  weekDays,
  weekStartIso,
} from "@/lib/time/week";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const check = await checkAdmin();

  if (!check.ok) {
    return (
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        {check.reason === "signed-out" ? (
          <div className="flex flex-col items-center gap-6">
            <div className="text-center">
              <h1 className="text-xl font-semibold">Acceso de administrador</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Inicia sesión para editar tu agenda.
              </p>
            </div>
            <SignIn />
          </div>
        ) : (
          <ForbiddenCard />
        )}
      </main>
    );
  }

  const { week } = await searchParams;
  const settings = await getSettings();
  const weekStart = isValidIso(week)
    ? weekStartIso(week)
    : publicWeekStart(settings);
  const days = weekDays(weekStart, settings.showWeekends);
  const blocks = await listBlocksInRange(weekStart, days[days.length - 1]);

  return (
    <AdminBoard
      settings={settings}
      days={days}
      weekStart={weekStart}
      weekRangeLabel={formatWeekRange(weekStart)}
      blocks={blocks}
      isDemo={!isClerkConfigured}
      allowlistConfigured={adminEmails.length > 0}
      userControl={isClerkConfigured ? <UserButton /> : <DemoChip />}
    />
  );
}

function ForbiddenCard() {
  return (
    <div className="flex max-w-md flex-col items-center gap-4 rounded-2xl border border-border bg-card p-8 text-center">
      <ShieldAlert className="h-10 w-10 text-rose-500" aria-hidden />
      <div>
        <h1 className="text-lg font-semibold">No autorizado</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tu cuenta no está en la lista de administradores. Si esta agenda es
          tuya, agrega tu correo a la variable ADMIN_EMAILS.
        </p>
      </div>
      <div className="flex gap-2">
        <Link
          href="/"
          className="inline-flex h-10 items-center rounded-lg border border-border px-4 text-sm font-medium hover:bg-card-muted"
        >
          Volver al inicio
        </Link>
        <SignOutButton>
          <button className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90">
            Cerrar sesión
          </button>
        </SignOutButton>
      </div>
    </div>
  );
}

function DemoChip() {
  return (
    <span className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 text-sm font-medium text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
      <TestTube2 className="h-4 w-4" aria-hidden />
      Demo
    </span>
  );
}
