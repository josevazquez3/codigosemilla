"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, FileText, Flower2, Music, Pencil, Trash2, Video, X } from "lucide-react";
import { deleteConcienciaProposalAction } from "@/app/panel/actions";
import { ConcienciaProposalModal } from "@/components/panel/ConcienciaProposalModal";
import { extractDriveId } from "@/lib/drive-title";
import type { ConcienciaKind, PanelConcienciaProposal } from "@/lib/panel-data";
import { extractYouTubeId } from "@/lib/youtube";

function formatDay(value: string) {
  const [year, month, day] = value.slice(0, 10).split("-");
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
}

const kindLabel: Record<ConcienciaKind, string> = {
  audio: "Audio",
  pdf: "PDF",
  video: "Video",
};

function KindIcon({ kind }: { kind: ConcienciaKind }) {
  if (kind === "audio") return <Music size={14} />;
  if (kind === "pdf") return <FileText size={14} />;
  return <Video size={14} />;
}

function previewSrc(item: PanelConcienciaProposal) {
  if (item.kind === "video") {
    const id = extractYouTubeId(item.url);
    return id ? `https://www.youtube.com/embed/${id}` : item.url;
  }
  const driveId = extractDriveId(item.url);
  return driveId ? `https://drive.google.com/file/d/${driveId}/preview` : item.url;
}

export function ConcienciaPropuestaBoard({
  proposals,
  canManage = false,
}: {
  proposals: PanelConcienciaProposal[];
  canManage?: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [viewing, setViewing] = useState<PanelConcienciaProposal | null>(null);
  const [editing, setEditing] = useState<PanelConcienciaProposal | null>(null);
  const [notice, setNotice] = useState("");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return proposals;
    return proposals.filter((item) => {
      const date = formatDay(item.scheduledDate);
      return (
        item.title.toLowerCase().includes(needle) ||
        date.includes(needle) ||
        kindLabel[item.kind].toLowerCase().includes(needle)
      );
    });
  }, [proposals, query]);

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8f3e3] text-[#4f7a58]">
          <Flower2 size={26} />
        </div>
        <div>
          <p className="text-[11px] tracking-[0.18em] text-[#6f8a74] uppercase">Ejercitar Conciencia</p>
          <h1 className="font-heading text-4xl text-primary uppercase md:text-5xl">Propuesta del Día</h1>
          <p className="mt-2 text-sm text-primary/80">
            {canManage
              ? "Todas las propuestas programadas. Cada audio, PDF o video es un registro distinto."
              : "Las propuestas que el administrador habilitó para hoy."}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por fecha o título..."
          className="w-full min-w-[240px] flex-1 rounded-full border border-[#d7e6d3] bg-white px-5 py-3 text-sm text-foreground outline-none focus:border-[#4f7a58]"
        />
      </div>

      {notice ? <p className="text-sm text-[#7a3a34]">{notice}</p> : null}

      <div className="overflow-hidden rounded-3xl border border-[#d7e6d3] bg-white shadow-sm shadow-primary/5">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#e3eee0] bg-[#f7faf5] text-[11px] tracking-[0.16em] text-[#6f8a74] uppercase">
                <th className="px-5 py-4 font-medium">Fecha</th>
                <th className="px-5 py-4 font-medium">Título</th>
                <th className="px-5 py-4 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-5 py-12 text-center text-sm text-muted-foreground italic">
                    {proposals.length === 0
                      ? canManage
                        ? "Todavía no hay propuestas. Cargalas desde Configuración."
                        : "Hoy no hay una propuesta publicada."
                      : "No hay propuestas que coincidan con la búsqueda."}
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="border-b border-[#f0f5ee]">
                    <td className="px-5 py-4 text-muted-foreground">
                      {formatDay(item.scheduledDate)} · {item.scheduledTime}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-primary">{item.title || "Sin título"}</p>
                      <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[#e8f3e3] px-2.5 py-1 text-[10px] tracking-[0.12em] text-[#2d4739] uppercase">
                        <KindIcon kind={item.kind} />
                        {kindLabel[item.kind]}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setViewing(item)}
                          className="rounded-full p-2 text-[#2d4739] hover:bg-[#e8f3e3]"
                          aria-label="Ver"
                          title="Ver"
                        >
                          <Eye size={16} />
                        </button>
                        {canManage ? (
                          <>
                            <button
                              type="button"
                              onClick={() => setEditing(item)}
                              className="rounded-full p-2 text-[#2d4739] hover:bg-[#e8f3e3]"
                              aria-label="Editar"
                              title="Editar"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!window.confirm(`¿Eliminar la propuesta ${item.title}?`)) return;
                                const formData = new FormData();
                                formData.set("id", String(item.id));
                                const result = await deleteConcienciaProposalAction(formData);
                                if (result && "error" in result && result.error) {
                                  setNotice(result.error);
                                  return;
                                }
                                router.refresh();
                              }}
                              className="rounded-full p-2 text-[#7a3a34] hover:bg-[#f8e6e4]"
                              aria-label="Borrar"
                              title="Borrar"
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {viewing ? <ConcienciaViewModal item={viewing} onClose={() => setViewing(null)} /> : null}
      {editing ? (
        <ConcienciaProposalModal
          kind={editing.kind}
          proposal={editing}
          onClose={() => setEditing(null)}
          onSaved={() => router.refresh()}
        />
      ) : null}
    </div>
  );
}

function ConcienciaViewModal({
  item,
  onClose,
}: {
  item: PanelConcienciaProposal;
  onClose: () => void;
}) {
  const src = previewSrc(item);
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center px-4 py-6">
      <button type="button" aria-label="Cerrar" className="absolute inset-0 bg-primary/35" onClick={onClose} />
      <div className="relative w-full max-w-3xl overflow-hidden rounded-3xl bg-[#f9f7f2] shadow-2xl">
        <div className="flex items-start justify-between gap-4 px-6 pt-6">
          <div>
            <p className="text-[11px] tracking-[0.18em] text-[#6f8a74] uppercase">{kindLabel[item.kind]}</p>
            <h2 className="font-heading text-3xl text-primary uppercase">{item.title}</h2>
            <p className="mt-1 text-sm text-[#6f8a74]">
              {formatDay(item.scheduledDate)} · {item.scheduledTime}
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-[#6f8a74] hover:text-primary" aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-5">
          <div className="overflow-hidden rounded-2xl bg-black">
            <iframe
              src={src}
              title={item.title}
              className="aspect-video w-full"
              allow="autoplay; encrypted-media"
              allowFullScreen
            />
          </div>
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex text-sm text-[#4f7a58] underline"
          >
            Abrir en una pestaña nueva
          </a>
        </div>
      </div>
    </div>
  );
}
