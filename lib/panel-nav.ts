export type PanelIcon =
  | "home"
  | "users"
  | "audit"
  | "settings"
  | "join"
  | "calendar"
  | "enroll"
  | "people"
  | "card"
  | "treasury"
  | "sheet"
  | "cash"
  | "incoming"
  | "history"
  | "zoom"
  | "receipt"
  | "log"
  | "sparkles"
  | "crown"
  | "practice"
  | "inbox"
  | "repeat";

export type PanelLink = {
  href: string;
  label: string;
  description: string;
  icon?: PanelIcon;
};

export type PanelNavItem = {
  href?: string;
  label: string;
  description: string;
  icon: PanelIcon;
  children?: PanelLink[];
};

export const panelNav: PanelNavItem[] = [
  {
    href: "/panel",
    label: "Inicio",
    icon: "home",
    description: "Resumen de tu espacio de membresía.",
  },
  {
    href: "/panel/gestion-usuarios",
    label: "Gestión Usuarios",
    icon: "users",
    description: "Administrá altas, estados y datos de las personas de la red.",
  },
  {
    label: "Usuarios",
    icon: "people",
    description: "Padrón general y ficha detallada de cada persona.",
    children: [
      {
        href: "/panel/usuarios",
        label: "Padrón Usuarios",
        description: "Listado general y padrón de usuarios.",
        icon: "audit",
      },
      {
        href: "/panel/usuarios/fichas",
        label: "Ficha de Usuarios",
        description: "Ficha detallada y datos de cada usuario.",
        icon: "card",
      },
    ],
  },
  {
    href: "/panel/auditoria",
    label: "Auditoría",
    icon: "audit",
    description: "Registro de accesos, módulos visitados y videos abiertos por usuario.",
  },
  {
    href: "/panel/configuracion",
    label: "Configuración",
    icon: "settings",
    description: "Ajustá preferencias generales del espacio.",
  },
  {
    href: "/panel/zoom",
    label: "Ingresar al Zoom",
    icon: "zoom",
    description: "Enlaces y datos para unirte a las videollamadas en vivo.",
  },
  {
    href: "/panel/bitacora",
    label: "Bitácora",
    icon: "log",
    description: "Registro de enlaces y documentos de Drive.",
  },
  {
    href: "/panel/activaciones",
    label: "Encuentros",
    icon: "sparkles",
    description: "Biblioteca propia de encuentros. No se mezcla con Sala especial.",
  },
  {
    href: "/panel/sala-especial",
    label: "Sala Especial",
    icon: "crown",
    description: "Biblioteca propia de sala especial. No se mezcla con Encuentros.",
  },
  {
    label: "Ejercitar Conciencia",
    icon: "practice",
    description: "Propuestas diarias de audio, PDF y video para ejercitar la conciencia.",
    children: [
      {
        href: "/panel/ejercitar-conciencia/configuracion",
        label: "Configuración",
        description: "Elegí fechas, horarios y propuestas de audio, PDF o video.",
        icon: "settings",
      },
      {
        href: "/panel/ejercitar-conciencia/propuesta-del-dia",
        label: "Propuesta del Día",
        description: "Audio, PDF o video programado para el día.",
        icon: "calendar",
      },
    ],
  },
  {
    href: "/panel/quiero-unirme",
    label: "Quiero unirme",
    icon: "join",
    description: "Solicitudes de ingreso y seguimiento de nuevos integrantes.",
  },
  {
    label: "Consultas Contactos",
    icon: "inbox",
    description: "Mensajes del formulario de Contacto y seguimiento de respuestas.",
    children: [
      {
        href: "/panel/consultas-contactos",
        label: "Consultas Contactos",
        description: "Consultas pendientes del formulario de Contacto.",
        icon: "inbox",
      },
      {
        href: "/panel/consultas-contactos/historial",
        label: "Historial Consultas",
        description: "Consultas respondidas del formulario de Contacto.",
        icon: "history",
      },
    ],
  },
  {
    label: "Cobros y Suscripciones",
    icon: "repeat",
    description: "Débitos automáticos con Mercado Pago y seguimiento de autorizaciones.",
    children: [
      {
        href: "/panel/cobros",
        label: "Cobros y Suscripciones",
        description: "Asigná, seguí y administrá suscripciones de Mercado Pago.",
        icon: "repeat",
      },
      {
        href: "/panel/cobros/mis-suscripciones",
        label: "Mis suscripciones",
        description: "Autorizá y consultá tus débitos automáticos.",
        icon: "card",
      },
    ],
  },
  {
    label: "Tesorería",
    icon: "treasury",
    description: "Extracto, pagos, transferencias e historial económico.",
    children: [
      {
        href: "/panel/tesoreria",
        label: "Extracto Banco",
        description: "Gestión e importación de movimientos bancarios.",
        icon: "sheet",
      },
      {
        href: "/panel/tesoreria/pagos-manual",
        label: "Ingresar Pagos manual",
        description: "Registro manual de pagos de clientes del padrón.",
        icon: "cash",
      },
      {
        href: "/panel/tesoreria/adjuntar-pago",
        label: "Adjuntar Pago",
        description: "Subí tu comprobante de transferencia en PDF o JPG.",
        icon: "receipt",
      },
      {
        href: "/panel/tesoreria/transferencias",
        label: "Transferencias recibidas",
        description: "Transferencias recibidas con importe positivo del extracto bancario.",
        icon: "incoming",
      },
      {
        href: "/panel/tesoreria/historial",
        label: "Historial de pago",
        description: "Historial de transferencias recibidas por cliente.",
        icon: "history",
      },
      {
        href: "/panel/tesoreria/pagos-mes",
        label: "Pagos del Mes",
        description: "Control mensual de pagos cruzando padrón de clientes y transferencias.",
        icon: "calendar",
      },
    ],
  },
];

export const panelCards = panelNav
  .filter((item) => item.href !== "/panel")
  .map((item) => ({
    href: item.href ?? item.children?.[0]?.href ?? "/panel",
    label: item.label,
    description: item.description,
    icon: item.icon,
    category: item.children ? item.label : undefined,
  }));

export type PanelRole = "Admin" | "Usuario Membresía";

const membershipPaths = [
  "/panel",
  "/panel/zoom",
  "/panel/bitacora",
  "/panel/activaciones",
  "/panel/sala-especial",
  "/panel/ejercitar-conciencia/propuesta-del-dia",
  "/panel/tesoreria/adjuntar-pago",
  "/panel/cobros/mis-suscripciones",
];

function pathMatches(path: string, prefix: string) {
  if (prefix === "/panel") return path === "/panel";
  return path === prefix || path.startsWith(`${prefix}/`);
}

export function isAdminRole(role?: string | null) {
  return role === "Admin";
}

export function canAccessPath(role: PanelRole, path: string) {
  if (pathMatches(path, "/panel/encuentros-seminarios") || pathMatches(path, "/panel/inscripcion-encuentros")) {
    return false;
  }
  if (isAdminRole(role)) return true;
  if (pathMatches(path, "/panel/cobros") && !pathMatches(path, "/panel/cobros/mis-suscripciones")) {
    return false;
  }
  if (path === "/panel/ejercitar-conciencia") return true;
  return membershipPaths.some((prefix) => pathMatches(path, prefix));
}

export function navForRole(role: PanelRole): PanelNavItem[] {
  if (isAdminRole(role)) return panelNav;
  return panelNav
    .map((item) => {
      if (item.children) {
        const children = item.children.filter((child) => canAccessPath(role, child.href));
        if (!children.length) return null;
        return { ...item, children };
      }
      if (!item.href || !canAccessPath(role, item.href)) return null;
      return item;
    })
    .filter((item): item is PanelNavItem => Boolean(item));
}

export function cardsForRole(role: PanelRole) {
  return navForRole(role)
    .filter((item) => item.href !== "/panel")
    .map((item) => ({
      href: item.href ?? item.children?.[0]?.href ?? "/panel",
      label: item.label,
      description: item.description,
      icon: item.icon,
      category: item.children ? item.label : undefined,
    }));
}
