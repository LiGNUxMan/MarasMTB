import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function ChartSection() {
  return (
    <section className={"chart-card"}>
      <div className={"legend-bar"}>
        <div className={"legend-top-row"}>
          <div className={"legend-items"}>
            <div className={"legend-item"}>
              <span className={"swatch-step"}></span>
              <span style={{ color: "var(--brand-accent)", fontWeight: "800" }}>
                {"🚴 Horario de Salida MarasMTB"}
              </span>
            </div>
            <div className={"legend-item"}>
              <span className={"swatch-sunset"}></span>
              <span style={{ color: "var(--amber-accent)" }}>
                {"🌇 Atardecer (puesta del sol)"}
              </span>
            </div>
            <div className={"legend-item"}>
              <span className={"swatch-dusk"}></span>
              <span style={{ color: "var(--indigo-accent)" }}>
                {"🌆 Anochecer (crepúsculo civil)"}
              </span>
            </div>
          </div>
          <button
            id={"btnDownloadPng"}
            className={"btn-download chart-download"}
            type={"button"}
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
        <div className={"toggle-group"}>
          <label
            className={"follow-toggle"}
            title={
              "Cuando está apagado, mover el mouse no cambia la fecha seleccionada"
            }
          >
            <input id={"toggleFollowCursor"} type={"checkbox"} />
            <span className={"follow-slider"}></span>
            <span className={"follow-label-text"}>{"Seguir cursor"}</span>
          </label>
          <button
            id={"toggleDusk"}
            className={"toggle-btn active"}
            type={"button"}
          >
            {"🌙 Anochecer"}
          </button>
          <button
            id={"toggleMarkers"}
            className={"toggle-btn active"}
            type={"button"}
          >
            {"● Puntos Día 6"}
          </button>
          <button
            id={"toggleSolstices"}
            className={"toggle-btn active"}
            type={"button"}
          >
            {"☀ Solsticios"}
          </button>
        </div>
      </div>
      <div className={"canvas-wrapper"} id={"canvasWrapper"}>
        <canvas id={"scheduleCanvas"}></canvas>
      </div>
      <div className={"chart-footer"}>
        <span>
          <strong>{"Interactivo:"}</strong>
          {
            " Elegí una fecha arriba o deslizá el cursor/dedo sobre el gráfico para inspeccionar el globo flotante."
          }
        </span>
        <span>
          <strong>{"Eje Y:"}</strong>
          {" 17:00 hs a 21:30 hs (marcas cada 15 min) · "}
          <strong>{"Referencia:"}</strong>
          {" Neuquén Capital"}
        </span>
      </div>
    </section>
  );
}
