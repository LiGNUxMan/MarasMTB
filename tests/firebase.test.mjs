import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";
import { gpxMetrics } from "../src/features/salidas/gpx.ts";
import { blankRide, rideSchema } from "../src/features/salidas/model.ts";

test("Authentication y Firestore funcionan sin configurar un bucket", async () => {
  const { deleteApp } = await import("firebase/app");
  const options = {
    NEXT_PUBLIC_FIREBASE_API_KEY: "demo-local",
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "demo-local.firebaseapp.com",
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: "demo-local",
    NEXT_PUBLIC_FIREBASE_APP_ID: "1:123:web:demo",
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: "",
  };
  const previous = new Map(
    Object.keys(options).map((key) => [key, process.env[key]]),
  );
  try {
    Object.assign(process.env, options);
    const { firebaseConfigured, firebaseServices, storageEnabled } =
      await import("../src/lib/firebase.ts");
    assert.equal(firebaseConfigured(), true);
    assert.equal(storageEnabled, false);
    const { auth, db, storage } = firebaseServices();
    try {
      assert.equal(storage, null);
      assert.equal(auth.app, db.app);
    } finally {
      await deleteApp(auth.app);
    }
  } finally {
    for (const [key, value] of previous) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test("La ficha conserva el enlace HTTPS y las métricas, sin guardar el GPX", (t) => {
  const { window } = new JSDOM();
  t.after(() => {
    delete globalThis.DOMParser;
    window.close();
  });
  globalThis.DOMParser = window.DOMParser;
  const gpx =
    '<gpx><trk><trkseg><trkpt lat="0" lon="0"><ele>20</ele></trkpt><trkpt lat="0" lon="0.01"><ele>45</ele></trkpt></trkseg></trk></gpx>';
  const imageUrl = "https://example.org/imagen.jpg";
  const data = rideSchema.parse({
    ...blankRide(),
    name: "Prueba",
    imageUrl,
    gpx,
    ...gpxMetrics(gpx),
  });
  assert.equal(data.distanceKm, 1.11);
  assert.equal(data.elevationGainM, 25);
  assert.equal(data.imageUrl, imageUrl);
  assert.equal(data.imageKey, null);
  assert.equal("gpx" in data, false);
  assert.equal("hasElevation" in data, false);
});
