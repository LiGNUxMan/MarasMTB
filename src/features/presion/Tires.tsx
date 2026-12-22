import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Tires() {
  return (
    <section className={"card-panel rounded-2xl p-4 sm:p-5 space-y-4"}>
      <h2
        className={"text-sm font-bold uppercase tracking-wider text-slate-300"}
      >
        {"3. Cubierta y Configuración"}
      </h2>
      <div>
        <div className={"flex items-center justify-between mb-2"}>
          <label className={"text-sm font-medium text-slate-200"}>
            {"Ancho real del neumático"}
          </label>
          <span
            id={"tire-mm-badge"}
            className={
              "text-xs font-semibold text-sky-400 bg-sky-950/60 border border-sky-800/60 px-2 py-0.5 rounded-md"
            }
          >
            {"\n                55.9 mm reales\n              "}
          </span>
        </div>
        <div id={"tire-width-grid"} className={"grid grid-cols-4 gap-2"}></div>
      </div>
      <div className={"pt-3 border-t border-slate-800"}>
        <label className={"block text-sm font-medium text-slate-200 mb-2"}>
          {"Sistema de sellado"}
        </label>
        <div className={"grid grid-cols-2 gap-2.5"}>
          <button
            type={"button"}
            id={"btn-tubeless"}
            data-system={"tubeless"}
            className={
              "sys-btn p-3 rounded-xl border text-left transition-all cursor-pointer"
            }
          >
            <div className={"flex items-center justify-between"}>
              <span className={"font-bold text-sm text-white"}>
                {"Tubeless"}
              </span>
              <span
                className={
                  "text-[11px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300"
                }
              >
                {"-13% PSI"}
              </span>
            </div>
            <p className={"text-[11px] text-slate-400 mt-1"}>
              {"Sin cámara · Mayor agarre y sin pellizcos"}
            </p>
          </button>
          <button
            type={"button"}
            id={"btn-tube"}
            data-system={"tube"}
            className={
              "sys-btn p-3 rounded-xl border text-left transition-all cursor-pointer"
            }
          >
            <div className={"flex items-center justify-between"}>
              <span className={"font-bold text-sm text-white"}>
                {"Con Cámara"}
              </span>
              <span
                className={
                  "text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-700 text-slate-300"
                }
              >
                {"Estándar"}
              </span>
            </div>
            <p className={"text-[11px] text-slate-400 mt-1"}>
              {"Clincher · Protege contra llantazo"}
            </p>
          </button>
        </div>
      </div>
    </section>
  );
}
