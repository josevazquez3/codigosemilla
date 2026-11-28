"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Layers, Search, X } from "lucide-react";
import { createUsersBulkAction } from "@/app/panel/actions";
import { fieldClass } from "@/components/panel/ui";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import type { UserRole } from "@/lib/panel-data";
import type { PadronRow } from "@/lib/padron";
import { applyBulkWelcome, whatsappWebUrl, type SiteSettings } from "@/lib/site-settings";

export type CreatedCredential = {
  name: string;
  email: string;
  phone: string;
  password: string;
};

export function BulkCreateUsersButton({
  padron,
  settings,
}: {
  padron: PadronRow[];
  settings: SiteSettings;
}) {
  const [open, setOpen] = useState(false);
  const [created, setCreated] = useState<CreatedCredential[] | null>(null);
  const [whatsappIndex, setWhatsappIndex] = useState<number | null>(null);

  function showCreated(usersCreated: CreatedCredential[]) {
    setOpen(false);
    setCreated(usersCreated);
    setWhatsappIndex(null);
  }

  function closeCreated() {
    setCreated(null);
    setWhatsappIndex(null);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full border border-[#4f7a58] bg-white px-4 py-2.5 text-[11px] tracking-[0.16em] text-[#4f7a58] uppercase"
      >
        <Layers size={14} />
        Crear usuarios masivamente
      </button>
      {open ? (
        <BulkCreateModal
          padron={padron}
          settings={settings}
          onClose={() => setOpen(false)}
          onCreated={showCreated}
        />
      ) : null}
      {created && whatsappIndex === null ? (
        <CreatedSuccessModal
          users={created}
          onClose={closeCreated}
          onSendAll={() => setWhatsappIndex(0)}
        />
      ) : null}
      {created && whatsappIndex !== null ? (
        <WhatsAppQueueModal
          users={created}
          index={whatsappIndex}
          settings={settings}
          onClose={closeCreated}
          onSent={() => {
            if (whatsappIndex + 1 >= created.length) {
              closeCreated();
              return;
            }
            setWhatsappIndex(whatsappIndex + 1);
          }}
        />
      ) : null}
    </>
  );
}

export function BulkCreateModal({
  padron,
  settings,
  onClose,
  onCreated,
}: {
  padron: PadronRow[];
  settings: SiteSettings;
  onClose: () => void;
  onCreated: (users: CreatedCredential[]) => void;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(padron.filter((row) => row.status === "nuevo").map((row) => [row.email, true])),
  );
  const [membership, setMembership] = useState<Record<string, boolean>>({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const visible = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return padron;
    return padron.filter((row) => `${row.name} ${row.email}`.toLowerCase().includes(value));
  }, [padron, query]);

  const counts = {
    nuevo: padron.filter((row) => row.status === "nuevo").length,
    duplicado: padron.filter((row) => row.status === "duplicado").length,
    sinEmail: padron.filter((row) => row.status === "sin-email").length,
  };
  const selectedCount = visible.filter((row) => row.status === "nuevo" && selected[row.email]).length;

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  function toggleVisible(next: boolean) {
    setSelected((current) => {
      const copy = { ...current };
      for (const row of visible) {
        if (row.status === "nuevo") copy[row.email] = next;
      }
      return copy;
    });
  }

  async function createSelected() {
    const items = padron
      .filter((row) => row.status === "nuevo" && selected[row.email])
      .map((row) => ({
        name: row.name,
        email: row.email,
        password: row.password,
        phone: row.phone,
        role: (membership[row.email] ? "Usuario Membresía" : "Usuario") as UserRole,
      }));
    if (items.length === 0) {
      setError("Seleccioná al menos un usuario nuevo.");
      return;
    }
    const formData = new FormData();
    formData.set("payload", JSON.stringify(items));
    setPending(true);
    setError("");
    const result = await createUsersBulkAction(formData);
    setPending(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    if (!result.users?.length) {
      setError("No se creó ningún usuario nuevo. Revisá si ya existían.");
      return;
    }
    onCreated(result.users);
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center px-4 py-6">
      <button type="button" aria-label="Cerrar" className="absolute inset-0 bg-primary/35" onClick={onClose} />
      <div className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-[#f9f7f2] shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#d7e6d3] px-6 py-5">
          <div>
            <h2 className="font-heading text-3xl text-primary uppercase">Crear usuarios masivamente</h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
              Se copian las personas del padrón. La contraseña es el primer nombre más 1234 (ejemplo: Maria1234).
              Los emails que ya tienen cuenta quedan como duplicados y no se vuelven a crear.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-[#6f8a74] hover:text-primary" aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto px-6 py-5">
          {padron.length === 0 ? (
            <p className="rounded-2xl border border-[#d7e6d3] bg-white px-4 py-8 text-center text-sm text-[#6f8a74]">
              Todavía no hay personas en el padrón. Cargalas con carga manual o importando el Excel.
            </p>
          ) : (
            <>
              <label className="relative block">
                <Search
                  size={16}
                  className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#6f8a74]"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Buscar por nombre o email..."
                  className="w-full rounded-full border border-[#d7e6d3] bg-white py-3 pr-4 pl-11 text-sm outline-none focus:border-[#4f7a58]"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-4 text-sm">
                  <span className="text-[#4f7a58]">{counts.nuevo} nuevo(s)</span>
                  <span className="text-[#b56a2b]">{counts.duplicado} duplicado(s)</span>
                  <span className="text-[#a14b55]">{counts.sinEmail} sin email</span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleVisible(selectedCount === 0)}
                  className="rounded-full border border-[#4f7a58] px-4 py-2 text-[11px] tracking-[0.14em] text-[#4f7a58] uppercase"
                >
                  {selectedCount === 0 ? "Seleccionar visibles" : "Deseleccionar visibles"}
                </button>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#d7e6d3] bg-white">
                <div className="max-h-[42vh] overflow-auto">
                  <table className="w-full min-w-[880px] text-left text-sm">
                    <thead className="sticky top-0 bg-[#f7faf5] text-[11px] tracking-[0.14em] text-[#6f8a74] uppercase">
                      <tr>
                        <th className="px-4 py-3 font-medium" />
                        <th className="px-4 py-3 font-medium">Nombre</th>
                        <th className="px-4 py-3 font-medium">Email</th>
                        <th className="px-4 py-3 font-medium">Contraseña</th>
                        <th className="px-4 py-3 font-medium">Usuario membresía</th>
                        <th className="px-4 py-3 font-medium">Estado</th>
                        <th className="px-4 py-3 font-medium">WhatsApp</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visible.map((row, index) => {
                        const disabled = row.status !== "nuevo";
                        return (
                          <tr
                            key={`${row.email}-${row.name}-${index}`}
                            className={`border-t border-[#f0f5ee] ${
                              disabled ? "bg-[#f4f1ea] text-[#8a8a8a]" : index % 2 === 1 ? "bg-[#f7faf5]" : "bg-white"
                            }`}
                          >
                            <td className="px-4 py-3">
                              <input
                                type="checkbox"
                                disabled={disabled}
                                checked={Boolean(selected[row.email])}
                                onChange={(event) =>
                                  setSelected((current) => ({
                                    ...current,
                                    [row.email]: event.target.checked,
                                  }))
                                }
                                className="h-4 w-4 accent-[#4f7a58]"
                              />
                            </td>
                            <td className="px-4 py-3 font-medium text-primary">{row.name}</td>
                            <td className="px-4 py-3">{row.email || "—"}</td>
                            <td className="px-4 py-3">{row.password || "—"}</td>
                            <td className="px-4 py-3">
                              <label className="inline-flex items-center gap-2 text-xs">
                                <input
                                  type="checkbox"
                                  disabled={disabled}
                                  checked={Boolean(membership[row.email])}
                                  onChange={(event) =>
                                    setMembership((current) => ({
                                      ...current,
                                      [row.email]: event.target.checked,
                                    }))
                                  }
                                  className="h-4 w-4 accent-[#4f7a58]"
                                />
                                Membresía
                              </label>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-1 text-[10px] tracking-[0.12em] uppercase ${
                                  row.status === "nuevo"
                                    ? "bg-[#e8f3e3] text-[#2d4739]"
                                    : row.status === "duplicado"
                                      ? "bg-[#f4e4d4] text-[#8a4b1f]"
                                      : "bg-[#f8e6e4] text-[#7a3a34]"
                                }`}
                              >
                                {row.status === "nuevo"
                                  ? "Nuevo"
                                  : row.status === "duplicado"
                                    ? "Ya tiene usuario"
                                    : "Sin email"}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              {row.phone ? (
                                <a
                                  href={whatsappWebUrl(
                                    row.phone,
                                    applyBulkWelcome(settings, {
                                      nombre: row.name,
                                      usuario: row.email,
                                      clave: row.password || "tu clave de acceso",
                                      email: row.email,
                                    }),
                                  )}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[#4f7a58] underline"
                                >
                                  Enviar
                                </a>
                              ) : (
                                "—"
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
          {error ? <p className="text-sm text-[#7a3a34]">{error}</p> : null}
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-[#d7e6d3] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#4f7a58] px-5 py-2.5 text-xs tracking-[0.16em] text-primary uppercase"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={createSelected}
            disabled={pending || padron.length === 0}
            className="inline-flex items-center gap-2 rounded-full bg-[#4f7a58] px-5 py-2.5 text-xs tracking-[0.16em] text-white uppercase hover:bg-primary disabled:opacity-70"
          >
            <Layers size={14} />
            {pending ? "Creando..." : `Crear ${selectedCount} usuarios`}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CreatedSuccessModal({
  users,
  onClose,
  onSendAll,
}: {
  users: CreatedCredential[];
  onClose: () => void;
  onSendAll: () => void;
}) {
  const first = users[0];
  const many = users.length > 1;

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center px-4 py-6">
      <button type="button" aria-label="Cerrar" className="absolute inset-0 bg-primary/35" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-3xl bg-[#f9f7f2] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-heading text-3xl text-primary uppercase">
            {many ? "Usuarios creados" : "Usuario creado"}
          </h2>
          <button type="button" onClick={onClose} className="text-[#6f8a74] hover:text-primary" aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>
        <div className="mt-6 rounded-2xl border border-[#d7e6d3] bg-[#e8f3e3] px-5 py-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#4f7a58] text-white">
            <Check size={22} />
          </div>
          {many ? (
            <>
              <p className="mt-4 text-lg font-medium text-primary">{users.length} usuarios creados</p>
              <ul className="mx-auto mt-3 max-h-28 max-w-sm space-y-1 overflow-y-auto text-sm text-[#6f8a74]">
                {users.map((user) => (
                  <li key={user.email}>{user.name}</li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <p className="mt-4 text-lg font-medium text-primary">{first?.name}</p>
              <p className="mt-1 text-sm text-[#6f8a74]">{first?.email}</p>
            </>
          )}
        </div>
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#c4a35a] bg-white px-5 py-3 text-xs tracking-[0.16em] text-primary uppercase"
          >
            Cerrar
          </button>
          <button
            type="button"
            onClick={onSendAll}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-xs tracking-[0.12em] text-white uppercase hover:bg-[#1fad4f]"
          >
            <WhatsAppIcon size={16} />
            Enviar todos por WhatsApp Web ({users.length})
          </button>
        </div>
      </div>
    </div>
  );
}

export function WhatsAppQueueModal({
  users,
  index,
  settings,
  onClose,
  onSent,
}: {
  users: CreatedCredential[];
  index: number;
  settings: SiteSettings;
  onClose: () => void;
  onSent: () => void;
}) {
  const current = users[index];
  const [phone, setPhone] = useState(current.phone || settings.whatsappNumber);
  const [email, setEmail] = useState(current.email);
  const [password, setPassword] = useState(current.password);
  const [error, setError] = useState("");

  useEffect(() => {
    setPhone(current.phone || settings.whatsappNumber);
    setEmail(current.email);
    setPassword(current.password);
    setError("");
  }, [current, settings.whatsappNumber]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const message = applyBulkWelcome(settings, {
    nombre: current.name,
    usuario: email,
    clave: password,
    email,
  });

  function send() {
    const href = whatsappWebUrl(phone, message);
    if (!href) {
      setError("Indicá el celular para enviar las credenciales.");
      return;
    }
    window.open(href, "_blank", "noopener,noreferrer");
    onSent();
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center px-4 py-6">
      <button type="button" aria-label="Cerrar" className="absolute inset-0 bg-primary/35" onClick={onClose} />
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-[#f9f7f2] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#25D366]">
              <WhatsAppIcon size={22} />
              <h2 className="font-heading text-3xl text-primary uppercase">WhatsApp Web</h2>
            </div>
            <p className="mt-2 font-medium text-primary">{current.name}</p>
            <p className="mt-1 text-sm font-medium text-[#25D366]">
              {index + 1} de {users.length} · cola de envío
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-[#6f8a74] hover:text-primary" aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>

        <div className="mt-6 space-y-4">
          <label className="block space-y-2">
            <span className="block text-[11px] tracking-[0.2em] text-[#6f8a74] uppercase">Celular</span>
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className={fieldClass}
              placeholder="+5492215551234"
            />
            <p className="text-xs text-[#6f8a74]">Indicá el celular para enviar las credenciales.</p>
          </label>
          <label className="block space-y-2">
            <span className="block text-[11px] tracking-[0.2em] text-[#6f8a74] uppercase">Mensaje</span>
            <textarea readOnly value={message} rows={7} className={`${fieldClass} resize-none bg-[#f7faf5]`} />
          </label>
          <label className="block space-y-2">
            <span className="block text-[11px] tracking-[0.2em] text-[#6f8a74] uppercase">Usuario</span>
            <input value={email} onChange={(event) => setEmail(event.target.value)} className={fieldClass} />
          </label>
          <label className="block space-y-2">
            <span className="block text-[11px] tracking-[0.2em] text-[#6f8a74] uppercase">Clave</span>
            <input value={password} onChange={(event) => setPassword(event.target.value)} className={fieldClass} />
          </label>
          {error ? <p className="text-sm text-[#7a3a34]">{error}</p> : null}
        </div>

        <button
          type="button"
          onClick={send}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3.5 text-sm tracking-[0.16em] text-white uppercase hover:bg-[#1fad4f]"
        >
          <WhatsAppIcon size={18} />
          {index + 1 < users.length ? "Enviar y siguiente" : "Enviar último"}
        </button>
      </div>
    </div>
  );
}
