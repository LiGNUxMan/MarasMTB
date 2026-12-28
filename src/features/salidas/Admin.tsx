"use client";
import { useEffect, useRef, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  firebaseConfigured,
  firebaseServices,
  storageEnabled,
} from "@/lib/firebase";
import {
  publicationState,
  publicationLabel,
  type Ride,
  type RideRecord,
} from "./model";
import {
  listAdminRides,
  saveRide,
  removeRide,
  downloadPrivateGpx,
  setRidePublished,
} from "./service";
import { RideEditor } from "./RideEditor";

function writeError(error: unknown) {
  const code = (error as { code?: string })?.code;
  if (code === "permission-denied")
    return "Firebase rechazó la operación. Revisá el permiso de administrador y las reglas de la salida.";
  if (code === "not-found")
    return "La salida ya no existe. Actualizá la lista.";
  return "No se pudo guardar la salida. Revisá la conexión y volvé a intentar.";
}

export default function Admin() {
  const [auth, setAuth] = useState<
    "loading" | "anonymous" | "admin" | "denied"
  >("loading");
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState("");
  const [rides, setRides] = useState<RideRecord[]>([]),
    [record, setRecord] = useState<RideRecord | null>(null),
    [generation, setGeneration] = useState(0),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false);
  const [mounted, setMounted] = useState(false);
  const editorHeading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const [changingId, setChangingId] = useState<string | null>(null);
  const configured = firebaseConfigured();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const next = Math.min(
      ...rides
        .map((r) => r.publishAt)
        .filter((at): at is number => at !== null && at > now),
    );
    if (!Number.isFinite(next)) return;
    const timer = setTimeout(
      () => setNow(Date.now()),
      Math.min(2_000_000_000, Math.max(0, next - Date.now())),
    );
    return () => clearTimeout(timer);
  }, [rides, now]);
  async function load() {
    try {
      setRides(await listAdminRides());
      setNow(Date.now());
    } catch {
      setStatus(
        "No se pudieron consultar los registros. Revisá permisos y conexión.",
      );
    }
  }
  useEffect(() => {
    setMounted(true);
    if (!configured) return;
    let active = true;
    const unsub = onAuthStateChanged(firebaseServices().auth, async (user) => {
      if (!user) {
        if (active) {
          setAuth("anonymous");
          setRecord(null);
          setRides([]);
        }
        return;
      }
      try {
        const token = await user.getIdTokenResult(true);
        if (!active) return;
        if (token.claims.admin === true) {
          setAuth("admin");
          void load();
        } else {
          setAuth("denied");
          setRides([]);
        }
      } catch {
        if (active) setAuth("denied");
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, [configured]);
  function edit(next: RideRecord | null) {
    setRecord(next);
    setGeneration((n) => n + 1);
    setStatus("");
    requestAnimationFrame(() => editorHeading.current?.focus());
  }
  async function togglePublication(r: RideRecord, published: boolean) {
    if (busy) return;
    if (!r.bike || !r.difficulty) {
      edit(r);
      setStatus("Completá modalidad y dificultad para publicar esta salida.");
      return;
    }
    setBusy(true);
    setChangingId(r.id);
    setStatus("");
    try {
      await setRidePublished(r.id, published);
      await load();
      setStatus(
        published
          ? "Salida publicada en el calendario."
          : "Salida retirada del calendario y guardada como borrador.",
      );
    } catch (error) {
      setStatus(writeError(error));
    } finally {
      setBusy(false);
      setChangingId(null);
      requestAnimationFrame(() => feedback.current?.focus());
    }
  }
  async function submit(ride: Ride, gpx: File | null, photo: File | null) {
    if (busy) return;
    setBusy(true);
    setStatus("Guardando salida…");
    try {
      await saveRide(
        record?.id ?? null,
        ride,
        gpx,
        photo,
        record?.imageKey ?? null,
      );
      edit(null);
      setStatus(
        publicationState(ride) === "live"
          ? "Salida publicada en el calendario."
          : ride.publishAt !== null
            ? "Salida programada para el " +
              publicationLabel(ride.publishAt) +
              "."
            : "Borrador guardado.",
      );
      await load();
    } catch (error) {
      setStatus(writeError(error));
    } finally {
      setBusy(false);
      requestAnimationFrame(() => feedback.current?.focus());
    }
  }
  if (!configured && process.env.NODE_ENV === "development" && mounted)
    return (
      <>
        <p>
          Vista local sin Firebase. Podés preparar y copiar la ficha. Al salir
          se descartan los cambios.
        </p>
        <RideEditor key={generation} record={null} busy={false} />
        <button onClick={() => edit(null)}>Nueva salida</button>
      </>
    );
  if (!configured)
    return (
      <p>
        Administración deshabilitada: falta configurar Firebase Authentication y
        Firestore. No existe una contraseña de acceso local.
      </p>
    );
  if (auth === "loading") return <p>Comprobando sesión…</p>;
  if (auth === "denied")
    return (
      <>
        <p>No tenés permisos de administrador.</p>
        <button onClick={() => void signOut(firebaseServices().auth)}>
          Salir
        </button>
      </>
    );
  if (auth === "anonymous")
    return (
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setStatus("");
          setBusy(true);
          try {
            await signInWithEmailAndPassword(
              firebaseServices().auth,
              email,
              password,
            );
            setPassword("");
          } catch {
            setStatus("No se pudo iniciar sesión.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Correo del administrador
          <input
            type="email"
            value={email}
            autoComplete="username"
            required
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label>
          Contraseña
          <input
            type="password"
            value={password}
            autoComplete="current-password"
            required
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button disabled={busy}>Ingresar</button>
        <p role="status">{status}</p>
      </form>
    );
  return (
    <>
      <div className="maras-actions">
        <button
          disabled={busy}
          onClick={() => void signOut(firebaseServices().auth)}
        >
          Cerrar sesión
        </button>
        <button disabled={busy} onClick={() => edit(null)}>
          Nueva salida
        </button>
        <a href="/salidas/" target="_blank" rel="noreferrer">
          Ver calendario público
        </a>
      </div>
      <div ref={feedback} tabIndex={-1} role="status" className="ride-feedback">
        {status}
      </div>
      <h2>Salidas existentes</h2>
      {rides.map((r) => {
        const state = publicationState(r, now);
        const live = state === "live";
        return (
          <article key={r.id} className="ride-row">
            <strong>{r.name}</strong> · {r.date.split("-").reverse().join("/")}{" "}
            · {r.time} hs ·{" "}
            <span className={live ? "ride-live" : "ride-draft"}>
              {live
                ? "Publicada"
                : state === "scheduled"
                  ? "Programada"
                  : "Borrador"}
              {r.publishAt !== null && " · " + publicationLabel(r.publishAt)}
            </span>
            <div className="maras-actions">
              {record?.id !== r.id ? (
                <>
                  <button
                    className={live ? undefined : "ride-publish"}
                    disabled={busy}
                    onClick={() => void togglePublication(r, !live)}
                  >
                    {changingId === r.id
                      ? "Actualizando…"
                      : live
                        ? "Volver a borrador"
                        : "Publicar ahora"}
                  </button>
                  {state === "scheduled" && (
                    <button
                      disabled={busy}
                      onClick={() => void togglePublication(r, false)}
                    >
                      Cancelar programación
                    </button>
                  )}
                  <button disabled={busy} onClick={() => edit(r)}>
                    Editar
                  </button>
                </>
              ) : (
                <button disabled={busy} onClick={() => edit(null)}>
                  Cancelar edición
                </button>
              )}
              {storageEnabled && (
                <button
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      const blob = await downloadPrivateGpx(r.id);
                      const url = URL.createObjectURL(blob);
                      const link = document.createElement("a");
                      link.href = url;
                      link.download = r.id + ".gpx";
                      link.click();
                      setTimeout(() => URL.revokeObjectURL(url), 1000);
                    } catch {
                      setStatus(
                        "No hay GPX disponible o no pudo descargarse. Revisá permisos y configuración de Storage.",
                      );
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  Descargar GPX privado
                </button>
              )}
              <button
                disabled={busy}
                onClick={async () => {
                  if (
                    !confirm(
                      storageEnabled
                        ? "¿Eliminar esta salida, su imagen y su GPX privado?"
                        : "¿Eliminar esta salida?",
                    )
                  )
                    return;
                  setBusy(true);
                  try {
                    await removeRide(r);
                    if (record?.id === r.id) edit(null);
                    await load();
                    setStatus("Salida eliminada.");
                  } catch {
                    setStatus("No se pudo eliminar.");
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                Eliminar
              </button>
            </div>
          </article>
        );
      })}
      <h2 tabIndex={-1} ref={editorHeading}>
        {record ? "Editar salida" : "Crear salida"}
      </h2>
      <RideEditor
        key={generation}
        record={record}
        busy={busy}
        onSave={submit}
      />
    </>
  );
}
