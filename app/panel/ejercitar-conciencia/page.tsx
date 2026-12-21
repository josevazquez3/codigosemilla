import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";

export default async function EjercitarConcienciaPage() {
  const session = await getSessionUser();
  if (session?.role === "Admin") redirect("/panel/ejercitar-conciencia/configuracion");
  redirect("/panel/ejercitar-conciencia/propuesta-del-dia");
}
