import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Readout() {
  return (
    <section className={"readout-grid"} aria-live={"polite"}>
      <div className={"stat-card"}>
        <div className={"stat-header"}>
          <span className={"stat-label"}>{"Fecha seleccionada"}</span>
          <span id={"roDayBadge"} className={"stat-pill"}>
            {"Calculando fecha…"}
          </span>
        </div>
        <div className={"date-picker-row"}>
          <input
            id={"dateInput"}
            className={"date-input"}
            type={"date"}
            min="1900-01-01"
            max="2100-12-31"
            aria-label={"Seleccionar fecha del año"}
          />
          <button
            id={"btnNextRide"}
            className={"btn-next-ride"}
            type={"button"}
            title={"Ir a la próxima salida (Mar, Jue o Sáb)"}
          >
            {"🚴 Próx. salida"}
          </button>
        </div>
        <div className={"time-row"}>
          <span className={"stat-label"}>{"Hora de salida"}</span>
          <div className={"time-stepper"}>
            <button
              id={"btnTimeDown"}
              type={"button"}
              aria-label={"Salir 15 minutos antes"}
            >
              {"−"}
            </button>
            <output id={"timeValue"}>{"18:30"}</output>
            <button
              id={"btnTimeUp"}
              type={"button"}
              aria-label={"Salir 15 minutos después"}
            >
              {"+"}
            </button>
            <button
              id={"btnTimeReset"}
              type={"button"}
              aria-label={"Volver al horario oficial"}
              title={"Volver al horario oficial"}
              hidden
            >
              {"↺"}
            </button>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "6px",
          }}
        >
          <span id={"roDateText"} className={"date-readable"}>
            {"6 de diciembre"}
          </span>
          <span id={"roPeriod"} className={"stat-sub"}>
            {"Tramo: 6 Dic – 5 Ene"}
          </span>
        </div>
      </div>
      <div className={"stat-card"}>
        <div className={"stat-header"}>
          <span className={"stat-label"}>{"Salida MarasMTB"}</span>
          <span id={"roStartPill"} className={"stat-pill"}>
            {"7 escalones"}
          </span>
        </div>
        <div
          id={"roStart"}
          className={"stat-value dual"}
          style={{ color: "var(--brand-accent)" }}
        >
          {"18:30 hs"}
        </div>
        <div id={"roStartSub"} className={"stat-sub"}>
          {"🕔 Cambio cada día 6 · ±15 min"}
        </div>
      </div>
      <div className={"stat-card"}>
        <div className={"stat-header"}>
          <span className={"stat-label"}>{"Atardecer y Anochecer"}</span>
          <span className={"stat-pill amber"}>{"Neuquén Cap."}</span>
        </div>
        <div id={"roSunDusk"} className={"stat-value dual"}>
          <span style={{ color: "var(--amber-accent)" }}>{"20:47 hs"}</span>
          <span style={{ color: "var(--text-dim)", fontWeight: "500" }}>
            {" · "}
          </span>
          <span style={{ color: "var(--indigo-accent)", fontSize: "18px" }}>
            {"21:19 hs"}
          </span>
        </div>
        <div className={"stat-sub"}>
          {"🌇 Puesta de sol y 🌆 crepúsculo civil"}
        </div>
      </div>
      <div className={"stat-card"}>
        <div className={"stat-header"}>
          <span className={"stat-label"}>{"Tiempo de luz disponible"}</span>
          <span id={"roMarginBadge"} className={"stat-pill indigo"}>
            {"Luz útil"}
          </span>
        </div>
        <div id={"roSunMarginBig"} className={"stat-value dual"}>
          <span style={{ color: "var(--amber-accent)" }}>{"2 h 17 m"}</span>
          <span style={{ color: "var(--text-dim)", fontWeight: "500" }}>
            {" · "}
          </span>
          <span style={{ color: "var(--indigo-accent)", fontSize: "18px" }}>
            {"2 h 49 m"}
          </span>
        </div>
        <div id={"roDuskMarginSub"} className={"stat-sub"}>
          {"🌇 Luz solar y 🌆 luz total"}
        </div>
      </div>
    </section>
  );
}
