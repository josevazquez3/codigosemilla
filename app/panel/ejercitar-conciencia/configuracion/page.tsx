import { redirect } from "next/navigation";
import { ConcienciaConfigBoard } from "@/components/panel/ConcienciaConfigBoard";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ConcienciaConfigPage() {
  const session = await getSessionUser();
  if (session?.role !== "Admin") redirect("/panel/ejercitar-conciencia/propuesta-del-dia");

  return (
    <section className="mx-auto max-w-6xl">
      <ConcienciaConfigBoard />
    </section>
  );
}
