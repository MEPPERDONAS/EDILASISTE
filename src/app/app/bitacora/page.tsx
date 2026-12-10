import { AppShell } from "@/components/app-shell";
import { BitacoraWorkspace } from "@/components/bitacora-workspace";
import { requireSession } from "@/lib/auth";

export default async function BitacoraPage() {
  const user = await requireSession();

  return (
    <AppShell
      title="Bitácora de gestión"
      subtitle="Seguimiento territorial · evidencias · compromisos"
    >
      <div className="mx-auto max-w-6xl">
        <BitacoraWorkspace ownerId={user.id} />
      </div>
    </AppShell>
  );
}
