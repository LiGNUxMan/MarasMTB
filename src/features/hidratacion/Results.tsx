import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Results() {
  return (
    <section
      className={"results"}
      aria-label={"Plan estimado"}
      aria-live={"polite"}
    >
      <div className={"col"}>
        <article className={"result hydration"}>
          <h2>
            <span className={"dot"} aria-hidden={"true"}></span>
            {"Hidratación"}
          </h2>
          <div className={"big"} id={"fluidTotal"}>
            {"1,5 – 2,1 L "}
            <small>{"para 3 h"}</small>
          </div>
          <div className={"big second"} id={"fluidSips"}>
            {"170 – 230 ml "}
            <small>{"cada 20 min"}</small>
          </div>
          <p className={"total"} id={"fluidRate"}>
            {"500–700 ml/h"}
          </p>
          <div className={"recommendation"}>
            <p id={"fluidGuidance"}></p>
            <p id={"sweatGuidance"}></p>
          </div>
          <p className={"recommendation"} id={"fluidAlert"}>
            {"Poné un aviso cada 20 min y empezá a beber temprano."}
          </p>
          <p className={"subhead"}>{"Sales"}</p>
          <p id={"electrolyteGuidance"}></p>
        </article>
        <div className={"actions"}>
          <button
            type={"button"}
            className={"act act-wa"}
            data-copy={"hydration"}
          >
            <svg
              viewBox={"0 0 24 24"}
              fill={"none"}
              stroke={"currentColor"}
              strokeWidth={"2.2"}
              strokeLinecap={"round"}
              strokeLinejoin={"round"}
              aria-hidden={"true"}
            >
              <rect x={"9"} y={"9"} width={"13"} height={"13"} rx={"2"}></rect>
              <path
                d={"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"}
              ></path>
            </svg>
            <span>{"Copiar para WhatsApp"}</span>
          </button>
          <button
            type={"button"}
            className={"act act-png"}
            data-png={"hydration"}
          >
            <svg
              viewBox={"0 0 24 24"}
              fill={"none"}
              stroke={"currentColor"}
              strokeWidth={"2.2"}
              strokeLinecap={"round"}
              strokeLinejoin={"round"}
              aria-hidden={"true"}
            >
              <path d={"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}></path>
              <polyline points={"7 10 12 15 17 10"}></polyline>
              <line x1={"12"} y1={"15"} x2={"12"} y2={"3"}></line>
            </svg>
            <span>{"Descargar gráfico en PNG"}</span>
          </button>
        </div>
      </div>
      <div className={"col"}>
        <article className={"result nutrition"}>
          <h2>
            <span className={"dot"} aria-hidden={"true"}></span>
            {"Nutrición"}
          </h2>
          <div className={"big"} id={"carbTotal"}>
            {"135 – 225 g "}
            <small>{"para 3 h"}</small>
          </div>
          <div className={"big second"} id={"carbBite"}>
            {"23 – 38 g "}
            <small>{"cada 30 min"}</small>
          </div>
          <p className={"total"} id={"carbRate"}>
            {"45–75 g de carbohidratos/h"}
          </p>
          <p className={"recommendation"} id={"carbStart"}></p>
          <p id={"carbSchedule"} className={"recommendation"}></p>
          <p className={"subhead"}>{"Qué llevar"}</p>
          <p id={"foodGuidance"}></p>
          <p id={"carbProducts"} className={"result-note"}></p>
          <p className={"result-note"}>
            {
              "Contá los carbohidratos de todo lo que consumas, incluidas bebidas, geles, frutas y comida. Si estás empezando, aumentá de a poco y probá durante entrenamientos."
            }
          </p>
        </article>
        <div className={"actions"}>
          <button
            type={"button"}
            className={"act act-wa"}
            data-copy={"nutrition"}
          >
            <svg
              viewBox={"0 0 24 24"}
              fill={"none"}
              stroke={"currentColor"}
              strokeWidth={"2.2"}
              strokeLinecap={"round"}
              strokeLinejoin={"round"}
              aria-hidden={"true"}
            >
              <rect x={"9"} y={"9"} width={"13"} height={"13"} rx={"2"}></rect>
              <path
                d={"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"}
              ></path>
            </svg>
            <span>{"Copiar para WhatsApp"}</span>
          </button>
          <button
            type={"button"}
            className={"act act-png"}
            data-png={"nutrition"}
          >
            <svg
              viewBox={"0 0 24 24"}
              fill={"none"}
              stroke={"currentColor"}
              strokeWidth={"2.2"}
              strokeLinecap={"round"}
              strokeLinejoin={"round"}
              aria-hidden={"true"}
            >
              <path d={"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}></path>
              <polyline points={"7 10 12 15 17 10"}></polyline>
              <line x1={"12"} y1={"15"} x2={"12"} y2={"3"}></line>
            </svg>
            <span>{"Descargar gráfico en PNG"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
