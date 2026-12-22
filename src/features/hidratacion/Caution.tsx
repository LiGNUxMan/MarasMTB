import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Caution() {
  return (
    <aside className={"caution"}>
      <strong>
        {"Usalo como punto de partida, no como una indicación médica."}
      </strong>
      {
        " Las necesidades cambian entre personas y salidas. No te fuerces a beber por encima de tu sed o de tus pérdidas, y respetá tu tolerancia digestiva. Si tenés una condición de salud, tomás medicación o necesitás un plan preciso, consultá con un profesional de nutrición deportiva o medicina."
      }
    </aside>
  );
}
