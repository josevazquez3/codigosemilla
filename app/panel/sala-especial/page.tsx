import { unstable_noStore as noStore } from "next/cache";
import { redirect } from "next/navigation";
import { SalaEspecialBoard } from "@/components/panel/SalaEspecialBoard";
import { getSessionUser } from "@/lib/auth";
import { listSpecialRooms } from "@/lib/panel-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function SalaEspecialPage() {
  noStore();
  const [rooms, session] = await Promise.all([listSpecialRooms(), getSessionUser()]);
  if (session?.role !== "Admin" && session?.role !== "Usuario Membresía") {
    redirect("/panel");
  }

  return (
    <section className="mx-auto max-w-6xl">
      <SalaEspecialBoard rooms={rooms} canManage={session?.role === "Admin"} />
    </section>
  );
}
