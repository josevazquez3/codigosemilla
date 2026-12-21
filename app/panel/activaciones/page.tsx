import { ActivacionesBoard } from "@/components/panel/ActivacionesBoard";
import { getSessionUser } from "@/lib/auth";
import { findUserByEmail, listActivations } from "@/lib/panel-data";

export const dynamic = "force-dynamic";

export default async function ActivacionesPage() {
  const session = await getSessionUser();
  const [activations, user] = await Promise.all([
    listActivations(),
    session ? findUserByEmail(session.email) : null,
  ]);
  const canManage = session?.role === "Admin" || user?.role === "Admin";

  return (
    <section className="mx-auto max-w-6xl">
      <ActivacionesBoard activations={activations} canManage={canManage} />
    </section>
  );
}
