import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Header() {
  return (
    <header className={"header-card"}>
      <div className={"header-topline"}>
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
          <div className={"badge"}>{"MarasMTB XCM 🚴‍♀️🚴‍♂️ · Neuquén Capital"}</div>
        </div>
      </div>
      <h1 className={"header-title"}>{"Horarios de Salida y Luz Solar"}</h1>
      <p className={"header-subtitle"}>
        {
          "Calendario anual de horarios de salida, atardecer (puesta de sol) y anochecer (crepúsculo civil) en Neuquén Capital."
        }
      </p>
    </header>
  );
}
