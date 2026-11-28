import { PadronBoard } from "@/components/panel/PadronBoard";
import { getSettings, listPadron, listUsers } from "@/lib/panel-data";
import { annotatePadron, peopleFromPadron } from "@/lib/padron";

export default async function PadronUsuariosPage() {
  const [people, users, settings] = await Promise.all([
    listPadron(),
    listUsers(),
    getSettings(),
  ]);
  const bulkPadron = annotatePadron(
    peopleFromPadron(people),
    users.map((user) => user.email),
  );

  return (
    <section className="mx-auto max-w-6xl">
      <PadronBoard people={people} bulkPadron={bulkPadron} settings={settings} />
    </section>
  );
}
