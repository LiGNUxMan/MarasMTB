import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Sources() {
  return (
    <section className={"sources"} aria-labelledby={"sources-title"}>
      <h2 id={"sources-title"}>{"Fuentes y para seguir aprendiendo"}</h2>
      <p>
        {
          "Consultadas para orientar los rangos y criterios de esta herramienta."
        }
      </p>
      <ul>
        <li>
          <a
            href={
              "https://read.qxmd.com/read/9303999/american-college-of-sports-medicine-position-stand-exercise-and-fluid-replacement"
            }
            target={"_blank"}
            rel={"noopener noreferrer"}
          >
            {
              "American College of Sports Medicine (1996): sodio durante el ejercicio"
            }
          </a>
        </li>
        <li>
          <a
            href={
              "https://www.ausport.gov.au/ais/nutrition/education-modules/modules/hydration"
            }
            target={"_blank"}
            rel={"noopener noreferrer"}
          >
            {"AIS: módulo educativo sobre hidratación"}
          </a>
        </li>
        <li>
          <a
            href={
              "https://www.ausport.gov.au/ais/nutrition/supplements/group_a/sports-foods2/sports-drink"
            }
            target={"_blank"}
            rel={"noopener noreferrer"}
          >
            {"AIS: bebidas deportivas, carbohidratos y fluidos"}
          </a>
        </li>
        <li>
          <a
            href={"https://pubmed.ncbi.nlm.nih.gov/17277604/"}
            target={"_blank"}
            rel={"noopener noreferrer"}
          >
            {
              "American College of Sports Medicine: Exercise and Fluid Replacement"
            }
          </a>
        </li>
        <li>
          <a
            href={"https://pmc.ncbi.nlm.nih.gov/articles/PMC4008807"}
            target={"_blank"}
            rel={"noopener noreferrer"}
          >
            {
              "Jeukendrup (2014): carbohidratos durante el ejercicio según la duración"
            }
          </a>
        </li>
        <li>
          <a
            href={
              "https://www.ausport.gov.au/ais/nutrition/supplements/group_a/sports-foods2/sports-bar2/how-and-when-do-i-use-this"
            }
            target={"_blank"}
            rel={"noopener noreferrer"}
          >
            {
              "Australian Institute of Sport (AIS): carbohidratos durante el ejercicio"
            }
          </a>
        </li>
        <li>
          <a
            href={
              "https://www.ausport.gov.au/ais/nutrition/supplements/group_a/sports-foods2/sports-gels"
            }
            target={"_blank"}
            rel={"noopener noreferrer"}
          >
            {"AIS: geles deportivos y su aporte de carbohidratos"}
          </a>
        </li>
        <li>
          <a
            href={"https://pubmed.ncbi.nlm.nih.gov/41911900/"}
            target={"_blank"}
            rel={"noopener noreferrer"}
          >
            {
              "UCI Sports Nutrition Project: Race Nutrition for Road Cycling (2026)"
            }
          </a>
        </li>
      </ul>
    </section>
  );
}
