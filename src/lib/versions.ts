// Cada herramienta conserva su propia versión: subir únicamente las modificadas.
export const versions = {
  home: "0.1.17",
  horarios: "0.1.28",
  hidratacion: "0.2.19",
  presion: "0.1.54",
  viento: "0.1.30",
  salidas: "0.4.0",
  admin: "0.4.0",
} as const;
export type ToolId = keyof typeof versions;
