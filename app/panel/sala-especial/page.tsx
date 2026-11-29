import { unstable_noStore as noStore } from "next/cache";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { SalaEspecialBoard } from "@/components/panel/SalaEspecialBoard";
import { getSessionUser } from "@/lib/auth";
import { findUserByEmail, listSpecialRooms } from "@/lib/panel-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export default async function SalaEspecialPage() {
  await connection();
  noStore();
  const session = await getSessionUser();
  const [rooms, user] = await Promise.all([
    listSpecialRooms(),
    session ? findUserByEmail(session.email) : null,
  ]);
  if (session?.role !== "Admin" && session?.role !== "Usuario Membresía" && user?.role !== "Admin") {
    redirect("/panel");
  }
  const canManage = session?.role === "Admin" || user?.role === "Admin";

  return (
    <section className="mx-auto max-w-6xl">
      <SalaEspecialBoard rooms={rooms} canManage={canManage} />
    </section>
  );
}
