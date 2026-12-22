import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Terrain() {
  return (
    <section className={"card-panel rounded-2xl p-4 sm:p-5 space-y-3"}>
      <div className={"flex items-center justify-between"}>
        <h2
          className={
            "text-sm font-bold uppercase tracking-wider text-slate-300"
          }
        >
          {"4. Tipo de Terreno"}
        </h2>
        <span
          id={"terrain-factor-badge"}
          className={"text-xs font-semibold text-amber-400"}
        >
          {"Agarre óptimo"}
        </span>
      </div>
      <div
        id={"terrain-grid"}
        className={"grid grid-cols-1 sm:grid-cols-2 gap-2.5"}
      ></div>
    </section>
  );
}
