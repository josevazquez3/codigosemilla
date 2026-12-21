import { ConcienciaPropuestaBoard } from "@/components/panel/ConcienciaPropuestaBoard";
import { getSessionUser } from "@/lib/auth";
import { listConcienciaProposals } from "@/lib/panel-data";

export const dynamic = "force-dynamic";

export default async function ConcienciaPropuestaPage() {
  const session = await getSessionUser();
  const canManage = session?.role === "Admin";
  const proposals = await listConcienciaProposals({ memberOnly: !canManage });

  return (
    <section className="mx-auto max-w-6xl">
      <ConcienciaPropuestaBoard proposals={proposals} canManage={canManage} />
    </section>
  );
}
