import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function ChartSection() {
  return (
    <section className={"chart-card"}>
      <div className={"chart-header"}>
        <div className={"chart-title-row"}>
          <h2 className={"chart-title"} id={"chartMainTitle"}>
            {
              "Curvas de Pendiente Equivalente (%) vs. Viento de Frente (0 a 70 km/h) · Velocidades hasta 60 km/h"
            }
          </h2>
          <button
            type={"button"}
            className={"btn-whatsapp chart-download"}
            id={"exportPngBtn"}
          >
            <svg
              className={"download-arrow-icon"}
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
        <div className={"chart-controls-row"}>
          <label
            className={"follow-toggle"}
            title={
              "Activado: viento y velocidad siguen el cursor. Desactivado: hacé clic en el gráfico para cargar los valores."
            }
          >
            <input type={"checkbox"} id={"followCursorToggle"} />
            <span className={"follow-slider"}></span>
            <span className={"follow-label-text"}>{"Seguir cursor"}</span>
          </label>
          <div className={"legend-bar"} id={"legendBar"}></div>
        </div>
      </div>
      <div className={"canvas-container"} id={"canvasContainer"}>
        <canvas id={"chartCanvas"}></canvas>
        <div className={"tooltip"} id={"chartTooltip"}>
          <div className={"tt-top"}>
            <span className={"tt-slope"} id={"ttSlope"}>
              {"+0.00%"}
            </span>
            <span className={"tt-speed-tag"} id={"ttSpeed"}>
              {"Vel: 20 km/h"}
            </span>
          </div>
          <div className={"tt-line"}>
            <span>{"Viento de frente:"}</span>
            <strong id={"ttWind"}>{"0 km/h"}</strong>
          </div>
          <div className={"tt-line"}>
            <span>{"Aporte solo viento:"}</span>
            <strong id={"ttWindOnly"}>{"+0.00%"}</strong>
          </div>
          <div className={"tt-line"}>
            <span>{"Desnivel equivalente:"}</span>
            <strong id={"ttElev"}>{"+0.0 m/km"}</strong>
          </div>
          <div className={"tt-line"}>
            <span>{"Potencia extra aire:"}</span>
            <strong id={"ttWatts"}>{"+0 W"}</strong>
          </div>
          <div className={"tt-action"}>
            {"Clic para cargar en las casillas"}
          </div>
        </div>
      </div>
    </section>
  );
}
