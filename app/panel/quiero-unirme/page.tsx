import { unstable_noStore as noStore } from "next/cache";
import { JoinBoard } from "@/components/panel/JoinBoard";
import { getSettings, listApplications, listUsers } from "@/lib/panel-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function QuieroUnirmePage() {
  noStore();
  const [applications, users, settings] = await Promise.all([
    listApplications(),
    listUsers(),
    getSettings(),
  ]);

  return (
    <section className="mx-auto max-w-6xl">
      <JoinBoard applications={applications} users={users} settings={settings} />
    </section>
  );
}
