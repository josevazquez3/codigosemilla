import { unstable_noStore as noStore } from "next/cache";
import { connection } from "next/server";
import { ActivacionesBoard } from "@/components/panel/ActivacionesBoard";
import { getSessionUser } from "@/lib/auth";
import {
  findUserByEmail,
  getSettings,
  listActivationPermissionIds,
  listActivations,
} from "@/lib/panel-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export default async function ActivacionesPage() {
  await connection();
  noStore();
  const session = await getSessionUser();
  const [activations, settings, user] = await Promise.all([
    listActivations(),
    getSettings(),
    session ? findUserByEmail(session.email) : null,
  ]);
  const canManage = session?.role === "Admin" || user?.role === "Admin";
  const allowedIds = canManage
    ? null
    : user?.role === "Usuario Membresía"
      ? await listActivationPermissionIds(user.id ?? 0)
      : null;

  return (
    <section className="mx-auto max-w-6xl">
      <ActivacionesBoard
        activations={activations}
        canManage={canManage}
        allowedIds={allowedIds}
        blockedMessage={settings.messageBlockedVideo}
      />
    </section>
  );
}
