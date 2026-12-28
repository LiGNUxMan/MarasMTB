"use client";
import { useEffect } from "react";
const loaders = {
  horarios: () => import("@/features/horarios/runtime.js"),
  hidratacion: () => import("@/features/hidratacion/runtime.js"),
  presion: () => import("@/features/presion/runtime.js"),
  viento: () => import("@/features/viento/runtime.js"),
};
export default function FeatureRuntime({
  feature,
}: {
  feature: keyof typeof loaders;
}) {
  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    loaders[feature]()
      .then((m) => {
        if (!cancelled) cleanup = m.mount();
      })
      .catch((error) =>
        console.error("No se pudo iniciar la herramienta", error),
      );
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [feature]);
  return null;
}
