"use client";
import { useEffect, useState } from "react";
import { firebaseConfigured } from "@/lib/firebase";
import { watchPublishedRides } from "./service";
import type { RideRecord } from "./model";
import { RideCard } from "./RideCard";
import "./rides.css";
export default function RideList() {
  const [rides, setRides] = useState<RideRecord[]>([]),
    [status, setStatus] = useState("Cargando salidas…");
  useEffect(() => {
    if (!firebaseConfigured()) {
      setStatus("El calendario de salidas todavía no fue habilitado.");
      return;
    }
    return watchPublishedRides(
      (r) => {
        setRides(r);
        setStatus(r.length ? "" : "No hay salidas publicadas todavía.");
      },
      () => {
        setRides([]);
        setStatus("No pudimos consultar las salidas. Reintentá más tarde.");
      },
    );
  }, []);
  return (
    <>
      {status && <p role="status">{status}</p>}
      {process.env.NODE_ENV === "development" && !firebaseConfigured() && (
        <div className="maras-actions">
          <a className="action" href="/admin/">
            Preparar una salida local
          </a>
        </div>
      )}
      <div className="ride-list">
        {rides.map((ride) => (
          <RideCard key={ride.id} id={ride.id} ride={ride} />
        ))}
      </div>
    </>
  );
}
