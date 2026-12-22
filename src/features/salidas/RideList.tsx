"use client";
import { useEffect, useState } from "react";
import { firebaseConfigured } from "@/lib/firebase";
import { listRides } from "./service";
import type { RideRecord } from "./model";
export default function RideList() {
  const [rides, setRides] = useState<RideRecord[]>([]),
    [status, setStatus] = useState("Cargando salidas…");
  useEffect(() => {
    if (!firebaseConfigured()) {
      setStatus("El calendario de salidas todavía no fue habilitado.");
      return;
    }
    let active = true;
    listRides()
      .then((r) => {
        if (active) {
          setRides(r);
          setStatus(r.length ? "" : "No hay salidas publicadas todavía.");
        }
      })
      .catch(() => {
        if (active)
          setStatus("No pudimos consultar las salidas. Reintentá más tarde.");
      });
    return () => {
      active = false;
    };
  }, []);
  return (
    <>
      {status && <p role="status">{status}</p>}
      {rides.map((ride) => (
        <article key={ride.id}>
          <h2>{ride.name}</h2>
          <p>
            {ride.date.split("-").reverse().join("/")} · {ride.time} hs
            (Neuquén)
          </p>
          <p>
            {ride.distanceKm} km · +{ride.elevationGainM} m
          </p>
          <p>{ride.description}</p>
        </article>
      ))}
    </>
  );
}
