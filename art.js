/* Hand-drawn specimen avatars, flags and small illustrations.
   Every drawing uses the same ink stroke so the set feels printed, not generated.
   "C" inside a drawing is replaced by the player's ink colour. */
'use strict';
const INK = '#1D2140', PAPER = '#FBF8F1';

const AV = [
  { id: 'flask', label: 'Swan-neck flask', job: 'Assistant (to the) Louis Pasteur',
    d: `<path d="M14 41h18a6 6 0 0 0 5-9l-7-11v-8h-8v8l-7 11a6 6 0 0 0 5 9z" fill="C"/><path d="M16 33h16" stroke-dasharray="2 3"/><path d="M28 13c0-7 6-10 11-8s6 9 2 12c-2 2-4 3-4 7"/>` },
  { id: 'vibrio', label: 'Vibrio cholerae', job: 'Regional Manager, Chromid Division',
    d: `<path d="M10 33c-1-11 8-20 19-19 6 1 7 7 2 9-8 3-11 7-12 13-1 5-9 5-9-3z" fill="C"/><path d="M34 16c3-3 5 0 7-2s3-1 5-3"/>` },
  { id: 'plasmid', label: 'Plasmid', job: 'Anti-Plasmid Border Control',
    d: `<circle cx="24" cy="24" r="15" fill="${PAPER}"/><circle cx="24" cy="24" r="9"/><path d="M24 9a15 15 0 0 1 13 8l-5 3a9 9 0 0 0-8-5z" fill="C"/><path d="M11 32a15 15 0 0 1-2-8h6a9 9 0 0 0 1 5z" fill="C"/><path d="M30 37l3 5"/>` },
  { id: 'chlamydia', label: 'Chlamydia', job: 'Inclusion Body Relations Officer',
    d: `<path d="M7 26c0-10 8-18 18-18s16 7 16 16-8 16-17 16S7 36 7 26z" fill="${PAPER}"/><circle cx="27" cy="23" r="9" fill="C"/><g fill="${INK}" stroke="none"><circle cx="24" cy="20" r="1.7"/><circle cx="30" cy="19" r="1.7"/><circle cx="32" cy="25" r="1.7"/><circle cx="25" cy="27" r="1.7"/><circle cx="28" cy="23" r="1.7"/></g><ellipse cx="15" cy="31" rx="4" ry="3"/>` },
  { id: 'mosquito', label: 'Anopheles', job: 'Senior Sporozoite Courier',
    d: `<path d="M22 22c-6-7-15-7-17-2 3 5 11 5 17 2zM26 22c6-7 15-7 17-2-3 5-11 5-17 2z" fill="${PAPER}"/><path d="M21 27l-8 4-3 8M21 31l-6 9M27 27l8 4 3 8M27 31l6 9"/><ellipse cx="24" cy="29" rx="3.6" ry="11" fill="C"/><circle cx="24" cy="15" r="3.2" fill="C"/><path d="M24 12V3"/>` },
  { id: 'protein', label: 'Minibinder', job: 'De novo Designer (for dummies)',
    d: `<circle cx="37" cy="12" r="7" fill="${PAPER}" stroke-dasharray="3 2"/><path d="M6 36c4-12 8-12 10 0s6 12 10 0 6-12 9-2" stroke-width="8"/><path d="M6 36c4-12 8-12 10 0s6 12 10 0 6-12 9-2" stroke="C" stroke-width="4"/>` },
  { id: 'methyl', label: 'Methyl group', job: 'Chief Methyl Donor (SAM)',
    d: `<path d="M24 15V9M16 28l-6 3M32 28l6 3"/><circle cx="24" cy="6" r="3.6" fill="${PAPER}"/><circle cx="8" cy="33" r="3.6" fill="${PAPER}"/><circle cx="40" cy="33" r="3.6" fill="${PAPER}"/><circle cx="24" cy="24" r="10" fill="C"/><text x="24" y="29" text-anchor="middle" font-family="Courier Prime,monospace" font-weight="700" font-size="14" fill="${INK}" stroke="none">C</text>` },
  { id: 'plate', label: '384-well plate', job: '384-Well Plate Whisperer', plate: true,
    d: `<rect x="4" y="11" width="40" height="27" rx="3" fill="${PAPER}"/><path d="M4 16h40"/>` },
  { id: 'microscope', label: 'Microscope', job: 'Head of Looking Closely',
    d: `<path d="M12 42h24M17 42v-4h14v4"/><path d="M30 38c7-4 8-14 2-19"/><path d="M14 30h16"/><rect x="19" y="5" width="8" height="20" rx="2" transform="rotate(-28 23 15)" fill="C"/><path d="M21 27l2 3"/>` },
  { id: 'spot', label: 'Bright spot', job: 'Wavelet-certified Spot Detector',
    d: `<rect x="5" y="5" width="38" height="38" rx="4" fill="${INK}"/><g stroke="none" fill="C" opacity=".38"><circle cx="16" cy="17" r="6"/><circle cx="31" cy="14" r="5"/><circle cx="28" cy="31" r="7"/><circle cx="14" cy="34" r="4"/></g><g stroke="none" fill="C"><circle cx="16" cy="17" r="2.6"/><circle cx="31" cy="14" r="2.2"/><circle cx="28" cy="31" r="3"/><circle cx="14" cy="34" r="1.8"/><circle cx="37" cy="37" r="1.4"/></g>` },
  { id: 'hydra', label: 'Hydra', job: 'Immortal Cnidarian, Glowing Neuron Division',
    d: `<path d="M21 17c-4-6-10-5-14-12M23 15c-2-6 0-9-3-13M25 15c2-6 1-9 5-12M27 17c4-5 10-5 13-11" stroke-width="2"/><path d="M19 44c1.5-8 1.5-17 0-25 3-2.5 7-2.5 10 0-1.5 8-1.5 17 0 25z" fill="C"/><path d="M20 19c1-4 7-4 8 0" fill="C"/><path d="M28.6 33c4-.5 6-3 7-6" fill="C"/><path d="M16 44h16" stroke-width="3"/><g fill="#F2B705" stroke="${INK}" stroke-width="1"><circle cx="22" cy="25" r="1.7"/><circle cx="26" cy="29" r="1.7"/><circle cx="22.5" cy="34" r="1.7"/><circle cx="25.5" cy="39" r="1.7"/></g>` },
  { id: 'wavelet', label: 'Wavelet ψ', job: 'Undecimated Wavelet Transform (à trous), since 2002', wavelet: true,
    d: `<rect x="4" y="4" width="40" height="40" rx="3" fill="${PAPER}"/><path d="M6 31h36" stroke-width="1.2" stroke-dasharray="2 2"/><text x="8" y="14" font-family="Courier Prime,monospace" font-weight="700" font-size="10" fill="${INK}" stroke="none">ψ</text>` },
  { id: 'glio', label: 'Glioblastoma cell', job: 'Glioblastoma Migration Tracker',
    d: `<path d="M9 25c0-8 6-11 10-15 4-3 9 0 12 3s9 2 9 8-5 7-4 12-6 8-11 5-8 2-11-2-5-5-5-11z" fill="C"/><ellipse cx="25" cy="24" rx="6" ry="5" fill="${PAPER}"/><path d="M3 44l6-6M3 44h5M3 44v-5M45 4l-6 6M45 4h-5M45 4v5"/>` },
  { id: 'flow', label: 'Optical flow', job: 'Optical Flow Influencer (FISTA-accelerated)', flow: true,
    d: `<rect x="4" y="4" width="40" height="40" rx="3" fill="${PAPER}"/><ellipse cx="24" cy="24" rx="7" ry="6" fill="C" opacity=".35" stroke="none"/>` },
  { id: 'mito', label: 'Mitochondrion', job: 'Powerhouse of the Cell, Neuroinflammation Dept.',
    d: `<rect x="4" y="13" width="40" height="22" rx="11" fill="C"/><path d="M10 24c2-7 4 7 7 0s4 7 7 0 4 7 7 0 4 7 6 0" stroke="${PAPER}" stroke-width="4"/><path d="M10 24c2-7 4 7 7 0s4 7 7 0 4 7 7 0 4 7 6 0" stroke-width="1.4"/>` },
  { id: 'synuclein', label: 'α-synuclein neuron', job: 'Lewy Body Detective (FIJI-certified)',
    d: `<path d="M21 20l-5-10M16 10l-5-3M16 10l0-6M27 20l6-9M33 11l6 0M33 11l1-6M19 29l-9 5M10 34l-5-1M24 32v11M24 43l-5 2M24 43l5 2"/><circle cx="24" cy="25" r="8" fill="C"/><g fill="${INK}" stroke="none"><circle cx="21.5" cy="24" r="1.6"/><circle cx="26.5" cy="27.5" r="1.9"/><circle cx="25.5" cy="22" r="1.1"/></g>` },
  { id: 'mitosis', label: 'Mitosis', job: 'Keeper of Mitotic Bookmarks',
    d: `<path d="M24 12c-4-5-19-4-19 12s15 17 19 12c4 5 19 4 19-12S28 7 24 12z" fill="C"/><path d="M24 13v22" stroke-dasharray="2 3"/><path d="M12 20l5 7m0-7l-5 7M31 20l5 7m0-7l-5 7" stroke-width="2.8"/>` },
  { id: 'nmr', label: 'NMR magnet', job: 'NMR Night Shift Supervisor',
    d: `<path d="M11 12v26c0 2 6 5 13 5s13-3 13-5V12" fill="C"/><ellipse cx="24" cy="12" rx="13" ry="5" fill="${PAPER}"/><ellipse cx="24" cy="12" rx="3" ry="1.2"/><text x="24" y="33" text-anchor="middle" font-family="Courier Prime,monospace" font-weight="700" font-size="10" fill="${INK}" stroke="none">15N</text>` },
  { id: 'pipette', label: 'Pipette', job: 'Professional Pipetter',
    d: `<path d="M27 13l-16 16-3 10 10-3 16-16z" fill="${PAPER}"/><path d="M29 7l8 8-4 4-8-8z" fill="C"/><path d="M36 8l5-5M8 39l-4 6"/><path d="M14 30l4 4"/>` },
  { id: 'petri', label: 'Petri dish', job: 'Colony Manager',
    d: `<ellipse cx="24" cy="27" rx="20" ry="13" fill="${PAPER}"/><ellipse cx="24" cy="24" rx="20" ry="13" fill="${PAPER}"/><g fill="C"><circle cx="15" cy="22" r="3"/><circle cx="26" cy="19" r="2.2"/><circle cx="31" cy="27" r="3.6"/><circle cx="20" cy="29" r="2"/><circle cx="35" cy="19" r="1.6"/></g>` },
  { id: 'dog', label: 'Rabies, 1885', job: 'Vaccine Test Pilot since 1885',
    d: `<path d="M12 19l-5-10 10 5c4-2 10-2 14 0l10-5-5 10c3 6 3 13-2 17-5 5-15 5-20 0-5-4-5-11-2-17z" fill="C"/><g fill="${INK}" stroke="none"><circle cx="19" cy="24" r="1.8"/><circle cx="29" cy="24" r="1.8"/><ellipse cx="24" cy="30" rx="2.6" ry="1.8"/></g><path d="M20 34c3 2 5 2 8 0"/><path d="M21 35l1 3 1-3M25 35l1 3 1-3" fill="${PAPER}" stroke-width="1.6"/>` },
  { id: 'dragon', label: 'The Dragon', job: 'Here Be Dragons (Programme HQ)',
    d: `<path d="M5 33c1-11 10-19 22-19l6-8 2 9c5 2 8 6 8 10l-6 2 5 5c-4 4-9 5-13 3l-5 5c-7 2-15-1-19-7z" fill="C"/><path d="M13 21l-3-7 6 3M20 16l1-7 4 5"/><circle cx="29" cy="21" r="2.4" fill="${PAPER}"/><circle cx="29.5" cy="21" r="1" fill="${INK}" stroke="none"/><path d="M44 24c2 1 3 4 1 6M45 31c2 1 2 3 1 5" stroke="#E5452B"/><path d="M16 31c3 1 6 1 9-1"/>` },
  { id: 'corn', label: 'Corn on the cob', job: 'Corn Procurement, Cité U',
    d: `<path d="M24 5c6 0 9 8 9 19s-4 18-9 18-9-7-9-18 3-19 9-19z" fill="#F2B705"/><path d="M17 15h14M16 22h16M16 29h16M18 36h12M24 6v35M20 8v31M28 8v31" stroke-width="1.2"/><path d="M24 43c-7-2-12-9-13-18 5 3 8 9 13 18zM24 43c7-2 12-9 13-18-5 3-8 9-13 18z" fill="C"/>` },
  { id: 'babyfoot', label: 'Babyfoot player', job: 'Babyfoot World Champion (self-declared)',
    d: `<path d="M2 19h44" stroke-width="3.4"/><circle cx="24" cy="10" r="5" fill="C"/><rect x="18" y="15" width="12" height="17" rx="3" fill="C"/><path d="M20 32v10h8V32" fill="C"/><path d="M18 22h12" stroke="${PAPER}" stroke-width="2"/>` },
  { id: 'crepe', label: 'Crêpe (Genia)', job: 'Crêpe Sommelier, Saint-Michel',
    d: `<path d="M5 35L24 9l19 26c-6 5-32 5-38 0z" fill="#E9B86A"/><path d="M24 9l-4 29M24 9l6 28"/><path d="M10 36c4 2 9 2 13 2M27 38c4 0 8-1 11-2" stroke="C" stroke-width="3.4"/>` },
  { id: 'shorts', label: 'Ripped shorts', job: 'Barcelona Survivor (the shorts were not)',
    d: `<path d="M10 9h28l4 31H30l-6-16-6 16H6z" fill="C"/><path d="M10 15h28"/><path d="M31 21l4 4-3 3 4 4-2 4" stroke="${PAPER}" stroke-width="3.2"/><path d="M31 21l4 4-3 3 4 4-2 4" stroke-width="1.2"/>` },
  { id: 'klebsiella', label: 'Klebsiella', job: 'Polymyxin Resistance Consultant',
    d: `<rect x="5" y="13" width="38" height="22" rx="11" fill="${PAPER}" stroke-dasharray="3 3"/><rect x="11" y="18" width="26" height="12" rx="6" fill="C"/>` },
  { id: 'dna', label: 'DNA', job: 'Genome Expansion Consultant',
    d: `<path d="M18 9h12M21 14h6M21 34h6M18 39h12"/><path d="M14 4c0 10 20 10 20 20s-20 10-20 20" stroke="C" stroke-width="4.4"/><path d="M34 4c0 10-20 10-20 20s20 10 20 20"/>` },
  { id: 'metro', label: 'Métro Pasteur', job: 'RER B Delay Analyst',
    d: `<circle cx="24" cy="24" r="18" fill="${PAPER}"/><circle cx="24" cy="24" r="14" stroke="C" stroke-width="3"/><text x="24" y="31.5" text-anchor="middle" font-family="Roboto Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="21" fill="${INK}" stroke="none">M</text>` }
];
const AVM = Object.fromEntries(AV.map(a => [a.id, a]));

function plateDots(c) {
  let s = '';
  const on = [3, 5, 9, 14, 18, 20, 22, 27, 29, 31];
  for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) {
    const i = r * 8 + k;
    s += `<circle cx="${9 + k * 4.4}" cy="${21 + r * 4.6}" r="1.5" fill="${on.includes(i) ? c : PAPER}" stroke-width="1"/>`;
  }
  return s;
}
/* Mexican-hat wavelet ψ(t) = (1 - t²)·e^(-t²/2), drawn at two scales (the "à trous" idea) */
function waveletPlot(c) {
  const curve = (scale, amp) => {
    let d = '';
    for (let i = 0; i <= 60; i++) {
      const x = 6 + i * 36 / 60, tt = ((x - 24) / 4.5) / scale, y = 31 - amp * (1 - tt * tt) * Math.exp(-tt * tt / 2);
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return d;
  };
  return `<path d="${curve(2, 9)}" stroke="${INK}" stroke-width="1.3" stroke-dasharray="2.5 2"/><path d="${curve(1, 20)}" stroke="${c}" stroke-width="3"/>`;
}
function flowField(c) {
  let s = '';
  for (const y of [12, 24, 36]) for (const x of [12, 24, 36]) {
    if (x === 24 && y === 24) continue;
    const dx = -(y - 24), dy = x - 24, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, len = 7;
    const x1 = x - ux * len / 2, y1 = y - uy * len / 2, x2 = x + ux * len / 2, y2 = y + uy * len / 2;
    const hx = -ux * 3, hy = -uy * 3, px = -uy * 2.4, py = ux * 2.4;
    s += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}M${(x2 + hx + px).toFixed(1)} ${(y2 + hy + py).toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${(x2 + hx - px).toFixed(1)} ${(y2 + hy - py).toFixed(1)}" stroke="${c}" stroke-width="2.6"/>`;
  }
  return s + `<circle cx="24" cy="24" r="2.2" fill="${INK}" stroke="none"/>`;
}
function avatarSVG(id, color, size = 40) {
  const a = AVM[id] || AV[0];
  const body = (a.plate ? a.d + plateDots(color) : a.flow ? a.d + flowField(color) : a.wavelet ? a.d + waveletPlot(color) : a.d).replace(/"C"/g, `"${color}"`);
  return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true"><g fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
}

/* ---- flags (simplified, drawn not emoji so every phone shows the same) ---- */
const FLAGS = {
  es:  { name: 'España', d: `<rect width="30" height="20" fill="#C60B1E"/><rect y="5" width="30" height="10" fill="#FFC400"/>` },
  cat: { name: 'Catalunya', d: `<rect width="30" height="20" fill="#FCDD09"/>${[0,1,2,3].map(i => `<rect y="${2.22 + i * 4.44}" width="30" height="2.22" fill="#DA121A"/>`).join('')}` },
  ie:  { name: 'Éire / Ireland', d: `<rect width="10" height="20" fill="#169B62"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#FF883E"/>` },
  fr:  { name: 'France', d: `<rect width="10" height="20" fill="#0055A4"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#EF4135"/>` },
  rs:  { name: 'Srbija', d: `<rect width="30" height="7" fill="#C6363C"/><rect y="6.67" width="30" height="6.67" fill="#0C4076"/><rect y="13.33" width="30" height="6.67" fill="#fff"/>` },
  uk:  { name: 'United Kingdom', d: `<rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" stroke-width="1.6"/><path d="M15 0v20M0 10h30" stroke="#fff" stroke-width="6"/><path d="M15 0v20M0 10h30" stroke="#C8102E" stroke-width="3.4"/>` },
  cal: { name: 'California', d: `<rect width="30" height="20" fill="#fff"/><rect y="16.5" width="30" height="3.5" fill="#B22234"/><path d="M4 2.2l.9 2.2 2.3.1-1.8 1.4.7 2.3L4 6.8 2 8.2l.6-2.3L.8 4.5l2.3-.1z" fill="#B22234"/><path d="M8 13c1-3 4-4 8-4 3-1 5 0 6 2l2 1-1 1h-2l-1 2h-1l-1-2h-6l-1 2H9l1-2z" fill="#6B4423"/><path d="M8 15h16" stroke="#3A7D2C" stroke-width=".8"/>` },
  xx:  { name: '—', d: `<rect width="30" height="20" fill="#E9E3D3"/><path d="M15 3a7 7 0 1 0 .01 0M8 10h14M15 3c-3 3-3 11 0 14M15 3c3 3 3 11 0 14" fill="none" stroke="${INK}" stroke-width="1"/>` }
};
function flagSVG(code, w = 24) {
  const f = FLAGS[code]; if (!f) return '';
  return `<svg class="flag" viewBox="0 0 30 20" width="${w}" height="${w * 2 / 3}" aria-label="${f.name}">${f.d}<rect width="30" height="20" fill="none" stroke="${INK}" stroke-width="1.2"/></svg>`;
}

/* roulette wheel that stands in for the "o" in Roulette */
function wheelSVG() {
  const cols = ['#E5452B', INK, '#038EEB', INK, '#F2B705', INK, '#2F8F5B', INK, '#E5452B', INK, '#038EEB', INK];
  let s = '';
  for (let i = 0; i < cols.length; i++) {
    const a0 = i / cols.length * Math.PI * 2, a1 = (i + 1) / cols.length * Math.PI * 2, r = 46;
    s += `<path d="M0 0L${(Math.cos(a0) * r).toFixed(1)} ${(Math.sin(a0) * r).toFixed(1)}A${r} ${r} 0 0 1 ${(Math.cos(a1) * r).toFixed(1)} ${(Math.sin(a1) * r).toFixed(1)}Z" fill="${cols[i]}"/>`;
  }
  return `<svg viewBox="-50 -50 100 100" class="wheel" aria-hidden="true"><circle r="48" fill="${PAPER}" stroke="${INK}" stroke-width="4"/>${s}<circle r="20" fill="${PAPER}" stroke="${INK}" stroke-width="4"/><circle r="5" fill="${INK}"/><circle cx="0" cy="-33" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/></svg>`;
}

/* tiny foosball figure for the scoreboard */
function footmanSVG(color) {
  return `<svg viewBox="0 0 16 30" width="14" height="26" aria-hidden="true"><g stroke="${INK}" stroke-width="1.6" fill="${color}"><circle cx="8" cy="5" r="3.6"/><rect x="3.5" y="9" width="9" height="11" rx="2"/><path d="M5 20v8h6v-8"/></g></svg>`;
}

/* station sign for the dragon round banner */
function dragonBadge() { return avatarSVG('dragon', '#2F8F5B', 34); }
