/* js/paris_landmarks.js */
(function () {
'use strict';
const campus = window.CAMPUS = window.CAMPUS || {};
const PI = Math.PI, TAU = 2 * PI;
const ivory = '#f1dfbf', limestone = '#d9c3a2', sand = '#c2a887', ochre = '#ae8866';
const iron = '#354040', brass = '#b78a42', gold = '#e1b45b';
const copper = '#539487', seam = '#39746b', glass = '#392e2c';
function paint(T, width, height, draw) {
const canvas = document.createElement('canvas');
canvas.width = width;
canvas.height = height;
draw(canvas.getContext('2d'));
const map = new T.CanvasTexture(canvas);
map.colorSpace = T.SRGBColorSpace;
return map;
}
function brickwork(ctx) {
ctx.fillStyle = '#d5a48b';
ctx.fillRect(0, 0, 256, 512);
const clay = ['#bd6850', '#b95e48', '#c57558', '#b96149', '#b05845', '#c56950'];
for (let j = 0; j < 64; j++) {
for (let i = 0; i <= 16; i++) {
const tone = Math.sin(13 * i + 71 * j) * 715.3;
ctx.fillStyle = clay[Math.floor((tone - Math.floor(tone)) * clay.length)];
ctx.fillRect(16 * i - (j % 2) * 8, 8 * j, 15.45, 7.36);
}
}
const shade = ctx.createLinearGradient(0, 0, 0, 512);
shade.addColorStop(0, 'rgba(60,28,14,.38)');
shade.addColorStop(.075, 'rgba(60,28,14,0)');
shade.addColorStop(.94, 'rgba(60,28,14,0)');
shade.addColorStop(1, 'rgba(60,28,14,.15)');
ctx.fillStyle = shade;
ctx.fillRect(0, 0, 256, 512);
}
function dial(ctx) {
ctx.translate(192, 192);
function disc(r, color) {
ctx.beginPath();
ctx.arc(0, 0, r, 0, TAU);
ctx.fillStyle = color;
ctx.fill();
}
const bezel = ctx.createLinearGradient(-100, -160, 100, 160);
['#f8dc9d', '#b7833b', '#e9bf70', '#88562a'].forEach((c, i) => bezel.addColorStop(i / 3, c));
const enamel = ctx.createRadialGradient(-30, 0, 32, 0, 0, 166);
enamel.addColorStop(0, '#fff7df');
enamel.addColorStop(.88, '#f6e7c4');
enamel.addColorStop(1, '#d4b98b');
disc(193, '#6a452b');
disc(189, bezel);
disc(174, '#523f34');
disc(169, enamel);
disc(103, '#b69662');
disc(100, enamel);
const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
ctx.font = 'bold 37px Georgia, serif';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillStyle = '#302b29';
for (let i = 0; i < 60; i++) {
const major = i % 5 === 0;
ctx.fillRect(major ? -3 : -1, -164, major ? 6 : 2, major ? 14 : 8);
if (major) ctx.fillText(numerals[i / 5], 0, -127, 57);
ctx.rotate(TAU / 60);
}
function hand(angle, length, width) {
ctx.save();
ctx.rotate(angle);
ctx.beginPath();
ctx.moveTo(0, -length);
ctx.lineTo(width, -length * .62);
ctx.lineTo(width * .4, 23);
ctx.lineTo(0, 36);
ctx.lineTo(-width * .4, 23);
ctx.lineTo(-width, -length * .62);
ctx.fill();
ctx.restore();
}
hand(-11 * PI / 36, 93, 11);
hand(PI / 3, 137, 8);
disc(13, '#443429');
disc(8, bezel);
}
function ripple(ctx) {
ctx.translate(128, 128);
const tint = ctx.createRadialGradient(0, 0, 5, 0, 0, 128);
tint.addColorStop(0, '#358b93');
tint.addColorStop(.35, '#63b5b7');
tint.addColorStop(.88, '#87d0ca');
tint.addColorStop(1, '#429495');
ctx.fillStyle = tint;
ctx.fillRect(-128, -128, 256, 256);
ctx.lineWidth = 1.3;
for (let i = 0; i < 245; i++) {
const angle = i * 2.4;
ctx.beginPath();
ctx.strokeStyle = i % 3 ? 'rgba(255,255,245,.28)' : 'rgba(23,96,116,.18)';
ctx.arc(0, 0, 16 + (i * 37.9) % 110, angle, angle + .09 + .055 * Math.cos(i));
ctx.stroke();
}
ctx.strokeStyle = 'rgba(230,255,253,.65)';
for (let i = 0; i < 8; i++) {
for (const r of [3, 7, 12]) {
ctx.beginPath();
ctx.arc(102, 0, r, i, i + 5);
ctx.stroke();
}
ctx.rotate(PI / 4);
}
}
function arch(T, trim) {
const shape = new T.Shape();
shape.moveTo(1, 0);
for (let i = 1; i <= 14; i++) {
const a = i * PI / 14;
shape.lineTo(Math.cos(a), Math.sin(a));
}
if (trim) {
for (let i = 14; i >= 0; i--) {
const a = i * PI / 14;
shape.lineTo(1.11 * Math.cos(a), 1.13 * Math.sin(a));
}
} else {
shape.lineTo(-1, 1.18);
shape.lineTo(1, 1.18);
}
return relief(T, shape);
}
function joints(f, y, z, halfSpan, rise, step) {
for (let i = step; i < 14; i += step) {
if (i === 7) continue; // Keystone
const x = halfSpan * Math.cos(i * PI / 14), h = rise * Math.sin(i * PI / 14);
const dx = .11 * x, dy = .13 * h;
f.box(x + dx / 2, y + h + dy / 2, z, .024, Math.hypot(dx, dy), .016,
sand, 0, 0, -Math.atan2(dx, dy));
}
}
function relief(T, shape) {
shape.closePath();
return new T.ExtrudeGeometry(shape, {depth: 1, bevelEnabled: false}).translate(0, 0, -.5);
}
function lathe(T, sides, points) {
return new T.LatheGeometry(points.map(([r, y]) => new T.Vector2(r, y)), sides);
}
function parts(k) {
if (k.cache.parisLandmarks) return k.cache.parisLandmarks;
const T = window.THREE;
const lancet = new T.Shape();
lancet.moveTo(-.5, 0);
lancet.lineTo(-.5, .77);
lancet.lineTo(0, 1);
lancet.lineTo(.5, .77);
lancet.lineTo(.5, 0);
const pyramid = new T.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(PI / 4).toNonIndexed();
pyramid.computeVertexNormals();
const scroll = new T.CatmullRomCurve3([
[0, 0], [.02, .35], [.13, .56], [.32, .61], [.42, .46], [.34, .33], [.23, .4],
].map(([x, y]) => new T.Vector3(x, y, 0)));
const jet = new T.QuadraticBezierCurve3(new T.Vector3(),
new T.Vector3(0, .55, .76), new T.Vector3(0, -1, 1));
const p = {
arch: arch(T, false), rim: arch(T, true), lancet: relief(T, lancet), pyramid,
gem: new T.OctahedronGeometry(1), bead: new T.IcosahedronGeometry(1),
oval: new T.TorusGeometry(1, .088, 3, 10),
scroll: new T.TubeGeometry(scroll, 12, .024, 3),
jet: new T.TubeGeometry(jet, 9, .021, 3),
disc: new T.CircleGeometry(1, 32),
curb: lathe(T, 32, [[3.5, 0], [3.5, .12], [3.38, .18], [3.34, .22],
[3.34, .42], [3.43, .47], [3.43, .56], [3.36, .62], [3.17, .62], [3.12, .55], [3.12, .3]]),
bowl: lathe(T, 20, [[.2, -.41], [.42, -.38], [.74, -.24], [.94, -.05],
[1, -.02], [1, .048], [.92, .048], [.86, -.11]]),
stem: lathe(T, 12, [[.58, 0], [.58, .09], [.43, .15], [.27, .21],
[.32, .48], [.22, .78], [.28, .91], [.44, 1]]),
brick: new T.MeshLambertMaterial({map: paint(T, 256, 512, brickwork)}),
clock: new T.MeshLambertMaterial({map: paint(T, 384, 384, dial)}),
water: new T.MeshPhongMaterial({map: paint(T, 256, 256, ripple), specular: '#b0e9f2', shininess: 48}),
spray: new T.MeshPhongMaterial({color: '#e6ffff', specular: '#ffffff', shininess: 65,
transparent: true, depthWrite: false, opacity: .78}),
};
k.cache.parisLandmarks = p;
return p;
}
function tower(k) {
const p = parts(k);
function course(y, w, h, color) { k.box(0, y, 0, w, h, w, color); }
course(5.04, 5.72, .3, limestone);
course(5.23, 5.88, .14, ivory);
course(5.36, 5.41, .12, ochre);
course(10.98, 5.08, 11.14, p.brick);
course(16.52, 5.3, .21, limestone);
course(16.77, 5.45, .32, ochre);
course(17.02, 5.77, .19, ivory);
course(17.19, 5.54, .15, limestone);
course(19.37, 5.24, 4.23, '#aa513e');
course(21.5, 5.45, .19, limestone);
course(21.68, 5.7, .18, ivory);
course(21.84, 5.77, .15, seam);
k.custom(p.pyramid, 0, 26.83, 0, 5.67, 9.86, 5.67, copper);
for (let i = 0; i < 4; i++) {
const f = k.child(0, 0, 0, i * PI / 2);
const pier = f.child(2.14, 0, 2.14, 0);
pier.box(0, .14, 0, 1.52, .28, 1.52, sand);
pier.box(0, .34, 0, 1.43, .13, 1.43, ivory);
pier.box(0, 1.39, 0, 1.32, 2, 1.32, limestone);
pier.box(0, 2.3, 0, 1.46, .2, 1.46, ivory);
pier.box(0, 3.65, 0, 1.32, 2.51, 1.32, '#b96951');
pier.box(.46, 2.65, .46, .49, 4.5, .49, limestone);
f.custom(p.arch, 0, 2.4, 2.14, 1.48, 2.12, 1.32, '#b96951');
f.custom(p.rim, 0, 2.4, 2.8, 1.48, 2.12, .18, ivory);
joints(f, 2.4, 2.89, 1.48, 2.12, 2);
for (const s of [-1, 1]) {
f.box(s * 1.57, 1.36, 2.8, .19, 1.9, .15, ivory);
}
f.box(0, 4.72, 2.88, .37, .48, .15, limestone);
f.box(2.39, 10.95, 2.39, .38, 11.02, .38, sand);
for (let n = 0; n < 8; n++) {
f.box(2.35, 5.95 + 1.4 * n, 2.35, .5, .46, .5, limestone);
}
for (const y of [6.58, 10.21, 13.84]) {
for (const x of [-.26, .26]) {
f.custom(p.lancet, x, y, 2.55, .4, 1.62, .08, '#dc9270');
f.custom(p.lancet, x, y + .06, 2.598, .24, 1.43, .032, glass);
}
f.box(0, y, 2.59, 1.11, .105, .2, limestone);
}
for (let n = -4; n <= 4; n++) f.box(n * .59, 16.74, 2.74, .26, .3, .23, limestone);
f.box(2.49, 19.35, 2.49, .4, 4.19, .4, limestone);
f.cyl(0, 19.37, 2.72, 1.78, 1.78, .25, '#775235', 32, 0, PI / 2);
f.custom(p.disc, 0, 19.37, 2.86, 1.75, 1.75, 1, p.clock);
for (const x of [-1.9, 1.9]) {
for (const y of [17.81, 20.93]) f.custom(p.gem, x, y, 2.63, .16, .24, .08, brass);
}
f.custom(p.lancet, 0, 21.91, 2.05, 1.29, 3.28, 1.2, seam);
f.custom(p.lancet, 0, 21.92, 2.63, .97, 2.93, .18, limestone);
f.custom(p.lancet, 0, 22.09, 2.73, .64, 2.4, .09, glass);
f.box(2.21, 22.13, 2.21, .9, .47, .9, seam);
f.custom(p.pyramid, 2.21, 23.66, 2.21, 1.06, 2.63, 1.06, '#6da99a');
f.custom(p.bead, 2.21, 24.98, 2.21, .09, .14, .09, gold);
const run = 2.835 * Math.SQRT2;
f.box(1.42, 26.83, 1.42, .082, Math.hypot(run, 9.86), .082, seam,
PI / 4, -Math.atan2(run, 9.86));
}
const vane = k.child(0, 31.56, 0, -.36);
vane.cyl(0, .73, 0, .045, .045, 1.65, brass, 8);
vane.custom(p.bead, 0, .18, 0, .2, .22, .2, gold);
vane.custom(p.gem, 0, 1.5, 0, .105, .33, .105, gold);
vane.box(.02, 1.04, 0, 1.53, .065, .065, brass);
vane.custom(p.gem, .78, 1.04, 0, .34, .17, .088, gold);
for (const s of [-1, 1]) vane.box(-.62, 1.04 + s * .095, 0, .45, .12, .05, gold, 0, 0, -s * .39);
}
function fountain(k) {
const p = parts(k);
k.custom(p.curb, 0, 0, 0, 1, 1, 1, limestone);
function water(y, radius) {
k.custom(p.disc, 0, y, 0, radius, radius, 1, p.water, 0, -PI / 2);
}
water(.49, 3.15);
function tier(bottom, y, radius, landing, count) {
k.custom(p.stem, 0, bottom, 0, radius * .87, y - bottom - radius * .33, radius * .87, limestone);
k.custom(p.bowl, 0, y, 0, radius, radius, radius, ivory);
water(y, radius * .93);
for (let i = 0; i < count; i++) {
const f = k.child(0, 0, 0, i * TAU / count);
f.custom(p.jet, 0, y, radius * .86, 1.5, y - bottom + .01,
landing - radius * .86, p.spray);
f.custom(p.gem, 0, y - radius * .22, radius * .67, radius * .1, radius * .07, radius * .29,
limestone, 0, -.55);
}
}
tier(.49, 1.92, 1.31, 2.52, 8);
tier(1.92, 2.91, .71, 1.05, 6);
k.cyl(0, 3.08, 0, .12, .12, .4, seam, 8);
for (let i = 0; i < 8; i++) {
const f = k.child(0, 0, 0, i * PI / 4);
f.custom(p.gem, 0, 3.32, .2, .115, .34, .09, copper, 0, .54);
}
k.custom(p.bead, 0, 3.51, 0, .17, .21, .17, gold);
k.custom(p.gem, 0, 3.76, 0, .085, .26, .085, brass);
}
function gate(k) {
const p = parts(k);
for (const angle of [0, PI]) {
const f = k.child(0, 0, 0, angle);
function post(x, w, h) {
f.box(x, .16, 0, w, .32, w, sand);
f.box(x, .39, 0, w * .94, .14, w * .94, ivory);
f.box(x, h / 2 + .15, 0, w * .8, h - .6, w * .8, limestone);
f.box(x, h - .24, 0, w * .91, .18, w * .91, ochre);
f.box(x, h - .09, 0, w, .18, w, ivory);
f.custom(p.pyramid, x, h + .1, 0, w, .2, w, limestone);
f.custom(p.bead, x, h + .31, 0, .16, .19, .16, brass);
f.custom(p.gem, x, h + .53, 0, .09, .21, .09, gold);
}
post(2.55, .7, 3.96);
post(4.74, .52, 3.14);
const fence = f.child(3.68, 0, 0, 0);
fence.box(0, .12, 0, 1.74, .24, .33, sand);
for (const y of [.42, .68]) fence.box(0, y, 0, 1.74, .065, .09, iron);
for (const y of [2.51, 2.75]) fence.box(0, y, 0, 1.9, .072, .09, iron, 0, 0, -.4);
for (let i = -5; i <= 5; i++) {
const x = i * .148, top = 2.97 - x * Math.tan(.4) + (i % 2 ? 0 : .11);
fence.box(x, (top + .24) / 2, 0, .038, top - .24, .038, iron);
fence.custom(p.gem, x, top, 0, .065, .16, .045, gold);
}
fence.custom(p.oval, 0, 1.61, .047, .36, .5, .36, brass);
fence.custom(p.gem, 0, 1.61, .075, .12, .28, .065, gold);
for (const s of [-1, 1]) {
fence.custom(p.scroll, s * .28, .68, .05, 1, 1, 1, iron, s < 0 ? PI : 0);
fence.custom(p.scroll, s * .28, 2.51 - s * .12, .05, 1, 1, 1, iron, s > 0 ? PI : 0, 0, PI);
}
}
}
function bridge(k) {
const p = parts(k);
k.custom(p.arch, 0, -1.73, 0, 4.65, 1.24, 4.56, limestone);
k.box(0, -.139, 0, 11.2, .278, 4.8, '#e2d0b4');
for (const s of [-1, 1]) {
k.box(s * 5.125, -1.02, 0, .95, 1.5, 4.56, limestone);
const f = k.child(0, 0, 0, s < 0 ? PI : 0);
f.custom(p.rim, 0, -1.73, 2.29, 4.65, 1.24, .16, ivory);
joints(f, -1.73, 2.37, 4.65, 1.24, 1);
f.box(0, -.32, 2.33, .42, .48, .14, sand);
f.box(0, .065, 2.25, 11.2, .13, .3, limestone);
f.box(0, .24, 2.25, 10.85, .052, .05, iron);
f.box(0, .94, 2.25, 10.85, .066, .074, iron);
f.box(0, .995, 2.25, 10.85, .055, .098, brass);
for (let i = 0; i <= 5; i++) {
const x = (i - 2.5) * 2.16;
f.box(x, .56, 2.25, .25, 1, .25, limestone);
f.box(x, 1.08, 2.25, .3, .11, .3, ivory);
f.box(x, .19, 2.25, .3, .18, .3, sand);
if (i === 5) continue;
const mid = x + 1.08;
for (const dx of [-.73, -.39, .39, .73]) f.box(mid + dx, .54, 2.25, .045, .84, .045, iron);
f.custom(p.oval, mid, .59, 2.25, .38, .33, .35, iron);
f.custom(p.gem, mid, .59, 2.25, .085, .32, .045, brass);
}
}
}
window.CAMPUS.parisLandmarks = {tower, fountain, gate, bridge};
})();
