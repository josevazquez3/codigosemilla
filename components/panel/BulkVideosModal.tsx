"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Layers, Link2, Plus, Trash2, X } from "lucide-react";
import {
  createActivationsBulkAction,
  createSpecialRoomsBulkAction,
  fetchYouTubeTitlesAction,
} from "@/app/panel/actions";
import { fieldClass } from "@/components/panel/ui";
import type { PanelActivation, PanelSpecialRoom } from "@/lib/panel-data";
import { parseYouTubeBulkLines, youtubeWatchUrl } from "@/lib/youtube";

type VideoRow = {
  id: string;
  youtubeUrl: string;
  title: string;
  occurredAt: string;
};

const compactField = `${fieldClass} px-3 py-2`;

function newRow(): VideoRow {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    youtubeUrl: "",
    title: "",
    occurredAt: "",
  };
}

export function BulkVideosModal({
  kind,
  onClose,
  onSaved,
}: {
  kind: "encuentro" | "sala";
  onClose: () => void;
  onSaved?: (entries: Array<PanelActivation | PanelSpecialRoom>) => void;
}) {
  const isEncuentro = kind === "encuentro";
  const [raw, setRaw] = useState("");
  const [rows, setRows] = useState<VideoRow[]>(() => [newRow(), newRow(), newRow()]);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [adding, setAdding] = useState(false);
  const router = useRouter();
  const lookupTimers = useRef<Record<string, number>>({});

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
      Object.values(lookupTimers.current).forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  function updateRow(id: string, patch: Partial<VideoRow>) {
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  async function fillTitles(nextRows: VideoRow[]) {
    const missing = nextRows.filter((row) => row.youtubeUrl.trim() && !row.title.trim());
    if (!missing.length) return nextRows;
    const result = await fetchYouTubeTitlesAction(missing.map((row) => row.youtubeUrl));
    const titles = new Map(result.items.map((item) => [item.url, item.title]));
    return nextRows.map((row) => {
      if (row.title.trim()) return row;
      const title = titles.get(youtubeWatchUrl(row.youtubeUrl)) || titles.get(row.youtubeUrl);
      return title ? { ...row, title } : row;
    });
  }

  async function addUrls() {
    const drafts = parseYouTubeBulkLines(raw);
    if (!drafts.length) {
      setError("Pegá al menos una URL de YouTube.");
      return;
    }
    setAdding(true);
    setError("");
    const seen = new Set(
      rows.map((row) => youtubeWatchUrl(row.youtubeUrl)).filter(Boolean),
    );
    let next = [...rows];
    for (const draft of drafts) {
      if (seen.has(draft.youtubeUrl)) continue;
      seen.add(draft.youtubeUrl);
      const empty = next.findIndex((row) => !row.youtubeUrl.trim());
      if (empty >= 0) {
        next[empty] = { ...next[empty], ...draft };
      } else if (next.length < 500) {
        next.push({ id: newRow().id, ...draft });
      }
    }
    next = await fillTitles(next);
    setRows(next);
    setRaw("");
    setAdding(false);
  }

  function scheduleTitleLookup(id: string, url: string) {
    const current = lookupTimers.current[id];
    if (current) window.clearTimeout(current);
    lookupTimers.current[id] = window.setTimeout(async () => {
      const trimmed = url.trim();
      if (!trimmed) return;
      const result = await fetchYouTubeTitlesAction([trimmed]);
      const title = result.items[0]?.title;
      if (!title) return;
      setRows((currentRows) =>
        currentRows.map((row) => (row.id === id && !row.title.trim() ? { ...row, title } : row)),
      );
    }, 400);
  }

  const filled = rows.filter((row) => row.youtubeUrl.trim());

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center px-4 py-6">
      <button type="button" aria-label="Cerrar" className="absolute inset-0 bg-primary/35" onClick={onClose} />
      <form
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-[#f9f7f2] shadow-2xl"
        action={async () => {
          if (!filled.length) {
            setError("Agregá al menos un video con URL de YouTube.");
            return;
          }
          if (filled.some((row) => !row.occurredAt)) {
            setError("Completá la fecha de todos los videos.");
            return;
          }
          setPending(true);
          setError("");
          const formData = new FormData();
          formData.set(
            "items",
            JSON.stringify(
              filled.map((row) => ({
                youtubeUrl: row.youtubeUrl,
                title: row.title,
                occurredAt: row.occurredAt,
              })),
            ),
          );
          const result = isEncuentro
            ? await createActivationsBulkAction(formData)
            : await createSpecialRoomsBulkAction(formData);
          setPending(false);
          if (result?.error) {
            setError(result.error);
            return;
          }
          onSaved?.(result.entries);
          onClose();
          router.refresh();
        }}
      >
        <div className="flex items-start justify-between gap-4 px-6 pt-6">
          <div>
            <h2 className="font-heading text-3xl text-primary uppercase">
              {isEncuentro ? "Carga masiva de encuentros" : "Carga masiva de sala especial"}
            </h2>
            <p className="mt-2 text-sm text-[#6f8a74]">
              {isEncuentro
                ? "Estos videos se guardan solo en Encuentros, no en Sala especial. "
                : "Estos videos se guardan solo en Sala especial, no en Encuentros. "}
              Pegá varias URLs de YouTube o completá las filas. Podés usar la misma fecha o fechas
              distintas. Cada video necesita título y fecha.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-[#6f8a74] hover:text-primary" aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>

        <div className="grid gap-4 px-6 py-5">
          <label className="block space-y-2">
            <span className="text-[11px] tracking-[0.2em] text-[#6f8a74] uppercase">
              Pegar URLs de YouTube
            </span>
            <textarea
              value={raw}
              onChange={(event) => setRaw(event.target.value)}
              rows={5}
              placeholder={
                "https://www.youtube.com/watch?v=...  28/11/2026  Encuentro Luna\nhttps://youtu.be/...  05/12/2026"
              }
              className={`${fieldClass} min-h-[120px] resize-y`}
            />
            <p className="text-xs text-[#6f8a74]">
              Una URL por línea. Podés sumar título y fecha (dd/mm/aaaa) en la misma línea.
            </p>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={addUrls}
              disabled={adding}
              className="inline-flex items-center gap-2 rounded-full border border-[#4f7a58] px-4 py-2 text-xs tracking-[0.16em] text-primary uppercase disabled:opacity-70"
            >
              <Link2 size={14} />
              {adding ? "Agregando..." : "Agregar URLs"}
            </button>
            <p className="text-xs text-[#6f8a74]">
              Sin límite de cantidad por fecha. En esta tanda se cargan hasta 500 videos.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#d7e6d3] bg-white">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#d7e6d3] text-[11px] tracking-[0.16em] text-[#6f8a74] uppercase">
                  <th className="px-3 py-3 font-medium">URL (YouTube)</th>
                  <th className="px-3 py-3 font-medium">Título</th>
                  <th className="w-40 px-3 py-3 font-medium">Fecha</th>
                  <th className="w-12 px-3 py-3" />
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={row.id} className="border-b border-[#eef3ea] last:border-0">
                    <td className="px-3 py-2">
                      <input
                        value={row.youtubeUrl}
                        onChange={(event) => {
                          const youtubeUrl = event.target.value;
                          updateRow(row.id, { youtubeUrl });
                          scheduleTitleLookup(row.id, youtubeUrl);
                        }}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className={compactField}
                        aria-label={`URL del video ${index + 1}`}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        value={row.title}
                        onChange={(event) => updateRow(row.id, { title: event.target.value })}
                        placeholder="Título del video"
                        className={compactField}
                        aria-label={`Título del video ${index + 1}`}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="date"
                        value={row.occurredAt}
                        onChange={(event) => updateRow(row.id, { occurredAt: event.target.value })}
                        className={compactField}
                        aria-label={`Fecha del video ${index + 1}`}
                      />
                    </td>
                    <td className="px-2 py-2">
                      <button
                        type="button"
                        onClick={() =>
                          setRows((current) =>
                            current.length === 1 ? [newRow()] : current.filter((item) => item.id !== row.id),
                          )
                        }
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#7a3a34] hover:bg-[#f8e6e4]"
                        aria-label={`Quitar video ${index + 1}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            onClick={() => setRows((current) => (current.length >= 500 ? current : [...current, newRow()]))}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-[#d7e6d3] px-4 py-2 text-xs tracking-[0.16em] text-primary uppercase hover:bg-[#e8f3e3]"
          >
            <Plus size={14} />
            Agregar fila
          </button>

          {error ? <p className="text-sm text-[#7a3a34]">{error}</p> : null}
        </div>

        <div className="flex justify-end gap-2 px-6 pb-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#4f7a58] px-5 py-2.5 text-xs tracking-[0.16em] text-primary uppercase"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={pending || !filled.length}
            className="inline-flex items-center gap-2 rounded-full bg-[#e07a3d] px-5 py-2.5 text-xs tracking-[0.16em] text-white uppercase hover:bg-[#c45c26] disabled:opacity-70"
          >
            <Layers size={14} />
            {pending ? "Guardando..." : `Guardar todos (${filled.length})`}
          </button>
        </div>
      </form>
    </div>
  );
}
