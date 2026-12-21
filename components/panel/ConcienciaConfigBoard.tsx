"use client";

import { useMemo, useState } from "react";
import { Flower2, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { ConcienciaProposalModal } from "@/components/panel/ConcienciaProposalModal";
import { fieldClass } from "@/components/panel/ui";
import type { ConcienciaKind } from "@/lib/panel-data";

function emptySlot() {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    time: "09:00",
  };
}

export function ConcienciaConfigBoard() {
  const router = useRouter();
  const [slots, setSlots] = useState([emptySlot()]);
  const [checked, setChecked] = useState<Record<ConcienciaKind, boolean>>({
    audio: false,
    pdf: false,
    video: false,
  });
  const [modalKind, setModalKind] = useState<ConcienciaKind | null>(null);
  const [notice, setNotice] = useState("");

  const readySlots = useMemo(
    () => slots.filter((slot) => slot.date && slot.time).map((slot) => ({ date: slot.date, time: slot.time })),
    [slots],
  );

  function openKind(kind: ConcienciaKind, next: boolean) {
    setChecked((current) => ({ ...current, [kind]: next }));
    if (!next) {
      if (modalKind === kind) setModalKind(null);
      return;
    }
    if (!readySlots.length) {
      setChecked((current) => ({ ...current, [kind]: false }));
      setNotice("Seleccioná al menos una fecha y hora antes de cargar la propuesta.");
      return;
    }
    setNotice("");
    setModalKind(kind);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8f3e3] text-[#4f7a58]">
          <Flower2 size={26} />
        </div>
        <div>
          <p className="text-[11px] tracking-[0.18em] text-[#6f8a74] uppercase">Ejercitar Conciencia</p>
          <h1 className="font-heading text-4xl text-primary uppercase md:text-5xl">Configuración</h1>
          <p className="mt-2 text-sm text-primary/80">
            Elegí uno o varios días con su hora. Después marcá Audio, PDF o Video para cargar cada propuesta.
          </p>
        </div>
      </div>

      {notice ? <p className="text-sm text-[#7a3a34]">{notice}</p> : null}

      <section className="rounded-3xl border border-[#d7e6d3] bg-white p-6 shadow-sm shadow-primary/5 md:p-8">
        <h2 className="font-heading text-2xl text-primary uppercase">Seleccioná fecha y hora</h2>
        <p className="mt-2 text-sm text-[#6f8a74]">
          Día en formato DD/MM/YYYY y hora con minutos. Podés cargar varios días, cada uno con su horario.
        </p>
        <div className="mt-5 space-y-3">
          {slots.map((slot, index) => (
            <div key={slot.id} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <label className="block space-y-2">
                <span className="text-[11px] tracking-[0.2em] text-[#6f8a74] uppercase">Día {index + 1}</span>
                <input
                  type="date"
                  value={slot.date}
                  onChange={(event) =>
                    setSlots((current) =>
                      current.map((item) => (item.id === slot.id ? { ...item, date: event.target.value } : item)),
                    )
                  }
                  className={fieldClass}
                />
              </label>
              <label className="block space-y-2">
                <span className="text-[11px] tracking-[0.2em] text-[#6f8a74] uppercase">Hora</span>
                <input
                  type="time"
                  value={slot.time}
                  onChange={(event) =>
                    setSlots((current) =>
                      current.map((item) => (item.id === slot.id ? { ...item, time: event.target.value } : item)),
                    )
                  }
                  className={fieldClass}
                />
              </label>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => setSlots((current) => (current.length === 1 ? current : current.filter((item) => item.id !== slot.id)))}
                  className="mb-0.5 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#e2b8b4] text-[#7a3a34] hover:bg-[#f8e6e4]"
                  aria-label="Quitar fecha"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setSlots((current) => [...current, emptySlot()])}
          className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#4f7a58] px-4 py-2 text-[11px] tracking-[0.14em] text-primary uppercase hover:bg-[#e8f3e3]"
        >
          <Plus size={14} />
          Agregar otro día
        </button>
      </section>

      <section className="rounded-3xl border border-[#d7e6d3] bg-white p-6 shadow-sm shadow-primary/5 md:p-8">
        <h2 className="font-heading text-2xl text-primary uppercase">Propuesta</h2>
        <p className="mt-2 text-sm text-[#6f8a74]">
          Cada formato se guarda en un registro distinto. Marcá una opción para cargar el archivo o el video.
        </p>
        <div className="mt-5 space-y-3">
          {(
            [
              ["audio", "1) Audio"],
              ["pdf", "2) PDF"],
              ["video", "3) Video"],
            ] as const
          ).map(([kind, label]) => (
            <label
              key={kind}
              className="flex items-center gap-3 rounded-2xl border border-[#d7e6d3] bg-[#f9f7f2] px-4 py-3 text-sm text-primary"
            >
              <input
                type="checkbox"
                checked={checked[kind]}
                onChange={(event) => openKind(kind, event.target.checked)}
                className="h-4 w-4 accent-[#4f7a58]"
              />
              {label}
            </label>
          ))}
        </div>
      </section>

      {modalKind ? (
        <ConcienciaProposalModal
          kind={modalKind}
          slots={readySlots}
          onClose={() => {
            setChecked((current) => ({ ...current, [modalKind]: false }));
            setModalKind(null);
          }}
          onSaved={() => {
            setChecked((current) => ({ ...current, [modalKind]: false }));
            router.refresh();
          }}
        />
      ) : null}
    </div>
  );
}
