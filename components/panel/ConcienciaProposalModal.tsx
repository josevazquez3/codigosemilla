"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import {
  createConcienciaProposalAction,
  fetchBitacoraTitleAction,
  fetchYouTubeTitleAction,
  updateConcienciaProposalAction,
} from "@/app/panel/actions";
import { fieldClass } from "@/components/panel/ui";
import type { ConcienciaKind, PanelConcienciaProposal } from "@/lib/panel-data";

const copy: Record<
  ConcienciaKind,
  { title: string; hint: string; urlLabel: string; placeholder: string; drive: boolean }
> = {
  audio: {
    title: "Propuesta Audio",
    hint: "Pegá un enlace de Google Drive con el audio. El título se completa con el nombre del archivo.",
    urlLabel: "URL (Drive, audio)",
    placeholder: "https://drive.google.com/...",
    drive: true,
  },
  pdf: {
    title: "Nueva Propuesta PDF",
    hint: "Al pegar un enlace de Google Drive, el título se completa con el nombre del archivo.",
    urlLabel: "URL (Drive u otro enlace)",
    placeholder: "https://drive.google.com/...",
    drive: true,
  },
  video: {
    title: "Propuesta Video",
    hint: "Pegá una URL de YouTube. El título se completa automáticamente.",
    urlLabel: "URL (YouTube)",
    placeholder: "https://www.youtube.com/watch?v=...",
    drive: false,
  },
};

export function ConcienciaProposalModal({
  kind,
  proposal,
  slots,
  onClose,
  onSaved,
}: {
  kind: ConcienciaKind;
  proposal?: PanelConcienciaProposal | null;
  slots?: Array<{ date: string; time: string }>;
  onClose: () => void;
  onSaved?: () => void;
}) {
  const meta = copy[kind];
  const isEdit = Boolean(proposal);
  const [url, setUrl] = useState(proposal?.url ?? "");
  const [title, setTitle] = useState(proposal?.title ?? "");
  const [scheduledDate, setScheduledDate] = useState(proposal?.scheduledDate ?? "");
  const [scheduledTime, setScheduledTime] = useState(proposal?.scheduledTime ?? "09:00");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [lookingUp, setLookingUp] = useState(false);
  const lastLookup = useRef(proposal?.url ?? "");

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    const trimmed = url.trim();
    if (!trimmed || lastLookup.current === trimmed) return;
    const timer = window.setTimeout(async () => {
      lastLookup.current = trimmed;
      setLookingUp(true);
      const result = kind === "video" ? await fetchYouTubeTitleAction(trimmed) : await fetchBitacoraTitleAction(trimmed);
      setLookingUp(false);
      if ("title" in result && result.title) setTitle((current) => current || result.title);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [kind, url]);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center px-4 py-6">
      <button type="button" aria-label="Cerrar" className="absolute inset-0 bg-primary/35" onClick={onClose} />
      <form
        className="relative w-full max-w-xl overflow-hidden rounded-3xl bg-[#f9f7f2] shadow-2xl"
        action={async (formData) => {
          setPending(true);
          setError("");
          const result = isEdit
            ? await updateConcienciaProposalAction(formData)
            : await createConcienciaProposalAction(formData);
          setPending(false);
          if (result && "error" in result && result.error) {
            setError(result.error);
            return;
          }
          onSaved?.();
          onClose();
        }}
      >
        {proposal ? <input type="hidden" name="id" value={proposal.id} /> : null}
        <input type="hidden" name="kind" value={kind} />
        {!isEdit ? <input type="hidden" name="slots" value={JSON.stringify(slots ?? [])} /> : null}
        <div className="px-6 pt-6">
          <div className="flex items-start justify-between gap-4">
            <h2 className="font-heading text-3xl text-primary uppercase">
              {isEdit ? `Editar ${meta.title}` : meta.title}
            </h2>
            <button type="button" onClick={onClose} className="text-[#6f8a74] hover:text-primary" aria-label="Cerrar">
              <X size={18} />
            </button>
          </div>
          <p className="mt-2 text-sm text-[#6f8a74]">{meta.hint}</p>
        </div>
        <div className="grid gap-4 px-6 py-5">
          <label className="block space-y-2">
            <span className="text-[11px] tracking-[0.2em] text-[#6f8a74] uppercase">{meta.urlLabel}</span>
            <input
              name="url"
              required
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder={meta.placeholder}
              className={fieldClass}
            />
          </label>
          <label className="block space-y-2">
            <span className="text-[11px] tracking-[0.2em] text-[#6f8a74] uppercase">Título</span>
            <input
              name="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={
                lookingUp
                  ? kind === "video"
                    ? "Buscando el título en YouTube..."
                    : "Buscando el nombre en Drive..."
                  : kind === "video"
                    ? "Se completa automáticamente desde YouTube"
                    : "Se completa automáticamente desde Drive"
              }
              className={fieldClass}
            />
          </label>
          {isEdit ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-2">
                <span className="text-[11px] tracking-[0.2em] text-[#6f8a74] uppercase">Fecha</span>
                <input
                  name="scheduledDate"
                  type="date"
                  required
                  value={scheduledDate}
                  onChange={(event) => setScheduledDate(event.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="block space-y-2">
                <span className="text-[11px] tracking-[0.2em] text-[#6f8a74] uppercase">Hora</span>
                <input
                  name="scheduledTime"
                  type="time"
                  required
                  value={scheduledTime}
                  onChange={(event) => setScheduledTime(event.target.value)}
                  className={fieldClass}
                />
              </label>
            </div>
          ) : null}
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
            disabled={pending}
            className="rounded-full bg-[#4f7a58] px-5 py-2.5 text-xs tracking-[0.16em] text-white uppercase hover:bg-[#2d4739] disabled:opacity-70"
          >
            {pending ? "Guardando..." : "Guardar Propuesta"}
          </button>
        </div>
      </form>
    </div>
  );
}
