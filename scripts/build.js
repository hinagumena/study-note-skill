const fs = require('fs');
const path = require('path');
const katex = require('katex');
const { chromium } = require('playwright');

// 사용법: node scripts/build.js <노트 폴더> [portrait|landscape ...]
// 노트 폴더에는 content.html(필수), map.json(선택: 구조도)이 있어야 한다. MAP=0 이면 구조도 생략.
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..', 'examples', 'ch1-linear-regression'));
const NM = 'file://' + path.join(__dirname, '..', 'node_modules');
const outDir = path.join(dir, 'output');
fs.mkdirSync(outDir, { recursive: true });
const raw = fs.readFileSync(path.join(dir, 'content.html'), 'utf8');

const render = (tex, display) =>
  katex.renderToString(tex, { displayMode: display, throwOnError: true, output: 'html' });
const tex = (s) => s.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => render(t, true)).replace(/\$([^$]+?)\$/g, (_, t) => render(t, false));
const body = tex(raw.replace(/<span class="pass">[^<]*<\/span>/g, ''));

// 구조도(옵션): map.json 이 있고 MAP=0 이 아니면 첫 페이지에 곡선 마인드맵
const mapFile = path.join(dir, 'map.json');
const useMap = process.env.MAP !== '0' && fs.existsSync(mapFile);
const tree = useMap ? JSON.parse(fs.readFileSync(mapFile, 'utf8')) : null;
const texTree = (n) => ({ t: tex(n.t), c: (n.c || []).map(texTree) });

const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
const flow = meta.flow || '';

const css = (o) => {
  const land = o === 'landscape';
  return `
@font-face{font-family:P;src:url(${NM}/pretendard/dist/public/static/Pretendard-Regular.otf);font-weight:400}
@font-face{font-family:P;src:url(${NM}/pretendard/dist/public/static/Pretendard-SemiBold.otf);font-weight:600}
@page{size:A4 ${o};margin:12mm}
html{background:#fff;-webkit-print-color-adjust:exact}
body{margin:0;font-family:P,'Noto Sans CJK KR',sans-serif;font-size:7pt;line-height:${land ? '1.85' : '1.95'};color:#111}
.body>.key:last-child{break-before:avoid}
.katex{font-size:1.02em}
.doc{border-bottom:1px solid #111;padding-bottom:2mm;margin-bottom:5mm}
.doc h1{font-size:15pt;font-weight:600;margin:0}
.doc .meta{font-size:6.5pt;color:#666}
section{margin-bottom:6mm}
section>.body{padding:0 1mm}
.bar{display:flex;justify-content:space-between;align-items:center;background:#e9e9e9;padding:1mm 3mm;font-size:9.5pt;font-weight:600;margin:0 0 2.5mm;break-after:avoid}
.pass{font-size:8pt;letter-spacing:2mm;color:#888;font-weight:400}
.h3{font-weight:600;margin:4mm 0 1.5mm;break-after:avoid}
.row{display:grid;grid-template-columns:13mm 1fr;gap:3mm;padding:1.2mm 0}
.lab{font-weight:600;color:#555}
.eq{display:grid;grid-template-columns:1fr;gap:0;padding:1.6mm 0;break-inside:avoid;align-items:center}
.eq>div:first-child{white-space:nowrap}
.eq .why{font-size:6pt;color:#666;line-height:1.5;padding-left:6mm}
.eq .why:empty{display:none}
.eq .why:not(:empty)::before{content:'↳ '}
.cols{${land ? 'column-count:2;column-gap:10mm;column-rule:0.5px solid #cfcfcf;column-fill:auto' : ''}}
.cols section{break-inside:auto}
.key{border-left:2px solid #111;padding:1mm 3mm;margin:4mm 0;font-weight:600;break-inside:avoid}
.sub{font-size:6.5pt;color:#555;margin:2mm 0}
.pf{padding:0 0 0 4mm;margin:2mm 0 4mm}
.cf{margin-top:4mm}
ol{margin:1mm 0;padding-left:7mm}
@counter-style circ{system:fixed;symbols:'①' '②' '③' '④' '⑤' '⑥' '⑦' '⑧' '⑨' '⑩';suffix:''}
ol.circ{list-style:none;counter-reset:c;padding-left:0}
ol.circ>li{counter-increment:c;padding-left:4.5mm;position:relative}
ol.circ>li::before{content:counter(c,circ);position:absolute;left:0;top:0;font-size:1.1em}
ol.roman{list-style:lower-roman}
ul.dash{list-style:none;margin:0.5mm 0 0;padding-left:3.5mm}
ul.dash li{position:relative}
ul.dash li::before{content:'-';position:absolute;left:-3mm;color:#555}
.row ul.dash{margin:0}
ul.dash.sub{margin-top:-1.5mm}
.mmpage{break-after:page}
#mm{position:relative;width:${land ? 273 : 186}mm;height:${land ? 145 : 212}mm}
#mm svg{position:absolute;left:0;top:0;overflow:visible}
#mm .lbl{position:absolute;white-space:nowrap;line-height:1.3}
#mm .d0{border:1.2px solid #111;border-radius:3mm;padding:2mm 4mm;font-size:10pt;font-weight:600;background:#fff}
#mm .d1{font-size:8.5pt;font-weight:600;padding:0 0.8mm}
#mm .d2{font-size:7pt;padding:0 0.8mm}
#mm .d3{font-size:6.5pt;color:#444;padding:0 0.8mm}
.flow{border-left:2px solid #111;padding:1mm 3mm;font-weight:600;margin-top:4mm}
`;
};

// 브라우저 안에서 글자 폭을 재고 곡선 마인드맵을 그리는 스크립트
const mmScript = (o) => `
(async () => {
  await document.fonts.ready;
  const land = ${o === 'landscape'};
  const MM = 96 / 25.4, box = document.getElementById('mm');
  const W = box.clientWidth, H = box.clientHeight, GAP = 8 * MM, S = (land ? 6.2 : 7.4) * MM;
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', W); svg.setAttribute('height', H); box.appendChild(svg);
  const mk = (n, d) => { const e = document.createElement('div'); e.className = 'lbl d' + d; e.innerHTML = n.t; box.appendChild(e);
    n.el = e; n.w = e.offsetWidth; n.h = e.offsetHeight; n.d = d; (n.c || []).forEach(c => mk(c, d + 1)); };
  mk(TREE, 0);
  const leaves = (n) => n.c && n.c.length ? n.c.reduce((a, c) => a + leaves(c), 0) : 1;
  const br = TREE.c, tot = leaves(TREE);
  let right = br, left = [];
  if (land) { let acc = 0; right = []; for (const b of br) { (acc < tot / 2 ? right : left).push(b); acc += leaves(b); } }
  const cy = H / 2, rx = land ? W / 2 - TREE.w / 2 : 0;
  const root = TREE; root.x = rx; root.y = cy;
  const placeY = (n, y0) => { const L = leaves(n); n.y = y0 + L * S / 2;
    let y = y0; (n.c || []).forEach(c => { placeY(c, y); y += leaves(c) * S; }); };
  const placeX = (n, x, dir) => { n.dir = dir; n.x0 = dir > 0 ? x : x - n.w; n.x1 = dir > 0 ? x + n.w : x;
    (n.c || []).forEach(c => placeX(c, (dir > 0 ? n.x1 : n.x0) + dir * GAP, dir)); };
  const side = (arr, dir) => { const L = arr.reduce((a, b) => a + leaves(b), 0); let y = cy - L * S / 2;
    arr.forEach(b => { placeY(b, y); y += leaves(b) * S;
      placeX(b, dir > 0 ? rx + TREE.w + GAP * 1.4 : rx - GAP * 1.4, dir); }); };
  side(right, 1); side(left, -1);
  const stroke = ['#111', '#111', '#666', '#999'], sw = [0, 1.6, 0.9, 0.7];
  const path = (x1, y1, x2, y2, d) => { const p = document.createElementNS(NS, 'path'), m = (x1 + x2) / 2;
    p.setAttribute('d', 'M' + x1 + ',' + y1 + ' C' + m + ',' + y1 + ' ' + m + ',' + y2 + ' ' + x2 + ',' + y2);
    p.setAttribute('fill', 'none'); p.setAttribute('stroke', stroke[d]); p.setAttribute('stroke-width', sw[d]);
    p.setAttribute('stroke-linecap', 'round'); svg.appendChild(p); };
  const line = (x1, x2, y, d) => path(x1, y, x2, y, d);
  TREE.el.style.left = rx + 'px'; TREE.el.style.top = (cy - TREE.h / 2) + 'px';
  const draw = (n, px, py) => { const d = Math.min(n.d, 3);
    const sx = n.dir > 0 ? n.x0 : n.x1; path(px, py, sx, n.y, d); line(n.x0, n.x1, n.y, d);
    n.el.style.left = n.x0 + 'px'; n.el.style.top = (n.y - n.h - 0.4 * MM) + 'px';
    (n.c || []).forEach(c => draw(c, n.dir > 0 ? n.x1 : n.x0, n.y)); };
  right.forEach(b => draw(b, rx + TREE.w, cy)); left.forEach(b => draw(b, rx, cy));
  const all = []; const walk = n => { all.push(n); (n.c || []).forEach(walk); }; br.forEach(walk);
  const minX = Math.min(rx, ...all.map(n => n.x0)), maxX = Math.max(rx + TREE.w, ...all.map(n => n.x1));
  if (minX < 0 || maxX > W) { const k = Math.min(1, W / (maxX - minX)); box.style.transformOrigin = '0 50%';
    box.style.transform = 'translateX(' + (-minX * k) + 'px) scale(' + k + ')'; }
  window.__mmDone = true;
})();`;

(async () => {
  const browser = await chromium.launch();
  for (const o of process.argv.slice(3).length ? process.argv.slice(3) : ['portrait', 'landscape']) {
    const mapBlock = useMap
      ? `<div class="mmpage"><div id="mm"></div>${flow ? '<div class="flow">흐름 : ' + flow + '</div>' : ''}</div><script>const TREE=${JSON.stringify(texTree(tree))};${mmScript(o)}</script>`
      : '';
    const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>${meta.title}</title>
<link rel="stylesheet" href="${NM}/katex/dist/katex.min.css"><style>${css(o)}</style></head><body>
<header class="doc"><h1>${meta.title}</h1><div class="meta">${meta.subject} · ${meta.range}</div></header>${mapBlock}<div class="cols">${body}</div></body></html>`;
    const f = path.join(outDir, `note_${o}.html`);
    fs.writeFileSync(f, html);
    const page = await browser.newPage();
    await page.goto('file://' + f);
    await page.evaluate(() => document.fonts.ready);
    if (useMap) await page.waitForFunction(() => window.__mmDone === true);
    const name = `${meta.file}_공부노트_${o === 'portrait' ? '세로' : '가로'}${useMap ? '_구조도' : ''}.pdf`;
    await page.pdf({ path: path.join(outDir, name), preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
    console.log('wrote', name);
  }
  await browser.close();
})();
