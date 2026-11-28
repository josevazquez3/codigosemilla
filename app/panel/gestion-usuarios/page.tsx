import { UsersManager } from "@/components/panel/UsersManager";
import { getSettings, listPadron, listUsers } from "@/lib/panel-data";
import { annotatePadron, peopleFromPadron } from "@/lib/padron";

export default async function GestionUsuariosPage() {
  const [users, people, settings] = await Promise.all([listUsers(), listPadron(), getSettings()]);
  const rows = annotatePadron(
    peopleFromPadron(people),
    users.map((user) => user.email),
  );

  return (
    <section className="mx-auto max-w-6xl">
      <UsersManager users={users} padron={rows} settings={settings} />
    </section>
  );
}
