import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Weight() {
  return (
    <section className={"card-panel rounded-2xl p-4 sm:p-5 space-y-4"}>
      <div className={"flex items-center justify-between"}>
        <h2
          className={
            "text-sm font-bold uppercase tracking-wider text-slate-300"
          }
        >
          {"2. Peso del Sistema"}
        </h2>
        <div
          className={
            "px-3 py-1 rounded-xl bg-slate-900/90 border border-slate-700 text-xs font-semibold text-slate-300"
          }
        >
          {"\n              Total: "}
          <span
            id={"total-weight-display"}
            className={"text-amber-400 font-extrabold text-sm"}
          >
            {"90.5 kg"}
          </span>
        </div>
      </div>
      <div className={"space-y-2"}>
        <div className={"flex items-center justify-between"}>
          <label
            htmlFor={"rider-weight-slider"}
            className={"text-sm font-medium text-slate-200"}
          >
            {"\n                Peso del ciclista "}
            <span className={"text-xs text-slate-400"}>
              {"(con equipo/hidratación)"}
            </span>
          </label>
          <div
            className={"weight-stepper"}
            role={"group"}
            aria-label={"Ajustar peso del ciclista"}
          >
            <button
              type={"button"}
              className={"step-btn"}
              data-weight-target={"rider-weight-input"}
              data-weight-step={"-1"}
              aria-label={"Restar 0,5 kg al peso del ciclista"}
            >
              {"−"}
            </button>
            <input
              id={"rider-weight-input"}
              type={"number"}
              min={"45"}
              max={"140"}
              step={"0.5"}
              defaultValue={"78"}
              aria-label={"Peso del ciclista en kilogramos"}
            />
            <button
              type={"button"}
              className={"step-btn"}
              data-weight-target={"rider-weight-input"}
              data-weight-step={"1"}
              aria-label={"Sumar 0,5 kg al peso del ciclista"}
            >
              {"+"}
            </button>
            <span className={"weight-unit"}>{"kg"}</span>
          </div>
        </div>
        <input
          id={"rider-weight-slider"}
          type={"range"}
          min={"45"}
          max={"140"}
          step={"0.5"}
          defaultValue={"78"}
          className={"w-full"}
        />
        <div className={"flex justify-between text-[11px] text-slate-500"}>
          <span>{"45 kg"}</span>
          <span>{"90 kg"}</span>
          <span>{"140 kg"}</span>
        </div>
      </div>
      <div className={"space-y-2 pt-2 border-t border-slate-800"}>
        <div className={"flex items-center justify-between"}>
          <label
            htmlFor={"bike-weight-slider"}
            className={"text-sm font-medium text-slate-200"}
          >
            {"\n                Peso de la bicicleta "}
            <span className={"text-xs text-slate-400"}>
              {"(lista para rodar)"}
            </span>
          </label>
          <div
            className={"weight-stepper"}
            role={"group"}
            aria-label={"Ajustar peso de la bicicleta"}
          >
            <button
              type={"button"}
              className={"step-btn"}
              data-weight-target={"bike-weight-input"}
              data-weight-step={"-1"}
              aria-label={"Restar 0,1 kg al peso de la bicicleta"}
            >
              {"−"}
            </button>
            <input
              id={"bike-weight-input"}
              type={"number"}
              min={"6.5"}
              max={"22"}
              step={"0.1"}
              defaultValue={"12.5"}
              aria-label={"Peso de la bicicleta en kilogramos"}
            />
            <button
              type={"button"}
              className={"step-btn"}
              data-weight-target={"bike-weight-input"}
              data-weight-step={"1"}
              aria-label={"Sumar 0,1 kg al peso de la bicicleta"}
            >
              {"+"}
            </button>
            <span className={"weight-unit"}>{"kg"}</span>
          </div>
        </div>
        <input
          id={"bike-weight-slider"}
          type={"range"}
          min={"6.5"}
          max={"22"}
          step={"0.1"}
          defaultValue={"12.5"}
          className={"w-full"}
        />
        <div className={"flex justify-between text-[11px] text-slate-500"}>
          <span>{"6.5 kg"}</span>
          <span>{"14 kg"}</span>
          <span>{"22 kg"}</span>
        </div>
      </div>
    </section>
  );
}
