import SunCalc from "suncalc";
export const SITE = {
  lat: -38.9516,
  lon: -68.0591,
  timezone: "America/Argentina/Salta",
};
const dayMs = 86400000;
export const months = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];
export function localParts(date, timezone = SITE.timezone) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map(({ type, value }) => [type, value]),
  );
  return {
    year: +p.year,
    month: +p.month,
    day: +p.day,
    minutes: +p.hour * 60 + +p.minute,
  };
}
export function daysInYear(year) {
  return (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / dayMs;
}
export function dateToDoy(iso, year) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const d = new Date(iso + "T12:00:00Z");
  if (
    !Number.isFinite(+d) ||
    d.toISOString().slice(0, 10) !== iso ||
    d.getUTCFullYear() !== year
  )
    return null;
  return Math.round(
    (Date.UTC(year, d.getUTCMonth(), d.getUTCDate()) - Date.UTC(year, 0, 1)) /
      dayMs,
  );
}
export function officialTime(month, day) {
  const times = [
    1110, 1095, 1080, 1065, 1050, 1035, 1020, 1035, 1050, 1065, 1080, 1095,
  ];
  const idx = (day >= 6 ? month + 1 : month) % 12;
  const labels = [
    "6 Dic – 5 Ene",
    "6 Ene – 5 Feb",
    "6 Feb – 5 Mar",
    "6 Mar – 5 Abr",
    "6 Abr – 5 May",
    "6 May – 5 Jun",
    "6 Jun – 5 Jul",
    "6 Jul – 5 Ago",
    "6 Ago – 5 Sep",
    "6 Sep – 5 Oct",
    "6 Oct – 5 Nov",
    "6 Nov – 5 Dic",
  ];
  return { mins: times[idx], period: labels[idx] };
}
export function buildCalendar(year, site = SITE) {
  const count = daysInYear(year);
  return Array.from({ length: count }, (_, doy) => {
    const date = new Date(Date.UTC(year, 0, doy + 1, 15)),
      monthIdx = date.getUTCMonth(),
      day = date.getUTCDate(),
      monthName = months[monthIdx];
    const iso = date.toISOString().slice(0, 10),
      monthCap = monthName[0].toUpperCase() + monthName.slice(1),
      step = officialTime(monthIdx, day);
    const { sunset, dusk } = SunCalc.getTimes(date, site.lat, site.lon);
    const sunsetMins = localParts(sunset, site.timezone).minutes,
      duskMins = localParts(dusk, site.timezone).minutes;
    return {
      doy,
      iso,
      year,
      monthIdx,
      monthName,
      monthCap,
      monthShort: monthCap.slice(0, 3),
      day,
      label: day + " de " + monthName,
      labelCap: day + " de " + monthCap,
      stepMins: step.mins,
      periodLabel: step.period,
      sunsetMins,
      duskMins,
      sunMargin: sunsetMins - step.mins,
      duskMargin: duskMins - step.mins,
      isDay6: day === 6,
      isWinterSolstice: monthIdx === 5 && day === 21,
      isSummerSolstice: monthIdx === 11 && day === 21,
    };
  });
}
export function nextRide(now = new Date(), site = SITE) {
  const local = localParts(now, site.timezone);
  for (let offset = 0; offset <= 7; offset++) {
    const d = new Date(
      Date.UTC(local.year, local.month - 1, local.day + offset, 12),
    );
    if (![2, 4, 6].includes(d.getUTCDay())) continue;
    const step = officialTime(d.getUTCMonth(), d.getUTCDate());
    if (offset === 0 && local.minutes > step.mins) continue;
    const iso = d.toISOString().slice(0, 10);
    return {
      iso,
      year: d.getUTCFullYear(),
      doy: dateToDoy(iso, d.getUTCFullYear()),
    };
  }
  throw Error("No se pudo determinar próxima salida");
}
