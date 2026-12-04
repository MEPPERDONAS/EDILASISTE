import { AppShell } from "@/components/app-shell";
import { ChatWorkspace } from "@/components/chat-workspace";
import { requireSession } from "@/lib/auth";
import type { DocType } from "@/lib/types";
import { DOC_TYPE_LABELS } from "@/lib/types";

const TYPES: DocType[] = ["peticion", "informacion", "control", "proyecto", "seguimiento"];

export default async function NuevoPage(props: PageProps<"/app/nuevo">) {
  const user = await requireSession();
  const searchParams = await props.searchParams;
  const raw = Array.isArray(searchParams.type) ? searchParams.type[0] : searchParams.type;
  const initialType = TYPES.includes(raw as DocType) ? (raw as DocType) : undefined;

  return (
    <AppShell
      title="Nueva solicitud"
      subtitle={
        initialType
          ? `Plantilla: ${DOC_TYPE_LABELS[initialType]} · ${user.jal}`
          : `Diagnóstico, plan y borrador · ${user.jal}`
      }
    >
      <div className="mx-auto max-w-6xl">
        <ChatWorkspace user={user} initialType={initialType} />
      </div>
    </AppShell>
  );
}
