import { createExportImage } from '../../lib/export-image.js';
export function mount() {
  const lifecycle = new AbortController();
  const exportImage = createExportImage();

      const KEY = 'marasmtb_nutricion_prefs_v2';
      const ids = ['durHours', 'durMinutes', 'effort', 'temperature', 'tolerance', 'sweatRate'];
      const $ = id => document.getElementById(id);
      const n = id => Number.parseFloat($(id).value);
      const fmt = (value, digits = 0) => new Intl.NumberFormat('es-AR', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);

      function hours() {
        const h = Number.isFinite(n('durHours')) ? Math.max(0, Math.min(24, Math.floor(n('durHours')))) : 3;
        const m = Number.isFinite(n('durMinutes')) ? Math.max(0, Math.min(59, Math.floor(n('durMinutes')))) : 0;
        const total = h + m / 60;
        return Math.min(24, Math.max(0.25, total));
      }



      function loadPrefs() {
        try {
          const data = JSON.parse(localStorage.getItem(KEY) || '{}');
          ids.forEach(id => {
            if (data[id] !== undefined && data[id] !== null && data[id] !== '') {
              $(id).value = data[id];
            }
          });
        } catch {}
      }

      function savePrefs() {
        try {
          const data = {};
          ids.forEach(id => data[id] = $(id).value);
          localStorage.setItem(KEY, JSON.stringify(data));
        } catch {}
      }

      // g/h. Los topes (60 y 90) siguen las guías según duración; cada casilla es criterio propio.
      const CARBS_SHORT = { // de 1 h a 2 h 30
        beginner: { easy: [30, 35], steady: [30, 40], hard: [35, 45] },
        regular:  { easy: [35, 45], steady: [40, 50], hard: [45, 55] },
        trained:  { easy: [40, 50], steady: [45, 55], hard: [50, 60] }
      };
      const CARBS_LONG = { // desde 3 h
        beginner: { easy: [30, 40], steady: [35, 45], hard: [40, 50] },
        regular:  { easy: [40, 50], steady: [50, 60], hard: [60, 70] },
        trained:  { easy: [50, 60], steady: [60, 75], hard: [75, 90] }
      };

      function carbRange(duration, effort, level) {
        if (duration < 1) return [0, 0];
        const short = (CARBS_SHORT[level] || CARBS_SHORT.beginner)[effort] || [30, 40];
        const long = (CARBS_LONG[level] || CARBS_LONG.beginner)[effort] || [30, 40];
        // Entre 2 h 30 y 3 h sube de a poco, sin saltos
        const t = Math.min(1, Math.max(0, (duration - 2.5) / 0.5));
        return short.map((v, i) => Math.round((v + (long[i] - v) * t) / 5) * 5);
      }

      function update() {
        const d = hours();
        const temp = Number.isFinite(n('temperature')) ? n('temperature') : 20;
        const effort = $('effort').value;
        const tol = $('tolerance').value;

        const low = carbRange(d, effort, tol);

        const wholeH = Math.floor(d);
        const remM = Math.round((d - wholeH) * 60);
        const time = `${wholeH} h${remM ? ` ${remM} min` : ''}`.replace(/^0 h /, '');

        const hydrationApplies = d >= 1;
        const sweat = n('sweatRate');
        const own = Number.isFinite(sweat) && sweat > 0;
        const round50 = v => Math.round(v / 50) * 50;

        const [mlLow, mlHigh] = own
          ? [round50(Math.min(1000, sweat * 600)), round50(Math.min(1000, sweat * 800))]
          : temp >= 28
            ? [600, 800]
            : temp >= 15
              ? [500, 700]
              : [400, 600];

        const weather = temp >= 28 ? 'calor' : temp >= 15 ? 'templado' : 'fresco';
        const lowFluid = mlLow / 1000;
        const highFluid = mlHigh / 1000;
        const demanding = temp >= 28 || effort === 'hard';

        $('fluidTotal').innerHTML = hydrationApplies
          ? `${fmt(lowFluid * d, 1)} – ${fmt(highFluid * d, 1)} L <small>para ${time}</small>`
          : demanding ? 'Tomá desde el inicio <small>según sed</small>' : 'Según sed <small>salida corta</small>';
        $('fluidRate').textContent = hydrationApplies
          ? `${fmt(mlLow)}–${fmt(mlHigh)} ml/h`
          : demanding ? 'Aunque sea corta, con calor o a fondo llevá al menos una caramañola.' : 'Llevá agua disponible.';
        $('fluidSips').innerHTML = hydrationApplies
          ? `${fmt(Math.round(mlLow / 30) * 10)} – ${fmt(Math.round(mlHigh / 30) * 10)} ml <small>cada 20 min</small>`
          : '';

        $('fluidGuidance').textContent = own
          ? `Calculado con tu sudoración: ${fmt(sweat, 1)} L/h.`
          : `Calculado para clima ${temp >= 28 ? 'caluroso' : weather}. Ajustalo según tu sed.`;
        $('sweatGuidance').textContent = own ? '' : '¿Querés valores más precisos? Usá la "Tasa de sudoración" y la "Calculadora de sudoración" si no sabés cómo obtener ese valor.';
        $('fluidAlert').textContent = hydrationApplies ? 'Poné un aviso cada 20 min y empezá a beber temprano.' : '';

        const electrolyte = d > 1 && (d >= 2.5 || temp >= 28 || (own && sweat >= 1))
          ? 'Sumá 500–700 mg de sodio por litro (isotónica o sales; mirá la etiqueta).'
          : 'Para esta salida no hace falta sumar sales.';
        $('electrolyteGuidance').textContent = electrolyte;

        const none = low[1] === 0;
        const span = k => `${fmt(low[0] * k)} – ${fmt(low[1] * k)}`;
        $('carbTotal').innerHTML = none
          ? 'Sin objetivo fijo <small>salida corta</small>'
          : `${span(d)} g <small>para ${time}</small>`;
        $('carbBite').innerHTML = none
          ? ''
          : `${span(0.5)} g <small>cada 30 min</small>`;
        $('carbRate').textContent = none
          ? 'En menos de 1 hora no suelen ser necesarios.'
          : `${fmt(low[0])}–${fmt(low[1])} g de carbohidratos/h`;

        $('carbStart').textContent = low[1] > 60
          ? 'Por encima de 60 g/h combiná glucosa y fructosa (mirá la etiqueta de geles y bebidas), y hacelo solo si ya lo probaste entrenando.'
          : '';
        $('carbSchedule').textContent = low[1] === 0
          ? 'Priorizá salir bien alimentado.'
          : 'Poné un aviso cada 30 min y empezá a comer temprano.';

        let food = '';
        if (low[1] === 0) food = 'Para una salida corta, alcanza con tu alimentación habitual. Llevá algo por si se extiende o lo necesitás.';
        else if (d <= 2.5) food = 'Podés repartirlo entre fruta, un sándwich simple, una barrita, gel o bebida con carbohidratos. Elegí opciones que ya sepas que te caen bien.';
        else food = 'Combiná opciones fáciles de transportar y consumir: comida sencilla, fruta, barritas, geles o bebida. Alternar sabores y texturas puede ayudar en fondos largos.';
        $('foodGuidance').textContent = food;

        $('carbProducts').textContent = low[1] === 0
          ? 'Si la salida se alarga, llevá algo fácil de comer.'
          : `Referencias aproximadas: 1 banana mediana, 25 g; 30 g de dulce de membrillo, 20 g; 30 g de pasas, 23 g; 1 gel, 20 a 30 g.`;
      }

      let measured = 0;
      function sweatTest() {
        const a = n('wBefore'), b = n('wAfter'), l = n('drunk'), h = (n('testH') || 0) + (n('testM') || 0) / 60;
        const ok = [a, b, l, h].every(Number.isFinite) && l >= 0 && h >= 0.5;
        const r = ok ? (a - b + l) / h : NaN;
        measured = r >= 0.1 && r <= 4 ? Math.round(r * 10) / 10 : 0;
        $('testResult').textContent = !ok
          ? 'Completá los cuatro datos.'
          : measured
            ? `Tu sudoración: ${fmt(measured, 1)} L/h (con ese clima y ritmo).`
            : 'El resultado no parece posible; revisá los datos.';
        $('useTest').hidden = !measured;
      }

      ['wBefore', 'wAfter', 'drunk', 'testH', 'testM'].forEach(id => $(id).addEventListener('input', sweatTest));
      $('useTest').addEventListener('click', () => {
        $('sweatRate').value = measured;
        savePrefs();
        update();
      });

      // ---------- Exportar: texto para WhatsApp y PNG ----------
      const txt = id => $(id).textContent.trim();
      const DISCLAIMER = 'Referencia orientativa, no indicación médica';

      function outing() {
        const d = hours();
        const h = Math.floor(d), m = Math.round((d - h) * 60);
        const time = h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`;
        const effort = $('effort').selectedOptions[0].textContent.split('·')[0].trim();
        const temp = Number.isFinite(n('temperature')) ? n('temperature') : 20;
        return `${time} · ${effort} · ${temp} °C`;
      }

      // [etiqueta, valor]; los vacíos se omiten
      function report(key) {
        const water = key === 'hydration';
        const own = n('sweatRate') > 0;
        const rows = water
          ? [['Llevar', txt('fluidTotal').replace(/ para .*/, '')],
             ['Tomar', txt('fluidSips')],
             ['Ritmo', txt('fluidRate')],
             ['Base', own ? txt('fluidGuidance') : ''],
             ['Sales', txt('electrolyteGuidance')]]
          : [['Carbohidratos', txt('carbTotal').replace(/ para .*/, '')],
             ['Comer', txt('carbBite')],
             ['Ritmo', txt('carbRate')],
             ['Ojo', txt('carbStart')],
             ['Qué llevar', txt('foodGuidance')],
             ['Ejemplos', txt('carbProducts').replace(/^Referencias aproximadas: /, '')]];
        return {
          title: water ? 'Hidratación' : 'Nutrición',
          color: water ? '#65b7d1' : '#f4a261',
          file: water ? 'marasmtb-hidratacion.png' : 'marasmtb-nutricion.png',
          rows: rows.filter(r => r[1])
        };
      }

      let toastTimer;
      function toast(msg) {
        $('toast').textContent = msg;
        $('toast').hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { $('toast').hidden = true; }, 3000);
      }

      function copyText(key) {
        const r = report(key);
        const text = [
          `*MARASMTB XCM 🚴‍♂️🚴‍♀️ - ${r.title.toUpperCase()}*`,
          `• *Salida:* ${outing()}`,
          ...r.rows.map(([k, v]) => `• *${k}:* ${v}`),
          ``,
          `_${DISCLAIMER}_`
        ].join('\n');
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch {}
        area.remove();
        toast(ok ? '✅ Resumen copiado listo para pegar en WhatsApp' : '⚠️ No se pudo copiar automáticamente');
      }

      // Encabezado y cifras del PNG, con el mismo orden que en la página
      function pngData(key) {
        const water = key === 'hydration';
        const effort = $('effort').selectedOptions[0].textContent.split('·')[0].trim();
        const temp = Number.isFinite(n('temperature')) ? n('temperature') : 20;
        const big = (water ? ['fluidTotal', 'fluidSips'] : ['carbTotal', 'carbBite']).map(id => {
          const suffix = $(id).querySelector('small')?.textContent.trim() || '';
          const value = txt(id).replace(suffix, '').trim();
          return { value, suffix };
        }).filter(b => b.value);
        const extra = water
          ? [['Base', n('sweatRate') > 0 ? txt('fluidGuidance') : ''], ['Sales', txt('electrolyteGuidance')]]
          : [['Ojo', txt('carbStart')], ['Qué llevar', txt('foodGuidance')],
             ['Ejemplos', txt('carbProducts').replace(/^Referencias aproximadas: /, '')]];
        return {
          head: `${effort} · ${temp} °C`,
          big,
          rate: txt(water ? 'fluidRate' : 'carbRate'),
          extra: extra.filter(e => e[1])
        };
      }

      function downloadPng(key) {
        const r = report(key);
        const W = 900, FOOT = 48, PAD = 40, INNER = 28;
        const head = Math.round(W * 0.0575);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const font = (size, weight) => `${weight} ${size}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`;
        const maxW = W - 2 * (PAD + INNER);
        const lines = [];
        let y = head + 48;
        const add = (text, size, weight, color, gap = 0) => {
          ctx.font = font(size, weight);
          y += gap;
          let line = '';
          text.split(' ').forEach(word => {
            const next = line ? `${line} ${word}` : word;
            if (line && ctx.measureText(next).width > maxW) {
              lines.push({ text: line, size, weight, color, y });
              y += Math.round(size * 1.35);
              line = word;
            } else line = next;
          });
          lines.push({ text: line, size, weight, color, y });
          y += Math.round(size * 1.35);
        };

        const data = pngData(key);
        add(data.head, 18, 600, '#cbd5e1');
        const boxTop = y - 4;
        y = boxTop + 60;
        data.big.forEach(b => {
          lines.push({ text: b.value, suffix: b.suffix, size: 44, weight: 900, color: r.color, y });
          y += 52;
        });
        y -= 16;
        add(data.rate, 20, 600, '#edf4f6');
        data.extra.forEach(([label, value]) => {
          add(label, 15, 800, r.color, 16);
          add(value, 17, 500, '#cbd5e1');
        });
        const boxBottom = y + 4;
        add(DISCLAIMER, 14, 600, '#94a3b8', 26);
        const H = y + 12 + FOOT;

        canvas.width = W;
        canvas.height = H;
        ctx.fillStyle = '#0b151c';
        ctx.fillRect(0, 0, W, H);
        exportImage.drawHeader(ctx, { width: W, height: head, logo: exportImage.getLogo(), title: r.title });

        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(PAD, boxTop, W - 2 * PAD, boxBottom - boxTop, 20);
        ctx.fill();
        ctx.stroke();

        ctx.textBaseline = 'alphabetic';
        lines.forEach((l, i) => {
          ctx.font = font(l.size, l.weight);
          ctx.fillStyle = l.color;
          const inBox = l.y > boxTop && l.y < boxBottom;
          const x = inBox ? PAD + INNER : PAD;
          ctx.fillText(l.text, x, l.y);
          if (l.suffix) {
            const width = ctx.measureText(l.text).width;
            ctx.font = font(18, 700);
            ctx.fillText(l.suffix, x + width + 10, l.y);
          }
        });

        ctx.fillStyle = '#162231';
        ctx.fillRect(0, H - FOOT, W, FOOT);
        ctx.fillStyle = '#3898be';
        ctx.font = font(12, 600);
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(exportImage.getAttributionText(), W - 48, H - 24, W - 96);

        const link = document.createElement('a');
        link.download = r.file;
        link.href = canvas.toDataURL('image/png');
        link.click();
        toast('Gráfico PNG descargado');
      }

      document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => copyText(b.dataset.copy)));
      document.querySelectorAll('[data-png]').forEach(b => b.addEventListener('click', () => downloadPng(b.dataset.png)));

      loadPrefs();
      ids.forEach(id => $(id).addEventListener('input', () => { savePrefs(); update(); }));
      ids.forEach(id => $(id).addEventListener('change', () => { savePrefs(); update(); }));

      update();

return () => lifecycle.abort();
}
