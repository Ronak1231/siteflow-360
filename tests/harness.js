// Loads app/js/*.js in index.html order into a jsdom window with stubbed browser-only libraries (three, gsap, jsPDF…).
const { JSDOM } = require('jsdom'); const fs = require('fs'); const path = require('path');
const APP = path.join(__dirname, '..', 'app');
function load(options = {}) {
  const html = fs.readFileSync(path.join(APP, 'index.html'), 'utf8');
  const order = [...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map(m => m[1]);
  const clean = html.replace(/<script src="[^"]+"><\/script>/g, '').replace(/<link[^>]*>/g, '');
  const errs = []; const dom = new JSDOM(clean, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://app.test/' }); const w = dom.window;
  if (options.apiUrl) w.SF_API_URL = options.apiUrl;
  if (options.fetch) w.fetch = options.fetch;
  w.addEventListener('error', e => errs.push('ERROR ' + e.message)); w.addEventListener('unhandledrejection', e => errs.push('REJECTION ' + e.reason));
  const noop = () => {};
  const P = () => new Proxy({ position: { set: noop, copy: noop }, rotation: {}, scale: { set: noop }, material: { emissive: { setHex: noop } }, shadow: { camera: {} }, add: noop, remove: noop, children: [], set: noop, intersectObjects: () => [], setFromCamera: noop, lookAt: noop, updateProjectionMatrix: noop, geometry: {} }, { get: (t, k) => k in t ? t[k] : (typeof k == 'string' ? noop : undefined) });
  w.THREE = new Proxy({}, { get: () => function () { return P(); } });
  w.THREE.WebGLRenderer = function () { return { setPixelRatio: noop, shadowMap: {}, setSize: noop, render: noop }; };
  w.THREE.Group = function () { return { children: [], add(...a) { this.children.push(...a); }, remove(c) { this.children.splice(this.children.indexOf(c), 1); } }; };
  w.THREE.Vector3 = function () { return { x: 0, y: 0, z: 0, set() {} }; };
  w.gsap = { to: noop, fromTo: noop, from: noop }; w.Motion = { animate: () => ({ finished: Promise.resolve() }) }; w.Lenis = function () {};
  w.jspdf = { jsPDF: function () { return { setFontSize: noop, setFont: noop, splitTextToSize: t => [t], text: noop, addPage: noop, addImage: noop, save: noop }; } };
  w.requestAnimationFrame = noop; w.ResizeObserver = function () { this.observe = noop; }; w.alert = m => errs.push('ALERT ' + m); w.confirm = () => true;
  w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: () => noop }); w.matchMedia = () => ({ matches: false }); w.open = noop;
  w.eval(order.map(f => fs.readFileSync(path.join(APP, f), 'utf8')).join('\n') + ';window.__g=x=>eval(x);');
  const $ = s => w.document.querySelector(s), g = x => w.__g(x);
  const click = (d, v) => { const e = w.document.querySelector(`[data-do="${d}"]${v != null ? `[data-v="${v}"]` : ''}`); if (!e) return false; e.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); return true; };
  const val = (id, x) => { const e = $('#' + id); if (!e) throw new Error('field #' + id + ' not found'); e.value = x; };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  return { w, $, g, click, val, sleep, errs };
}
let pass = 0, fail = 0;
function check(name, cond) { if (cond) { pass++; console.log('  ok   ' + name); } else { fail++; console.log('  FAIL ' + name); } }
module.exports = { load, check, done: () => { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); } };
