/* js/paris_scene.js */
(function () {
'use strict';
const C = window.CAMPUS, T = window.THREE;
const pi = Math.PI;
function batch(parent, palette) {
const buckets = new Map(), cache = palette.cache;
function kit(base) {
function pose(x, y, z, ry, rx, rz) {
const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ'));
return m.setPosition(x, y, z).premultiply(base);
}
function custom(g, x, y, z, w, h, d, color, ry = 0, rx = 0, rz = 0) {
const mat = color.isMaterial ? color : palette.plain;
const key = g.id + ':' + mat.id;
if (!buckets.has(key)) buckets.set(key, {g, mat, entries: []});
const m = pose(x, y, z, ry, rx, rz).scale(new T.Vector3(w, h, d));
buckets.get(key).entries.push([m, color]);
}
return {cache, custom,
child(x, y, z, ry = 0) { return kit(pose(x, y, z, ry, 0, 0)); },
box(x, y, z, w, h, d, c, ...angles) { custom(palette.box, x, y, z, w, h, d, c, ...angles); },
ball(x, y, z, w, h, d, c) { custom(palette.sphere, x, y, z, w, h, d, c); },
cyl(x, y, z, a, b, h, c, n = 12, ...angles) {
const r = Math.max(a, b), key = n + ':' + (a / r).toFixed(3) + ':' + (b / r).toFixed(3);
if (!palette.cyls[key]) palette.cyls[key] = new T.CylinderGeometry(a / r, b / r, 1, n);
custom(palette.cyls[key], x, y, z, r, h, r, c, ...angles);
}
};
}
const k = kit(new T.Matrix4());
k.flush = function () {
buckets.forEach(({g, mat, entries}) => {
const mesh = new T.InstancedMesh(g, mat, entries.length);
entries.forEach(([m, col], i) => {
mesh.setMatrixAt(i, m);
if (mat === palette.plain) mesh.setColorAt(i, new T.Color(col));
});
mesh.castShadow = !mat.transparent && !mat.isMeshBasicMaterial;
mesh.receiveShadow = true;
parent.add(mesh);
});
buckets.clear();
};
return k;
}
function texture(n, draw) {
const canvas = document.createElement('canvas');
canvas.width = canvas.height = n;
draw(canvas.getContext('2d'), n);
const map = new T.CanvasTexture(canvas);
map.colorSpace = T.SRGBColorSpace;
map.anisotropy = 4;
return map;
}
function plaza(k, plan, rand, mobile) {
const map = texture(mobile ? 1024 : 2048, (p, n) => {
p.scale(n / 88, n / 88); p.translate(44, 44);
p.fillStyle = '#baa98e'; p.fillRect(-44, -44, 88, 88);
const paving = ['#dbcbb3', '#d5c6af', '#e3d4bc', '#d9cdbb', '#ebddc6'];
for (let j = 0; j < 176; j++) {
for (let i = 0; i < 89; i++) {
p.fillStyle = paving[Math.floor(rand() * paving.length)];
p.fillRect(-44 + i - (j % 2) * .5, -44 + j * .5, .975, .479);
}
}
function path(coords) {
p.beginPath(); p.moveTo(...coords[0]); coords.slice(1).forEach(pt => p.lineTo(...pt));
for (const [w, color] of [[4.85, '#a7937e'], [4.54, '#f5e7cc'], [4, '#978c7f']]) {
p.lineWidth = w; p.strokeStyle = color; p.stroke();
}
p.lineWidth = .07; p.strokeStyle = '#e0d4be'; p.setLineDash([.68, .92]); p.stroke(); p.setLineDash([]);
}
path([[-27.5, 37], [-27.5, -8.8], [3, -8.8]]);
path([[-25, -24], [-9, -24], [-9, -40]]);
path([[3, 13.7], [28, 13.7]]);
for (const r of [11, 10.7, 6.3, 5.8, 4.3]) {
p.beginPath(); p.arc(8, 8, r, 0, 2 * pi); p.lineWidth = .19;
p.strokeStyle = r === 5.8 ? '#ffefd5' : '#aa9175'; p.stroke();
}
for (const s of plan.sites) {
for (let i = 1; i <= 12; i++) {
const v = i / 7;
p.fillStyle = 'rgba(78,47,30,.043)';
p.fillRect(s.x - s.hw - v, s.z - s.hd - v, 2 * (s.hw + v), 2 * (s.hd + v));
}
}
for (const [x, z] of plan.trees) {
p.fillStyle = '#806444'; p.fillRect(x - .55, z - .55, 1.1, 1.1);
p.fillStyle = '#74794b'; p.fillRect(x - .44, z - .44, .88, .88);
}
p.clearRect(6.4, -41, 11.2, 32);
});
const floor = new T.MeshLambertMaterial({map, alphaTest: .5});
k.custom(new T.PlaneGeometry(88, 88), 0, 0, 0, 1, 1, 1, floor, 0, -pi / 2);
k.box(0, -2.08, 0, 88.45, .76, 88.45, '#c8b69a');
k.box(0, -2.46, 0, 88.2, .1, 88.2, '#9d8359');
k.box(0, -2.75, 0, 88.8, .5, 88.8, '#eee1c6');
for (let i = 0; i < 4; i++) {
const edge = k.child(0, 0, 0, i * pi / 2);
edge.box(0, -.87, 43.93, 88, 1.72, .18, '#dccbac');
edge.box(0, -.16, 44, 88.1, .29, .16, '#f2e5cb');
for (let x = -42; x < 42; x += 4) {
edge.box(x, -.97, 44.035, .04, 1.43, .026, '#bba27d');
}
}
for (const x of [6.4,17.6]) {
k.box(x, -.86, -25, .25, 1.74, 32, '#b9a185');
for (const z of [-32.7, -14.3]) {
const length = z < -22 ? 16.5 : 10.6;
k.box(x, .12, z, .57, .26, length, '#ede0c9');
k.box(x, .85, z, .09, .08, length, '#414039');
for (let i = 0; i < length; i += 1.25) k.box(x, .48, z - length / 2 + i, .065, .84, .065, '#414039');
}
}
for (const z of [-41,-9]) k.box(12, -.78, z, 11.4, 1.75, .29, '#d3bfa2');
const waterMap = texture(256, (p, n) => {
const g = p.createLinearGradient(0, 0, n, 0);
['#326c67','#529995','#6cb8be','#55918f','#2b6764'].forEach((color, i) => g.addColorStop(i / 4, color));
p.fillStyle = g; p.fillRect(0, 0, n, n);
for (let i = 0; i < 950; i++) {
p.fillStyle = i % 3 ? '#daffff35' : '#154c5c35'; p.fillRect(rand() * n, rand() * n, rand() * 16, rand() * 2);
}
});
waterMap.wrapT = T.RepeatWrapping; waterMap.repeat.y = 4;
const water = new T.MeshPhongMaterial({map: waterMap, specular: '#97ced5', shininess: 26});
k.custom(new T.PlaneGeometry(11.25, 32.1), 12, -1.3, -25, 1, 1, 1, water, 0, -pi / 2);
return waterMap;
}
function decorate(k, plan, rand, mobile, light) {
const leaves = new T.IcosahedronGeometry(1, 0);
const canopy = new T.IcosahedronGeometry(1, 1);
const shades = ['#56722d','#7e9135','#657e35','#4a682a','#829543'];
const metal = '#293e39';
plan.trees.forEach(([x,z], i) => {
const r = 1.05 + rand() * .48, h = 2.6 + rand() * .9;
k.cyl(x, h / 2, z, .11, .17, h, '#60442d', 7);
k.custom(canopy, x, h + .14, z, r, 1.1 * r, r, shades[i % 5], i);
for (let n = 0; n < (mobile ? 3 : 7); n++) {
const a = i + n * 2.4;
const size = r * (.37 + rand() * .24);
k.custom(leaves, x + Math.sin(a) * r * .68, h + rand() * r, z + Math.cos(a) * r * .68,
size, size * 1.17, size, shades[(i + n + 1) % 5], a);
}
if (i % 3 === 0) {
const xx = x + 1.12;
k.cyl(xx, 1.25, z, .05, .07, 2.5, metal, 6);
k.box(xx, 2.68, z, .36, .45, .36, light);
k.cyl(xx, 3, z, .04, .37, .27, metal, 4, pi / 4);
}
});
for (const s of plan.sites) {
const b = k.child(s.x, 0, s.z, s.angle);
if (s.kind === 'tower') C.parisLandmarks.tower(b);
else C.drawParisBuilding(b, s);
if (!s.id) continue;
b.box(0, .035, s.d / 2 + .54, 2.25, .07, 1.05, '#8d3929');
b.box(0, .074, s.d / 2 + .96, 2.18, .01, .07, '#edbc65');
if (s.kind !== 'cafe') continue;
for (const x of [-3.55, 3.55]) {
const table = b.child(x, 0, s.d / 2 + 1.47);
table.cyl(0, .66, 0, .64, .64, .11, '#f4dcb2', 10);
table.cyl(0, .35, 0, .08, .08, .7, metal, 6);
for (const sign of [-1,1]) {
table.box(sign * .87, .27, 0, .4, .52, .49, '#925034');
table.box(sign * 1.06, .72, 0, .08, .46, .49, '#905536');
}
}
}
C.parisLandmarks.fountain(k.child(8, 0, 8));
C.parisLandmarks.bridge(k.child(12, 0, -22));
C.parisLandmarks.gate(k.child(40.15, 0, 40.15, pi / 4));
for (let i = 0; i < 2; i++) {
const fence = k.child(0, 0, 0, i * pi / 2);
const sign = i ? -1 : 1;
for (let j = 0; j < 32; j++) fence.box((20 + j * .53) * sign, .65, 43.7, .07, 1.3, .07, metal);
fence.box(28.4 * sign, 1.17, 43.7, 17, .09, .09, metal);
}
const clothes = ['#a44030','#345656','#d09a46','#626780','#e2c7a0'];
for (let i = 0; i < 93; i++) {
const x = rand() * 80 - 40, z = rand() * 80 - 40;
if (!plan.clear(x,z) || plan.near({x,z}, 2.2)) continue;
const p = k.child(x, 0, z, rand() * pi * 2);
for (const side of [-1,1]) p.box(.13 * side, .31, .065 * side, .14, .62, .16, '#3f403f');
p.cyl(0, .91, 0, .19, .24, .77, clothes[i % 5], 6);
p.custom(leaves, 0, 1.47, 0, .203, .23, .21, i % 3 ? '#bc865b' : '#78503b');
p.custom(leaves, 0, 1.58, -.04, .214, .17, .21, '#49332a');
}
}
function vehicles(scene, palette) {
return [0,1].map(i => {
const car = new T.Group(), b = batch(car, palette);
const l = i ? 3.6 : 5.4, body = i ? '#8e3226' : '#e5af3e';
b.box(0, .66, 0, l, .84, 1.72, body);
b.box(0, 1.36, 0, l - (i ? 1.4 : .2), i ? .68 : .84, 1.58, '#364f5b');
b.box(0, i ? 1.7 : 1.8, 0, l - (i ? 1.38 : .05), .15, 1.71, '#f5e7cf');
for (const s of [-1,1]) {
for (const end of [-1,1]) b.cyl(end * l * .33,.35,s * .84,.35,.35,.21,'#2f3131',10,0,pi/2);
for (let x = -l/2 + .22; x < l/2; x += 1) b.box(x,1.38,s * .805,.09,.78,.06,body);
b.box(l/2, .68, s * .6,.05,.22,.32,'#fff3bb');
}
b.flush(); scene.add(car);
car.traverse(function (o) { o.castShadow = false; });
return {car, t: i ? 2.7 : .88};
});
}
C.makeParisScene = function (scene, mobile) {
const plan = C.parisPlan;
const palette = {box: new T.BoxGeometry(), sphere: new T.SphereGeometry(1,10,7),
plain: new T.MeshLambertMaterial(), cyls: {}, cache: {}};
let seed = 91;
function rand() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
const kit = batch(scene, palette);
const lamps = new T.MeshBasicMaterial({color:'#ffebbd'});
const water = plaza(kit, plan, rand, mobile);
decorate(kit, plan, rand, mobile, lamps);
kit.flush();
const cars = vehicles(scene, palette);
const sun = new T.DirectionalLight('#fff2d9', 2.15);
const sky = new T.HemisphereLight('#fff9ef','#dec9ba',1.66);
scene.add(sun, sky, sun.target);
sun.castShadow = true;
const shadow = sun.shadow;
shadow.mapSize.setScalar(mobile ? 1024 : 2048);
Object.assign(shadow.camera, {left:-65,right:65,top:65,bottom:-65,near:1,far:300});
shadow.camera.updateProjectionMatrix(); shadow.bias = -.00022; shadow.normalBias = .055;
const ground = new T.Mesh(new T.PlaneGeometry(1400,1400), new T.MeshLambertMaterial({color:'#faf5e9'}));
ground.rotation.x = -pi / 2; ground.position.y = -3.04; ground.receiveShadow = true; scene.add(ground);
function timeOfDay(index) {
const [x,y,z,color,power,skyColor,ambient,night] = [
[-51,86,70,'#fff1d6',2.18,'#fffbf3',1.62,0],
[72,41,26,'#ffb976',2.44,'#ffdfca',1.32,.38],
[20,88,-57,'#a1bbe4',1.05,'#859dca',.73,1]
][index];
sun.position.set(x,y,z); sun.color.set(color); sun.intensity = power;
sky.intensity = ambient; sky.color.set(skyColor); sky.groundColor.set(index === 2 ? '#324265' : '#dcc7ad');
lamps.color.set(index ? '#ffd064' : '#f3e2b0');
palette.cache.facades.setNight(night);
}
function animate(dt, player) {
water.offset.y = (water.offset.y + dt * .025) % 1;
cars.forEach((item, i) => {
const g = item.car, half = i ? 15.5 : 9.3;
if (!player || Math.hypot(player.x - g.position.x, player.z - g.position.z) > 3.7) item.t += dt * .33;
const t = item.t, u = half * Math.sin(t);
g.position.set(i ? -27.5 : 15.5 + u, 0, i ? 13 + u : 13.7);
g.rotation.y = (i ? -pi / 2 : 0) + Math.atan2(.06, Math.cos(t));
});
}
timeOfDay(0); animate(0);
return {timeOfDay, animate, dispose: function () { shadow.dispose(); }};
};
})();
