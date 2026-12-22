import {readProfile,activeBike,updateSharedWeights} from '../../lib/profile.mjs';
import {calculatePressureModel} from './model.mjs';
import { createExportImage } from '../../lib/export-image.js';
export function mount() {
  const lifecycle = new AbortController();
  const exportImage = createExportImage();

    /**
     * CONFIGURACIÓN DE DISCIPLINAS, CUBIERTAS Y TERRENOS
     * Basado en modelos de deflexión de neumático (15% drop / Frank Berto / Silca / SRAM)
     */
    const BIKE_CONFIGS = {
      mtb: {
        id: 'mtb',
        name: 'MTB XCM (29")',
        shortName: 'MTB 29"',
        frontRatio: 0.45,
        rearRatio: 0.55,
        defaultBikeWeight: 12.5,
        defaultWidth: '2.2"',
        widths: [
          { label: '2.0"', mm: 50.8 },
          { label: '2.1"', mm: 53.3 },
          { label: '2.2"', mm: 55.9 },
          { label: '2.25"', mm: 57.2 },
          { label: '2.35"', mm: 59.7 },
          { label: '2.4"', mm: 61.0 },
          { label: '2.5"', mm: 63.5 }
        ],
        minSafePsi: 15.0,
        maxSafePsi: 38.0,
        terrains: [
          {
            id: 'bardas',
            name: 'Bardas / Ripio suelto',
            desc: 'Arena, pedregullo suelto y huella seca',
            icon: '🏜️',
            factor: 0.91,
            badge: 'Máximo agarre'
          },
          {
            id: 'sendero',
            name: 'Sendero compacto',
            desc: 'Tierra firme, singletrack rápido',
            icon: '🚵',
            factor: 1.00,
            badge: 'Equilibrado'
          },
          {
            id: 'tecnico',
            name: 'Técnico / Piedra',
            desc: 'Escalones, roca y protección contra llantazo',
            icon: '🪨',
            factor: 1.05,
            badge: 'Protección aro'
          },
          {
            id: 'asfalto',
            name: 'Asfalto / Enlace',
            desc: 'Rodadura rápida en ruta o rural liso',
            icon: '🛣️',
            factor: 1.15,
            badge: 'Baja resistencia'
          }
        ]
      },
      gravel: {
        id: 'gravel',
        name: 'Gravel (700c)',
        shortName: 'Gravel 700c',
        frontRatio: 0.43,
        rearRatio: 0.57,
        defaultBikeWeight: 10.2,
        defaultWidth: '42c',
        widths: [
          { label: '35c', mm: 35.0 },
          { label: '38c', mm: 38.0 },
          { label: '40c', mm: 40.0 },
          { label: '42c', mm: 42.0 },
          { label: '45c', mm: 45.0 },
          { label: '50c', mm: 50.0 }
        ],
        minSafePsi: 24.0,
        maxSafePsi: 62.0,
        terrains: [
          {
            id: 'bardas',
            name: 'Ripio suelto / Bardas',
            desc: 'Serrucho, arena y piedra suelta',
            icon: '🏜️',
            factor: 0.90,
            badge: 'Máxima absorción'
          },
          {
            id: 'sendero',
            name: 'Rural compacto',
            desc: 'Huella firme de tierra o ripio asentado',
            icon: '🌾',
            factor: 1.00,
            badge: 'Equilibrado'
          },
          {
            id: 'tecnico',
            name: 'Piedra / Poceado',
            desc: 'Caminos rotos con riesgo de golpe de llanta',
            icon: '🪨',
            factor: 1.06,
            badge: 'Protección aro'
          },
          {
            id: 'asfalto',
            name: 'Asfalto / Mixto rápido',
            desc: 'Tramos largos de pavimento o ciclovía',
            icon: '🛣️',
            factor: 1.16,
            badge: 'Velocidad'
          }
        ]
      },
      road: {
        id: 'road',
        name: 'Ruta (700c)',
        shortName: 'Ruta 700c',
        frontRatio: 0.42,
        rearRatio: 0.58,
        defaultBikeWeight: 8.2,
        defaultWidth: '28c',
        widths: [
          { label: '25c', mm: 25.0 },
          { label: '28c', mm: 28.0 },
          { label: '30c', mm: 30.0 },
          { label: '32c', mm: 32.0 }
        ],
        minSafePsi: 50.0,
        maxSafePsi: 115.0,
        terrains: [
          {
            id: 'bardas',
            name: 'Asfalto muy rugoso / Adoquín',
            desc: 'Pavimento gastado, juntas o lluvia',
            icon: '🌧️',
            factor: 0.91,
            badge: 'Confort y grip'
          },
          {
            id: 'sendero',
            name: 'Ruta estándar / Mixta',
            desc: 'Asfalto habitual de ruta y banquinas',
            icon: '🚴',
            factor: 1.00,
            badge: 'Equilibrado'
          },
          {
            id: 'tecnico',
            name: 'Asfalto con pozos / Bordes',
            desc: 'Mayor firmeza frente a cortes o baches',
            icon: '⚠️',
            factor: 1.04,
            badge: 'Firmeza'
          },
          {
            id: 'asfalto',
            name: 'Asfalto liso / Velódromo',
            desc: 'Carpeta nueva y máxima eficiencia',
            icon: '⚡',
            factor: 1.10,
            badge: 'Máxima velocidad'
          }
        ]
      }
    };

    // Estado global de la aplicación
    const state = {
      bikeType: 'mtb',
      frontRatio: 0.45,
      riderWeight: 78.0,
      bikeWeight: 12.5,
      tireLabel: '2.2"',
      tireMm: 55.9,
      system: 'tubeless', // 'tubeless' | 'tube'
      terrainId: 'sendero',
      results: {
        frontPsi: 19.5,
        frontBar: 1.34,
        frontMin: 18.0,
        frontMax: 21.0,
        rearPsi: 23.5,
        rearBar: 1.62,
        rearMin: 22.0,
        rearMax: 25.0,
        frontLoadKg: 40.7,
        rearLoadKg: 49.8
      }
    };

    // Referencias al DOM
    const dom = {
      bikeBtns: document.querySelectorAll('.bike-btn'),
      badgeReparto: document.getElementById('badge-reparto'),
      rearLoadSlider: document.getElementById('rear-load-slider'),
      totalWeightDisplay: document.getElementById('total-weight-display'),
      riderSlider: document.getElementById('rider-weight-slider'),
      riderInput: document.getElementById('rider-weight-input'),
      bikeSlider: document.getElementById('bike-weight-slider'),
      bikeInput: document.getElementById('bike-weight-input'),
      tireWidthGrid: document.getElementById('tire-width-grid'),
      tireMmBadge: document.getElementById('tire-mm-badge'),
      btnTubeless: document.getElementById('btn-tubeless'),
      btnTube: document.getElementById('btn-tube'),
      terrainGrid: document.getElementById('terrain-grid'),
      terrainFactorBadge: document.getElementById('terrain-factor-badge'),
      frontLoadBadge: document.getElementById('front-load-badge'),
      rearLoadBadge: document.getElementById('rear-load-badge'),
      frontPsi: document.getElementById('front-psi'),
      frontBar: document.getElementById('front-bar'),
      frontRange: document.getElementById('front-range'),
      rearPsi: document.getElementById('rear-psi'),
      rearBar: document.getElementById('rear-bar'),
      rearRange: document.getElementById('rear-range'),
      canvasStatusPill: document.getElementById('canvas-status-pill'),
      canvasContainer: document.getElementById('canvas-container'),
      canvas: document.getElementById('tire-canvas'),
      btnCopyWhatsapp: document.getElementById('btn-copy-whatsapp'),
      btnDownloadPng: document.getElementById('btn-download-png'),
      toast: document.getElementById('toast-message'),
      toastText: document.getElementById('toast-text')
    };

    const PRESSURE_STORAGE_KEY = 'marasmtb_presion_prefs_v2';
    const LEGACY_PRESSURE_STORAGE_KEY = 'marasmtb_presion_prefs_v1';

    function getBikePreferences() {
      return {
        frontRatio: state.frontRatio,
        bikeWeight: state.bikeWeight,
        tireLabel: state.tireLabel,
        system: state.system,
        terrainId: state.terrainId
      };
    }

    function applyBikePreferences(bikeType, prefs = {}) {
      const cfg = BIKE_CONFIGS[bikeType];
      state.frontRatio = typeof prefs.frontRatio === 'number' && Number.isFinite(prefs.frontRatio) && prefs.frontRatio >= 0.4 && prefs.frontRatio <= 0.6
        ? prefs.frontRatio
        : cfg.frontRatio;
      state.bikeWeight = typeof prefs.bikeWeight === 'number' && Number.isFinite(prefs.bikeWeight) && prefs.bikeWeight >= 6.5 && prefs.bikeWeight <= 22
        ? prefs.bikeWeight
        : cfg.defaultBikeWeight;

      const defaultWidth = cfg.widths.find(width => width.label === cfg.defaultWidth) || cfg.widths[0];
      const selectedWidth = cfg.widths.find(width => width.label === prefs.tireLabel) || defaultWidth;
      state.tireLabel = selectedWidth.label;
      state.tireMm = selectedWidth.mm;
      state.system = prefs.system === 'tube' || prefs.system === 'tubeless' ? prefs.system : 'tubeless';
      state.terrainId = cfg.terrains.some(terrain => terrain.id === prefs.terrainId) ? prefs.terrainId : cfg.terrains[1].id;

      dom.rearLoadSlider.value = String(100 - Math.round(state.frontRatio * 100));
      dom.bikeInput.value = String(state.bikeWeight);
      dom.bikeSlider.value = String(state.bikeWeight);
    }

    function savePressurePreferences() {
      try {
        let stored = {};
        const raw = localStorage.getItem(PRESSURE_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object' && parsed.bikes && typeof parsed.bikes === 'object') stored = parsed.bikes;
        }
        stored[state.bikeType] = getBikePreferences();
        const prefs = {
          bikeType: state.bikeType,
          riderWeight: state.riderWeight,
          bikes: stored
        };
        localStorage.setItem(PRESSURE_STORAGE_KEY, JSON.stringify(prefs));
      } catch {
        // Ignorar si el navegador bloquea el almacenamiento local.
      }
    }

    function loadPressurePreferences() {
      try {
        const raw = localStorage.getItem(PRESSURE_STORAGE_KEY) || localStorage.getItem(LEGACY_PRESSURE_STORAGE_KEY);
        if (!raw) {
          applyBikePreferences(state.bikeType);
          return;
        }
        const prefs = JSON.parse(raw);
        if (!prefs || typeof prefs !== 'object') return;

        if (typeof prefs.bikeType === 'string' && Object.prototype.hasOwnProperty.call(BIKE_CONFIGS, prefs.bikeType)) {
          state.bikeType = prefs.bikeType;
        }
        if (typeof prefs.riderWeight === 'number' && Number.isFinite(prefs.riderWeight) && prefs.riderWeight >= 45 && prefs.riderWeight <= 140) {
          state.riderWeight = prefs.riderWeight;
        }
        dom.riderInput.value = String(state.riderWeight);
        dom.riderSlider.value = String(state.riderWeight);
        // Migración automática: las preferencias antiguas se asignan a la modalidad activa.
        const bikePrefs = prefs.bikes && typeof prefs.bikes === 'object'
          ? prefs.bikes[state.bikeType]
          : prefs;
        applyBikePreferences(state.bikeType, bikePrefs || {});
      } catch {
        // Ignorar preferencias dañadas o si el navegador bloquea el almacenamiento local.
      }
    }

    /**
     * MODELO DE REFERENCIA DE PRESIÓN
     * Estimación simple a partir de carga por eje, ancho nominal de cubierta,
     * tipo de sistema (tubeless/cámara) y terreno.
     */
    function calculatePressures() { state.results = calculatePressureModel(state, BIKE_CONFIGS[state.bikeType]); }
    /**
     * ACTUALIZACIÓN DE INTERFAZ Y RENDERIZADO
     */
    function renderBikeSelector() {
      dom.bikeBtns.forEach(btn => {
        const isSelected = btn.dataset.bike === state.bikeType;
        if (isSelected) {
          btn.classList.add('bg-slate-800/95', 'border-amber-500', 'ring-2', 'ring-amber-500/25');
          btn.classList.remove('bg-slate-900/60', 'border-slate-800', 'hover:border-slate-700');
        } else {
          btn.classList.remove('bg-slate-800/95', 'border-amber-500', 'ring-2', 'ring-amber-500/25');
          btn.classList.add('bg-slate-900/60', 'border-slate-800', 'hover:border-slate-700');
        }
      });

      const cfg = BIKE_CONFIGS[state.bikeType];
      const frontPct = Math.round(state.frontRatio * 100);
      const rearPct = 100 - frontPct;
      dom.badgeReparto.innerHTML = `Reparto de carga: <strong class="text-violet-400">${rearPct}% Tras</strong> / <strong class="text-amber-400">${frontPct}% Del</strong>`;
      dom.rearLoadSlider.value = String(rearPct);
      const rearCarriesMore = rearPct >= 50;
      dom.rearLoadSlider.style.setProperty('--slider-thumb-color', rearCarriesMore ? '#a78bfa' : '#f59e0b');
      dom.rearLoadSlider.style.setProperty('--slider-thumb-hover', rearCarriesMore ? '#c4b5fd' : '#fbbf24');
      dom.rearLoadSlider.style.setProperty('--slider-thumb-glow', rearCarriesMore ? 'rgba(167, 139, 250, 0.45)' : 'rgba(245, 158, 11, 0.45)');
    }

    function renderTireWidths() {
      const cfg = BIKE_CONFIGS[state.bikeType];
      dom.tireWidthGrid.innerHTML = '';

      cfg.widths.forEach(item => {
        const isSelected = item.label === state.tireLabel;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = item.label;
        btn.className = `py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
          isSelected
            ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
            : 'bg-slate-900/80 text-slate-300 border-slate-700/90 hover:border-slate-500'
        }`;
        btn.addEventListener('click', () => {
          state.tireLabel = item.label;
          state.tireMm = item.mm;
          updateAll();
        });
        dom.tireWidthGrid.appendChild(btn);
      });

      dom.tireMmBadge.textContent = `${state.tireMm.toFixed(1)} mm reales`;
    }

    function renderSystemSelector() {
      const updateBtn = (btn, active) => {
        if (active) {
          btn.classList.add('bg-slate-800', 'border-amber-500', 'ring-2', 'ring-amber-500/20');
          btn.classList.remove('bg-slate-900/60', 'border-slate-800');
        } else {
          btn.classList.remove('bg-slate-800', 'border-amber-500', 'ring-2', 'ring-amber-500/20');
          btn.classList.add('bg-slate-900/60', 'border-slate-800');
        }
      };
      updateBtn(dom.btnTubeless, state.system === 'tubeless');
      updateBtn(dom.btnTube, state.system === 'tube');
    }

    function renderTerrains() {
      const cfg = BIKE_CONFIGS[state.bikeType];
      dom.terrainGrid.innerHTML = '';

      cfg.terrains.forEach(t => {
        const isSelected = t.id === state.terrainId;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
          isSelected
            ? 'bg-slate-800 border-amber-500 ring-2 ring-amber-500/20'
            : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
        }`;
        btn.innerHTML = `
          <span class="text-lg leading-none mt-0.5">${t.icon}</span>
          <div class="min-w-0">
            <div class="text-xs sm:text-sm font-bold text-white leading-snug">${t.name}</div>
            <p class="text-[11px] text-slate-400 leading-tight mt-0.5">${t.desc}</p>
          </div>
        `;
        btn.addEventListener('click', () => {
          state.terrainId = t.id;
          updateAll();
        });
        dom.terrainGrid.appendChild(btn);
      });

      const activeTerrain = cfg.terrains.find(t => t.id === state.terrainId) || cfg.terrains[1];
      dom.terrainFactorBadge.textContent = activeTerrain.badge;
    }

    function renderResults() {
      const cfg = BIKE_CONFIGS[state.bikeType];
      const totalW = (state.riderWeight + state.bikeWeight).toFixed(1);
      dom.totalWeightDisplay.textContent = `${totalW} kg`;

      const decimals = 0;

      dom.frontLoadBadge.textContent = `${Math.round(state.frontRatio * 100)}% · ${state.results.frontLoadKg} kg`;
      dom.rearLoadBadge.textContent = `${100 - Math.round(state.frontRatio * 100)}% · ${state.results.rearLoadKg} kg`;

      dom.frontPsi.textContent = state.results.frontPsi.toFixed(decimals);
      dom.frontBar.textContent = state.results.frontBar.toFixed(1);
      dom.frontRange.textContent = `${state.results.frontMin} – ${state.results.frontMax} PSI | ${(state.results.frontMin * 0.0689476).toFixed(1)} – ${(state.results.frontMax * 0.0689476).toFixed(1)} BAR`;

      dom.rearPsi.textContent = state.results.rearPsi.toFixed(decimals);
      dom.rearBar.textContent = state.results.rearBar.toFixed(1);
      dom.rearRange.textContent = `${state.results.rearMin} – ${state.results.rearMax} PSI | ${(state.results.rearMin * 0.0689476).toFixed(1)} – ${(state.results.rearMax * 0.0689476).toFixed(1)} BAR`;

      // Estado de seguridad en la píldora superior del Canvas
      if (state.results.frontPsi <= state.results.minSafe + 0.5) {
        dom.canvasStatusPill.textContent = '⚠️ Cerca del límite mínimo (cuidar llantazos)';
        dom.canvasStatusPill.className = 'text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 self-start sm:self-center';
      } else {
        dom.canvasStatusPill.textContent = '✓ Calibración equilibrada';
        dom.canvasStatusPill.className = 'text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 self-start sm:self-center';
      }
    }

    /**
     * DIBUJO TÉCNICO EN HTML5 CANVAS
     * Muestra comparativa visual de ambos neumáticos (Delantero vs Trasero),
     * huella de contacto (contact patch) y barra de rango seguro.
     */
    function drawCanvas() {
      const canvas = dom.canvas;
      const container = dom.canvasContainer;
      if (!canvas || !container) return;

      const dpr = window.devicePixelRatio || 1;
      const rect = container.getBoundingClientRect();
      const width = Math.max(300, rect.width);
      const height = width < 480 ? 275 : 250;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);

      // Fondo técnico con grilla sutil
      ctx.fillStyle = '#060c18';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(51, 65, 85, 0.22)';
      ctx.lineWidth = 1;
      const gridStep = 24;
      for (let x = 0; x < width; x += gridStep) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Línea de suelo (terreno)
      const groundY = height - 100;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, groundY);
      ctx.lineTo(width - 20, groundY);
      ctx.stroke();

      // Textura del terreno bajo la línea de suelo
      ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
      for (let x = 28; x < width - 28; x += 14) {
        ctx.fillRect(x, groundY + 4, 4, 2);
        ctx.fillRect(x + 6, groundY + 9, 2, 2);
      }

      // Función auxiliar para dibujar cada rueda con deformación realista
      const drawWheelSchematic = (centerX, label, psi, bar, loadKg, accentColor) => {
        // Proporción visual de ancho de cubierta (de 25mm a 63.5mm)
        const normWidth = (state.tireMm - 22) / (65 - 22);
        const tireRadius = 42 + normWidth * 16; // Radio visual entre 42 y 58 px
        const rimRadius = tireRadius * 0.56;

        // Deformación inferior (contact patch) inversamente proporcional a la presión dentro de su rango
        const ratioInRange = 1 - Math.min(1, Math.max(0, (psi - state.results.minSafe) / (state.results.maxSafe - state.results.minSafe)));
        const deflection = 3.5 + ratioInRange * 5.5; // entre 3.5px y 9px de aplastamiento visual
        // Rueda circular y tangente al suelo; la deformación solo afecta la marca de contacto.
        const centerY = groundY - tireRadius;

        // Sombra / Zona de contacto resaltada en el suelo
        const patchHalfWidth = Math.sqrt(Math.max(10, tireRadius * tireRadius - Math.pow(tireRadius - deflection, 2))) + 4;
        const gradPatch = ctx.createLinearGradient(centerX - patchHalfWidth, groundY, centerX + patchHalfWidth, groundY);
        gradPatch.addColorStop(0, 'rgba(245, 158, 11, 0)');
        gradPatch.addColorStop(0.5, accentColor === '#f59e0b' ? 'rgba(245, 158, 11, 0.7)' : 'rgba(167, 139, 250, 0.7)');
        gradPatch.addColorStop(1, 'rgba(245, 158, 11, 0)');

        ctx.strokeStyle = gradPatch;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(centerX - patchHalfWidth, groundY);
        ctx.lineTo(centerX + patchHalfWidth, groundY);
        ctx.stroke();

        // Neumático completo: conservar el contorno circular debajo de la línea de suelo.
        // Cuerpo de goma del neumático
        ctx.beginPath();
        ctx.arc(centerX, centerY, tireRadius, 0, Math.PI * 2);
        ctx.fillStyle = '#1e293b';
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = accentColor;
        ctx.stroke();

        // Tacos de cubierta si es MTB o Gravel
        if (state.bikeType !== 'road') {
          const numKnobs = state.bikeType === 'mtb' ? 16 : 20;
          ctx.fillStyle = accentColor;
          for (let i = 0; i < numKnobs; i++) {
            const angle = (i / numKnobs) * Math.PI * 2;
            const kx = centerX + Math.cos(angle) * (tireRadius + 1.5);
            const ky = centerY + Math.sin(angle) * (tireRadius + 1.5);
            ctx.beginPath();
            ctx.arc(kx, ky, state.bikeType === 'mtb' ? 2.1 : 1.3, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Llanta (Aro ISO 622)
        ctx.beginPath();
        ctx.arc(centerX, centerY, rimRadius, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#64748b';
        ctx.stroke();

        // Rayos esquemáticos
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          ctx.lineTo(centerX + Math.cos(a) * rimRadius, centerY + Math.sin(a) * rimRadius);
          ctx.stroke();
        }

        // Buje central
        ctx.beginPath();
        ctx.arc(centerX, centerY, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = accentColor;
        ctx.fill();

        // Etiqueta superior de la rueda con la misma carga que las tarjetas
        const cfg = BIKE_CONFIGS[state.bikeType];
        const wheelRatio = label === 'TRASERA' ? 1 - state.frontRatio : state.frontRatio;
        const wheelTitle = `RUEDA ${label} (${Math.round(wheelRatio * 100)}% · ${loadKg} kg)`;
        ctx.fillStyle = '#94a3b8';
        ctx.font = `700 ${width < 480 ? 8.5 : 11}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(wheelTitle, centerX, 22, width * 0.44);

        // Etiqueta de PSI · BAR debajo del suelo
        const decimals = 0;
        const psiText = `${psi.toFixed(decimals)} PSI`;
        const barText = `${bar.toFixed(1)} BAR`;

        ctx.font = '800 13px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.fillStyle = '#f59e0b';
        ctx.fillText(psiText, centerX - 32, groundY + 24);

        ctx.fillStyle = '#64748b';
        ctx.fillText('·', centerX + 3, groundY + 24);

        ctx.fillStyle = '#a78bfa';
        ctx.fillText(barText, centerX + 38, groundY + 24);

        const isRear = label === 'TRASERA';
        const minPsi = isRear ? state.results.rearMin : state.results.frontMin;
        const maxPsi = isRear ? state.results.rearMax : state.results.frontMax;
        const minBar = (minPsi * 0.0689476).toFixed(1);
        const maxBar = (maxPsi * 0.0689476).toFixed(1);
        const rangeText = `Rango: ${minPsi} – ${maxPsi} PSI | ${minBar} – ${maxBar} BAR`;
        const firstRangeLine = `Rango: ${minPsi} – ${maxPsi} PSI`;

        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'center';
        ctx.font = '600 11px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        if (ctx.measureText(rangeText).width <= width * 0.43) {
          ctx.fillText(rangeText, centerX, groundY + 42);
        } else {
          ctx.fillText(firstRangeLine, centerX, groundY + 38);
          ctx.fillText(`${minBar}-${maxBar} BAR`, centerX, groundY + 50);
        }
      };

      const leftX = width * 0.27;
      const rightX = width * 0.73;

      drawWheelSchematic(
        leftX,
        'TRASERA',
        state.results.rearPsi,
        state.results.rearBar,
        state.results.rearLoadKg,
        '#a78bfa'
      );

      drawWheelSchematic(
        rightX,
        'DELANTERA',
        state.results.frontPsi,
        state.results.frontBar,
        state.results.frontLoadKg,
        '#f59e0b'
      );

      // Barra inferior de espectro de presión (Zona segura vs Riesgo)
      const barX = 24;
      const barY = height - 28;
      const barW = width - 48;
      const barH = 8;

      // Fondo de barra con gradiente semántico
      const spectrumGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
      spectrumGrad.addColorStop(0.0, '#ef4444');   // Riesgo llantazo
      spectrumGrad.addColorStop(0.22, '#10b981');  // Óptimo agarre
      spectrumGrad.addColorStop(0.78, '#38bdf8');  // Óptimo velocidad
      spectrumGrad.addColorStop(1.0, '#f97316');   // Sobrepresión / rebote

      ctx.fillStyle = spectrumGrad;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 4);
      ctx.fill();

      // Marcadores de Delantera y Trasera sobre la barra
      const span = Math.max(5, state.results.maxSafe - state.results.minSafe + 6);
      const scaleStart = Math.max(10, state.results.minSafe - 3);

      const getPos = (val) => {
        const pct = Math.min(0.98, Math.max(0.02, (val - scaleStart) / span));
        return barX + pct * barW;
      };

      const fPos = getPos(state.results.frontPsi);
      const rPos = getPos(state.results.rearPsi);

      // Punto Delantera
      ctx.beginPath();
      ctx.arc(fPos, barY + barH / 2, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#0f172a';
      ctx.stroke();

      // Punto Trasera
      ctx.beginPath();
      ctx.arc(rPos, barY + barH / 2, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#a78bfa';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#0f172a';
      ctx.stroke();

      // Leyenda pequeña bajo la barra
      ctx.font = '600 10px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'left';
      ctx.fillText('← Más agarre / Confort', barX, height - 6);
      ctx.textAlign = 'right';
      ctx.fillText('Más rodadura / Firmeza →', barX + barW, height - 6);
    }

    /**
     * NOTIFICACIÓN TOAST
     */
    let toastTimeout = null;
    function showToast(msg) {
      dom.toastText.textContent = msg;
      dom.toast.classList.remove('hidden');
      dom.toast.classList.remove('toast-enter');
      void dom.toast.offsetWidth; // reflow
      dom.toast.classList.add('toast-enter');

      if (toastTimeout) clearTimeout(toastTimeout);
      toastTimeout = setTimeout(() => {
        dom.toast.classList.add('hidden');
      }, 3000);
    }

    /**
     * COPIAR RESUMEN FORMATEADO PARA WHATSAPP
     */
    function copySummaryForWhatsApp() {
      const cfg = BIKE_CONFIGS[state.bikeType];
      const terrainObj = cfg.terrains.find(t => t.id === state.terrainId) || cfg.terrains[1];
      const decimals = 0;
      const sysLabel = state.system === 'tubeless' ? 'Tubeless' : 'Con Cámara';
      const totalW = (state.riderWeight + state.bikeWeight).toFixed(1);

      const text = [
        `*MARASMTB XCM 🚴‍♂️🚴‍♀️ - PRESIÓN NEUMÁTICOS*`,
        `• *Bici:* ${cfg.name} (${state.tireLabel} · ${sysLabel})`,
        `• *Terreno:* ${terrainObj.name}`,
        `• *Peso total:* ${totalW} kg (${state.riderWeight} kg + ${state.bikeWeight} kg)`,
        ``,
        `🔹 *Trasera:* *${state.results.rearPsi.toFixed(decimals)} PSI* (${state.results.rearBar.toFixed(1)} BAR) _(Rango ${state.results.rearMin}-${state.results.rearMax} PSI | ${(state.results.rearMin * 0.0689476).toFixed(1)}-${(state.results.rearMax * 0.0689476).toFixed(1)} BAR)_`,
        `🔸 *Delantera:* *${state.results.frontPsi.toFixed(decimals)} PSI* (${state.results.frontBar.toFixed(1)} BAR) _(Rango ${state.results.frontMin}-${state.results.frontMax} PSI | ${(state.results.frontMin * 0.0689476).toFixed(1)}-${(state.results.frontMax * 0.0689476).toFixed(1)} BAR)_`
      ].join('\n');

      // Uso compatible con iFrames mediante textarea temporal y execCommand('copy')
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        showToast('✅ Resumen copiado listo para pegar en WhatsApp');
      } catch (err) {
        showToast('⚠️ No se pudo copiar automáticamente');
      }
      document.body.removeChild(textarea);
    }

    /**
     * GENERAR Y DESCARGAR TARJETA PNG CON IDENTIDAD MARASMTB (#1b576f)
     */
    function downloadSummaryCardPNG() {
      const cfg = BIKE_CONFIGS[state.bikeType];
      const terrainObj = cfg.terrains.find(t => t.id === state.terrainId) || cfg.terrains[1];
      const decimals = 0;
      const sysLabel = state.system === 'tubeless' ? 'Tubeless' : 'Con Cámara';
      const totalW = (state.riderWeight + state.bikeWeight).toFixed(1);

      const exportCanvas = document.createElement('canvas');
      const w = 900;
      const h = 492;
      exportCanvas.width = w;
      exportCanvas.height = h;
      const ctx = exportCanvas.getContext('2d');

      // Fondo oscuro principal
      ctx.fillStyle = '#0b151c';
      ctx.fillRect(0, 0, w, h);

      // Encabezado compartido MarasMTB
      const logo = exportImage.getLogo();
      exportImage.drawHeader(ctx, {
        width: w, height: Math.round(w * 0.0575), logo, title: 'Presión de neumáticos'
      });

      // Datos resumidos, sin recuadro para mantener la tarjeta despejada
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 16px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      ctx.fillText(`Bici: ${cfg.name} (${state.tireLabel} · ${sysLabel})`, 62, 96);
      ctx.fillText(`Terreno: ${terrainObj.name}`, 62, 124);
      ctx.fillText(`Peso total: ${totalW} kg (${state.riderWeight} kg + ${state.bikeWeight} kg)`, 62, 152);

      // Tarjeta Izquierda: Rueda Trasera
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(40, 192, 395, 225, 20);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '800 16px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      ctx.fillText(`RUEDA TRASERA (${100 - Math.round(state.frontRatio * 100)}% · ${state.results.rearLoadKg} kg)`, 68, 232);

      ctx.fillStyle = '#f59e0b';
      ctx.font = '900 56px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      ctx.fillText(`${state.results.rearPsi.toFixed(decimals)} PSI`, 68, 304);

      ctx.fillStyle = '#a78bfa';
      ctx.font = '800 32px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      ctx.fillText(`${state.results.rearBar.toFixed(1)} BAR`, 68, 350);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 15px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      ctx.fillText(`Rango: ${state.results.rearMin} – ${state.results.rearMax} PSI | ${(state.results.rearMin * 0.0689476).toFixed(1)} – ${(state.results.rearMax * 0.0689476).toFixed(1)} BAR`, 68, 390);

      // Tarjeta Derecha: Rueda Delantera
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(465, 192, 395, 225, 20);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '800 16px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      ctx.fillText(`RUEDA DELANTERA (${Math.round(state.frontRatio * 100)}% · ${state.results.frontLoadKg} kg)`, 493, 232);

      ctx.fillStyle = '#f59e0b';
      ctx.font = '900 56px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      ctx.fillText(`${state.results.frontPsi.toFixed(decimals)} PSI`, 493, 304);

      ctx.fillStyle = '#a78bfa';
      ctx.font = '800 32px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      ctx.fillText(`${state.results.frontBar.toFixed(1)} BAR`, 493, 350);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 15px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      ctx.fillText(`Rango: ${state.results.frontMin} – ${state.results.frontMax} PSI | ${(state.results.frontMin * 0.0689476).toFixed(1)} – ${(state.results.frontMax * 0.0689476).toFixed(1)} BAR`, 493, 390);

      // Pie compartido: misma franja, tipografía y alineación que Horario
      ctx.fillStyle = '#162231';
      ctx.fillRect(0, h - 48, w, 48);
      ctx.beginPath();
      ctx.moveTo(0, h - 48);
      ctx.lineTo(w, h - 48);
      ctx.strokeStyle = '#26384e';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#3898be';
      ctx.font = '600 12px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(exportImage.getAttributionText(), w - 48, h - 24, w - 96);

      // Descarga
      const link = document.createElement('a');
      link.download = 'marasmtb-presion.png';
      link.href = exportCanvas.toDataURL('image/png');
      link.click();
      showToast('Gráfico PNG descargado');
    }

    /**
     * ORQUESTADOR GENERAL DE ACTUALIZACIÓN
     */
    function updateAll() {
      calculatePressures();
      renderBikeSelector();
      renderTireWidths();
      renderSystemSelector();
      renderTerrains();
      renderResults();
      drawCanvas();
      savePressurePreferences();
      updateSharedWeights(state.riderWeight,state.bikeWeight,state.bikeType,getBikePreferences());
    }

    /**
     * EVENT LISTENERS
     */
    function initEvents() {
      // Cambio de tipo de bici
      dom.bikeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const newType = btn.dataset.bike;
          if (newType === state.bikeType) return;

          state.bikeType = newType;
          let stored = {};
          try {
            stored = JSON.parse(localStorage.getItem(PRESSURE_STORAGE_KEY) || '{}');
          } catch {
            // Si el almacenamiento está dañado o bloqueado, se usan los valores iniciales.
          }
          applyBikePreferences(newType, stored.bikes && stored.bikes[newType]);

          updateAll();
        });
      });

      dom.rearLoadSlider.addEventListener('input', (e) => {
        const rearPct = Number(e.target.value);
        if (!Number.isFinite(rearPct)) return;
        state.frontRatio = 1 - rearPct / 100;
        updateAll();
      });

      // Botones +/- de los controles de peso.
      document.querySelectorAll('[data-weight-target]').forEach((button) => {
        button.addEventListener('click', () => {
          const input = document.getElementById(button.dataset.weightTarget);
          if (!input) return;
          const step = Number(input.step) || 1;
          const direction = Number(button.dataset.weightStep) || 0;
          const min = Number(input.min);
          const max = Number(input.max);
          const current = Number(input.value);
          if (!Number.isFinite(current) || !direction) return;
          const next = Math.min(max, Math.max(min, current + direction * step));
          input.value = String(Number(next.toFixed(4)));
          input.dispatchEvent(new Event('input', { bubbles: true }));
        });
      });

      // Sincronización Peso Ciclista (Slider <-> Input)
      dom.riderSlider.addEventListener('input', (e) => {
        state.riderWeight = parseFloat(e.target.value) || 78;
        dom.riderInput.value = state.riderWeight;
        updateAll();
      });

      dom.riderInput.addEventListener('input', (e) => {
        let val = parseFloat(e.target.value);
        if (isNaN(val)) return;
        val = Math.min(140, Math.max(45, val));
        state.riderWeight = val;
        dom.riderSlider.value = val;
        updateAll();
      });

      // Sincronización Peso Bicicleta (Slider <-> Input)
      dom.bikeSlider.addEventListener('input', (e) => {
        state.bikeWeight = parseFloat(e.target.value) || 12.5;
        dom.bikeInput.value = state.bikeWeight;
        updateAll();
      });

      dom.bikeInput.addEventListener('input', (e) => {
        let val = parseFloat(e.target.value);
        if (isNaN(val)) return;
        val = Math.min(22, Math.max(6.5, val));
        state.bikeWeight = val;
        dom.bikeSlider.value = val;
        updateAll();
      });

      // Sistema Tubeless vs Cámara
      dom.btnTubeless.addEventListener('click', () => {
        state.system = 'tubeless';
        updateAll();
      });

      dom.btnTube.addEventListener('click', () => {
        state.system = 'tube';
        updateAll();
      });

      // Botones de exportación
      dom.btnCopyWhatsapp.addEventListener('click', copySummaryForWhatsApp);
      dom.btnDownloadPng.addEventListener('click', downloadSummaryCardPNG);

      // Redibujar Canvas al cambiar tamaño de pantalla
      window.addEventListener('resize', () => { drawCanvas(); }, {signal: lifecycle.signal});
    }

    // Inicialización al cargar
    {
      loadPressurePreferences();
      const profile=readProfile(), bike=activeBike(profile);
      state.riderWeight=profile.riderWeightKg;
      dom.riderInput.value=String(state.riderWeight);dom.riderSlider.value=String(state.riderWeight);
      if(bike && bike.type in BIKE_CONFIGS){
        state.bikeType=bike.type;applyBikePreferences(bike.type,{...bike.pressure,bikeWeight:bike.weightKg});
      }
      initEvents();
      updateAll();
    }

return () => lifecycle.abort();
}
