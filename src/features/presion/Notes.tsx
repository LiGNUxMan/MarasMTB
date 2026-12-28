import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Notes() {
  return (
    <footer
      className={
        "rounded-xl bg-slate-900/60 border border-slate-800/80 p-3.5 text-xs text-slate-400 leading-relaxed flex items-start gap-2.5"
      }
    >
      <span className={"text-amber-400 font-bold text-sm mt-0.5"}>{"ⓘ"}</span>
      <p>
        <strong className={"text-slate-300"}>
          {"Criterio técnico MarasMTB:"}
        </strong>
        {
          " Esta presión es una estimación orientativa, no una garantía de seguridad ni reemplaza las indicaciones del fabricante. El cálculo considera el peso, el reparto de carga, el ancho nominal de la cubierta, el sistema (Tubeless o cámara) y el terreno; no contempla carcasas ni insertos. Antes de rodar, verificá los límites de presión de la cubierta y la llanta, y ajustá gradualmente. Cada ciclista debe comprobar que la presión sea adecuada para su bicicleta, sus componentes, su carga, el terreno y el uso que le dará. Si tenés dudas, consultá al fabricante o a un taller especializado.\n          "
        }
      </p>
    </footer>
  );
}
