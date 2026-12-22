import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Results() {
  return (
    <section className={"result-banner"}>
      <div className={"res-primary"}>
        <div className={"res-eyebrow"}>
          <span id={"slopeEyebrow"}>{"Pendiente Positiva Equivalente"}</span>
          <span id={"massChip"} style={{ color: "var(--cyan)" }}>
            {"· Masa total: 95.5 kg"}
          </span>
        </div>
        <div className={"res-slope-row"}>
          <div className={"res-slope"} id={"slopeOutput"}>
            {"+4.62%"}
          </div>
          <div className={"res-badge"} id={"slopeTag"}>
            {"Subida tendida"}
          </div>
        </div>
        <p className={"res-summary"} id={"slopeSummary"}>
          {"\n          A "}
          <strong>{"20 km/h"}</strong>
          {" contra "}
          <strong>{"40 km/h"}</strong>
          {
            " de frente hacés el mismo esfuerzo que subir una rampa continua del "
          }
          <strong>{"4.62%"}</strong>
          {".\n        "}
        </p>
      </div>
      <div className={"res-metrics"}>
        <div className={"metric-tile"}>
          <div className={"metric-title"} id={"elevTitle"}>
            {"Desnivel equivalente por km"}
          </div>
          <div className={"metric-value"} id={"elevOutput"}>
            {"+46.2 m/km"}
          </div>
          <div className={"metric-sub"} id={"elevPerKmOutput"}>
            {"+4.62% pendiente media"}
          </div>
        </div>
        <div className={"metric-tile"}>
          <div className={"metric-title"}>{"Potencia extra viento"}</div>
          <div className={"metric-value"} id={"wattsOutput"}>
            {"+240 W"}
          </div>
          <div className={"metric-sub"} id={"wkgOutput"}>
            {"+2.93 W/kg (peso ciclista)"}
          </div>
        </div>
      </div>
      <div className={"fantasias-box"}>
        <div className={"fantasias-title"}>
          {"Fantasías Patagónicas (Presets)"}
        </div>
        <div className={"fantasias-grid"}>
          <button
            type={"button"}
            className={"fantasy-btn"}
            data-f-wind={"40"}
            data-f-speed={"12"}
            data-f-grade={"10"}
          >
            {"\n            Barda +10% y Viento\n            "}
            <span>{"40 km/h · +10% real"}</span>
          </button>
          <button
            type={"button"}
            className={"fantasy-btn"}
            data-f-wind={"50"}
            data-f-speed={"22"}
            data-f-grade={"-4"}
          >
            {"\n            Bajada Frenada\n            "}
            <span>{"50 km/h · -4% bajada"}</span>
          </button>
          <button
            type={"button"}
            className={"fantasy-btn"}
            data-f-wind={"55"}
            data-f-speed={"20"}
            data-f-grade={"0"}
          >
            {"\n            Ráfaga en Llano\n            "}
            <span>{"55 km/h · 0% real"}</span>
          </button>
          <button
            type={"button"}
            className={"fantasy-btn"}
            data-f-wind={"35"}
            data-f-speed={"35"}
            data-f-grade={"0"}
          >
            {"\n            Pelotón Lanzado\n            "}
            <span>{"35 km/h · 35 km/h"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
