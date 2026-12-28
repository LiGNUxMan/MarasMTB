import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
import { Header } from "@/features/horarios/Header";
import { Readout } from "@/features/horarios/Readout";
import { ChartSection } from "@/features/horarios/ChartSection";
import { Periods } from "@/features/horarios/Periods";
import "@/features/horarios/styles-0.css";
import "@/styles/tool-theme.css";
import FeatureRuntime from "@/components/FeatureRuntime";
export const metadata = {
  title: "MarasMTB XCM — Horarios de Salida y Luz Solar (Neuquén Capital)",
};
export default function Page() {
  return (
    <>
      <div className={"container"}>
        <Header />
        <Readout />
        <ChartSection />
        <Periods />
        <SiteFooter tool="horarios" />
      </div>
      <div id={"toast"} className={"toast"}>
        {"✓ Gráfico PNG descargado: marasmtb-horarios.png"}
      </div>
      <FeatureRuntime feature="horarios" />
    </>
  );
}
