// Renders the Sunday Globe front page for 29 November 2026.
// Reads stories.json (34 stories: 3 leads, 10 scenes, 21 grid) and writes
// page.html, a single 1024x1024 broadsheet. All artwork is inline SVG
// drawn in this file; no photos, no external assets, no network at runtime.
// Run: node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const raw = readFileSync(new URL('./stories.json', import.meta.url), 'utf8');
const data = JSON.parse(raw);
const stories = data.stories;
const leads = stories.filter((s) => s.size === 'lead');
const scenes = stories.filter((s) => s.size === 'scene');
const grid = stories.filter((s) => s.size === 'grid');
const regions = [...new Set(stories.map((s) => s.region))];
const fields = [...new Set(stories.map((s) => s.field))];

if (stories.length !== 34) throw new Error(`slate must be 34 stories, got ${stories.length}`);
if (leads.length !== 3 || scenes.length !== 10 || grid.length !== 21) {
  throw new Error(`bad split: leads=${leads.length} scenes=${scenes.length} grid=${grid.length}`);
}
if (regions.length !== 10) throw new Error(`expected 10 regions, got ${regions.length}`);
if (fields.length !== 14) throw new Error(`expected 14 fields, got ${fields.length}`);

const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const chip = (src) => `<span class="chip c-${src.toLowerCase()}">${src}</span>`;
const meta = (s) => {
  const tz = s.time.endsWith('*') ? ' local' : ' UTC';
  return `<div class="meta">${esc(s.region)} · ${esc(s.time)}${tz} ${chip(s.src)}</div>`;
};

// ---------- drawn scenes: flat SVG vignettes, one per lead/scene story ----------
const SCENES = {
  ballot: `<svg viewBox="0 0 200 80"><rect width="200" height="80" fill="#f2e2bd"/><rect x="58" y="36" width="84" height="38" fill="#8c2f2f"/><rect x="58" y="36" width="84" height="9" fill="#5f1d1d"/><rect x="94" y="12" width="13" height="28" fill="#fff" stroke="#1a1a1a" stroke-width="2" transform="rotate(10 100 26)"/><path d="M97 20l5 6 9-11" stroke="#1e7d32" stroke-width="3" fill="none"/><circle cx="34" cy="62" r="10" fill="#c9a227"/><circle cx="166" cy="62" r="10" fill="#c9a227"/><rect x="28" y="14" width="26" height="4" fill="#8c2f2f"/><rect x="146" y="14" width="26" height="4" fill="#8c2f2f"/></svg>`,
  shield: `<svg viewBox="0 0 200 80"><rect width="200" height="80" fill="#1b2c47"/><path d="M100 6l52 17v23c0 18-24 28-52 33-28-5-52-15-52-33V23Z" fill="#e8b93c" stroke="#fff" stroke-width="2"/><path d="M100 17l38 13v16c0 13-17 21-38 25-21-4-38-12-38-25V30Z" fill="#1b2c47"/><path d="M84 45l11 11 19-22" stroke="#fff" stroke-width="4" fill="none"/><path d="M26 14q12 12 18 28" stroke="#ff6b4a" stroke-width="3" fill="none"/><circle cx="46" cy="44" r="4" fill="#ff6b4a"/><path d="M174 14q-12 12-18 28" stroke="#ff6b4a" stroke-width="3" fill="none"/><circle cx="154" cy="44" r="4" fill="#ff6b4a"/></svg>`,
  tanker: `<svg viewBox="0 0 200 80"><rect width="200" height="80" fill="#24485f"/><path d="M22 50h156l-13 15H35Z" fill="#333"/><rect x="128" y="33" width="24" height="17" fill="#ddd"/><rect x="58" y="39" width="8" height="11" fill="#ddd"/><path d="M148 28q7-11 1-18q-5 7-8 1q-2 8 2 12q3 6 5 5" fill="#ff7a1a"/><path d="M140 24q5-8 0-13q-3 5-6 1q-1 6 2 9" fill="#ffc21a"/><circle cx="38" cy="24" r="7" fill="#161616"/><path d="M38 17v14M31 24h14" stroke="#777" stroke-width="2"/><path d="M0 70q12-6 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0" stroke="#7fc4d8" stroke-width="3" fill="none"/></svg>`,
  troops: `<svg viewBox="0 0 200 80"><rect width="200" height="80" fill="#e6d9b8"/><rect x="18" y="46" width="70" height="20" fill="#3d5a3a"/><circle cx="36" cy="68" r="7" fill="#222"/><circle cx="70" cy="68" r="7" fill="#222"/><rect x="112" y="46" width="70" height="20" fill="#3d5a3a"/><circle cx="130" cy="68" r="7" fill="#222"/><circle cx="164" cy="68" r="7" fill="#222"/><rect x="92" y="10" width="16" height="34" fill="#8c2f2f"/><rect x="92" y="10" width="16" height="5" fill="#1e7d32"/><rect x="40" y="30" width="10" height="16" fill="#5a6b7a"/><rect x="150" y="30" width="10" height="16" fill="#5a6b7a"/><circle cx="45" cy="26" r="5" fill="#d9b48a"/><circle cx="155" cy="26" r="5" fill="#d9b48a"/></svg>`,
  referendum: `<svg viewBox="0 0 200 80"><rect width="200" height="80" fill="#f2e2bd"/><rect x="66" y="34" width="68" height="40" fill="#a31f1f"/><rect x="92" y="14" width="16" height="24" fill="#fff" stroke="#1a1a1a" stroke-width="2"/><path d="M96 20l5 6 9-11" stroke="#1e7d32" stroke-width="3" fill="none"/><rect x="88" y="50" width="24" height="8" fill="#fff"/><rect x="96" y="42" width="8" height="24" fill="#fff"/><rect x="20" y="60" width="30" height="5" fill="#c9a227"/><rect x="150" y="60" width="30" height="5" fill="#c9a227"/><circle cx="100" cy="8" r="3" fill="#c9a227"/></svg>`,
  gaza: `<svg viewBox="0 0 200 80"><rect width="200" height="80" fill="#e9dcc0"/><rect x="16" y="36" width="32" height="40" fill="#99896e"/><rect x="54" y="24" width="36" height="52" fill="#7d6f58"/><rect x="96" y="42" width="30" height="34" fill="#99896e"/><rect x="132" y="28" width="46" height="48" fill="#6b5d49"/><rect x="60" y="32" width="6" height="6" fill="#f3e3c2"/><rect x="72" y="32" width="6" height="6" fill="#f3e3c2"/><rect x="60" y="46" width="6" height="6" fill="#f3e3c2"/><path d="M118 20q10-13 4-20q-11 4-9 15q1 9 5 5" fill="#8a8a8a"/><circle cx="116" cy="6" r="5" fill="#b5b5b5"/><circle cx="126" cy="12" r="6" fill="#9a9a9a"/></svg>`,
  drone: `<svg viewBox="0 0 200 80"><rect width="200" height="80" fill="#dfe8ee"/><rect x="86" y="34" width="28" height="13" rx="4" fill="#333"/><circle cx="64" cy="26" r="11" fill="none" stroke="#333" stroke-width="3"/><circle cx="136" cy="26" r="11" fill="none" stroke="#333" stroke-width="3"/><circle cx="64" cy="54" r="11" fill="none" stroke="#333" stroke-width="3"/><circle cx="136" cy="54" r="11" fill="none" stroke="#333" stroke-width="3"/><path d="M68 30l18 6M132 30l-18 6M68 50l18-4M132 50l-18-4" stroke="#333" stroke-width="3"/><path d="M100 58l-6 12h12Z" fill="#ff6b4a"/><circle cx="100" cy="74" r="4" fill="#ff6b4a"/></svg>`,
  quake: `<svg viewBox="0 0 200 80"><rect width="200" height="80" fill="#cfe0ea"/><path d="M0 74l52-52 38 36 34-30 76 46Z" fill="#5b6b7a"/><path d="M52 22l14 14-14 8-10-12Z" fill="#fff"/><path d="M8 42h24l8-10 8 14 8-18 8 12 8-8h24" stroke="#c0392b" stroke-width="3" fill="none"/><circle cx="168" cy="16" r="9" fill="#c0392b"/><text x="164" y="20" font-size="11" fill="#fff" font-weight="bold">6.7</text></svg>`,
  cali: `<svg viewBox="0 0 200 80"><rect width="200" height="80" fill="#e8d9b0"/><rect x="28" y="26" width="42" height="50" fill="#7a6a55"/><rect x="78" y="40" width="34" height="36" fill="#96876f"/><rect x="120" y="18" width="46" height="58" fill="#7a6a55"/><path d="M48 26l10 12-8 8 10 12-8 8" stroke="#c0392b" stroke-width="3" fill="none"/><path d="M146 10l26 8-22 10-14-4Z" fill="#dfe8ee" stroke="#333" stroke-width="2"/><path d="M6 76h188" stroke="#333" stroke-width="3"/></svg>`,
  taiwan: `<svg viewBox="0 0 200 80"><rect width="200" height="80" fill="#f3e3c2"/><rect x="68" y="38" width="64" height="34" fill="#1e6b4a"/><rect x="68" y="38" width="64" height="9" fill="#14503a"/><rect x="93" y="16" width="12" height="24" fill="#fff" stroke="#222" stroke-width="2" transform="rotate(-8 99 28)"/><path d="M38 44l10 10 18-20" stroke="#1e7d32" stroke-width="5" fill="none"/><path d="M148 38l8 8 14-16" stroke="#c0392b" stroke-width="5" fill="none"/><text x="100" y="64" font-size="12" fill="#fff" text-anchor="middle" font-weight="bold">11 – 10</text></svg>`,
  parliament: `<svg viewBox="0 0 200 80"><rect width="200" height="80" fill="#dfe8ee"/><rect x="28" y="50" width="144" height="26" fill="#8c2f2f"/><path d="M58 50a42 34 0 0 1 84 0Z" fill="#6e2222"/><rect x="96" y="12" width="8" height="12" fill="#c9a227"/><circle cx="100" cy="10" r="4" fill="#c9a227"/><rect x="42" y="54" width="8" height="18" fill="#f3e3c2"/><rect x="64" y="54" width="8" height="18" fill="#f3e3c2"/><rect x="128" y="54" width="8" height="18" fill="#f3e3c2"/><rect x="150" y="54" width="8" height="18" fill="#f3e3c2"/><text x="100" y="46" font-size="13" fill="#fff" text-anchor="middle" font-weight="bold">58</text></svg>`,
  guitar: `<svg viewBox="0 0 200 80"><rect width="200" height="80" fill="#f7e8c8"/><path d="M18 58q30-24 60-20 22 3 18 19-4 15-25 13-32-2-53-12" fill="#c98a3a" stroke="#7a4d12" stroke-width="2"/><circle cx="94" cy="50" r="11" fill="#7a4d12"/><circle cx="94" cy="50" r="5" fill="#f7e8c8"/><path d="M114 42l52-24" stroke="#7a4d12" stroke-width="6"/><path d="M148 72q14-8 26 0t26 0" stroke="#3a7ca8" stroke-width="3" fill="none"/><path d="M18 74q12-6 24 0t24 0" stroke="#3a7ca8" stroke-width="3" fill="none"/></svg>`,
  mountain: `<svg viewBox="0 0 200 80"><rect width="200" height="80" fill="#cfe0ea"/><path d="M0 74l48-46 30 30 26-24 36 22 60-18v36Z" fill="#5b6b7a"/><path d="M48 28l12 12-12 6-8-10Z" fill="#fff"/><path d="M104 34l10 10-10 5-7-8Z" fill="#fff"/><circle cx="170" cy="14" r="8" fill="#e8b93c"/><path d="M86 58l6-8 4 8-4 10Z" fill="#c0392b"/><circle cx="89" cy="48" r="4" fill="#222"/></svg>`,
  satellite: `<svg viewBox="0 0 200 80"><rect width="200" height="80" fill="#101c2e"/><rect x="86" y="32" width="28" height="16" fill="#c9a227"/><path d="M86 34l-28-14v20Z" fill="#3a6ea8"/><path d="M114 34l28-14v20Z" fill="#3a6ea8"/><path d="M100 48v16" stroke="#fff" stroke-width="3"/><circle cx="30" cy="14" r="2" fill="#fff"/><circle cx="170" cy="10" r="2" fill="#fff"/><circle cx="150" cy="68" r="2" fill="#fff"/></svg>`,
};

const leadCard = (s) => `<article class="lead">
  <div class="art">${SCENES[s.scene] ?? ''}</div>
  <h2>${esc(s.headline)}</h2>
  <p>${esc(s.label)}</p>
  ${meta(s)}
</article>`;

const sceneCard = (s) => `<article class="sc">
  <div class="art">${SCENES[s.scene] ?? ''}</div>
  <h3>${esc(s.headline)}</h3>
  <p>${esc(s.label)}</p>
  ${meta(s)}
</article>`;

const gridCard = (s) => `<article class="g">
  <h3>${esc(s.headline)}</h3>
  <p>${esc(s.label)}</p>
  ${meta(s)}
</article>`;

// ---------- schematic world map (rough equirectangular continent shapes) ----------
const MAP_W = 360;
const MAP_H = 150;
const continents = [
  { pts: '-168,64 -152,70 -132,71 -116,72 -102,73 -92,74 -82,73 -72,70 -62,62 -56,58 -61,50 -66,44 -71,41 -76,35 -81,26 -86,22 -91,21 -96,17 -101,16 -106,20 -111,24 -116,30 -121,34 -125,40 -125,48 -131,55 -141,60 -156,58 -166,60', fill: '#e8dcc0' },
  { pts: '-80,10 -76,5 -71,0 -63,-2 -56,-5 -49,-4 -41,-6 -36,-8 -39,-15 -41,-22 -47,-26 -51,-30 -58,-35 -63,-38 -67,-42 -69,-48 -71,-52 -74,-45 -74,-35 -76,-25 -79,-15 -81,-5', fill: '#e8dcc0' },
  { pts: '-10,36 -5,36 0,39 5,40 10,44 15,44 20,45 25,42 28,41 30,37 27,36 23,36 20,40 15,42 10,44 5,43 0,46 -3,48 -5,50 -8,53 -10,56 -5,58 0,58 5,60 10,59 15,57 18,56 21,55 24,58 26,62 28,66 25,70 20,70 15,68 10,64 5,61 0,58', fill: '#e8dcc0' },
  { pts: '-17,15 -15,20 -12,26 -8,31 -2,35 5,37 10,37 15,35 20,32 25,32 30,31 34,28 36,24 39,20 42,15 45,12 48,11 51,10 48,5 44,0 41,-5 40,-10 38,-15 35,-20 33,-26 31,-30 28,-33 24,-34 20,-35 17,-32 15,-28 13,-22 12,-16 10,-8 9,-2 9,4 5,5 0,5 -5,5 -10,6 -13,8 -16,11', fill: '#e8dcc0' },
  { pts: '30,66 35,68 42,68 50,69 58,70 66,71 74,72 82,73 90,74 98,75 106,76 114,74 122,73 130,72 138,71 146,70 154,69 162,68 170,66 178,65 175,62 168,60 162,58 158,52 155,48 150,45 145,42 142,38 138,35 133,33 130,30 127,28 124,25 121,22 118,20 114,20 110,18 108,12 105,9 102,7 100,10 98,14 96,18 94,20 91,22 88,21 85,19 82,16 80,12 78,8 76,10 74,16 72,20 70,22 68,24 66,25 63,25 60,26 57,27 54,28 52,29 50,30 48,30 45,32 42,34 40,36 37,36 35,38 33,42 31,46 30,52 30,60', fill: '#e8dcc0' },
  { pts: '113,-22 114,-28 115,-33 118,-35 124,-33 129,-32 132,-32 136,-35 139,-37 142,-38 146,-39 149,-37 151,-34 153,-30 153,-26 151,-23 149,-20 146,-19 144,-15 142,-11 140,-13 138,-15 136,-12 134,-12 131,-12 128,-14 125,-15 122,-17 119,-20 116,-21', fill: '#e8dcc0' },
];
const toXY = (lon, lat) => [((lon + 180) / 360) * MAP_W, ((90 - lat) / 180) * MAP_H];
const polys = continents
  .map((c) => `<polygon points="${c.pts}" fill="${c.fill}" stroke="#fff" stroke-width="0.6"/>`)
  .join('');
const pins = data.pins
  .map((p) => {
    const [x, y] = toXY(p.lon, p.lat);
    const lab = p.lab
      ? `<text x="${(x + 3).toFixed(1)}" y="${(y - 3).toFixed(1)}" font-size="7.5" font-weight="bold" fill="#111">${esc(p.n)}</text>`
      : '';
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#c0392b" stroke="#fff" stroke-width="0.8"/>${lab}`;
  })
  .join('');
const mapSvg = `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" class="mapsvg">
  <rect width="${MAP_W}" height="${MAP_H}" fill="#bcd6e8"/>
  ${polys}
  ${pins}
</svg>`;

const dateCheck = data.datecheck
  .map((d) => `<li><b>${esc(d.x)}</b> — ${esc(d.d)}</li>`)
  .join('');
const timeline = data.timeline
  .map((t) => `<span><b>${t.t}</b> ${esc(t.x)}</span>`)
  .join('<i>·</i>');

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#fff}
.page{width:1024px;height:1024px;background:#f7f2e7;color:#111;font-family:Georgia,'Times New Roman',serif;padding:9px 11px;display:flex;flex-direction:column;gap:6px;overflow:hidden}
.mast{text-align:center;border-bottom:3px double #111;padding-bottom:4px}
.mast .kick{font-family:Arial,Helvetica,sans-serif;font-size:9px;letter-spacing:3px;text-transform:uppercase;color:#555}
.mast h1{font-size:44px;line-height:1;letter-spacing:1px}
.mast .sub{font-family:Arial,Helvetica,sans-serif;font-size:11px;margin-top:3px}
.mast .sub b{color:#8c2f2f}
.leads{display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px}
.lead{border:1.5px solid #111;background:#fff;padding:6px 7px 5px}
.lead .art svg,.sc .art svg{display:block;width:100%;height:78px}
.lead h2{font-size:17px;line-height:1.08;margin:5px 0 3px}
.lead p{font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.28;color:#222}
.scenes{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
.sc{border:1px solid #333;background:#fff;padding:5px 6px 4px}
.sc .art svg{height:58px}
.sc h3{font-size:11px;line-height:1.12;margin:4px 0 2px}
.sc p{font-family:Arial,Helvetica,sans-serif;font-size:9.2px;line-height:1.25;color:#222}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:5px 10px}
.g{border-top:1px solid #999;padding:3px 0 0}
.g h3{font-size:11px;line-height:1.1}
.g p{font-family:Arial,Helvetica,sans-serif;font-size:9.2px;line-height:1.22;color:#222}
.meta{font-family:Arial,Helvetica,sans-serif;font-size:7.8px;color:#555;margin-top:2px;white-space:nowrap}
.chip{font-size:7px;font-weight:bold;padding:0 3px;border-radius:2px;color:#fff}
.c-official{background:#1e7d32}.c-confirmed{background:#1565c0}.c-reported{background:#b26a00}.c-claim{background:#fff;color:#c0392b;border:1px solid #c0392b}
.tline{border-top:1.5px solid #111;border-bottom:1.5px solid #111;padding:4px 2px;font-family:Arial,Helvetica,sans-serif;font-size:8.4px;white-space:nowrap;overflow:hidden}
.tline b{color:#8c2f2f}.tline i{color:#999;margin:0 2px;font-style:normal}
.bottom{display:grid;grid-template-columns:1.3fr 1fr;gap:7px;flex:1;min-height:0}
.dc{border:1.5px solid #111;background:#fff;padding:5px 8px}
.dc h4{font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:1px;border-bottom:1px solid #111;padding-bottom:3px}
.dc ul{list-style:none;columns:2;column-gap:12px;margin-top:3px}
.dc li{font-family:Arial,Helvetica,sans-serif;font-size:8.6px;line-height:1.3;margin-bottom:1px}
.dc li b{font-weight:bold}
.dc .note{font-family:Arial,Helvetica,sans-serif;font-size:8px;color:#555;margin-top:4px;border-top:1px solid #ccc;padding-top:3px;line-height:1.3}
.mapbox{border:1.5px solid #111;background:#fff;padding:5px 7px}
.mapbox h4{font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:1px}
.mapbox h4 span{float:right;font-weight:normal;font-size:7.5px;color:#555}
.mapsvg{width:100%;height:118px;display:block}
.foot{font-family:Arial,Helvetica,sans-serif;font-size:8px;color:#444;text-align:center;border-top:1px solid #999;padding-top:3px}
</style></head><body><div class="page">
<div class="mast">
<div class="kick">The Sunday Globe · One day · One page · All times UTC unless noted</div>
<h1>Sunday 29 November 2026</h1>
<div class="sub"><b>${stories.length} stories · ${regions.length} regions · ${fields.length} fields</b> &nbsp;—&nbsp; every story first reported on 29 November 2026, in any time zone, verified against two sources</div>
</div>
<div class="leads">${leads.map(leadCard).join('')}</div>
<div class="scenes">${scenes.map(sceneCard).join('')}</div>
<div class="grid">${grid.map(gridCard).join('')}</div>
<div class="tline"><b>UTC TIMELINE</b> &nbsp;${timeline}</div>
<div class="bottom">
<div class="dc"><h4>DATE CHECK — BIG STORIES THAT ARE NOT TODAY'S NEWS</h4>
<ul>${dateCheck}</ul>
<div class="note">Taiwan + Victoria votes were held Sat 28 Nov — only Sunday's final counts are today's news. Myanmar strikes began 27 Nov, El Niño floods Sat 28 Nov — only Sunday's toll updates (70+, 34) count. Kamchatka struck 01:15 Sun local; Jharkhand crash 02:00 Sun IST; Mike Love died Sat night, first reported Sun. Pakistan troops sent Sat, announced Sun; Netanyahu's offer was Sat — only Sunday's Kirya talks count.</div>
</div>
<div class="mapbox"><h4>WORLD PIN MAP <span>SCHEMATIC — NOT TO SCALE</span></h4>${mapSvg}</div>
</div>
<div class="foot">Sourcing per story: OFFICIAL = primary source · CONFIRMED = two independent sources agree · REPORTED = wire/agency report · CLAIM = one side's claim, unverified. Research notes with two sources per story: research-notes.md</div>
</div><script>window.__shotReady = true;</script></body></html>`;

writeFileSync(new URL('./page.html', import.meta.url), html);
console.log(`page.html written: ${html.length} bytes, ${stories.length} stories, ${regions.length} regions, ${fields.length} fields`);
