import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
import { Header } from "@/features/hidratacion/Header";
import { Inputs } from "@/features/hidratacion/Inputs";
import { Results } from "@/features/hidratacion/Results";
import { Caution } from "@/features/hidratacion/Caution";
import { Sources } from "@/features/hidratacion/Sources";
import "@/features/hidratacion/styles-0.css";
import FeatureRuntime from "@/components/FeatureRuntime";
export const metadata = {
  title: "Hidratación y nutrición para tus salidas — MarasMTB XCM",
};
export default function Page() {
  return (
    <>
      <div className={"page"}>
        <Header />
        <main>
          <Inputs />
          <Results />
          <Caution />
          <Sources />
        </main>
        <SiteFooter tool="hidratacion" />
      </div>
      <div className={"toast"} id={"toast"} role={"status"} hidden></div>
      <FeatureRuntime feature="hidratacion" />
    </>
  );
}
