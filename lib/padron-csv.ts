import type { PadronInput } from "@/lib/panel-data";

function normalizeHeader(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "");
}

function parseBirthDate(value: string) {
  const trimmed = value.trim();
  const match = trimmed.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (match) {
    const [, day, month, year] = match;
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 10);
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    const serial = Math.floor(Number(trimmed));
    if (serial >= 15000 && serial <= 60000) {
      return new Date(Date.UTC(1899, 11, 30) + serial * 86400000).toISOString().slice(0, 10);
    }
  }
  return trimmed;
}

function splitFullName(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { firstName: parts[0] ?? "", lastName: "" };
  if (parts.length === 2) return { firstName: parts[0], lastName: parts[1] };
  return { firstName: parts.slice(0, 2).join(" "), lastName: parts.slice(2).join(" ") };
}

export function parsePadronCsv(text: string): PadronInput[] {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) return [];
  const delimiter = lines[0].includes(";") ? ";" : ",";
  const headers = lines[0].split(delimiter).map((cell) => normalizeHeader(cell.replace(/^"|"$/g, "")));
  const index = (aliases: string[]) => headers.findIndex((header) => aliases.includes(header));

  const first = index(["nombres", "nombre", "firstname"]);
  const last = index(["apellidos", "apellido", "lastname"]);
  const full = index(["nombreyapellido", "nombreyapellidos", "nombresyapellidos", "nombrecompleto"]);
  const dni = index(["dniopasaporte", "dni", "pasaporte", "documento"]);
  const birth = index(["fechadenacimiento", "nacimiento", "birthdate"]);
  const email = index(["correoelectronico", "email", "mail", "correo"]);
  const phone = index(["ndecelular", "celular", "telefono", "phone", "numerodetelefono"]);
  const residence = index(["lugarderesidencia", "residencia", "domicilio"]);

  const seen = new Set<string>();
  const rows: PadronInput[] = [];
  for (const line of lines.slice(1)) {
    const cells = line.split(delimiter).map((cell) => cell.replace(/^"|"$/g, "").trim());
    let firstName = first >= 0 ? cells[first] ?? "" : "";
    let lastName = last >= 0 ? cells[last] ?? "" : "";
    if ((!firstName && !lastName) && full >= 0) {
      const split = splitFullName(cells[full] ?? "");
      firstName = split.firstName;
      lastName = split.lastName;
    }
    const phoneValue = phone >= 0 ? cells[phone] ?? "" : "";
    if (!firstName && !lastName && !phoneValue) continue;
    const key = `${firstName}|${lastName}|${phoneValue.replace(/\D/g, "")}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push({
      firstName,
      lastName,
      dni: dni >= 0 ? cells[dni] ?? "" : "",
      birthDate: birth >= 0 ? parseBirthDate(cells[birth] ?? "") : "",
      email: email >= 0 ? cells[email] ?? "" : "",
      phone: phoneValue,
      residence: residence >= 0 ? cells[residence] ?? "" : "",
    });
  }
  return rows;
}

export function padronToCsv(rows: Array<PadronInput & { id?: number }>) {
  const header = [
    "Nombres",
    "Apellidos",
    "DNI o pasaporte",
    "Fecha de nacimiento",
    "Correo electrónico",
    "Nº de celular",
    "Lugar de residencia",
  ];
  const lines = [
    header.join(";"),
    ...rows.map((row) =>
      [row.firstName, row.lastName, row.dni, row.birthDate, row.email, row.phone, row.residence]
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(";"),
    ),
  ];
  return `\uFEFF${lines.join("\n")}`;
}
