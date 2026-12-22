import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Periods() {
  return (
    <section className={"table-card"}>
      <h2 className={"table-title"}>
        {
          "Cronograma de los 12 Tramos Mensuales (Clic en un tramo para saltar al día 6)"
        }
      </h2>
      <div id={"periodsGrid"} className={"periods-grid"}></div>
    </section>
  );
}
