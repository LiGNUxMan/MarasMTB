import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Header() {
  return (
    <header className={"hero-banner"}>
      <div className={"hero-left"}>
        <div className={"hero-top-row"}>
          <PortalBack />
          <div
            className={"maras-brand-lockup"}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              minWidth: "0",
            }}
          >
            <BrandLogo />
            <div className={"hero-pill"} id={"sourcePill"}>
              {"MARASMTB XCM 🚴‍♂️🚴‍♀️ · NEUQUÉN CAPITAL"}
            </div>
          </div>
          <button
            type={"button"}
            className={"btn-live-weather"}
            id={"liveWeatherBtn"}
            title={
              "Actualizar clima en vivo (presión, temperatura, densidad y viento)"
            }
          >
            <span id={"weatherIcon"}>{"🌐"}</span>
            <span id={"weatherBtnText"}>{"Clima en vivo"}</span>
          </button>
        </div>
        <h1 className={"hero-title"}>{"Viento de frente vs. pendiente"}</h1>
        <p className={"hero-subtitle"}>
          {
            "Compará el esfuerzo del viento de frente con el de una pendiente equivalente, según tu velocidad y el terreno."
          }
        </p>
      </div>
    </header>
  );
}
