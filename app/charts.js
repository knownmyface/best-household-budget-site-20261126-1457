// Hearth charts: plain SVG bar and line charts, no libraries, no network.
// Each function takes plain data and returns an SVG string.

const PALETTE = ['#b4441c', '#2e6b4f', '#a97b1f', '#2f5d7a', '#7a4a8c', '#4a7a2f', '#8c5a2b', '#5a5a6e'];

export function paletteColor(i) {
  return PALETTE[i % PALETTE.length];
}

// Horizontal bars: [{label, value}] — spending by category.
export function hbarChart(rows, maxValue) {
  const width = 640;
  const rowH = 34;
  const height = Math.max(60, rows.length * rowH + 16);
  const labelW = 150;
  const max = maxValue || Math.max(1, ...rows.map((r) => r.value));
  let bars = '';
  rows.forEach((row, i) => {
    const y = 8 + i * rowH;
    const w = Math.max(2, ((row.value / max) * (width - labelW - 90)));
    bars += `<text x="0" y="${y + 15}" font-size="13" fill="#23211d">${row.label}</text>`
      + `<rect x="${labelW}" y="${y}" width="${w}" height="20" rx="4" fill="${paletteColor(i)}"/>`
      + `<text x="${labelW + w + 8}" y="${y + 15}" font-size="13" fill="#6f6a5e">$${row.value.toLocaleString('en-US', { maximumFractionDigits: 0 })}</text>`;
  });
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Spending by category bar chart">${bars}</svg>`;
}

// Grouped vertical bars: [{label, a, b}] — income (a) vs expenses (b) per month.
export function groupedBarChart(rows, aLabel, bLabel) {
  const width = 640;
  const height = 260;
  const padL = 52;
  const padB = 30;
  const padT = 12;
  const max = Math.max(1, ...rows.flatMap((r) => [r.a, r.b]));
  const plotW = width - padL - 12;
  const plotH = height - padT - padB;
  const slot = plotW / rows.length;
  const barW = Math.min(34, (slot - 14) / 2);
  let grid = '';
  for (let g = 0; g <= 4; g++) {
    const v = (max / 4) * g;
    const y = padT + plotH - (v / max) * plotH;
    grid += `<line x1="${padL}" y1="${y}" x2="${width - 12}" y2="${y}" stroke="#e6ddcc" stroke-width="1"/>`
      + `<text x="${padL - 6}" y="${y + 4}" font-size="11" text-anchor="end" fill="#6f6a5e">$${Math.round(v / 1000)}k</text>`;
  }
  let bars = '';
  rows.forEach((row, i) => {
    const cx = padL + slot * i + slot / 2;
    const ha = (row.a / max) * plotH;
    const hb = (row.b / max) * plotH;
    bars += `<rect x="${cx - barW - 2}" y="${padT + plotH - ha}" width="${barW}" height="${ha}" rx="3" fill="#2e6b4f"/>`
      + `<rect x="${cx + 2}" y="${padT + plotH - hb}" width="${barW}" height="${hb}" rx="3" fill="#b4441c"/>`
      + `<text x="${cx}" y="${height - 8}" font-size="12" text-anchor="middle" fill="#23211d">${row.label}</text>`;
  });
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Income versus expenses chart">${grid}${bars}</svg>`
    + `<p class="legend"><span><span class="swatch" style="background:#2e6b4f"></span>${aLabel}</span>`
    + `<span><span class="swatch" style="background:#b4441c"></span>${bLabel}</span></p>`;
}
