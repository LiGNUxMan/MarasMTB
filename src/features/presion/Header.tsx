import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Header() {
  return (
    <header
      style={{ backgroundColor: "#1b576f" }}
      className={"w-full border-b border-white/15 shadow-lg"}
    >
      <div
        className={
          "max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        }
      >
        <div className={"flex flex-wrap items-center gap-3.5"}>
          <div>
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
                <BrandLogo className="w-11 h-11 object-contain shrink-0" />
                <div className={"maras-brand-pill"}>
                  {"MARASMTB XCM 🚴‍♂️🚴‍♀️ · NEUQUÉN CAPITAL"}
                </div>
              </div>
            </div>
            <h1
              className={
                "text-xl sm:text-2xl font-extrabold tracking-tight text-white"
              }
            >
              {"\n            Calculadora de Presión de Neumáticos\n          "}
            </h1>
            <p
              className={
                "text-xs sm:text-sm text-sky-100/90 font-medium mt-0.5"
              }
            >
              {
                "\n            Calculá una presión de referencia según tu tipo de bicicleta, peso, cubiertas y terreno.\n          "
              }
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
