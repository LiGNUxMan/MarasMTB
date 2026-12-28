import test from "node:test";
import assert from "node:assert/strict";
import {
  numberOr,
  computeAirDensityFromAtmos,
} from "../src/features/viento/model.mjs";
import { pressureRange } from "../src/features/presion/model.mjs";
import {
  buildCalendar,
  dateToDoy,
  nextRide,
} from "../src/features/horarios/calendar.mjs";
import {
  defaultProfile,
  parseProfile,
  activeBike,
} from "../src/lib/profile.mjs";
test("temperature at zero and invalid inputs", () => {
  assert.equal(numberOr("0", 20), 0);
  assert.equal(numberOr("", 20), 20);
  assert.equal(numberOr(null, 20), 20);
  assert.ok(
    computeAirDensityFromAtmos(1021.2, 0) >
      computeAirDensityFromAtmos(1021.2, 20),
  );
  assert.throws(() => computeAirDensityFromAtmos(-1, 20));
});
test("pressure result and interval obey internal bounds after rounding", () => {
  assert.deepEqual(pressureRange(100, 15, 38, 1.5), {
    value: 38,
    min: 36,
    max: 38,
  });
  assert.deepEqual(pressureRange(1, 15.4, 38.4, 1.5), {
    value: 16,
    min: 16,
    max: 18,
  });
});
test("calendar handles leap day and true date, solar times, new year", () => {
  assert.equal(buildCalendar(2028).length, 366);
  assert.equal(buildCalendar(2027).length, 365);
  assert.equal(dateToDoy("2028-02-29", 2028), 59);
  assert.equal(dateToDoy("2027-02-29", 2027), null);
  assert.equal(dateToDoy("2026-12-31", 2027), null);
  const dates = buildCalendar(2028);
  assert.equal(dates[59].iso, "2028-02-29");
  assert.ok(dates[59].duskMins > dates[59].sunsetMins);
  // Thursday Dec 31 after departure in Neuquen, next ride is Sat Jan 2.
  assert.equal(nextRide(new Date("2026-12-31T23:00:00Z")).iso, "2027-01-02");
});
test("profile round-trip and invalid active bike", () => {
  const p = defaultProfile();
  p.bikes.push({ id: "two", name: "Gravel", type: "gravel", weightKg: 10 });
  p.activeBikeId = "two";
  assert.equal(activeBike(parseProfile(JSON.stringify(p))).name, "Gravel");
  assert.throws(() =>
    parseProfile(JSON.stringify({ ...p, activeBikeId: "missing" })),
  );
});
