import test from "node:test";
import assert from "node:assert/strict";
import {
  blankRide,
  difficultyLabel,
  rideSchema,
  rideText,
  weatherLabel,
  meetingPoint,
  tolerance,
  bring,
  publicationInput,
  publicationTime,
  publicationState,
} from "../src/features/salidas/model.ts";
import { fetchRideForecast } from "../src/lib/weather.mjs";

test("Programación de Neuquén, cambio de año, fecha inválida y límite exacto", () => {
  const at = Date.parse("2027-01-01T02:59:00Z");
  assert.equal(publicationInput(at), "2026-12-31T23:59");
  assert.equal(publicationTime("2026-12-31T23:59"), at);
  assert.equal(publicationTime("2027-02-29T12:00"), null);
  assert.equal(
    publicationTime("2028-02-29T12:00"),
    Date.parse("2028-02-29T15:00Z"),
  );
  const ride = { ...blankRide(), publishAt: at };
  assert.equal(publicationState(ride, at - 1), "scheduled");
  assert.equal(publicationState(ride, at), "live");
  assert.equal(publicationState({ ...ride, publishAt: null }, at), "draft");
});

test("La fecha inicial es mañana a las 18 en Neuquén incluso en cambios de año y febrero", () => {
  for (const [instant, date] of [
    ["2027-01-01T02:59:59Z", "2027-01-01"],
    ["2027-01-01T03:00:00Z", "2027-01-02"],
    ["2028-02-28T20:00:00Z", "2028-02-29"],
    ["2028-02-29T20:00:00Z", "2028-03-01"],
  ]) {
    const ride = blankRide(new Date(instant));
    assert.equal(ride.date, date);
    assert.equal(ride.time, "18:00");
    assert.equal(ride.published, false);
  }
});

const sample = {
  ...blankRide(),
  name: "Estación de Cinco Saltos",
  distanceKm: 42,
  elevationGainM: 90,
  bike: "GVL",
  difficulty: 2,
};
test("La ficha para compartir incluye la excepción y excluye archivos y datos internos", () => {
  const text = rideText({
    ...sample,
    meetingOverride: "Punto especial",
    tempC: 25,
    windKmh: 26,
    windDirection: 253,
    imageUrl: "https://example.org/photo.jpg",
  });
  assert.match(text, /Dificultad: 🚴‍♂️🚴‍♂️ GVL/);
  assert.match(text, /Punto de encuentro: Punto especial/);
  assert.match(text, /25 °C · Viento 26 km\/h \(O · 253°\)/);
  assert.doesNotMatch(text, /Arcos Romanos|photo.jpg|published/);
});
test("Modalidades, excepción extrema e imagen", () => {
  for (const difficulty of [1, 2, 3, 4, 5, "extreme"]) {
    const ride = rideSchema.parse({ ...sample, difficulty });
    assert.equal(
      difficultyLabel(ride.difficulty),
      difficulty === "extreme" ? "Extrema" : "🚴‍♂️".repeat(difficulty),
    );
  }
  for (const invalid of [
    { difficulty: 0 },
    { difficulty: 6 },
    { difficulty: 1.1 },
    { bike: "otro" },
    { windDirection: 361 },
    { windKmh: -1 },
    { date: "2027-02-29" },
    { time: "24:00" },
    { imageUrl: "javascript:alert(1)" },
    { imageUrl: "https://user:pass@example.org" },
  ]) {
    assert.equal(
      rideSchema.safeParse({ ...sample, ...invalid }).success,
      false,
    );
  }
  assert.equal(
    rideSchema.parse({
      ...sample,
      bike: "MTB",
      imageUrl: "https://example.org/photo.jpg",
      meetingOverride: "Otro punto",
    }).meetingOverride,
    "Otro punto",
  );
});
test("Lectura de registros anteriores sin inventar dificultad o modalidad ni aceptar cambios en los datos fijos", () => {
  const ride = rideSchema.parse({
    name: "Salida",
    date: "2026-12-23",
    time: "18:00",
    distanceKm: 1,
    elevationGainM: 0,
    description: "",
    published: true,
    bring: "otra lista",
    tolerance: "30 min",
  });
  assert.equal(ride.difficulty, null);
  assert.equal(ride.bike, null);
  assert.equal(ride.meetingOverride, "");
  assert.equal("bring" in ride, false);
  assert.equal("tolerance" in ride, false);
  assert.equal(tolerance, "10 min");
  assert.match(bring, /parches/);
  assert.match(meetingPoint, /Arcos Romanos/);
  assert.equal(weatherLabel(ride), "");
});
test("Pronóstico horario local, ceros y orientación del viento", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => {
    const params = new URL(url).searchParams;
    assert.equal(params.get("timezone"), "America/Argentina/Salta");
    assert.equal(params.get("start_date"), "2026-12-23");
    assert.equal(params.get("end_date"), "2026-12-23");
    return {
      ok: true,
      json: async () => ({
        hourly: {
          time: ["2026-12-23T17:00", "2026-12-23T18:00"],
          temperature_2m: [10, 0],
          wind_speed_10m: [10, 0],
          wind_direction_10m: [2, 253],
        },
      }),
    };
  });
  const result = await fetchRideForecast(
    "2026-12-23",
    "18:35",
    new AbortController().signal,
  );
  assert.deepEqual(result, { tempC: 0, windKmh: 0, windDirection: 253 });
  assert.match(
    weatherLabel({ ...sample, ...result }),
    /0 °C.*0 km\/h.*O · 253°/,
  );
});
test("Datos ausentes, fuera de rango o error del servicio no se convierten en ceros", async (t) => {
  const hourly = {
    time: ["2026-12-23T18:00"],
    temperature_2m: [25],
    wind_speed_10m: [26],
    wind_direction_10m: [253],
  };
  const mock = t.mock.method(globalThis, "fetch");
  for (const bad of [
    null,
    {},
    { ...hourly, temperature_2m: [null] },
    { ...hourly, wind_speed_10m: [-1] },
    { ...hourly, wind_direction_10m: [361] },
    { ...hourly, time: ["2026-12-23T19:00"] },
  ]) {
    mock.mock.mockImplementation(async () => ({
      ok: !!bad,
      json: async () => ({ hourly: bad }),
    }));
    await assert.rejects(
      fetchRideForecast("2026-12-23", "18:00", new AbortController().signal),
    );
  }
});
