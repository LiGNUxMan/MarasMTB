import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Intro() {
  return (
    <header>
      <a className={"brand"} href={"/"} aria-label={"MarasMTB, inicio"}>
        <img
          className={"brand-logo"}
          src={"/marasmtb-logo.png"}
          alt={"Logo MarasMTB XCM"}
        />
        <span>
          {"MARASMTB XCM 🚴‍♀️🚴‍♂️"}
          <small>{"PORTAL DE HERRAMIENTAS"}</small>
        </span>
      </a>
      <span className={"status"}>{"● SITIO BETA"}</span>
    </header>
  );
}
