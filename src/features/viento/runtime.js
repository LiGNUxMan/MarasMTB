import {readProfile,activeBike,updateSharedWeights} from '../../lib/profile.mjs';
import {numberOr,computeAirDensityFromAtmos} from './model.mjs';
import {fetchWeather,reverseGeocode} from '../../lib/weather.mjs';
import { createExportImage } from '../../lib/export-image.js';
export function mount() {
  const lifecycle = new AbortController();
  const exportImage = createExportImage();

      const htmlEl = document.documentElement;
      const sourcePill = document.getElementById('sourcePill');
      const exportPngBtn = document.getElementById('exportPngBtn');
      const toastMsg = document.getElementById('toastMsg');

      const windInput = document.getElementById('windInput');
      const gradeInput = document.getElementById('gradeInput');
      const speedInput = document.getElementById('speedInput');
      const riderInput = document.getElementById('riderInput');
      const bikeInput = document.getElementById('bikeInput');
      const cdaInput = document.getElementById('cdaInput');
      const pressureInput = document.getElementById('pressureInput');
      const tempInput = document.getElementById('tempInput');
      const rhoInput = document.getElementById('rhoInput');
      const gravityInput = document.getElementById('gravityInput');
      const liveWeatherBtn = document.getElementById('liveWeatherBtn');
      const weatherIcon = document.getElementById('weatherIcon');
      const weatherBtnText = document.getElementById('weatherBtnText');
      const cdaInfoBtn = document.getElementById('cdaInfoBtn');
      const cdaDrawer = document.getElementById('cdaDrawer');

      const slopeEyebrow = document.getElementById('slopeEyebrow');
      const massChip = document.getElementById('massChip');
      const slopeOutput = document.getElementById('slopeOutput');
      const slopeTag = document.getElementById('slopeTag');
      const slopeSummary = document.getElementById('slopeSummary');
      const elevTitle = document.getElementById('elevTitle');
      const elevOutput = document.getElementById('elevOutput');
      const elevPerKmOutput = document.getElementById('elevPerKmOutput');
      const wattsOutput = document.getElementById('wattsOutput');
      const wkgOutput = document.getElementById('wkgOutput');
      const chartMainTitle = document.getElementById('chartMainTitle');

      const legendBar = document.getElementById('legendBar');
      const followCursorToggle = document.getElementById('followCursorToggle');
      const canvasContainer = document.getElementById('canvasContainer');
      const canvas = document.getElementById('chartCanvas');
      const ctx = canvas.getContext('2d');
      const tooltip = document.getElementById('chartTooltip');

      const ttSlope = document.getElementById('ttSlope');
      const ttSpeed = document.getElementById('ttSpeed');
      const ttWind = document.getElementById('ttWind');
      const ttWindOnly = document.getElementById('ttWindOnly');
      const ttElev = document.getElementById('ttElev');
    const ttWatts = document.getElementById('ttWatts');
    const ttAction = tooltip.querySelector('.tt-action');

    const NEUQUEN_BASE = { lat: -38.9516, lon: -68.0591, label: 'NEUQUÉN CAPITAL' };
    const STORAGE_KEY = 'marasmtb_viento_pendiente_prefs_v1';

      const SPEED_CURVES = [
        { speed: 10, color: '#94a3b8', label: '10 km/h' },
        { speed: 15, color: '#38bdf8', label: '15 km/h' },
        { speed: 20, color: '#f59e0b', label: '20 km/h' },
        { speed: 25, color: '#10b981', label: '25 km/h' },
        { speed: 30, color: '#a855f7', label: '30 km/h' },
        { speed: 35, color: '#f43f5e', label: '35 km/h' },
        { speed: 40, color: '#eab308', label: '40 km/h' },
        { speed: 50, color: '#ec4899', label: '50 km/h' },
        { speed: 60, color: '#06b6d4', label: '60 km/h' }
      ];

      let hoverState = null;
      let geo = null;

      function saveUserPreferences() {
        try {
          const prefs = {
            speed: parseFloat(speedInput.value) || 20,
            rider: parseFloat(riderInput.value) || 82,
            bike: parseFloat(bikeInput.value) || 13.5,
            cda: parseFloat(cdaInput.value) || 0.35,
            gravity: parseFloat(gravityInput.value) || 9.81
          };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
          updateSharedWeights(prefs.rider,prefs.bike);
        } catch {
          // Ignorar si el navegador bloquea almacenamiento local
        }
      }

      function loadUserPreferences() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (!raw) return;
          const prefs = JSON.parse(raw);
          if (typeof prefs.speed === 'number' && !isNaN(prefs.speed)) speedInput.value = String(prefs.speed);
          if (typeof prefs.rider === 'number' && !isNaN(prefs.rider)) riderInput.value = String(prefs.rider);
          if (typeof prefs.bike === 'number' && !isNaN(prefs.bike)) bikeInput.value = String(prefs.bike);
          if (typeof prefs.cda === 'number' && !isNaN(prefs.cda)) cdaInput.value = prefs.cda.toFixed(2);
          if (typeof prefs.gravity === 'number' && !isNaN(prefs.gravity)) gravityInput.value = prefs.gravity.toFixed(2);
        } catch {
          // Ignorar si hay datos corruptos
        }
      }

      function showFrontWindLabel() {
        const windDirectionLabel = document.getElementById('windDirectionLabel');
        if (windDirectionLabel) windDirectionLabel.textContent = 'Viento de Frente';
      }

      let toastTimer = null;
      function showToast(text) {
        toastMsg.textContent = text;
        toastMsg.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          toastMsg.classList.remove('show');
        }, 3200);
      }

      async function applyWeatherFromCoords(lat, lon, fallbackLabel, notifyUser, resolvePlaceName) {
        const {tempC,pHpa,windKmh,windDirection} = await fetchWeather(lat,lon);
        // Mostrar la procedencia del viento solo si Open-Meteo entrega una dirección válida.
        const windDirectionLabel = document.getElementById('windDirectionLabel');
        if (windDirectionLabel) {
          if (Number.isFinite(windDirection) && windDirection >= 0 && windDirection <= 360) {
            const directions = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
            const cardinal = directions[Math.round(windDirection / 45) % 8];
            windDirectionLabel.innerHTML = `Viento del<br>${cardinal} · ${Math.round(windDirection)}°`;
          } else {
            windDirectionLabel.textContent = 'Viento de Frente';
          }
        }

        let placeLabel = fallbackLabel;
        if (resolvePlaceName) {
          try {
            const city = await reverseGeocode(lat,lon);
            if (city) placeLabel = /confluencia/i.test(city) ? NEUQUEN_BASE.label : city.toUpperCase();
          } catch {
            // Usar fallbackLabel si falla la geocodificación inversa
          }
        }

        if (!isNaN(pHpa) && !isNaN(tempC)) {
          pressureInput.value = pHpa.toFixed(1);
          tempInput.value = tempC.toFixed(1);
          const rho = computeAirDensityFromAtmos(pHpa, tempC);
          rhoInput.value = rho.toFixed(2);
        }

        if (!isNaN(windKmh)) {
          windInput.value = String(Math.round(windKmh));
        }

        sourcePill.textContent = `MARASMTB XCM 🚴‍♂️🚴‍♀️ · ${placeLabel}`;
        updateAll();

        if (notifyUser) {
          showToast(`Clima actualizado (${placeLabel}): ${Math.round(windKmh)} km/h · ${tempC.toFixed(1)}°C · ${pHpa.toFixed(1)} hPa`);
        }
      }

      async function fetchLiveWeather(useDeviceLocation) {
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          if (useDeviceLocation) {
            showToast('Sin conexión a internet: usando valores cargados');
          }
          return;
        }

        liveWeatherBtn.classList.add('loading');
        weatherIcon.textContent = '⏳';
        weatherBtnText.textContent = useDeviceLocation ? 'Ubicando...' : 'Neuquén...';

        const restoreBtn = () => {
          liveWeatherBtn.classList.remove('loading');
          weatherIcon.textContent = '🌐';
          weatherBtnText.textContent = 'Clima en vivo';
        };

        try {
          if (useDeviceLocation && navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
              async pos => {
                try {
                  await applyWeatherFromCoords(
                    pos.coords.latitude.toFixed(4),
                    pos.coords.longitude.toFixed(4),
                    'UBICACIÓN ACTUAL',
                    true,
                    true
                  );
                } catch {
                  await applyWeatherFromCoords(NEUQUEN_BASE.lat, NEUQUEN_BASE.lon, NEUQUEN_BASE.label, false, false).catch(()=>showToast("No se pudo actualizar el clima"));
                } finally {
                  restoreBtn();
                }
              },
              async () => {
                try {
                  showToast('Sin permiso GPS: cargando Neuquén Capital');
                  await applyWeatherFromCoords(NEUQUEN_BASE.lat, NEUQUEN_BASE.lon, NEUQUEN_BASE.label, false, false).catch(()=>showToast("No se pudo actualizar el clima"));
                } finally {
                  restoreBtn();
                }
              },
              { timeout: 5000 }
            );
          } else {
            await applyWeatherFromCoords(NEUQUEN_BASE.lat, NEUQUEN_BASE.lon, NEUQUEN_BASE.label, false, false);
            restoreBtn();
          }
        } catch {
          restoreBtn();
          if (useDeviceLocation) {
            showToast('No se pudo actualizar el clima en vivo ahora');
          }
        }
      }

      function getParams() {
        const windKmh = Math.max(0, parseFloat(windInput.value) || 0);
        const realGradePct = Math.min(35, Math.max(-35, parseFloat(gradeInput.value) || 0));
        const speedKmh = Math.max(1, parseFloat(speedInput.value) || 20);
        const riderKg = Math.max(20, parseFloat(riderInput.value) || 82);
        const bikeKg = Math.max(2, parseFloat(bikeInput.value) || 13.5);
        const cda = Math.max(0.05, parseFloat(cdaInput.value) || 0.35);
        const rho = Math.max(0.5, parseFloat(rhoInput.value) || 1.0);
        const g = Math.max(9.0, parseFloat(gravityInput.value) || 9.81);
        return {
          windKmh,
          realGradePct,
          speedKmh,
          riderKg,
          bikeKg,
          totalMass: riderKg + bikeKg,
          cda,
          rho,
          g
        };
      }

      function formatSigned(val, decimals) {
        const fixed = val.toFixed(decimals);
        return val >= 0 ? `+${fixed}` : fixed;
      }

      function formatSlopeDegrees(slopePct) {
        const degrees = Math.atan(slopePct / 100) * 180 / Math.PI;
        const fixed = Math.abs(degrees).toFixed(2).replace('.', ',');
        return `${degrees >= 0 ? '+' : '−'}${fixed}°`;
      }

      function formatSlopeWithDegrees(slopePct) {
        return `${formatSigned(slopePct, 2)}% (${formatSlopeDegrees(slopePct)})`;
      }

      function computeEquivalence(windKmh, speedKmh, p) {
        const vMs = speedKmh / 3.6;
        const wMs = windKmh / 3.6;
        const vRel = vMs + wMs;
        const extraDragN = 0.5 * p.rho * p.cda * (vRel * vRel - vMs * vMs);

        // Pendiente debida únicamente al viento de frente
        const sinWind = Math.min(0.999, Math.max(0, extraDragN / (p.totalMass * p.g)));
        const windSlopePct = Math.tan(Math.asin(sinWind)) * 100;

        // Componente gravitacional de la pendiente real (+ subida / - bajada) + arrastre del viento
        const realAngleRad = Math.atan(p.realGradePct / 100);
        const gravityForceN = p.totalMass * p.g * Math.sin(realAngleRad);
        const totalForceN = gravityForceN + extraDragN;
        const sinTotal = Math.min(0.999, Math.max(-0.999, totalForceN / (p.totalMass * p.g)));
        const slopePct = Math.tan(Math.asin(sinTotal)) * 100;

        const elev10Km = slopePct * 100;
        const extraWatts = extraDragN * vMs;
        const extraWkg = extraWatts / p.riderKg;
        return {
          slopePct,
          windSlopePct,
          elev10Km,
          extraWatts,
          extraWkg
        };
      }

      function classifySlope(pct, realGradePct) {
        if (realGradePct < 0 && pct >= 0.4) return 'Bajada frenada por viento';
        if (pct < -2.5) return 'Bajada rápida';
        if (pct < -0.4) return 'Bajada suave';
        if (pct < 0.8) return 'Llano / Brisa leve';
        if (pct < 2.5) return 'Falso llano duro';
        if (pct < 5.0) return 'Subida tendida';
        if (pct < 8.5) return 'Subida exigente';
        if (pct < 13.0) return 'Rampa patagónica';
        return 'Muro contra el viento';
      }

      function syncMiniPills() {
        const w = parseFloat(windInput.value);
        const gr = parseFloat(gradeInput.value);
        const s = parseFloat(speedInput.value);
        const r = parseFloat(riderInput.value);
        const b = parseFloat(bikeInput.value);
        const c = parseFloat(cdaInput.value);

        document.querySelectorAll('[data-set-wind]').forEach(el => {
          el.classList.toggle('active', Math.abs(parseFloat(el.dataset.setWind) - w) < 0.1);
        });
        document.querySelectorAll('[data-set-grade]').forEach(el => {
          el.classList.toggle('active', Math.abs(parseFloat(el.dataset.setGrade) - gr) < 0.1);
        });
        document.querySelectorAll('[data-set-speed]').forEach(el => {
          el.classList.toggle('active', Math.abs(parseFloat(el.dataset.setSpeed) - s) < 0.1);
        });
        document.querySelectorAll('[data-set-rider]').forEach(el => {
          el.classList.toggle('active', Math.abs(parseFloat(el.dataset.setRider) - r) < 0.1);
        });
        document.querySelectorAll('[data-set-bike]').forEach(el => {
          el.classList.toggle('active', Math.abs(parseFloat(el.dataset.setBike) - b) < 0.1);
        });
        document.querySelectorAll('[data-set-cda]').forEach(el => {
          el.classList.toggle('active', Math.abs(parseFloat(el.dataset.setCda) - c) < 0.005);
        });

        document.querySelectorAll('.legend-item').forEach(el => {
          el.classList.toggle('active', Math.abs(parseFloat(el.dataset.speed) - s) < 0.1);
        });
      }

      function updateAll() {
        const p = getParams();
        const res = computeEquivalence(p.windKmh, p.speedKmh, p);
        const hasRealGrade = Math.abs(p.realGradePct) >= 0.05;

        slopeEyebrow.textContent = hasRealGrade
          ? 'Pendiente Total Equivalente (Terreno + Viento)'
          : 'Pendiente Positiva Equivalente';
        massChip.textContent = `· Masa total: ${p.totalMass.toFixed(1)} kg`;
        slopeOutput.textContent = `${formatSigned(res.slopePct, 2)}%`;
        slopeTag.textContent = classifySlope(res.slopePct, p.realGradePct);

        if (!hasRealGrade) {
          slopeSummary.innerHTML = `A <strong>${p.speedKmh} km/h</strong> contra <strong>${p.windKmh} km/h</strong> de frente hacés el mismo esfuerzo que subir una rampa continua del <strong>${formatSlopeWithDegrees(res.slopePct)}</strong>.`;
        } else if (p.realGradePct > 0) {
          slopeSummary.innerHTML = `Subiendo una pendiente real del <strong>+${p.realGradePct.toFixed(1)}%</strong> a <strong>${p.speedKmh} km/h</strong> con <strong>${p.windKmh} km/h</strong> de frente (aporte viento <strong>+${res.windSlopePct.toFixed(2)}%</strong>), tus piernas sienten una subida total del <strong>${formatSlopeWithDegrees(res.slopePct)}</strong>.`;
        } else {
          const feelText = res.slopePct >= 0
            ? `¡el viento te frena tanto que equivale a subir una rampa del <strong>${formatSlopeWithDegrees(res.slopePct)}</strong>!`
            : `el viento te frena (aporta <strong>+${res.windSlopePct.toFixed(2)}%</strong>) y la bajada efectiva se reduce a <strong>${formatSlopeWithDegrees(res.slopePct)}</strong>.`;
          slopeSummary.innerHTML = `Bajando una pendiente real del <strong>${p.realGradePct.toFixed(1)}%</strong> a <strong>${p.speedKmh} km/h</strong> contra <strong>${p.windKmh} km/h</strong> de frente, ${feelText}`;
        }

        elevTitle.textContent = 'Desnivel equivalente';
        elevOutput.textContent = `${formatSigned(res.elev10Km / 10, 1)} m/km`;
        elevPerKmOutput.textContent = hasRealGrade
          ? `Viento: +${res.windSlopePct.toFixed(2)}% · ${formatSigned(res.slopePct, 2)}% total`
          : `${formatSigned(res.slopePct, 2)}% pendiente media`;

        wattsOutput.textContent = `+${Math.round(res.extraWatts)} W`;
        wkgOutput.textContent = `+${res.extraWkg.toFixed(2)} W/kg (peso ciclista)`;

        chartMainTitle.textContent = hasRealGrade
          ? `Curvas de Pendiente Total (%) con Terreno ${formatSigned(p.realGradePct, 1)}% vs. Viento (0 a 70 km/h)`
          : 'Curvas de Pendiente Equivalente (+%) vs. Viento de Frente (0 a 70 km/h) · Velocidades hasta 60 km/h';

        syncMiniPills();
        renderChart();
      }

      function buildLegend() {
        legendBar.innerHTML = '';
        SPEED_CURVES.forEach(curve => {
          const item = document.createElement('button');
          item.type = 'button';
          item.className = 'legend-item';
          item.dataset.speed = String(curve.speed);
          item.innerHTML = `<span class="legend-dot" style="background:${curve.color}"></span><span>${curve.label}</span>`;
          item.addEventListener('click', () => {
            speedInput.value = String(curve.speed);
            saveUserPreferences();
            updateAll();
          });
          legendBar.appendChild(item);
        });
      }

      function getNiceCeiling(maxVal) {
        if (maxVal <= 6) return 6;
        if (maxVal <= 10) return 10;
        if (maxVal <= 14) return 14;
        if (maxVal <= 20) return 20;
        return Math.ceil(maxVal / 5) * 5;
      }

      function renderChart() {
        const rect = canvasContainer.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        const width = Math.max(300, rect.width);
        const height = Math.max(240, rect.height);

        if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
          canvas.width = Math.round(width * dpr);
          canvas.height = Math.round(height * dpr);
        }

        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        const isLight = htmlEl.getAttribute('data-theme') === 'light';
        const pad = { top: 24, right: 56, bottom: 44, left: 68 };
        const plotW = width - pad.left - pad.right;
        const plotH = height - pad.top - pad.bottom;

        const p = getParams();
        const maxWind = 70;
        let minSlope = Math.min(0, p.realGradePct);
        let maxSlopeVal = Math.max(4, p.realGradePct + 4);

        SPEED_CURVES.forEach(c => {
          const r0 = computeEquivalence(0, c.speed, p);
          const rMax = computeEquivalence(maxWind, c.speed, p);
          if (r0.slopePct < minSlope) minSlope = r0.slopePct;
          if (rMax.slopePct > maxSlopeVal) maxSlopeVal = rMax.slopePct;
        });
        const activeMaxCheck = computeEquivalence(maxWind, p.speedKmh, p);
        if (activeMaxCheck.slopePct > maxSlopeVal) maxSlopeVal = activeMaxCheck.slopePct;

        const minY = minSlope < 0 ? Math.floor(minSlope / 2) * 2 : 0;
        const maxSlope = getNiceCeiling(maxSlopeVal * 1.08);
        const spanY = Math.max(2, maxSlope - minY);
        const xToPx = w => pad.left + (w / maxWind) * plotW;
        const yToPx = s => pad.top + plotH - ((s - minY) / spanY) * plotH;

        geo = { pad, plotW, plotH, maxWind, minY, maxSlope, xToPx, yToPx };

        // Grilla horizontal
        const ySteps = 5;
        ctx.font = '600 11px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';

        for (let i = 0; i <= ySteps; i++) {
          const val = minY + (spanY / ySteps) * i;
          const y = yToPx(val);
          ctx.beginPath();
          ctx.moveTo(pad.left, y);
          ctx.lineTo(pad.left + plotW, y);
          ctx.strokeStyle = Math.abs(val) < 0.05
            ? (isLight ? '#94a3b8' : '#334155')
            : (isLight ? 'rgba(148, 163, 184, 0.35)' : 'rgba(51, 65, 85, 0.45)');
          ctx.lineWidth = Math.abs(val) < 0.05 ? 1.6 : 1;
          ctx.stroke();

          ctx.fillStyle = isLight ? '#475569' : '#94a3b8';
          ctx.fillText(`${formatSigned(val, 1)}%`, pad.left - 10, y);
        }

        // Línea de referencia 0% si hay pendientes negativas en pantalla
        if (minY < 0 && maxSlope > 0) {
          const yZero = yToPx(0);
          ctx.save();
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.moveTo(pad.left, yZero);
          ctx.lineTo(pad.left + plotW, yZero);
          ctx.strokeStyle = isLight ? '#64748b' : '#475569';
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.restore();
        }

        // Punto actual fijado por las casillas
        const clampedWind = Math.min(maxWind, Math.max(0, p.windKmh));
        const activeEq = computeEquivalence(clampedWind, p.speedKmh, p);
        const ax = xToPx(clampedWind);
        const ay = yToPx(activeEq.slopePct);

        // Curvas de velocidad y etiquetas al final de cada curva
        const curvesToDraw = [...SPEED_CURVES];
        if (!curvesToDraw.some(c => Math.abs(c.speed - p.speedKmh) < 0.1)) {
          curvesToDraw.push({ speed: p.speedKmh, color: '#fbbf24', label: `${p.speedKmh} km/h` });
        }

        curvesToDraw.forEach(curve => {
          const isCurrent = Math.abs(curve.speed - p.speedKmh) < 0.1;
          ctx.save();
          ctx.beginPath();
          for (let w = 0; w <= maxWind; w += 1) {
            const eq = computeEquivalence(w, curve.speed, p);
            const px = xToPx(w);
            const py = yToPx(eq.slopePct);
            if (w === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = curve.color;
          ctx.lineWidth = isCurrent ? 3.4 : 1.8;
          ctx.globalAlpha = isCurrent ? 1 : 0.78;
          ctx.stroke();

          // Número de velocidad al final de cada curva en el borde derecho
          const endEq = computeEquivalence(maxWind, curve.speed, p);
          const endY = yToPx(endEq.slopePct);
          ctx.globalAlpha = 1;
          ctx.fillStyle = curve.color;
          ctx.font = isCurrent
            ? '800 12px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
            : '700 11px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(curve.speed), pad.left + plotW + 8, endY);
          ctx.restore();
        });

        // Etiquetas del eje X (Viento de frente)
        ctx.save();
        ctx.font = '600 11px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = isLight ? '#475569' : '#94a3b8';
        for (let w = 0; w <= maxWind; w += 10) {
          const x = xToPx(w);
          ctx.beginPath();
          ctx.moveTo(x, pad.top);
          ctx.lineTo(x, pad.top + plotH);
          ctx.strokeStyle = isLight ? 'rgba(148, 163, 184, 0.22)' : 'rgba(51, 65, 85, 0.3)';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillText(`${w}`, x, pad.top + plotH + 8);
        }
        ctx.fillStyle = isLight ? '#334155' : '#cbd5e1';
        ctx.font = '700 11px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.fillText('Viento de frente (km/h)', pad.left + plotW / 2, pad.top + plotH + 25);
        ctx.restore();

        ctx.save();
        // Títulos de ejes
        ctx.save();
        ctx.translate(15, pad.top + plotH / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.textAlign = 'center';
        ctx.fillStyle = isLight ? '#334155' : '#cbd5e1';
        ctx.font = '700 11px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.fillText(Math.abs(p.realGradePct) >= 0.05 ? 'Pendiente total equivalente (%)' : 'Pendiente equivalente (+%)', 0, 0);
        ctx.restore();

        ctx.beginPath();
        ctx.arc(ax, ay, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = isLight ? '#d97706' : '#fbbf24';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = isLight ? '#ffffff' : '#090d16';
        ctx.stroke();

        // Punto de hover
        if (hoverState) {
          const hx = xToPx(hoverState.wind);
          const hy = yToPx(hoverState.slopePct);
          ctx.beginPath();
          ctx.arc(hx, hy, 6, 0, Math.PI * 2);
          ctx.fillStyle = hoverState.color;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();
        }

        ctx.restore();
        syncTooltipDisplay(ax, ay, activeEq, p);
      }

      function syncTooltipDisplay(ax, ay, activeEq, p) {
        const rect = canvas.getBoundingClientRect();
        const isHover = Boolean(hoverState);
        const target = isHover
          ? hoverState
          : {
              wind: Math.min(geo.maxWind, Math.max(0, p.windKmh)),
              speed: p.speedKmh,
              color: htmlEl.getAttribute('data-theme') === 'light' ? '#d97706' : '#fbbf24',
              slopePct: activeEq.slopePct,
              windSlopePct: activeEq.windSlopePct,
              elev10Km: activeEq.elev10Km,
              extraWatts: activeEq.extraWatts
            };

        ttSlope.textContent = `${formatSigned(target.slopePct, 2)}%`;
        ttSlope.style.color = target.color;
        ttSpeed.textContent = `Vel: ${target.speed} km/h`;
        ttWind.textContent = `${target.wind} km/h`;
        ttWindOnly.textContent = `+${(target.windSlopePct || 0).toFixed(2)}%`;
        ttElev.textContent = `${formatSigned(target.elev10Km / 10, 1)} m/km`;
        ttWatts.textContent = `+${Math.round(target.extraWatts)} W`;
        if (ttAction) {
          ttAction.textContent = isHover
            ? (followCursorToggle.checked ? 'Seguir cursor activado' : 'Clic para cargar en las casillas')
            : 'Punto actual activo';
        }

        const px = isHover ? geo.xToPx(target.wind) : ax;
        const py = isHover ? geo.yToPx(target.slopePct) : ay;
        const tipW = tooltip.offsetWidth || 215;
        const tipH = tooltip.offsetHeight || 138;

        let tx = px + 14;
        if (tx + tipW > rect.width - 10) {
          tx = px - tipW - 14;
        }
        tx = Math.max(10, Math.min(rect.width - tipW - 10, tx));

        let ty = py - tipH - 12;
        if (ty < 10) {
          ty = py + 14;
        }
        ty = Math.max(10, Math.min(rect.height - tipH - 10, ty));

        tooltip.style.left = `${tx}px`;
        tooltip.style.top = `${ty}px`;
        tooltip.classList.add('visible');
      }

      function handlePointerMove(clientX, clientY) {
        if (!geo) return;
        const rect = canvas.getBoundingClientRect();
        const mx = clientX - rect.left;
        const my = clientY - rect.top;

        if (mx < geo.pad.left || mx > geo.pad.left + geo.plotW || my < geo.pad.top || my > geo.pad.top + geo.plotH) {
          hoverState = null;
          renderChart();
          return;
        }

        const wind = Math.round(((mx - geo.pad.left) / geo.plotW) * geo.maxWind);
        const p = getParams();
        const candidateCurves = [...SPEED_CURVES];
        if (!candidateCurves.some(c => Math.abs(c.speed - p.speedKmh) < 0.1)) {
          candidateCurves.push({ speed: p.speedKmh, color: '#fbbf24', label: `${p.speedKmh} km/h` });
        }

        let best = null;
        let minDist = Infinity;

        candidateCurves.forEach(c => {
          const eq = computeEquivalence(wind, c.speed, p);
          const cy = geo.yToPx(eq.slopePct);
          const dist = Math.abs(my - cy);
          if (dist < minDist) {
            minDist = dist;
            best = {
              wind,
              speed: c.speed,
              color: c.color,
              slopePct: eq.slopePct,
              windSlopePct: eq.windSlopePct,
              elev10Km: eq.elev10Km,
              extraWatts: eq.extraWatts
            };
          }
        });

        if (best && minDist <= 42) {
          hoverState = best;
          if (followCursorToggle.checked) {
            const windChanged = Number(windInput.value) !== best.wind;
            const speedChanged = Number(speedInput.value) !== best.speed;
            windInput.value = String(best.wind);
            speedInput.value = String(best.speed);
            if (windChanged || speedChanged) {
              updateAll();
            } else {
              renderChart();
            }
            return;
          }
        } else {
          hoverState = null;
        }
        renderChart();
      }

      canvas.addEventListener('mousemove', e => handlePointerMove(e.clientX, e.clientY));
      canvas.addEventListener('mouseleave', () => {
        if (followCursorToggle.checked) saveUserPreferences();
        hoverState = null;
        renderChart();
      });

      canvas.addEventListener('click', () => {
        if (!hoverState) return;
        if (followCursorToggle.checked) {
          saveUserPreferences();
          return;
        }
        windInput.value = String(hoverState.wind);
        speedInput.value = String(hoverState.speed);
        saveUserPreferences();
        updateAll();
        showToast(`Cargado: ${hoverState.wind} km/h viento · ${hoverState.speed} km/h avance`);
      });

      canvas.addEventListener(
        'touchstart',
        e => {
          if (e.touches && e.touches[0]) {
            handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
          }
        },
        { passive: true }
      );

      canvas.addEventListener(
        'touchmove',
        e => {
          if (followCursorToggle.checked && e.touches && e.touches[0]) {
            handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
          }
        },
        { passive: true }
      );

      canvas.addEventListener('touchend', () => {
        if (followCursorToggle.checked) saveUserPreferences();
      }, { passive: true });

      function drawTooltipOnExport(targetCtx, chartX, chartY, chartWidth, chartHeight) {
        if (!tooltip.classList.contains('visible')) return;

        const containerRect = canvasContainer.getBoundingClientRect();
        const tooltipRect = tooltip.getBoundingClientRect();
        if (!containerRect.width || !containerRect.height || !tooltipRect.width || !tooltipRect.height) return;

        const scaleX = chartWidth / containerRect.width;
        const scaleY = chartHeight / containerRect.height;
        const mapRect = rect => ({
          x: chartX + (rect.left - containerRect.left) * scaleX,
          y: chartY + (rect.top - containerRect.top) * scaleY,
          width: rect.width * scaleX,
          height: rect.height * scaleY
        });
        const box = mapRect(tooltipRect);
        const tooltipStyle = getComputedStyle(tooltip);
        const scale = Math.min(scaleX, scaleY);
        const radius = 12 * scale;
        const x = Math.max(chartX + 4, Math.min(chartX + chartWidth - box.width - 4, box.x));
        const y = Math.max(chartY + 4, Math.min(chartY + chartHeight - box.height - 4, box.y));

        targetCtx.save();
        targetCtx.shadowColor = 'rgba(0, 0, 0, 0.45)';
        targetCtx.shadowBlur = 14 * scale;
        targetCtx.shadowOffsetY = 5 * scale;
        targetCtx.beginPath();
        targetCtx.roundRect(x, y, box.width, box.height, radius);
        targetCtx.fillStyle = tooltipStyle.backgroundColor;
        targetCtx.fill();
        targetCtx.shadowColor = 'transparent';
        targetCtx.shadowBlur = 0;
        targetCtx.shadowOffsetY = 0;
        targetCtx.lineWidth = 1.5 * scale;
        targetCtx.strokeStyle = tooltipStyle.borderTopColor;
        targetCtx.stroke();

        const drawText = (element, align = 'left') => {
          const rect = mapRect(element.getBoundingClientRect());
          const style = getComputedStyle(element);
          const font = style.font.replace(/(\d+(?:\.\d+)?)px/g, (_, size) => `${parseFloat(size) * scaleX}px`);
          targetCtx.font = font;
          targetCtx.fillStyle = style.color;
          targetCtx.textBaseline = 'top';
          targetCtx.textAlign = align;
          const textX = align === 'center' ? rect.x + rect.width / 2 : align === 'right' ? rect.x + rect.width : rect.x;
          targetCtx.fillText(element.textContent.trim(), textX, rect.y, rect.width);
        };

        const speedStyle = getComputedStyle(ttSpeed);
        const speedRect = mapRect(ttSpeed.getBoundingClientRect());
        targetCtx.beginPath();
        targetCtx.roundRect(speedRect.x, speedRect.y, speedRect.width, speedRect.height, 6 * scale);
        targetCtx.fillStyle = speedStyle.backgroundColor;
        targetCtx.fill();

        drawText(ttSlope);
        drawText(ttSpeed, 'center');
        tooltip.querySelectorAll('.tt-line').forEach(row => {
          const label = row.querySelector('span');
          const value = row.querySelector('strong');
          if (label) drawText(label);
          if (value) drawText(value, 'right');
        });

        const actionRect = mapRect(ttAction.getBoundingClientRect());
        const actionStyle = getComputedStyle(ttAction);
        targetCtx.beginPath();
        targetCtx.setLineDash([3 * scale, 3 * scale]);
        targetCtx.moveTo(actionRect.x, actionRect.y);
        targetCtx.lineTo(actionRect.x + actionRect.width, actionRect.y);
        targetCtx.lineWidth = Math.max(1, scale);
        targetCtx.strokeStyle = actionStyle.borderTopColor;
        targetCtx.stroke();
        targetCtx.setLineDash([]);
        drawText(ttAction, 'center');
        targetCtx.restore();
      }

      function exportWhatsAppPng() {
        const p = getParams();
        const res = computeEquivalence(p.windKmh, p.speedKmh, p);
        const exportCanvas = document.createElement('canvas');
        exportCanvas.width = 1080;
        exportCanvas.height = 945;
        const ectx = exportCanvas.getContext('2d');

        // Fondo compartido MarasMTB
        ectx.fillStyle = '#0b151c';
        ectx.fillRect(0, 0, 1080, 945);

        // Encabezado compartido MarasMTB
        const logo = exportImage.getLogo();
        exportImage.drawHeader(ectx, {
          x: 0, y: 0, width: 1080, height: Math.round(1080 * 0.0575), logo,
          title: 'Viento de frente vs. pendiente'
        });

        // Resultado principal
        ectx.fillStyle = '#fbbf24';
        ectx.font = '900 72px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ectx.fillText(`${formatSigned(res.slopePct, 2)}%`, 64, 145);

        ectx.fillStyle = '#e0f2fe';
        ectx.font = 'bold 29px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        const gradeNote = Math.abs(p.realGradePct) >= 0.05
          ? ` (Terreno ${formatSigned(p.realGradePct, 1)}% + Viento +${res.windSlopePct.toFixed(2)}%)`
          : '';
        ectx.fillText(`${classifySlope(res.slopePct, p.realGradePct)}${gradeNote}`, 64, 190);

        // Datos clave
        ectx.fillStyle = '#cbd5e1';
        ectx.font = '600 24px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ectx.fillText(
          `Viento: ${p.windKmh} km/h  |  Avance: ${p.speedKmh} km/h  |  Potencia extra: +${Math.round(res.extraWatts)} W (+${res.extraWkg.toFixed(2)} W/kg)`,
          64,
          235
        );
        ectx.fillText(
          `Pendiente real: ${formatSigned(p.realGradePct, 1)}%  |  Masa total: ${p.totalMass.toFixed(1)} kg  |  CdA: ${p.cda.toFixed(2)} m²  |  ρ: ${p.rho.toFixed(2)}`,
          64,
          275
        );

        // Gráfico incrustado
        ectx.drawImage(canvas, 64, 340, 952, 520);
        drawTooltipOnExport(ectx, 64, 340, 952, 520);

        // Pie compartido: misma franja, tipografía y alineación que Horario
        const footerY = 945 - 48;
        ectx.fillStyle = '#162231';
        ectx.fillRect(0, footerY, 1080, 48);
        ectx.beginPath();
        ectx.moveTo(0, footerY);
        ectx.lineTo(1080, footerY);
        ectx.strokeStyle = '#26384e';
        ectx.lineWidth = 1;
        ectx.stroke();
        ectx.fillStyle = '#3898be';
        ectx.font = '600 12px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ectx.textAlign = 'right';
        ectx.textBaseline = 'middle';
        ectx.fillText(exportImage.getAttributionText(), 1032, 921, 984);

        const link = document.createElement('a');
        link.download = 'marasmtb-viento.png';
        link.href = exportCanvas.toDataURL('image/png');
        link.click();
        showToast('PNG descargado listo para compartir en WhatsApp');
      }

      document.querySelectorAll('.step-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const targetEl = document.getElementById(btn.dataset.target);
          if (!targetEl) return;
          const step = parseFloat(btn.dataset.step) || 0;
          const min = parseFloat(targetEl.min);
          const max = parseFloat(targetEl.max);
          const current = parseFloat(targetEl.value) || 0;
          const decimals = (String(Math.abs(step)).split('.')[1] || '').length;
          let nextVal = current + step;
          if (!isNaN(min)) nextVal = Math.max(min, nextVal);
          if (!isNaN(max)) nextVal = Math.min(max, nextVal);
          targetEl.value = nextVal.toFixed(decimals);
          if (targetEl === windInput) showFrontWindLabel();
          if (targetEl !== windInput && targetEl !== gradeInput) saveUserPreferences();
          updateAll();
        });
      });

      [windInput, gradeInput, speedInput, riderInput, bikeInput, cdaInput, rhoInput, gravityInput].forEach(el => {
        el.addEventListener('input', () => {
          if (el === windInput) showFrontWindLabel();
          if (el !== windInput && el !== gradeInput) saveUserPreferences();
          updateAll();
        });
      });

      [pressureInput, tempInput].forEach(el => {
        el.addEventListener('input', () => {
          const pHpa = numberOr(pressureInput.value,1021.2);
          const tC = numberOr(tempInput.value,20);
          try {rhoInput.value = computeAirDensityFromAtmos(pHpa,tC).toFixed(2);} catch {return;}
          updateAll();
        });
      });

      liveWeatherBtn.addEventListener('click', () => fetchLiveWeather(true));

      document.querySelectorAll('[data-set-wind]').forEach(btn => {
        btn.addEventListener('click', () => {
          windInput.value = btn.dataset.setWind;
          showFrontWindLabel();
          updateAll();
        });
      });

      document.querySelectorAll('[data-set-grade]').forEach(btn => {
        btn.addEventListener('click', () => {
          gradeInput.value = btn.dataset.setGrade;
          updateAll();
        });
      });

      document.querySelectorAll('[data-set-speed]').forEach(btn => {
        btn.addEventListener('click', () => {
          speedInput.value = btn.dataset.setSpeed;
          saveUserPreferences();
          updateAll();
        });
      });

      document.querySelectorAll('[data-set-rider]').forEach(btn => {
        btn.addEventListener('click', () => {
          riderInput.value = btn.dataset.setRider;
          saveUserPreferences();
          updateAll();
        });
      });

      document.querySelectorAll('[data-set-bike]').forEach(btn => {
        btn.addEventListener('click', () => {
          bikeInput.value = btn.dataset.setBike;
          saveUserPreferences();
          updateAll();
        });
      });

      document.querySelectorAll('[data-set-cda]').forEach(btn => {
        btn.addEventListener('click', () => {
          cdaInput.value = btn.dataset.setCda;
          saveUserPreferences();
          updateAll();
        });
      });

      document.querySelectorAll('.fantasy-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          windInput.value = btn.dataset.fWind;
          showFrontWindLabel();
          speedInput.value = btn.dataset.fSpeed;
          if (btn.dataset.fGrade !== undefined) {
            gradeInput.value = btn.dataset.fGrade;
          }
          saveUserPreferences();
          updateAll();
          showToast(`Preset aplicado: ${btn.childNodes[0].textContent.trim()}`);
        });
      });

      cdaInfoBtn.addEventListener('click', () => {
        cdaDrawer.classList.toggle('open');
      });

      exportPngBtn.addEventListener('click', exportWhatsAppPng);

      window.addEventListener('resize', () => { renderChart(); }, {signal: lifecycle.signal});

      buildLegend();
      loadUserPreferences();
      const shared=readProfile(),bike=activeBike(shared);
      riderInput.value=String(shared.riderWeightKg);if(bike)bikeInput.value=String(bike.weightKg);
      updateAll();
      fetchLiveWeather(false);

return () => lifecycle.abort();
}
