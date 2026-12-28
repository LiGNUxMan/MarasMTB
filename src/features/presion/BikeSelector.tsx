import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function BikeSelector() {
  return (
    <section
      aria-label={"Tipo de bicicleta"}
      className={"card-panel rounded-2xl p-4 sm:p-5"}
    >
      <div
        className={
          "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3.5"
        }
      >
        <div>
          <h2
            className={
              "text-sm font-bold uppercase tracking-wider text-slate-300"
            }
          >
            {"1. Tipo de Bicicleta / Modalidad"}
          </h2>
          <p className={"text-xs text-slate-400"}>
            {"Los valores iniciales cambian según la modalidad."}
          </p>
        </div>
        <div className={"sm:w-80 shrink-0"}>
          <div
            id={"badge-reparto"}
            className={
              "text-xs text-center sm:text-right font-semibold text-slate-300"
            }
          >
            {"\n            Reparto de carga: "}
            <strong className={"text-violet-400"}>{"55% Tras"}</strong>
            {" / "}
            <strong className={"text-amber-400"}>{"45% Del"}</strong>
          </div>
          <input
            id={"rear-load-slider"}
            type={"range"}
            min={"40"}
            max={"60"}
            step={"1"}
            defaultValue={"55"}
            dir={"rtl"}
            aria-label={"Porcentaje de carga en la rueda trasera"}
            className={"w-full mt-1"}
            style={
              {
                "--slider-thumb-color": "#a78bfa",
                "-SliderThumbHover": "#c4b5fd",
                "-SliderThumbGlow": "rgba(167, 139, 250, 0.45)",
              } as React.CSSProperties
            }
          />
          <p className={"text-[11px] text-slate-400 text-center sm:text-right"}>
            {"Ajustá el reparto Trasera / Delantera."}
          </p>
        </div>
      </div>
      <div
        className={"grid grid-cols-1 sm:grid-cols-3 gap-3"}
        id={"bike-type-selector"}
      >
        <button
          type={"button"}
          data-bike={"mtb"}
          className={
            "bike-btn group relative flex items-center gap-3.5 p-3.5 sm:p-4 rounded-xl border text-left transition-all cursor-pointer"
          }
        >
          <div
            className={
              "w-11 h-11 rounded-xl flex items-center justify-center shrink-0 bg-slate-800/90 border border-slate-700 group-hover:border-amber-500/50 transition-colors"
            }
          >
            <svg
              className={"w-6 h-6 text-amber-400"}
              viewBox={"0 0 24 24"}
              fill={"none"}
              stroke={"currentColor"}
              strokeWidth={"2"}
            >
              <circle cx={"5.5"} cy={"17.5"} r={"3.5"}></circle>
              <circle cx={"18.5"} cy={"17.5"} r={"3.5"}></circle>
              <path
                d={
                  "M5.5 17.5L9.5 10h5l4 7.5M9.5 10L7.5 6.5h3M14.5 10l1.5-3.5h2.5"
                }
                strokeLinecap={"round"}
                strokeLinejoin={"round"}
              ></path>
            </svg>
          </div>
          <div className={"min-w-0"}>
            <div
              className={
                "font-bold text-base text-white flex items-center gap-2"
              }
            >
              {"\n              MTB XCM "}
              <span
                className={
                  "text-xs font-semibold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300"
                }
              >
                {'29"'}
              </span>
            </div>
            <p className={"text-xs text-slate-400 truncate mt-0.5"}>
              {'Cubiertas 2.0" a 2.5" · Barda y ripio'}
            </p>
          </div>
        </button>
        <button
          type={"button"}
          data-bike={"gravel"}
          className={
            "bike-btn group relative flex items-center gap-3.5 p-3.5 sm:p-4 rounded-xl border text-left transition-all cursor-pointer"
          }
        >
          <div
            className={
              "w-11 h-11 rounded-xl flex items-center justify-center shrink-0 bg-slate-800/90 border border-slate-700 group-hover:border-amber-500/50 transition-colors"
            }
          >
            <svg
              className={"w-6 h-6 text-sky-400"}
              viewBox={"0 0 24 24"}
              fill={"none"}
              stroke={"currentColor"}
              strokeWidth={"2"}
            >
              <circle cx={"5.5"} cy={"17.5"} r={"3.5"}></circle>
              <circle cx={"18.5"} cy={"17.5"} r={"3.5"}></circle>
              <path
                d={
                  "M5.5 17.5L10 10h5.5l3 7.5M10 10L8.5 7h2.5M15.5 10l1.5-3c1.2 0 2 .8 2 1.8s-.8 1.7-1.8 1.7"
                }
                strokeLinecap={"round"}
                strokeLinejoin={"round"}
              ></path>
            </svg>
          </div>
          <div className={"min-w-0"}>
            <div
              className={
                "font-bold text-base text-white flex items-center gap-2"
              }
            >
              {"\n              Gravel "}
              <span
                className={
                  "text-xs font-semibold px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300"
                }
              >
                {"700c"}
              </span>
            </div>
            <p className={"text-xs text-slate-400 truncate mt-0.5"}>
              {"Cubiertas 35c a 50c · Mixto rápido"}
            </p>
          </div>
        </button>
        <button
          type={"button"}
          data-bike={"road"}
          className={
            "bike-btn group relative flex items-center gap-3.5 p-3.5 sm:p-4 rounded-xl border text-left transition-all cursor-pointer"
          }
        >
          <div
            className={
              "w-11 h-11 rounded-xl flex items-center justify-center shrink-0 bg-slate-800/90 border border-slate-700 group-hover:border-amber-500/50 transition-colors"
            }
          >
            <svg
              className={"w-6 h-6 text-violet-400"}
              viewBox={"0 0 24 24"}
              fill={"none"}
              stroke={"currentColor"}
              strokeWidth={"2"}
            >
              <circle cx={"5.5"} cy={"17.5"} r={"3.5"}></circle>
              <circle cx={"18.5"} cy={"17.5"} r={"3.5"}></circle>
              <path
                d={
                  "M5.5 17.5L10.5 9.5h5.5l2.5 8M10.5 9.5L9 6.5h2.5M16 9.5l1.5-3c1.3 0 2.2.8 2.2 1.9s-.9 1.8-2 1.8"
                }
                strokeLinecap={"round"}
                strokeLinejoin={"round"}
              ></path>
            </svg>
          </div>
          <div className={"min-w-0"}>
            <div
              className={
                "font-bold text-base text-white flex items-center gap-2"
              }
            >
              {"\n              Ruta "}
              <span
                className={
                  "text-xs font-semibold px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300"
                }
              >
                {"700c"}
              </span>
            </div>
            <p className={"text-xs text-slate-400 truncate mt-0.5"}>
              {"Cubiertas 25c a 32c · Asfalto y enlace"}
            </p>
          </div>
        </button>
      </div>
    </section>
  );
}
