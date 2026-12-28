import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Results() {
  return (
    <section
      aria-label={"Presiones de referencia"}
      className={"grid grid-cols-1 sm:grid-cols-2 gap-4"}
    >
      <div
        className={
          "card-panel rounded-2xl p-5 relative overflow-hidden border-t-4 border-t-violet-500"
        }
      >
        <div className={"flex items-center justify-between mb-1"}>
          <span
            className={
              "text-xs font-extrabold uppercase tracking-widest text-slate-300 flex items-center gap-1.5"
            }
          >
            <span className={"w-2 h-2 rounded-full bg-violet-400"}></span>
            {"\n                Rueda Trasera\n              "}
          </span>
          <span
            id={"rear-load-badge"}
            className={
              "text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700"
            }
          >
            {"\n                55% · 49.8 kg\n              "}
          </span>
        </div>
        <div className={"my-3 flex items-baseline flex-wrap gap-x-2.5 gap-y-1"}>
          <div className={"flex items-baseline gap-0.5"}>
            <span
              id={"rear-psi"}
              className={"text-4xl sm:text-5xl font-black tracking-tight"}
              style={{ color: "#f59e0b" }}
            >
              {"23.5"}
            </span>
            <span
              className={"text-lg font-extrabold uppercase"}
              style={{ color: "#f59e0b" }}
            >
              {"PSI"}
            </span>
          </div>
          <span className={"text-2xl font-bold text-slate-600 select-none"}>
            {"·"}
          </span>
          <div className={"flex items-baseline gap-0.5"}>
            <span
              id={"rear-bar"}
              className={"text-4xl sm:text-5xl font-black tracking-tight"}
              style={{ color: "#a78bfa" }}
            >
              {"1.62"}
            </span>
            <span
              className={"text-lg font-extrabold uppercase"}
              style={{ color: "#a78bfa" }}
            >
              {"BAR"}
            </span>
          </div>
        </div>
        <div
          className={
            "pt-2.5 border-t border-slate-800/90 flex items-center justify-between text-xs"
          }
        >
          <span className={"text-slate-400"}>{"Rango:"}</span>
          <span id={"rear-range"} className={"font-bold text-slate-200"}>
            {"22 – 25 PSI | 1.5 – 1.7 BAR"}
          </span>
        </div>
      </div>
      <div
        className={
          "card-panel rounded-2xl p-5 relative overflow-hidden border-t-4 border-t-amber-500"
        }
      >
        <div className={"flex items-center justify-between mb-1"}>
          <span
            className={
              "text-xs font-extrabold uppercase tracking-widest text-slate-300 flex items-center gap-1.5"
            }
          >
            <span className={"w-2 h-2 rounded-full bg-amber-400"}></span>
            {"\n                Rueda Delantera\n              "}
          </span>
          <span
            id={"front-load-badge"}
            className={
              "text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700"
            }
          >
            {"\n                45% · 40.7 kg\n              "}
          </span>
        </div>
        <div className={"my-3 flex items-baseline flex-wrap gap-x-2.5 gap-y-1"}>
          <div className={"flex items-baseline gap-0.5"}>
            <span
              id={"front-psi"}
              className={"text-4xl sm:text-5xl font-black tracking-tight"}
              style={{ color: "#f59e0b" }}
            >
              {"19.5"}
            </span>
            <span
              className={"text-lg font-extrabold uppercase"}
              style={{ color: "#f59e0b" }}
            >
              {"PSI"}
            </span>
          </div>
          <span className={"text-2xl font-bold text-slate-600 select-none"}>
            {"·"}
          </span>
          <div className={"flex items-baseline gap-0.5"}>
            <span
              id={"front-bar"}
              className={"text-4xl sm:text-5xl font-black tracking-tight"}
              style={{ color: "#a78bfa" }}
            >
              {"1.34"}
            </span>
            <span
              className={"text-lg font-extrabold uppercase"}
              style={{ color: "#a78bfa" }}
            >
              {"BAR"}
            </span>
          </div>
        </div>
        <div
          className={
            "pt-2.5 border-t border-slate-800/90 flex items-center justify-between text-xs"
          }
        >
          <span className={"text-slate-400"}>{"Rango:"}</span>
          <span id={"front-range"} className={"font-bold text-slate-200"}>
            {"18 – 21 PSI | 1.2 – 1.4 BAR"}
          </span>
        </div>
      </div>
    </section>
  );
}
