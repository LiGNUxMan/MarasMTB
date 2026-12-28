import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Inputs() {
  return (
    <section className={"panel"} aria-labelledby={"inputs-title"}>
      <div className={"panel-head"}>
        <div>
          <h2 id={"inputs-title"}>{"Datos de la salida"}</h2>
          <p className={"kicker"}>{"Cuatro datos y listo."}</p>
        </div>
        <span className={"badge"} id={"planBadge"}>
          {"Estimación orientativa"}
        </span>
      </div>
      <div className={"form-grid main-grid"}>
        <div className={"field"}>
          <label htmlFor={"durHours"}>{"Duración estimada"}</label>
          <div className={"duration-pair"}>
            <div className={"unit-wrap"}>
              <input
                id={"durHours"}
                type={"number"}
                min={"0"}
                max={"24"}
                step={"1"}
                defaultValue={"3"}
                inputMode={"numeric"}
                aria-label={"Horas"}
              />
              <span className={"unit"}>{"h"}</span>
            </div>
            <div className={"unit-wrap"}>
              <input
                id={"durMinutes"}
                type={"number"}
                min={"0"}
                max={"55"}
                step={"5"}
                defaultValue={"0"}
                inputMode={"numeric"}
                aria-label={"Minutos"}
              />
              <span className={"unit"}>{"min"}</span>
            </div>
          </div>
        </div>
        <div className={"field"}>
          <label htmlFor={"effort"}>{"Esfuerzo que esperás"}</label>
          <select id={"effort"} defaultValue={"steady"}>
            <option value={"easy"}>{"Tranquilo · salida normal"}</option>
            <option value={"steady"}>{"Sostenido · entrenamiento"}</option>
            <option value={"hard"}>{"Intenso · competencia"}</option>
          </select>
        </div>
        <div className={"field"}>
          <label htmlFor={"temperature"}>{"Temperatura prevista"}</label>
          <div className={"unit-wrap"}>
            <input
              id={"temperature"}
              type={"number"}
              min={"-10"}
              max={"50"}
              step={"1"}
              defaultValue={"20"}
              inputMode={"decimal"}
            />
            <span className={"unit"}>{"°C"}</span>
          </div>
        </div>
        <div className={"field"}>
          <label htmlFor={"tolerance"}>
            {"Tolerancia comiendo sobre la bici"}
          </label>
          <select id={"tolerance"} defaultValue={"beginner"}>
            <option value={"beginner"}>{"Estoy empezando"}</option>
            <option value={"regular"}>{"Habituado al consumo"}</option>
            <option value={"trained"}>{"Tolerancia entrenada"}</option>
          </select>
        </div>
      </div>
      <details className={"optional"}>
        <summary>{"Tasa de sudoración (opcional)"}</summary>
        <div className={"form-grid"}>
          <div className={"field"}>
            <label htmlFor={"sweatRate"}>{"Tasa de sudoración"}</label>
            <div className={"unit-wrap"}>
              <input
                id={"sweatRate"}
                type={"number"}
                min={"0.1"}
                max={"4"}
                step={"0.1"}
                placeholder={"No la sé"}
                inputMode={"decimal"}
              />
              <span className={"unit"}>{"L/h"}</span>
            </div>
            <small>
              {
                'Si no la sabés, hacé clic aquí abajo en "Calculadora de sudoración".'
              }
            </small>
          </div>
        </div>
        <details className={"optional"}>
          <summary>{"Calculadora de sudoración"}</summary>
          <p className={"kicker"}>
            {
              "Pesate antes y después de una salida, con poca ropa o desnudo y seco. Sirve si no orinaste entre mediciones."
            }
          </p>
          <div className={"form-grid"}>
            <div className={"field"}>
              <label htmlFor={"wBefore"}>{"Peso antes"}</label>
              <div className={"unit-wrap"}>
                <input
                  id={"wBefore"}
                  type={"number"}
                  min={"30"}
                  max={"200"}
                  step={"0.1"}
                  inputMode={"decimal"}
                />
                <span className={"unit"}>{"kg"}</span>
              </div>
            </div>
            <div className={"field"}>
              <label htmlFor={"wAfter"}>{"Peso después"}</label>
              <div className={"unit-wrap"}>
                <input
                  id={"wAfter"}
                  type={"number"}
                  min={"30"}
                  max={"200"}
                  step={"0.1"}
                  inputMode={"decimal"}
                />
                <span className={"unit"}>{"kg"}</span>
              </div>
            </div>
            <div className={"field"}>
              <label htmlFor={"drunk"}>{"Cuánto tomaste"}</label>
              <div className={"unit-wrap"}>
                <input
                  id={"drunk"}
                  type={"number"}
                  min={"0"}
                  max={"20"}
                  step={"0.1"}
                  inputMode={"decimal"}
                />
                <span className={"unit"}>{"L"}</span>
              </div>
            </div>
            <div className={"field"}>
              <label htmlFor={"testH"}>{"Duración"}</label>
              <div className={"duration-pair"}>
                <div className={"unit-wrap"}>
                  <input
                    id={"testH"}
                    type={"number"}
                    min={"0"}
                    max={"24"}
                    step={"1"}
                    inputMode={"numeric"}
                    aria-label={"Horas"}
                  />
                  <span className={"unit"}>{"h"}</span>
                </div>
                <div className={"unit-wrap"}>
                  <input
                    id={"testM"}
                    type={"number"}
                    min={"0"}
                    max={"59"}
                    step={"1"}
                    inputMode={"numeric"}
                    aria-label={"Minutos"}
                  />
                  <span className={"unit"}>{"min"}</span>
                </div>
              </div>
            </div>
          </div>
          <p
            id={"testResult"}
            className={"recommendation"}
            aria-live={"polite"}
          >
            {"Completá los cuatro datos."}
          </p>
          <button type={"button"} className={"use-btn"} id={"useTest"} hidden>
            {"Usar este resultado"}
          </button>
        </details>
      </details>
      <p className={"method-note"}>
        <strong>{"Cómo se calcula:"}</strong>
        {
          " el agua depende de la temperatura o, si la mediste, de tu tasa de sudoración (apuntando a reponer entre el 60 % y el 80 % de lo que transpirás, con un tope orientativo de 1 L/h). La comida depende de la duración, el esfuerzo y tu tolerancia digestiva, no de tu peso. Los límites de carbohidratos siguen las guías según la duración (hasta 60 g/h hasta las 2 h 30; desde ahí suben de a poco y llegan a un máximo de 90 g/h a las 3 h); el reparto por esfuerzo y tolerancia es orientativo. Por encima de 60 g/h hace falta combinar glucosa y fructosa. Son referencias para orientarte, no una receta."
        }
      </p>
    </section>
  );
}
