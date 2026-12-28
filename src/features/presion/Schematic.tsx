import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Schematic() {
  return (
    <section className={"card-panel rounded-2xl p-4 sm:p-5 space-y-3"}>
      <div
        className={
          "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
        }
      >
        <div>
          <h2
            className={
              "text-sm font-bold uppercase tracking-wider text-slate-300"
            }
          >
            {"Vista orientativa de las ruedas"}
          </h2>
          <p className={"text-xs text-slate-400"}>
            {
              "La ilustración no verifica los límites de presión de la cubierta ni de la llanta."
            }
          </p>
        </div>
        <span
          id={"canvas-status-pill"}
          className={
            "text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 self-start sm:self-center"
          }
        >
          {"\n              ✓ Calibración equilibrada\n            "}
        </span>
      </div>
      <div
        id={"canvas-container"}
        className={
          "w-full rounded-xl overflow-hidden bg-slate-950/90 border border-slate-800"
        }
      >
        <canvas id={"tire-canvas"} className={"w-full block"}></canvas>
      </div>
    </section>
  );
}
