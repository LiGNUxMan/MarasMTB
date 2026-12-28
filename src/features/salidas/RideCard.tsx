import { useEffect, useState } from "react";
import {
  bring,
  difficultyLabel,
  imageUrlSchema,
  meetingPoint,
  rideSchema,
  rideText,
  tolerance,
  weatherLabel,
  type Ride,
} from "./model";
import { readPhoto } from "./service";

function RidePhoto({
  id,
  ride,
  photo,
}: {
  id?: string;
  ride: Ride;
  photo?: File | null;
}) {
  const [src, setSrc] = useState("");
  const [failed, setFailed] = useState(false);
  const { imageUrl, imageKey } = ride;
  useEffect(() => {
    let active = true;
    let objectUrl = "";
    setFailed(false);
    setSrc("");
    function display(blob: Blob) {
      if (active) {
        objectUrl = URL.createObjectURL(blob);
        setSrc(objectUrl);
      }
    }
    if (photo) display(photo);
    else if (imageKey && id) {
      readPhoto(id, imageKey)
        .then(display)
        .catch(() => {
          if (active) setFailed(true);
        });
    }
    const timer =
      !photo &&
      !imageKey &&
      imageUrl &&
      imageUrlSchema.safeParse(imageUrl).success
        ? setTimeout(() => setSrc(imageUrl), 400)
        : undefined;
    return () => {
      clearTimeout(timer);
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id, imageKey, imageUrl, photo]);
  if (failed) return <p className="ride-hint">No se pudo cargar la imagen.</p>;
  return src ? (
    <img
      src={src}
      alt={ride.name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  ) : null;
}

function formattedDate(date: string) {
  return date.split("-").reverse().join("/");
}

export function RideCard({
  ride,
  id,
  photo,
  preview = false,
  missingPoint = false,
}: {
  ride: Ride;
  id?: string;
  photo?: File | null;
  preview?: boolean;
  missingPoint?: boolean;
}) {
  const [feedback, setFeedback] = useState("");
  useEffect(() => setFeedback(""), [ride]);
  const weather = weatherLabel(ride);
  const point = missingPoint
    ? "Completá el punto especial"
    : ride.meetingOverride || meetingPoint;
  const km = Number.isFinite(ride.distanceKm)
    ? ride.distanceKm.toLocaleString("es-AR")
    : "—";
  const gain = Number.isFinite(ride.elevationGainM) ? ride.elevationGainM : "—";
  async function copy() {
    try {
      const parsed = rideSchema.safeParse(ride);
      if (!parsed.success || !ride.bike || !ride.difficulty) {
        setFeedback("Completá los datos de la salida antes de copiar.");
        return;
      }
      await navigator.clipboard.writeText(rideText(parsed.data));
      setFeedback("Texto copiado.");
    } catch {
      setFeedback("Seleccioná el texto de la ficha para copiarlo.");
    }
  }
  return (
    <article className="ride-card">
      <RidePhoto ride={ride} id={id} photo={photo} />
      <div className="ride-content">
        <div className="ride-date">
          {formattedDate(ride.date) || "Sin fecha"} · {ride.time || "—"} hs
        </div>
        <h2>{ride.name.trim() || "Lugar de la salida"}</h2>
        <div className="ride-grade">
          {ride.difficulty && (
            <span
              aria-label={
                typeof ride.difficulty === "number"
                  ? "Dificultad " + ride.difficulty + " de 5"
                  : "Dificultad extrema"
              }
            >
              {difficultyLabel(ride.difficulty)}
            </span>
          )}
          {ride.bike && <b>{ride.bike}</b>}
        </div>
        <div className="ride-metrics">
          <div>
            Distancia <strong>{km} km aprox.</strong>
          </div>
          <div>
            Desnivel <strong>+{gain} m</strong>
          </div>
        </div>
        {weather && (
          <p>
            <strong>Clima</strong> · {weather}
            {ride.forecast && (
              <small>
                Neuquén Capital · {ride.time.slice(0, 2)}:00 hs ·{" "}
                <a
                  href="https://open-meteo.com/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Open-Meteo
                </a>
              </small>
            )}
          </p>
        )}
        {ride.description && (
          <p className="ride-description">{ride.description}</p>
        )}
        <div className="ride-meeting">
          <strong>Punto de encuentro</strong>
          <div>{point}</div>
          <div>
            Tolerancia de <b>{tolerance}</b>
          </div>
        </div>
        <p className="ride-bring">
          <strong>Llevar</strong> · {bring}
        </p>
      </div>
      {preview && (
        <div className="ride-copy">
          <button type="button" disabled={missingPoint} onClick={copy}>
            Copiar texto
          </button>
          <span role="status">{feedback}</span>
        </div>
      )}
    </article>
  );
}
