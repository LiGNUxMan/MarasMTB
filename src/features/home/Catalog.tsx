import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Catalog() {
  return (
    <section className={"grid"} aria-label={"Herramientas MarasMTB"}>
      <a className={"card ready"} href={"/horarios/"}>
        <span className={"icon"} aria-hidden={"true"}>
          {"☼"}
        </span>
        <h3>{"Horarios de salida y luz solar"}</h3>
        <p>
          {
            "Calendario anual de horarios de salida, atardecer (puesta de sol) y anochecer (crepúsculo civil) en Neuquén Capital."
          }
        </p>
        <div className={"card-foot"}>
          <span>{"Ver horarios"}</span>
          <span className={"arrow"} aria-hidden={"true"}>
            {"↗"}
          </span>
        </div>
      </a>
      <a className={"card ready"} href={"/hidratacion/"}>
        <span className={"icon"} aria-hidden={"true"}>
          {"🥤"}
        </span>
        <h3>{"Hidratación y nutrición"}</h3>
        <p>
          {
            "Planificá una referencia de bebida y comida según la duración y el esfuerzo de tu salida."
          }
        </p>
        <div className={"card-foot"}>
          <span>{"Planificar salida"}</span>
          <span className={"arrow"} aria-hidden={"true"}>
            {"↗"}
          </span>
        </div>
      </a>
      <a className={"card ready"} href={"/presion/"}>
        <span className={"icon"} aria-hidden={"true"}>
          {"◉"}
        </span>
        <h3>{"Calculadora de presión de neumáticos"}</h3>
        <p>
          {
            "Calculá una presión de referencia según tu tipo de bicicleta, peso, cubiertas y terreno."
          }
        </p>
        <div className={"card-foot"}>
          <span>{"Abrir calculadora"}</span>
          <span className={"arrow"} aria-hidden={"true"}>
            {"↗"}
          </span>
        </div>
      </a>
      <a className={"card ready"} href={"/viento/"}>
        <span className={"icon"} aria-hidden={"true"}>
          {"〽"}
        </span>
        <h3>{"Viento de frente vs. pendiente"}</h3>
        <p>
          {
            "Compará el esfuerzo del viento de frente con el de una pendiente equivalente, según tu velocidad y el terreno."
          }
        </p>
        <div className={"card-foot"}>
          <span>{"Hacer equivalencia"}</span>
          <span className={"arrow"} aria-hidden={"true"}>
            {"↗"}
          </span>
        </div>
      </a>
    </section>
  );
}
