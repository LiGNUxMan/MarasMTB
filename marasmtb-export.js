/* Encabezado visual compartido para las imágenes exportadas de MarasMTB. */
window.MarasMTBExport = (() => {
  const brandLine = 'MARASMTB XCM 🚴‍♀️🚴‍♂️ · NEUQUÉN CAPITAL';
  const logoSource = 'marasmtb-logo.png';
  let logoPromise;
  let loadedLogo = null;

  function loadLogo() {
    if (!logoPromise) {
      logoPromise = new Promise((resolve, reject) => {
        const logo = new Image();
        logo.onload = () => {
          loadedLogo = logo;
          resolve(logo);
        };
        logo.onerror = () => reject(new Error('No se pudo cargar el logo de MarasMTB.'));
        logo.src = logoSource;
      });
    }
    return logoPromise;
  }

  // Inicia la carga al abrir la página para que el clic de descarga no tenga
  // que esperar una operación asíncrona y conserve la activación del usuario.
  loadLogo().catch(() => {});

  function getLogo() {
    return loadedLogo;
  }

  function attachHeaderLogos() {
    document.querySelectorAll('[data-maras-logo]').forEach((image) => {
      image.src = logoSource;
    });
  }

  function getAttributionText() {
    const version = document.querySelector('.maras-version')?.textContent.trim() || '';
    return `Calculado con la herramienta oficial de MarasMTB XCM 🚴‍♂️🚴‍♀️ - Neuquen Cap. - Patagonia - Argentina ${version}`.trim();
  }

  function footerFontSize(width) {
    return 12;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachHeaderLogos, { once: true });
  } else {
    attachHeaderLogos();
  }

  function drawHeader(ctx, { x = 0, y = 0, width, height, title, subtitle = '', logo, brandSize: requestedBrandSize }) {
    ctx.save();

    const gradient = ctx.createLinearGradient(x, y, x + width, y);
    gradient.addColorStop(0, '#102b3a');
    gradient.addColorStop(1, '#1c5870');
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, width, height);

    const scale = width / 1600;
    const inset = Math.round(48 * scale);
    const logoSize = logo ? Math.min(height - Math.round(12 * scale), Math.round(76 * scale)) : 0;
    const logoX = x + inset;
    const logoY = y + (height - logoSize) / 2;
    if (logo) ctx.drawImage(logo, logoX, logoY, logoSize, logoSize);

    const textX = logoX + logoSize + (logo ? Math.round(15 * scale) : 0);
    const brandSize = requestedBrandSize || Math.round(28 * scale);
    const titleSize = Math.max(12, Math.round(22 * scale));
    const textWidth = x + width - textX - inset;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#65b7d1';
    ctx.font = `800 ${brandSize}px system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`;
    ctx.fillText(brandLine, textX, y + height * 0.38, textWidth);

    if (title) {
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${titleSize}px system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`;
      ctx.fillText(title, textX, y + height * 0.74, textWidth);
    }

    if (subtitle) {
      ctx.fillStyle = '#d7edf4';
      ctx.font = `600 ${Math.max(10, Math.round(titleSize * 0.82))}px system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`;
      ctx.fillText(subtitle, textX, y + height * 0.88, textWidth);
    }

    ctx.restore();
  }

  return { loadLogo, getLogo, drawHeader, logoSource, getAttributionText, footerFontSize };
})();
