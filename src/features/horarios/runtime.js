import {buildCalendar, nextRide, dateToDoy, months} from './calendar.mjs';
import { createExportImage } from '../../lib/export-image.js';
export function mount() {
  const lifecycle = new AbortController();
  const exportImage = createExportImage();

      "use strict";

      // =========================================================================
      // 1. UTILIDADES DE FECHAS Y TIEMPO (COUNT DÍAS)
      // =========================================================================
      let year=nextRide().year, DAYS_DATA=buildCalendar(year), LAST=DAYS_DATA.length-1, COUNT=DAYS_DATA.length;
      let MONTHS=[],MONTH_START_DOY=[];
      function refreshMonths(){
        MONTHS=months.map((name,i)=>({name,cap:name[0].toUpperCase()+name.slice(1),short:name[0].toUpperCase()+name.slice(1,3),days:new Date(Date.UTC(year,i+1,0)).getUTCDate()}));
        MONTH_START_DOY=MONTHS.map((_,i)=>MONTHS.slice(0,i).reduce((n,m)=>n+m.days,0));
      }
      refreshMonths();
      function toDoy(monthIdx,day){return MONTH_START_DOY[monthIdx]+day-1;}
      function fromDoy(doy){return DAYS_DATA[Math.max(0,Math.min(LAST,Math.round(doy)))];}
      function isoToDoy(iso){return dateToDoy(iso,year);}
      function hhmmToMins(str) {
        const parts = str.split(":");
        return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
      }

      function minsToHhmm(mins) {
        const rounded = Math.round(mins);
        const h = Math.floor(rounded / 60);
        const m = rounded % 60;
        return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
      }

      function formatDurationCompact(diffMins) {
        const r = Math.max(0, Math.round(diffMins));
        const h = Math.floor(r / 60);
        const m = r % 60;
        return h + " hs " + String(m).padStart(2, "0") + " min";
      }

      function formatDurationFull(diffMins) {
        const r = Math.max(0, Math.round(diffMins));
        const h = Math.floor(r / 60);
        const m = r % 60;
        return h + " h " + String(m).padStart(2, "0") + " min";
      }

      const WEEKDAYS_CAP = [
        "Domingo",
        "Lunes",
        "Martes",
        "Miércoles",
        "Jueves",
        "Viernes",
        "Sábado"
      ];

      function formatLongDateEs(d) {
        const dt = new Date(Date.UTC(year,d.monthIdx,d.day));
        const weekday = WEEKDAYS_CAP[dt.getUTCDay()];
        return weekday + ", " + d.day + " de " + d.monthName + " de " + year;
      }

      // =========================================================================
      // 2. DATOS ASTRONÓMICOS Y ESCALONES MARASMTB (COUNT DÍAS)
      // =========================================================================
      const periodsGrid = document.getElementById("periodsGrid");
      function renderPeriods(){
        periodsGrid.replaceChildren();
        for(let m=0;m<12;m++){
          const d=DAYS_DATA[toDoy(m,6)], el=document.createElement("button");
          el.type="button";el.className="period-box"+(m===5||m===11?" solstice":"");
          el.innerHTML='<div><div class="period-dates">'+d.periodLabel+'</div><div class="period-solar">Sol '+minsToHhmm(d.sunsetMins)+' · Noche '+minsToHhmm(d.duskMins)+'</div></div><div class="period-time">'+minsToHhmm(d.stepMins)+' hs</div>';
          el.addEventListener("click",()=>selectDay(d.doy,true));
          periodsGrid.appendChild(el);
        }
      }
      renderPeriods();
      // 4. ESTADO DE LA APLICACIÓN Y PALETA DE COLORES PARA CANVAS
      // =========================================================================
      const canvas = document.getElementById("scheduleCanvas");
      const wrapper = document.getElementById("canvasWrapper");
      const ctx = canvas.getContext("2d");
      const dateInput = document.getElementById("dateInput");

      // Calcula el DOY (0..LAST) de la próxima salida de MarasMTB (Martes=2, Jueves=4, Sábado=6)
      function changeYear(nextYear){
        if(nextYear===year)return;
        year=nextYear;DAYS_DATA=buildCalendar(year);COUNT=DAYS_DATA.length;LAST=COUNT-1;refreshMonths();renderPeriods();
        state.custom=null;state.hoverDoy=null;
      }
      const state = {
        selectedDoy: nextRide().doy,
        hoverDoy: null,
        darkMode: true,            // Modo oscuro activado por defecto
        followCursor: false,       // Apagado por defecto: mover el mouse no cambia la fecha
        showTooltip: true,
        showDusk: true,
        showMarkers: true,
        showSolstices: true,
        custom: null               // { doy, mins }: salida especial de una sola fecha
      };

      const TIME_MIN = 540;  // 09:00
      const TIME_MAX = 1260; // 21:00

      function dayData(doy) {
        const base = DAYS_DATA[doy];
        if (!state.custom || state.custom.doy !== doy) return base;
        const mins = state.custom.mins;
        return Object.assign({}, base, {
          stepMins: mins,
          officialMins: base.stepMins,
          isCustom: true,
          sunMargin: base.sunsetMins - mins,
          duskMargin: base.duskMins - mins
        });
      }

      function changeStartTime(delta) {
        const doy = state.selectedDoy;
        const mins = Math.max(TIME_MIN, Math.min(TIME_MAX, dayData(doy).stepMins + delta));
        state.custom = mins === DAYS_DATA[doy].stepMins ? null : { doy: doy, mins: mins };
        refreshStartTime();
      }

      function refreshStartTime() {
        state.hoverDoy = null;
        state.showTooltip = true;
        updateReadout(state.selectedDoy, false);
        resizeAndRender();
      }

      const Y_MIN = 1020; // 17:00 hs
      const Y_MAX = 1296; // 21:36 hs

      function getCanvasPalette() {
        if (state.darkMode) {
          return {
            bg: "#121c29",
            bgExport: "#0b151c",
            gridHour: "#26384e",
            gridSub: "#192638",
            gridMonth: "#223348",
            plotBorder: "#334a66",
            axisText: "#93a7be",
            axisTextHighlight: "#3898be",
            axisTextDusk: "#a78bfa",
            monthText: "#cbd5e1",
            stepColor: "#2d8cb5",
            stepDotStroke: "#121c29",
            sunColor: "#f59e0b",
            sunAreaTop: "rgba(245, 158, 11, 0.24)",
            sunAreaMid: "rgba(245, 158, 11, 0.09)",
            sunAreaBot: "rgba(245, 158, 11, 0.01)",
            duskColor: "#a78bfa",
            duskArea: "rgba(167, 139, 250, 0.14)",
            solsticeLine: "rgba(245, 158, 11, 0.45)",
            solsticeTitle: "#fbbf24",
            solsticeSub: "#d97706",
            crosshair: "rgba(230, 237, 245, 0.55)",
            tooltipBg: "rgba(11, 18, 28, 0.96)",
            tooltipBorder: "rgba(56, 152, 190, 0.55)",
            tooltipHeader: "#ffffff",
            tooltipStep: "#7dd3fc",
            tooltipSun: "#fcd34d",
            tooltipDusk: "#c4b5fd",
            footerBg: "#162231",
            footerBorder: "#26384e",
            footerText: "#93a7be",
            footerAccent: "#3898be"
          };
        }
        return {
          bg: "#ffffff",
          bgExport: "#ffffff",
          gridHour: "#cbd5e1",
          gridSub: "#f1f5f9",
          gridMonth: "#e2e8f0",
          plotBorder: "#cbd5e1",
          axisText: "#64748b",
          axisTextHighlight: "#1c5870",
          axisTextDusk: "#6366f1",
          monthText: "#334155",
          stepColor: "#1c5870",
          stepDotStroke: "#ffffff",
          sunColor: "#f59e0b",
          sunAreaTop: "rgba(245, 158, 11, 0.26)",
          sunAreaMid: "rgba(251, 191, 36, 0.11)",
          sunAreaBot: "rgba(254, 243, 199, 0.02)",
          duskColor: "#6366f1",
          duskArea: "rgba(99, 102, 241, 0.12)",
          solsticeLine: "rgba(180, 83, 9, 0.42)",
          solsticeTitle: "#92400e",
          solsticeSub: "#b45309",
          crosshair: "rgba(15, 23, 42, 0.45)",
          tooltipBg: "rgba(15, 23, 42, 0.95)",
          tooltipBorder: "rgba(255, 255, 255, 0.18)",
          tooltipHeader: "#ffffff",
          tooltipStep: "#7dd3fc",
          tooltipSun: "#fcd34d",
          tooltipDusk: "#c7d2fe",
          footerBg: "#f8fafc",
          footerBorder: "#e2e8f0",
          footerText: "#475569",
          footerAccent: "#1c5870"
        };
      }

      function getPlotPadding(isExport, width) {
        if (isExport) {
          return { top: 120, right: 48, bottom: 95, left: 95 };
        }
        if (width < 520) {
          return { top: 24, right: 14, bottom: 38, left: 52 };
        }
        return { top: 28, right: 24, bottom: 44, left: 64 };
      }

      function roundRectPath(tCtx, x, y, w, h, r) {
        const radius = Math.min(r, w / 2, h / 2);
        tCtx.beginPath();
        tCtx.moveTo(x + radius, y);
        tCtx.arcTo(x + w, y, x + w, y + h, radius);
        tCtx.arcTo(x + w, y + h, x, y + h, radius);
        tCtx.arcTo(x, y + h, x, y, radius);
        tCtx.arcTo(x, y, x + w, y, radius);
        tCtx.closePath();
      }

      // =========================================================================
      // 5. GLOBO FLOTANTE (TOOLTIP) DIBUJADO DIRECTO EN CANVAS
      // =========================================================================
      function drawFloatingTooltip(targetCtx, width, height, pad, plotW, plotH, sel, hx, hyStep, pal, scale = 1) {
        const scaledFont = (weight, size) => `${weight} ${size * scale}px system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`;
        const footerText = state.hoverDoy !== null
          ? (state.followCursor ? "Seguir cursor activado" : "Clic para cargar en las casillas")
          : "Punto actual activo";
        const footerFont = scaledFont(700, 11.5);
        const lines = [
          {
            text: "📅 " + formatLongDateEs(sel) + (sel.isDay6 ? "  ·  🕔 Día 6 (Cambio)" : ""),
            color: pal.tooltipHeader,
            font: scaledFont(800, 13),
            isHeader: true
          },
          {
            text: sel.isCustom
              ? "🚴 Salida especial: " + minsToHhmm(sel.stepMins) + " hs  (oficial " + minsToHhmm(sel.officialMins) + ")"
              : "🚴 Salida MarasMTB: " + minsToHhmm(sel.stepMins) + " hs",
            color: pal.tooltipStep,
            font: scaledFont(700, 12)
          },
          {
            text: "🌇 Atardecer: " + minsToHhmm(sel.sunsetMins) + " hs" + (sel.sunMargin > 0 ? "  (Luz solar: " + formatDurationCompact(sel.sunMargin) + ")" : "  (salís sin luz solar)"),
            color: pal.tooltipSun,
            font: scaledFont(700, 12)
          },
          {
            text: "🌆 Anochecer: " + minsToHhmm(sel.duskMins) + " hs  (Luz total: " + formatDurationCompact(sel.duskMargin) + ")",
            color: pal.tooltipDusk,
            font: scaledFont(700, 12)
          }
        ];

        targetCtx.save();
        let maxTextW = 0;
        for (let i = 0; i < lines.length; i++) {
          targetCtx.font = lines[i].font;
          const w = targetCtx.measureText(lines[i].text).width;
          if (w > maxTextW) maxTextW = w;
        }
        targetCtx.font = footerFont;
        maxTextW = Math.max(maxTextW, targetCtx.measureText(footerText).width);

        const boxW = Math.ceil(maxTextW + 26 * scale);
        const lineHeight = 18 * scale;
        const headerGap = 6 * scale;
        const footerMarginTop = 6 * scale;
        const footerBorder = Math.max(1, scale);
        const footerPaddingTop = 5 * scale;
        const footerLineHeight = 14 * scale;
        const boxH = 11 * scale + lineHeight * lines.length + headerGap + footerMarginTop + footerBorder + footerPaddingTop + footerLineHeight + 10 * scale;

        // Reposicionamiento inteligente: a la derecha si entra, o a la izquierda si está cerca del borde
        const offsetX = 14 * scale;
        let boxX = hx + offsetX;
        const maxRight = pad.left + plotW - 6 * scale;
        const minLeft = pad.left + 6 * scale;

        if (boxX + boxW > maxRight) {
          boxX = hx - offsetX - boxW;
        }
        if (boxX < minLeft) {
          boxX = Math.max(4 * scale, Math.min(width - boxW - 4 * scale, hx - boxW / 2));
        }

        let boxY = hyStep - boxH / 2;
        const minTop = pad.top + 6 * scale;
        const maxBottom = pad.top + plotH - 6 * scale;
        if (boxY < minTop) boxY = minTop;
        if (boxY + boxH > maxBottom) boxY = Math.max(minTop, maxBottom - boxH);

        targetCtx.shadowColor = "rgba(0, 0, 0, 0.42)";
        targetCtx.shadowBlur = 16 * scale;
        targetCtx.shadowOffsetX = 0;
        targetCtx.shadowOffsetY = 6 * scale;

        roundRectPath(targetCtx, boxX, boxY, boxW, boxH, 10 * scale);
        targetCtx.fillStyle = pal.tooltipBg;
        targetCtx.fill();

        targetCtx.shadowColor = "transparent";
        targetCtx.shadowBlur = 0;
        targetCtx.shadowOffsetX = 0;
        targetCtx.shadowOffsetY = 0;

        roundRectPath(targetCtx, boxX, boxY, boxW, boxH, 10 * scale);
        targetCtx.strokeStyle = pal.tooltipBorder;
        targetCtx.lineWidth = 1.2 * scale;
        targetCtx.stroke();

        targetCtx.textAlign = "left";
        targetCtx.textBaseline = "top";
        let curY = boxY + 11 * scale;

        for (let i = 0; i < lines.length; i++) {
          const item = lines[i];
          targetCtx.font = item.font;
          targetCtx.fillStyle = item.color;
          targetCtx.fillText(item.text, boxX + 13 * scale, curY);

          if (item.isHeader) {
            curY += lineHeight;
            targetCtx.beginPath();
            targetCtx.moveTo(boxX + 12 * scale, curY);
            targetCtx.lineTo(boxX + boxW - 12 * scale, curY);
            targetCtx.strokeStyle = "rgba(255, 255, 255, 0.14)";
            targetCtx.lineWidth = scale;
            targetCtx.stroke();
            curY += headerGap;
          } else {
            curY += lineHeight;
          }
        }

        curY += footerMarginTop;
        targetCtx.beginPath();
        targetCtx.moveTo(boxX + 12, curY);
        targetCtx.lineTo(boxX + boxW - 12, curY);
        targetCtx.strokeStyle = "#294654";
        targetCtx.lineWidth = footerBorder;
        targetCtx.setLineDash([3, 3]);
        targetCtx.stroke();
        targetCtx.setLineDash([]);
        targetCtx.font = footerFont;
        targetCtx.fillStyle = "#65b7d1";
        targetCtx.textAlign = "center";
        targetCtx.fillText(footerText, boxX + boxW / 2, curY + footerBorder + footerPaddingTop);

        targetCtx.restore();
      }

      // =========================================================================
      // 6. DIBUJO PRINCIPAL DEL GRÁFICO EN CANVAS
      // =========================================================================
      function drawChart(targetCtx, width, height, options) {
        const opts = Object.assign(
          {
            isExport: false,
            selectedDoy: state.selectedDoy,
            showTooltip: state.showTooltip,
            showDusk: state.showDusk,
            showMarkers: state.showMarkers,
            showSolstices: state.showSolstices
          },
          options || {}
        );

        const pal = getCanvasPalette();
        const pad = getPlotPadding(opts.isExport, width);
        const plotW = Math.max(60, width - pad.left - pad.right);
        const plotH = Math.max(60, height - pad.top - pad.bottom);

        // El eje solo se estira si la salida especial es antes de las 17:00
        const early = state.custom !== null && state.custom.mins < Y_MIN;
        const yMin = early ? state.custom.mins - 15 : Y_MIN;

        function xOf(doy) {
          return pad.left + (doy / LAST) * plotW;
        }

        function yOf(mins) {
          const ratio = (mins - yMin) / (Y_MAX - yMin);
          return pad.top + plotH - ratio * plotH;
        }

        targetCtx.fillStyle = opts.isExport ? pal.bgExport : pal.bg;
        targetCtx.fillRect(0, 0, width, height);

        // Encabezado compartido para la imagen exportada PNG
        if (opts.isExport) {
          if (opts.logo && exportImage) {
            exportImage.drawHeader(targetCtx, {
              width, height: Math.round(width * 0.0575), logo: opts.logo, title: "Horarios de salida y luz solar"
            });
          }

          const legendItems = [
            { label: "Salida MarasMTB", color: pal.stepColor },
            { label: "Atardecer", color: pal.sunColor },
            { label: "Anochecer", color: pal.duskColor }
          ];
          targetCtx.font = "700 18px system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
          const itemWidths = legendItems.map(item => 34 + targetCtx.measureText(item.label).width);
          let legendX = width - 48 - itemWidths.reduce((sum, itemWidth) => sum + itemWidth, 0) - 24;
          targetCtx.textAlign = "left";
          targetCtx.textBaseline = "middle";
          legendItems.forEach((item, index) => {
            targetCtx.strokeStyle = item.color;
            targetCtx.fillStyle = item.color;
            targetCtx.lineWidth = 3;
            targetCtx.beginPath();
            targetCtx.moveTo(legendX, 55);
            targetCtx.lineTo(legendX + 22, 55);
            targetCtx.stroke();
            targetCtx.beginPath();
            targetCtx.arc(legendX + 11, 55, 3.5, 0, Math.PI * 2);
            targetCtx.fill();
            targetCtx.fillText(item.label, legendX + 34, 55);
            legendX += itemWidths[index] + 12;
          });
        }

        // --- EJE Y CADA 15 MINUTOS (17:00 hs A 21:30 hs) ---
        targetCtx.textAlign = "right";
        targetCtx.textBaseline = "middle";

        for (let m = yMin; m <= 1290; m += 15) {
          if (early && m % 60 !== 0 && m !== 1290) continue;
          const y = Math.round(yOf(m)) + 0.5;
          const isHour = m % 60 === 0;
          const isStepZone = m >= 1020 && m <= 1110;
          const isTopTick = m === 1290;

          targetCtx.beginPath();
          targetCtx.moveTo(pad.left, y);
          targetCtx.lineTo(pad.left + plotW, y);
          if (isTopTick) {
            targetCtx.strokeStyle = pal.axisTextDusk;
            targetCtx.lineWidth = 1.1;
            targetCtx.setLineDash([4, 4]);
          } else if (isHour) {
            targetCtx.strokeStyle = pal.gridHour;
            targetCtx.lineWidth = 1.1;
            targetCtx.setLineDash([]);
          } else {
            targetCtx.strokeStyle = pal.gridSub;
            targetCtx.lineWidth = 1;
            targetCtx.setLineDash([]);
          }
          targetCtx.stroke();
          targetCtx.setLineDash([]);

          const fontSize = opts.isExport ? 15 : (width < 520 ? 10 : 11.5);
          targetCtx.font = (isHour || isStepZone || isTopTick ? "700 " : "500 ") + fontSize + "px system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
          targetCtx.fillStyle = isTopTick ? pal.axisTextDusk : isStepZone ? pal.axisTextHighlight : pal.axisText;
          targetCtx.fillText(minsToHhmm(m), pad.left - 8, y);
        }

        // --- EJE X: 12 MESES DEL AÑO ---
        targetCtx.textAlign = "center";
        targetCtx.textBaseline = "top";

        for (let i = 0; i < MONTHS.length; i++) {
          const startDoy = MONTH_START_DOY[i];
          const midDoy = startDoy + MONTHS[i].days / 2;
          const xStart = Math.round(xOf(startDoy)) + 0.5;
          const xMid = xOf(midDoy);

          if (i > 0) {
            targetCtx.beginPath();
            targetCtx.moveTo(xStart, pad.top);
            targetCtx.lineTo(xStart, pad.top + plotH);
            targetCtx.strokeStyle = pal.gridMonth;
            targetCtx.lineWidth = 1;
            targetCtx.stroke();
          }

          const mFontSize = opts.isExport ? 16 : (width < 520 ? 10 : 12);
          targetCtx.font = "700 " + mFontSize + "px system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
          targetCtx.fillStyle = pal.monthText;
          targetCtx.fillText(MONTHS[i].short, xMid, pad.top + plotH + 10);
        }

        // --- FRANJA CREPÚSCULO CIVIL (ENTRE ATARDECER Y ANOCHECER) + CURVA ANOCHECER ---
        if (opts.showDusk) {
          targetCtx.beginPath();
          for (let d = 0; d < COUNT; d++) {
            const x = xOf(d);
            const y = yOf(DAYS_DATA[d].duskMins);
            if (d === 0) targetCtx.moveTo(x, y);
            else targetCtx.lineTo(x, y);
          }
          for (let d = LAST; d >= 0; d--) {
            targetCtx.lineTo(xOf(d), yOf(DAYS_DATA[d].sunsetMins));
          }
          targetCtx.closePath();
          targetCtx.fillStyle = pal.duskArea;
          targetCtx.fill();

          targetCtx.beginPath();
          for (let d = 0; d < COUNT; d++) {
            const x = xOf(d);
            const y = yOf(DAYS_DATA[d].duskMins);
            if (d === 0) targetCtx.moveTo(x, y);
            else targetCtx.lineTo(x, y);
          }
          targetCtx.strokeStyle = pal.duskColor;
          targetCtx.lineWidth = opts.isExport ? 4.2 : 3.2;
          //targetCtx.setLineDash([7, 5]);
          targetCtx.stroke();
          targetCtx.setLineDash([]);
        }

        // --- ÁREA CELESTE DEBAJO DEL HORARIO DE SALIDA ---
        const baseY = pad.top + plotH;
        targetCtx.beginPath();
        targetCtx.moveTo(xOf(0), baseY);
        for (let d = 0; d < COUNT; d++) {
          if (d > 0) targetCtx.lineTo(xOf(d), yOf(DAYS_DATA[d - 1].stepMins));
          targetCtx.lineTo(xOf(d), yOf(DAYS_DATA[d].stepMins));
        }
        targetCtx.lineTo(xOf(LAST), baseY);
        targetCtx.closePath();
        targetCtx.fillStyle = state.darkMode ? "rgba(45, 140, 181, 0.22)" : "rgba(56, 152, 190, 0.16)";
        targetCtx.fill();

        // --- ÁREA DE LUZ SOLAR DIRECTA (ENTRE ESCALÓN DE SALIDA Y ATARDECER) ---
        const sunFillGrad = targetCtx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
        sunFillGrad.addColorStop(0, pal.sunAreaTop);
        sunFillGrad.addColorStop(0.65, pal.sunAreaMid);
        sunFillGrad.addColorStop(1, pal.sunAreaBot);

        targetCtx.beginPath();
        for (let d = 0; d < COUNT; d++) {
          const x = xOf(d);
          const y = yOf(DAYS_DATA[d].sunsetMins);
          if (d === 0) targetCtx.moveTo(x, y);
          else targetCtx.lineTo(x, y);
        }
        for (let d = LAST; d >= 0; d--) {
          const x = xOf(d);
          const y = yOf(DAYS_DATA[d].stepMins);
          if (d < LAST) {
            const nextY = yOf(DAYS_DATA[d + 1].stepMins);
            if (nextY !== y) {
              targetCtx.lineTo(xOf(d + 1), y);
            }
          }
          targetCtx.lineTo(x, y);
        }
        targetCtx.closePath();
        targetCtx.fillStyle = sunFillGrad;
        targetCtx.fill();

        // --- CURVA DE ATARDECER / PUESTA DE SOL (ÁMBAR) ---
        targetCtx.beginPath();
        for (let d = 0; d < COUNT; d++) {
          const x = xOf(d);
          const y = yOf(DAYS_DATA[d].sunsetMins);
          if (d === 0) targetCtx.moveTo(x, y);
          else targetCtx.lineTo(x, y);
        }
        targetCtx.strokeStyle = pal.sunColor;
        targetCtx.lineWidth = opts.isExport ? 4.2 : 3.2;
        targetCtx.stroke();

        // --- MARCADORES DE SOLSTICIOS (21 JUN Y 21 DIC) ---
        if (opts.showSolstices) {
          const solstices = [
            {
              doy: toDoy(5, 21),
              title: "Solsticio Invierno (21/06)",
              sub: "Sol 18:17 hs · Noche 18:47 hs",
              align: "left",
              dx: 8
            },
            {
              doy: toDoy(11, 21),
              title: "Solsticio Verano (21/12)",
              sub: "Sol 20:58 hs · Noche 21:30 hs",
              align: "right",
              dx: -8
            }
          ];

          solstices.forEach((s) => {
            const sx = xOf(s.doy);
            targetCtx.beginPath();
            targetCtx.moveTo(sx, pad.top);
            targetCtx.lineTo(sx, pad.top + plotH);
            targetCtx.strokeStyle = pal.solsticeLine;
            targetCtx.lineWidth = 1.3;
            targetCtx.setLineDash([4, 4]);
            targetCtx.stroke();
            targetCtx.setLineDash([]);

            targetCtx.textAlign = s.align;
            targetCtx.textBaseline = "top";
            const tFont = opts.isExport ? 14 : (width < 520 ? 9.5 : 11);
            const sFont = opts.isExport ? 12.5 : (width < 520 ? 8.5 : 10);
            targetCtx.font = "800 " + tFont + "px system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
            targetCtx.fillStyle = pal.solsticeTitle;
            targetCtx.fillText(s.title, sx + s.dx, pad.top + 8);

            targetCtx.font = "600 " + sFont + "px system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
            targetCtx.fillStyle = pal.solsticeSub;
            targetCtx.fillText(s.sub, sx + s.dx, pad.top + (opts.isExport ? 26 : 21));
          });
        }

        // --- CURVA EN PRIMER PLANO: ESCALONES MARASMTB ---
        targetCtx.beginPath();
        for (let d = 0; d < COUNT; d++) {
          const x = xOf(d);
          const y = yOf(DAYS_DATA[d].stepMins);
          if (d === 0) {
            targetCtx.moveTo(x, y);
          } else {
            const prevY = yOf(DAYS_DATA[d - 1].stepMins);
            if (prevY !== y) {
              targetCtx.lineTo(x, prevY);
              targetCtx.lineTo(x, y);
            } else {
              targetCtx.lineTo(x, y);
            }
          }
        }
        targetCtx.strokeStyle = pal.stepColor;
        targetCtx.lineWidth = opts.isExport ? 4.2 : 3.2;
        targetCtx.lineJoin = "round";
        targetCtx.stroke();

        // --- PUNTOS EN LOS DÍAS 6 DE CADA MES ---
        if (opts.showMarkers) {
          for (let d = 0; d < COUNT; d++) {
            const item = DAYS_DATA[d];
            if (!item.isDay6) continue;

            const cx = xOf(d);
            const cyStep = yOf(item.stepMins);
            const cySun = yOf(item.sunsetMins);
            const cyDusk = yOf(item.duskMins);

            targetCtx.beginPath();
            targetCtx.moveTo(cx, cyStep);
            targetCtx.lineTo(cx, opts.showDusk ? cyDusk : cySun);
            targetCtx.strokeStyle = state.darkMode ? "rgba(56, 152, 190, 0.22)" : "rgba(28, 88, 112, 0.18)";
            targetCtx.lineWidth = 1;
            targetCtx.setLineDash([2, 2]);
            targetCtx.stroke();
            targetCtx.setLineDash([]);

            if (opts.showDusk) {
              targetCtx.beginPath();
              targetCtx.arc(cx, cyDusk, opts.isExport ? 4.2 : 3.2, 0, Math.PI * 2);
              targetCtx.fillStyle = pal.duskColor;
              targetCtx.fill();
              targetCtx.strokeStyle = pal.stepDotStroke;
              targetCtx.lineWidth = 1.4;
              targetCtx.stroke();
            }

            targetCtx.beginPath();
            targetCtx.arc(cx, cySun, opts.isExport ? 4.5 : 3.5, 0, Math.PI * 2);
            targetCtx.fillStyle = pal.sunColor;
            targetCtx.fill();
            targetCtx.strokeStyle = pal.stepDotStroke;
            targetCtx.lineWidth = 1.5;
            targetCtx.stroke();

            targetCtx.beginPath();
            targetCtx.arc(cx, cyStep, opts.isExport ? 6 : 4.8, 0, Math.PI * 2);
            targetCtx.fillStyle = pal.stepColor;
            targetCtx.fill();
            targetCtx.strokeStyle = pal.stepDotStroke;
            targetCtx.lineWidth = 2;
            targetCtx.stroke();

            if (opts.isExport) {
              targetCtx.font = "800 13px system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
              targetCtx.fillStyle = pal.axisTextHighlight;
              targetCtx.textAlign = "center";
              targetCtx.textBaseline = "top";
              targetCtx.fillText(minsToHhmm(item.stepMins), cx + 14, cyStep + 8);
            }
          }
        }

        // Borde del área de trazado
        targetCtx.strokeStyle = pal.plotBorder;
        targetCtx.lineWidth = 1.2;
        targetCtx.strokeRect(pad.left, pad.top, plotW, plotH);

        // --- LÍNEA GUÍA VERTICAL Y GLOBO FLOTANTE EN PANTALLA ---
        if (!opts.isExport || opts.showTooltip) {
          const tooltipDoy = state.hoverDoy !== null ? state.hoverDoy : opts.selectedDoy;
          const sel = dayData(tooltipDoy);
          const hx = xOf(sel.doy);
          const hyStep = yOf(sel.stepMins);
          const hySun = yOf(sel.sunsetMins);
          const hyDusk = yOf(sel.duskMins);

          targetCtx.beginPath();
          targetCtx.moveTo(hx, pad.top);
          targetCtx.lineTo(hx, pad.top + plotH);
          targetCtx.strokeStyle = pal.crosshair;
          targetCtx.lineWidth = 1.4;
          targetCtx.setLineDash([3, 3]);
          targetCtx.stroke();
          targetCtx.setLineDash([]);

          if (opts.showDusk) {
            targetCtx.beginPath();
            targetCtx.arc(hx, hyDusk, 6, 0, Math.PI * 2);
            targetCtx.fillStyle = pal.duskColor;
            targetCtx.fill();
            targetCtx.strokeStyle = pal.stepDotStroke;
            targetCtx.lineWidth = 2.2;
            targetCtx.stroke();
          }

          targetCtx.beginPath();
          targetCtx.arc(hx, hySun, 6.5, 0, Math.PI * 2);
          targetCtx.fillStyle = pal.sunColor;
          targetCtx.fill();
          targetCtx.strokeStyle = pal.stepDotStroke;
          targetCtx.lineWidth = 2.2;
          targetCtx.stroke();

          targetCtx.beginPath();
          targetCtx.arc(hx, hyStep, 7, 0, Math.PI * 2);
          targetCtx.fillStyle = pal.stepColor;
          targetCtx.fill();
          targetCtx.strokeStyle = pal.stepDotStroke;
          targetCtx.lineWidth = 2.4;
          targetCtx.stroke();

          if (opts.showTooltip) {
            drawFloatingTooltip(
              targetCtx,
              width,
              height,
              pad,
              plotW,
              plotH,
              sel,
              hx,
              hyStep,
              pal,
              opts.isExport ? width / 1100 : 1
            );
          }
        }

        // Punto de la salida especial (el escalón oficial no se modifica)
        if (state.custom) {
          const cx = xOf(state.custom.doy);
          const cy = yOf(state.custom.mins);
          targetCtx.beginPath();
          targetCtx.arc(cx, cy, opts.isExport ? 9 : 7, 0, Math.PI * 2);
          targetCtx.fillStyle = "#10b981";
          targetCtx.fill();
          targetCtx.strokeStyle = "#ffffff";
          targetCtx.lineWidth = 2;
          targetCtx.stroke();
        }

        // Pie de página en el PNG exportado
        if (opts.isExport) {
          targetCtx.fillStyle = pal.footerBg;
          targetCtx.fillRect(0, height - 48, width, 48);
          targetCtx.strokeStyle = pal.footerBorder;
          targetCtx.beginPath();
          targetCtx.moveTo(0, height - 48);
          targetCtx.lineTo(width, height - 48);
          targetCtx.stroke();

          targetCtx.fillStyle = pal.footerText;
          targetCtx.font = `600 ${exportImage.footerFontSize(width)}px system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`;
          targetCtx.textAlign = "left";
          targetCtx.textBaseline = "middle";
          targetCtx.fillText(
            state.custom
              ? "SALIDA ESPECIAL " + fromDoy(state.custom.doy).label + ": " + minsToHhmm(state.custom.mins) + " hs (oficial " + minsToHhmm(DAYS_DATA[state.custom.doy].stepMins) + " hs) · Neuquén Capital"
              : "Regla MarasMTB: Todos los días 6 de cada mes se ajusta el horario 15 min (entre 17:00 hs y 18:30 hs). · Neuquén Capital · Margen mín: 1h 17m sol (1h 47m hasta noche)",
            48,
            height - 24,
            width * 0.48
          );

          targetCtx.textAlign = "right";
          targetCtx.fillStyle = pal.footerAccent;
          targetCtx.font = "600 12px system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
          targetCtx.fillText(
            exportImage.getAttributionText(),
            width - 48,
            height - 24,
            width * 0.48
          );
        }
      }

      // =========================================================================
      // 7. SINCRONIZACIÓN BIDIRECCIONAL ENTRE SELECTOR DE FECHA, TARJETAS Y CANVAS
      // =========================================================================
      function updateReadout(doy, syncDateInput) {
        const d = dayData(doy);
        const timeValue = document.getElementById("timeValue");
        timeValue.textContent = minsToHhmm(d.stepMins);
        timeValue.classList.toggle("special", !!d.isCustom);
        document.getElementById("btnTimeReset").hidden = !d.isCustom;
        document.getElementById("btnTimeDown").disabled = d.stepMins <= TIME_MIN;
        document.getElementById("btnTimeUp").disabled = d.stepMins >= TIME_MAX;
        document.getElementById("roStartPill").textContent = d.isCustom ? "Especial" : "7 escalones";
        document.getElementById("roStartSub").textContent = d.isCustom
          ? "Oficial: " + minsToHhmm(d.officialMins) + " hs"
          : "🕔 Cambio cada día 6 · ±15 min";

        if (syncDateInput && dateInput.value !== d.iso) {
          dateInput.value = d.iso;
        }

        document.getElementById("roDateText").textContent = WEEKDAYS_CAP[new Date(Date.UTC(year,d.monthIdx,d.day)).getUTCDay()];
        document.getElementById("roPeriod").textContent = "Tramo: " + d.periodLabel;

        const badge = document.getElementById("roDayBadge");
        if (d.isWinterSolstice) {
          badge.textContent = "Solsticio Invierno";
        } else if (d.isSummerSolstice) {
          badge.textContent = "Solsticio Verano";
        } else if (d.isDay6) {
          badge.textContent = "Día 6 · Día " + (d.doy + 1) + " / " + COUNT;
        } else {
          badge.textContent = "Día " + (d.doy + 1) + " / " + COUNT;
        }

        document.getElementById("roStart").textContent = minsToHhmm(d.stepMins) + " hs";

        document.getElementById("roSunDusk").innerHTML =
          '<span style="color: var(--amber-accent);">' + minsToHhmm(d.sunsetMins) + " hs</span>" +
          '<span style="color: var(--text-dim); font-weight: 500;"> · </span>' +
          '<span style="color: var(--indigo-accent); font-size: 18px;">' + minsToHhmm(d.duskMins) + " hs</span>";

        document.getElementById("roSunMarginBig").innerHTML =
          '<span style="color: var(--amber-accent);">' + formatDurationCompact(d.sunMargin) + "</span>" +
          '<span style="color: var(--text-dim); font-weight: 500;"> · </span>' +
          '<span style="color: var(--indigo-accent); font-size: 18px;">' + formatDurationCompact(d.duskMargin) + "</span>";
        document.getElementById("roDuskMarginSub").textContent = d.sunMargin > 0 ? "🌇 Luz solar y 🌆 luz total" : "⚠️ Salís sin luz solar";
      }

      function selectDay(doy, syncDateInput) {
        const clamped = Math.max(0, Math.min(LAST, Math.round(doy)));
        if (state.custom && state.custom.doy !== clamped) state.custom = null;
        state.selectedDoy = clamped;
        state.hoverDoy = null;
        state.showTooltip = true;
        updateReadout(clamped, syncDateInput);
        resizeAndRender();
      }

      function resizeAndRender() {
        const rect = wrapper.getBoundingClientRect();
        const cssWidth = Math.max(300, rect.width);
        const cssHeight = Math.max(250, rect.height);
        const dpr = window.devicePixelRatio || 1;

        canvas.width = Math.floor(cssWidth * dpr);
        canvas.height = Math.floor(cssHeight * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawChart(ctx, cssWidth, cssHeight, { isExport: false });
      }

      // Evento del selector nativo <input type="date">
      dateInput.addEventListener("input", function () {
        const value=this.value; const nextYear=Number(value.slice(0,4));
        if(value.length===10 && nextYear>=1900 && nextYear<=2100 && dateToDoy(value,nextYear)!==null) changeYear(nextYear);
        const parsedDoy = isoToDoy(value);
        if (parsedDoy !== null) {
          selectDay(parsedDoy, false);
        }
      });

      dateInput.addEventListener("change", function () {
        const value=this.value; const nextYear=Number(value.slice(0,4));
        if(value.length===10 && nextYear>=1900 && nextYear<=2100 && dateToDoy(value,nextYear)!==null) changeYear(nextYear);
        const parsedDoy = isoToDoy(value);
        if (parsedDoy !== null) {
          selectDay(parsedDoy, true);
        }
      });

      // Convierte la posición del puntero dentro del área del gráfico a DOY (0..LAST)
      function clientPositionToDoy(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        const pad = getPlotPadding(false, rect.width);
        const plotW = Math.max(60, rect.width - pad.left - pad.right);
        const plotH = Math.max(60, rect.height - pad.top - pad.bottom);
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        if (x < pad.left || x > pad.left + plotW || y < pad.top || y > pad.top + plotH) return null;
        const relX = clientX - rect.left - pad.left;
        return Math.round((relX / plotW) * LAST);
      }

      function handleCanvasPointer(clientX, clientY) {
        const doy = clientPositionToDoy(clientX, clientY);
        if (doy === null) {
          if (state.hoverDoy !== null) {
            state.hoverDoy = null;
            resizeAndRender();
          }
          return;
        }

        state.hoverDoy = doy;
        if (state.followCursor && state.selectedDoy !== doy) {
          state.selectedDoy = doy;
          state.custom = null;
          state.showTooltip = true;
          updateReadout(doy, true);
        }
        resizeAndRender();
      }

      // El globo sigue el puntero; el interruptor también actualiza la fecha activa.
      canvas.addEventListener("mousemove", function (e) {
        handleCanvasPointer(e.clientX, e.clientY);
      });

      canvas.addEventListener("mouseleave", function () {
        if (state.hoverDoy !== null) {
          state.hoverDoy = null;
          resizeAndRender();
        }
      });

      canvas.addEventListener("click", function (e) {
        const doy = clientPositionToDoy(e.clientX, e.clientY);
        if (doy !== null) selectDay(doy, true);
      });

      canvas.addEventListener("touchstart", function (e) {
        if (e.touches && e.touches.length > 0) {
          handleCanvasPointer(e.touches[0].clientX, e.touches[0].clientY);
        }
      }, { passive: true });

      canvas.addEventListener("touchmove", function (e) {
        if (e.touches && e.touches.length > 0) {
          handleCanvasPointer(e.touches[0].clientX, e.touches[0].clientY);
        }
      }, { passive: true });

      canvas.addEventListener("touchend", function () {
        if (state.hoverDoy !== null) {
          state.hoverDoy = null;
          resizeAndRender();
        }
      }, { passive: true });

      document.getElementById("btnTimeDown").addEventListener("click", function () { changeStartTime(-15); });
      document.getElementById("btnTimeUp").addEventListener("click", function () { changeStartTime(15); });
      document.getElementById("btnTimeReset").addEventListener("click", function () {
        state.custom = null;
        refreshStartTime();
      });

      const toggleFollowCursor = document.getElementById("toggleFollowCursor");
      toggleFollowCursor.checked = state.followCursor;
      toggleFollowCursor.addEventListener("change", function () {
        state.followCursor = this.checked;
      });

      document.getElementById("btnNextRide").addEventListener("click", function () {
        const next=nextRide(); changeYear(next.year); const nextDoy=next.doy;
        selectDay(nextDoy, true);
        showToast("✓ Próxima salida: " + DAYS_DATA[nextDoy].labelCap);
      });

      // Botones de capas visuales
      const btnDusk = document.getElementById("toggleDusk");
      const btnMarkers = document.getElementById("toggleMarkers");
      const btnSolstices = document.getElementById("toggleSolstices");

      btnDusk.addEventListener("click", function () {
        state.showDusk = !state.showDusk;
        btnDusk.classList.toggle("active", state.showDusk);
        resizeAndRender();
      });

      btnMarkers.addEventListener("click", function () {
        state.showMarkers = !state.showMarkers;
        btnMarkers.classList.toggle("active", state.showMarkers);
        resizeAndRender();
      });

      btnSolstices.addEventListener("click", function () {
        state.showSolstices = !state.showSolstices;
        btnSolstices.classList.toggle("active", state.showSolstices);
        resizeAndRender();
      });

      // =========================================================================
      // 8. EXPORTACIÓN PNG DE ALTA RESOLUCIÓN PARA WHATSAPP (1600x950)
      // =========================================================================
      function showToast(msg) {
        const toast = document.getElementById("toast");
        toast.textContent = msg;
        toast.classList.add("show");
        setTimeout(function () {
          toast.classList.remove("show");
        }, 3200);
      }

      document.getElementById("btnDownloadPng").addEventListener("click", function () {
        try {
          const logo = exportImage.getLogo();
          const exportCanvas = document.createElement("canvas");
          const expW = 1600;
          const expH = 950;
          exportCanvas.width = expW;
          exportCanvas.height = expH;
          const expCtx = exportCanvas.getContext("2d");

          drawChart(expCtx, expW, expH, {
            isExport: true,
            logo,
            showTooltip: state.showTooltip,
            showDusk: state.showDusk,
            showMarkers: true,
            showSolstices: true
          });

          const fileName = "marasmtb-horarios.png";
          const dataUrl = exportCanvas.toDataURL("image/png");
          const link = document.createElement("a");
          link.download = fileName;
          link.href = dataUrl;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          showToast("✓ Imagen descargada: " + fileName);
        } catch (err) {
          console.error("Error al generar el PNG de horarios:", err);
          showToast("No se pudo generar la descarga automática en este navegador.");
        }
      });

      window.addEventListener("resize", resizeAndRender, {signal: lifecycle.signal});


      updateReadout(state.selectedDoy, true);
      resizeAndRender();

return () => lifecycle.abort();
}
