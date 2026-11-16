// Unit tests for polygon geometry, area scaling and legacy-data migration (loads 00-core + 20-model only).
const fs = require('fs'); const path = require('path'); const { check, done } = require('./harness');
const src = ['00-core', '20-model'].map(f => fs.readFileSync(path.join(__dirname, '..', 'app', 'js', f + '.js'), 'utf8')).join('\n');
const st = { getItem: () => null, setItem() {}, removeItem() {} };
const out = new Function('window', src + `
const a={area:900,rooms:[]},L={id:'a',t:'Living Room',n:'L',at:'',pts:rectPts(0,0,6,5)};notch(L,'tl',2);a.rooms=[L];
const r={areaL:polyArea(L.pts),pts:L.pts.length,notchFree:!ovl(a,{id:'b',pts:rectPts(0,0,2,2)}),bodyOverlap:ovl(a,{id:'c',pts:rectPts(1,1,3,3)}),tri:polyArea([[0,0],[4,0],[0,4]])};
a.rooms=[L,{id:'d',t:'Bedroom',n:'D',at:'',pts:rectPts(8,0,4,4)}];r.total=areas(a).total;L.ao=100;const b=areas(a);r.manual=b.m.a;r.rest=b.m.d;r.mig=geo([{id:'x',x:1,y:2,w:3,h:4}])[0].pts.length;return r`)({ localStorage: st, sessionStorage: st });
console.log('Geometry');
check('L-shape area = 30 - 4 notch cells', out.areaL === 26 && out.pts === 6);
check('notch space is free, body overlaps are detected', out.notchFree && out.bodyOverlap);
check('slanted (triangle) area', out.tri === 8);
check('room sqft add up to apartment size', out.total === 900);
check('manual override wins and rest is rescaled', out.manual === 100 && out.rest === 800);
check('legacy x/y/w/h rooms migrate to polygons', out.mig === 4);
done();
