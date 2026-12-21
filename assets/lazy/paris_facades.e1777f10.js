/* js/paris_facades.js */
(function () {
'use strict';
const PI = Math.PI;
const STONE = '#e8d5b3', LIGHT = '#f5e4c3', SHADOW = '#ab9377';
const SLATE = '#43505d', IRON = '#303a3a', COPPER = '#5c9387';
const RED = '#9e3932', GOLD = '#dcaf60', CREAM = '#ffdf99';
const shops = ['#863d35', '#315450', '#384550'];
const walls = ['#e7d4b5', '#f0e1c9', '#d8c09f'];
function rect(c, color, x, y, w, h) {
c.fillStyle = color;
c.fillRect(x, y, w, h);
}
function shade(c, x, y, w, h, colors, horizontal = false) {
const g = c.createLinearGradient(x, y, horizontal ? x + w : x, horizontal ? y : y + h);
colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
rect(c, g, x, y, w, h);
}
function line(c, color, width, x, y, endX, endY) {
c.beginPath();
c.moveTo(x, y);
c.lineTo(endX, endY);
c.lineWidth = width;
c.strokeStyle = color;
c.stroke();
}
function disc(c, color, x, y, r) {
c.beginPath();
c.arc(x, y, r, 0, 2 * PI);
c.fillStyle = color;
c.fill();
}
function ashlar(c, stone) {
rect(c, stone, 0, 0, 240, 300);
for (let i = 0; i < 10; i++) {
const y = i * 30;
rect(c, '#84674b3b', 0, y, 240, 1.5);
rect(c, '#fff4dca8', 0, y + 1.5, 240, 1);
for (let x = i % 2 ? 52 : 0; x < 240; x += 120) {
rect(c, '#7862482e', x, y, 1.3, 30);
if ((x + i) % 3 === 0) rect(c, '#a7836010', x, y, 120, 30);
}
}
shade(c, 0, 0, 240, 40, ['#4c362a6b', '#7457371a', '#74573700']);
shade(c, 0, 266, 240, 34, ['#60483100', '#60483135']);
}
function glass(c, x, y, w, h, warm) {
shade(c, x, y, w, h, warm ? ['#402d25', '#9d6841', '#e5ba75', '#765038', '#302c2a'] :
['#19242c', '#435766', '#7c8b90', '#414d4d', '#292e33']);
for (let i = 0; i < 8; i++) {
const depth = h * (0.24 + ((i * 7 + 4) % 11) * 0.022);
rect(c, '#2528314a', x + w * i / 8, y + h - depth, w / 8, depth);
}
shade(c, x, y, w * 0.24, h, ['#171a2080', '#fff4d32e', '#fff4d300'], true);
shade(c, x, y, w, h * 0.18, ['#140e0b91', '#19161600']);
}
function apartment(c, variant) {
ashlar(c, walls[variant]);
const wide = variant === 1, x = wide ? 46 : 54, w = 240 - 2 * x;
shade(c, x - 20, 245, w + 40, 44, ['#59432ed6', '#60472f44', '#60472f00']);
rect(c, '#b29879', x - 13, 36, w + 26, 205);
rect(c, '#f8eacb', x - 12, 35, w + 22, 203);
rect(c, '#6e5744', x - 4, 40, w + 8, 204);
rect(c, '#ba9c77', x - 4, 40, 7, 204);
glass(c, x + 6, 46, w - 10, 193, variant === 2);
const frame = variant === 0 ? '#82684e' : '#c0ac8e';
for (const y of [98, 165]) {
rect(c, '#1d1a195c', x + 6, y, w - 10, 8);
rect(c, frame, x + 6, y, w - 10, 4);
rect(c, '#f9e7bd', x + 6, y, w - 10, 1.5);
}
rect(c, '#241d18aa', 117, 46, 11, 194);
rect(c, frame, 116, 46, 8, 194);
rect(c, '#ecdbb6', 116, 46, 1.7, 194);
if (!wide) {
for (const edge of [x + 6, 240 - x - 16]) {
shade(c, edge, 50, 11, 178, ['#c6ad87a1', '#fff5dcca', '#c6ad8785'], true);
}
}
shade(c, x - 17, 30, w + 34, 27, ['#56402de0', '#56402d00']);
shade(c, x - 20, 21, w + 40, 13, [LIGHT, STONE, SHADOW]);
rect(c, LIGHT, x - 18, 238, w + 36, 9);
rect(c, SHADOW, x - 13, 247, w + 26, 5);
if (wide) {
rect(c, '#bd9f7b', 108, 22, 25, 24);
rect(c, LIGHT, 106, 21, 24, 20);
}
}
function railing(c) {
for (const [y, height] of [[4, 18], [50, 8], [244, 8], [282, 11]]) {
rect(c, '#323436', 0, y, 240, height);
rect(c, '#8a785f', 0, y, 240, 3);
}
for (let x = 0; x <= 240; x += 40) {
rect(c, IRON, x - 2, 12, 4, 280);
for (const sign of [-1, 1]) {
c.beginPath();
c.ellipse(x + sign * 9, 147, 9, 76, 0, 0, 2 * PI);
c.strokeStyle = '#323436';
c.lineWidth = 3.5;
c.stroke();
}
disc(c, GOLD, x, 37, 4);
}
}
function boutique(c, color) {
rect(c, color, 0, 0, 240, 300);
shade(c, 0, 0, 240, 74, ['#1914149c', '#241e1800']);
rect(c, '#341e17', 12, 35, 216, 202);
glass(c, 17, 40, 206, 192, false);
for (const x of [55, 181]) {
const light = c.createRadialGradient(x, 111, 4, x, 111, 62);
light.addColorStop(0, '#ffd37dc4');
light.addColorStop(1, '#ffb54000');
rect(c, light, x - 60, 58, 120, 115);
rect(c, '#372b24', x - 1, 43, 2, 54);
disc(c, '#ffe5a4', x, 101, 8);
}
rect(c, '#9d7951', 17, 199, 206, 6);
for (let i = 0; i < 10; i++) {
const height = 8 + (i * 13) % 24;
rect(c, ['#b59159', '#79503b', '#c7af83', '#45534b'][i % 4], 26 + i * 19, 199 - height, 15, height);
}
for (const x of [76, 160]) rect(c, color, x, 38, 6, 198);
rect(c, color, 12, 73, 216, 8);
for (const y of [29, 237, 283]) rect(c, '#cca363', 9, y, 222, 2);
rect(c, '#171b1940', 14, 248, 212, 27);
rect(c, '#ffdeb848', 14, 274, 212, 2);
rect(c, '#16191175', 0, 0, 5, 300);
rect(c, '#fff7d632', 5, 0, 2, 300);
shade(c, 0, 265, 240, 35, ['#140e0b00', '#140e0b91']);
}
function door(c) {
rect(c, '#332b24', 0, 0, 240, 300);
for (const x of [8, 123]) {
shade(c, x, 4, 109, 290, ['#5f3c2d', '#87563c', '#36271f'], true);
rect(c, '#301e1a', x + 10, 18, 89, 181);
glass(c, x + 15, 23, 79, 170, true);
for (const y of [67, 151]) rect(c, '#533828', x + 11, y, 86, 5);
rect(c, '#52311f', x + 53, 21, 4, 176);
rect(c, '#402b21', x + 12, 212, 85, 67);
rect(c, '#754932', x + 17, 217, 75, 57);
rect(c, '#c28e58', x + 12, 278, 85, 2);
const handle = x < 100 ? x + 102 : x + 4;
rect(c, '#e2b86b', handle - 2, 137, 5, 48);
disc(c, '#ffe4a1', handle, 163, 5);
}
shade(c, 0, 0, 240, 90, ['#140d0ace', '#140d0a00']);
}
function arcade(c, books) {
ashlar(c, books ? walls[2] : STONE);
for (let i = 0; i < 13; i++) {
c.beginPath();
c.arc(120, 107, 91, PI + i * PI / 13, PI + (i + 1) * PI / 13 - 0.012);
c.lineWidth = 23;
c.strokeStyle = i % 2 ? '#e5cca3' : LIGHT;
c.stroke();
}
for (const x of [18, 198]) {
rect(c, LIGHT, x, 107, 24, 150);
rect(c, SHADOW, x, 107, 5, 150);
rect(c, '#ae8d65', x - 4, 108, 32, 7);
rect(c, LIGHT, x - 5, 100, 34, 9);
}
c.save();
c.beginPath();
c.arc(120, 107, 80, PI, 2 * PI);
c.lineTo(200, 260);
c.lineTo(40, 260);
c.clip();
glass(c, 39, 25, 162, 236, books);
if (books) {
for (let j = 0; j < 4; j++) {
const y = 143 + j * 35;
for (let i = 0; i < 19; i++) {
const height = 14 + (i * 7 + j * 3) % 17;
const color = ['#775040', '#475457', '#a27a4e', '#774337', '#b7935b'][(i * 7 + j) % 5];
rect(c, color, 43 + i * 8, y - height, 7, height);
}
rect(c, '#34271f', 40, y, 160, 5);
}
}
for (let i = 1; i < 8; i++) {
line(c, '#a78b60', 3, 120, 107, 120 + 80 * Math.cos(i * PI / 8), 107 - 80 * Math.sin(i * PI / 8));
}
for (const x of [85, 150]) rect(c, '#b79b70', x, 107, 5, 152);
rect(c, '#b79b70', 40, 104, 160, 7);
rect(c, '#b79b70', 40, 178, 160, 4);
shade(c, 40, 27, 160, 70, ['#17130dd6', '#17130d00']);
c.restore();
rect(c, SHADOW, 18, 259, 204, 14);
rect(c, LIGHT, 13, 255, 214, 9);
rect(c, '#fff0cd', 106, 3, 28, 32);
}
function deco(c) {
shade(c, 0, 0, 240, 300, ['#652725', '#ae4439', '#84302b', '#632322'], true);
rect(c, '#571f1f', 43, 27, 154, 251);
glass(c, 50, 36, 140, 231, true);
for (let i = -4; i <= 4; i++) line(c, '#d3a462', 3, 120, 121, 120 + i * 17, 36);
for (let i = 0; i < 5; i++) rect(c, '#572c26', 60 + i * 28, 121, 8, 151);
for (const x of [15, 30, 205, 220]) rect(c, GOLD, x, 0, 5, 300);
for (const y of [28, 120, 268]) rect(c, GOLD, 43, y, 154, 5);
}
function greenhouse(c) {
shade(c, 0, 0, 240, 300, ['#344c50', '#709197', '#a9c5be', '#64898c', '#354c4f']);
for (let i = 0; i < 7; i++) {
const depth = 55 + i * 17 % 62;
rect(c, '#263c3c44', i * 36, 300 - depth, 36, depth);
}
line(c, '#e1f3ef2b', 38, 0, 270, 197, 0);
line(c, '#e1f3ef20', 15, 36, 296, 250, 0);
for (const x of [0, 80, 160]) {
rect(c, '#283e40', x, 0, 6, 300);
rect(c, '#abc6b7', x + 6, 0, 2, 300);
}
for (const y of [0, 90, 210, 293]) rect(c, '#304446', 0, y, 240, 7);
}
function dormer(c) {
shade(c, 0, 0, 240, 300, ['#4c5158', '#9a9a93', '#d2c8b1', '#74777b'], true);
rect(c, '#24303a', 33, 35, 174, 242);
glass(c, 50, 53, 140, 208, false);
rect(c, '#bbbfbb', 115, 45, 10, 226);
rect(c, '#bbbfbb', 47, 141, 145, 9);
shade(c, 0, 0, 240, 64, ['#10141ac9', '#10141a00']);
}
function zinc(c, patina) {
rect(c, patina ? COPPER : SLATE, 0, 0, 240, 300);
for (let i = 0; i < 18; i++) {
const x = i * 240 / 18;
rect(c, i % 3 ? '#c9d1c712' : '#19242d17', x, 0, 13.3, 300);
rect(c, '#2026346b', x, 0, 1, 300);
rect(c, '#edf2e76b', x + 1, 0, 0.7, 300);
}
if (!patina) {
for (let y = 0; y < 300; y += 25) rect(c, '#1c233138', 0, y, 240, 2);
}
shade(c, 0, 0, 240, 300, ['#c1d1da38', '#9eafc808', '#0b1d2752']);
}
function roofGeometry(T) {
const positions = [], uv = [];
const rings = [[0.5, 0.5, 0, 0], [0.402, 0.402, 0.74, 0.71], [0.28, 0, 1, 1]];
for (let side = 0; side < 4; side++) {
const angle = side * PI / 2, co = Math.cos(angle), si = Math.sin(angle);
function vertex(ring, sign) {
const [w, d, y, v] = rings[ring];
const x = sign * (side % 2 ? d : w), z = side % 2 ? w : d;
positions.push(x * co + z * si, y, z * co - x * si);
uv.push(x + 0.5, v);
}
for (let i = 0; i < 2; i++) {
vertex(i, -1); vertex(i, 1); vertex(i + 1, 1);
if (side % 2 && i === 1) continue;
vertex(i, -1); vertex(i + 1, 1); vertex(i + 1, -1);
}
}
const g = new T.BufferGeometry();
g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
g.computeVertexNormals();
return g;
}
function gableGeometry(T) {
const g = new T.BufferGeometry();
g.setAttribute('position', new T.Float32BufferAttribute([
-0.5, 0, 0.5, 0.5, 0, 0.5, 0, 1, 0.5,
-0.5, 0, -0.5, 0.5, 0, -0.5, 0, 1, -0.5,
], 3));
g.setIndex([0, 1, 2, 5, 4, 3, 0, 2, 5, 0, 5, 3, 1, 4, 5, 1, 5, 2, 0, 3, 4, 0, 4, 1]);
const flat = g.toNonIndexed();
flat.computeVertexNormals();
return flat;
}
function makePalette(T) {
function paint(draw, cutout = false) {
const canvas = document.createElement('canvas');
canvas.width = 256;
canvas.height = 320;
const c = canvas.getContext('2d');
c.scale(canvas.width / 240, canvas.height / 300);
draw(c);
const map = new T.CanvasTexture(canvas);
map.colorSpace = T.SRGBColorSpace;
map.anisotropy = 4;
return new T.MeshLambertMaterial({map, alphaTest: cutout ? 0.24 : 0,
side: cutout ? T.DoubleSide : T.FrontSide});
}
const lamps = [];
function illuminate(material, panes, intensity) {
const canvas = document.createElement('canvas');
canvas.width = 128;
canvas.height = 160;
const c = canvas.getContext('2d');
c.scale(canvas.width / 240, canvas.height / 300);
rect(c, '#000', 0, 0, 240, 300);
c.beginPath();
for (const [x, y, w, h] of panes) c.rect(x, y, w, h);
c.clip();
c.drawImage(material.map.image, 0, 0, 240, 300);
material.emissiveMap = new T.CanvasTexture(canvas);
material.emissive.setHex(0xffb566);
material.emissiveIntensity = 0;
lamps.push([material, intensity]);
}
const p = {
setNight(amount) {
for (const [material, intensity] of lamps) material.emissiveIntensity = intensity * amount;
},
plane: new T.PlaneGeometry(1, 1), roof: roofGeometry(T), gable: gableGeometry(T),
upper: walls.map((_, i) => paint(c => apartment(c, i))),
shop: shops.map(color => paint(c => boutique(c, color))),
iron: paint(railing, true), door: paint(door), dormer: paint(dormer),
arch: paint(c => arcade(c, false)), books: paint(c => arcade(c, true)),
deco: paint(deco), glass: paint(greenhouse),
slate: paint(c => zinc(c, false)), verdigris: paint(c => zinc(c, true)),
stripe: paint(c => {
rect(c, '#b34639', 0, 0, 240, 300);
for (let x = 0; x < 240; x += 30) rect(c, '#f8e4be', x, 0, 15, 300);
shade(c, 0, 0, 240, 300, ['#62272050', '#f5d2aa1a', '#712b211c']);
}),
};
p.upper.forEach((m, i) => illuminate(m, [[60, 46, 54, 191], [127, 46, 54, 191]], [0.76, 0.32, 0.9][i]));
p.shop.forEach(m => illuminate(m, [[17, 40, 206, 192]], 1.1));
illuminate(p.door, [[23, 23, 79, 170], [138, 23, 79, 170]], 1);
illuminate(p.dormer, [[50, 53, 140, 208]], 0.44);
illuminate(p.deco, [[50, 36, 140, 231]], 1.25);
illuminate(p.glass, [[0, 0, 240, 300]], 0.45);
for (const mat of [p.books, p.arch]) illuminate(mat, [[40, 108, 160, 148]], 0.92);
return p;
}
function panel(face, p, mat, x, y, z, width, height, slope = 0) {
face.custom(p.plane, x, y, z, width, height, 1, mat, 0, slope);
}
function entrance(face, p, trim, accent) {
face.box(0, 1.32, 0.04, 2.19, 2.64, 0.08, '#302a26');
panel(face, p, p.door, 0, 1.25, 0.095, 1.92, 2.5);
for (const sign of [-1, 1]) {
face.box(sign * 1.055, 1.26, 0.12, 0.19, 2.52, 0.23, trim);
face.box(sign * 1.055, 0.18, 0.135, 0.245, 0.36, 0.27, accent);
}
face.box(0, 2.575, 0.15, 2.38, 0.15, 0.3, accent);
face.box(0, 2.71, 0.115, 2.25, 0.13, 0.23, trim);
face.box(0, 0.05, 0.17, 1.94, 0.1, 0.34, '#d6c4ab');
}
function awning(face, p, x, span) {
const count = Math.max(1, Math.round(span / 4.6));
const width = span / count;
face.box(x, 2.61, 0.53, span, 0.055, 1.1, RED, 0, 0.39);
face.box(x, 2.32, 1.04, span, 0.165, 0.05, RED);
for (let i = 0; i < count; i++) {
const center = x - span / 2 + width * (i + 0.5);
panel(face, p, p.stripe, center, 2.65, 0.547, width, 1.1, 0.39 - PI / 2);
panel(face, p, p.stripe, center, 2.32, 1.073, width, 0.165);
}
}
function mansard(face, p, span, depth, h, rise) {
const n = Math.max(2, Math.round((span - 1.3) / 2.65));
const dh = rise * 0.48;
for (let i = 0; i < n; i++) {
const x = (i - (n - 1) / 2) * (span - 1.35) / n;
const z = -depth * 0.018, reach = depth * 0.085;
const y = h + rise * 0.13;
face.box(x, y + dh / 2, z - reach / 2, 0.91, dh, reach, '#737b81');
panel(face, p, p.dormer, x, y + dh / 2, z + 0.015, 0.915, dh);
face.custom(p.gable, x, y + dh, z - reach / 2, 1.095, 0.235, reach + 0.15, '#34404e');
}
}
function chimneys(k, w, d, top, seed) {
for (const sign of [-1, 1]) {
const x = sign * w * 0.3, z = sign * d * (seed % 2 ? 0.165 : -0.145);
const y = top + (sign < 0 ? 0.68 : 0.47);
k.box(x, y - 0.82, z, 1.07, 1.64, 0.57, '#cfb898');
k.box(x, y, z, 1.18, 0.15, 0.65, '#896554');
for (const offset of [-0.36, 0, 0.36]) {
k.box(x + offset, y + 0.21, z, 0.215, 0.32, 0.24, '#9b5944');
}
}
}
function colonnade(face, span, h, opera) {
const pairs = Math.max(2, Math.floor(span / 4.5));
for (const sign of [-1, 1]) {
for (let i = 0; i < pairs; i++) {
const x = sign * (1.48 + (span / 2 - 2.12) * i / (pairs - 1));
face.cyl(x, h / 2, 0.094, 0.219, 0.219, h - 0.64, LIGHT, 10);
face.box(x, 0.23, 0.05, 0.625, 0.46, 0.56, STONE);
face.box(x, h - 0.535, 0.15, 0.58, 0.21, 0.55, opera ? GOLD : STONE);
face.box(x, h - 0.35, 0.15, 0.735, 0.16, 0.62, LIGHT);
}
}
face.box(0, h - 0.125, 0.17, span + 0.35, 0.25, 0.64, LIGHT);
}
function pitchedRoof(k, p, w, d, h, glassSchool) {
const rise = w * (glassSchool ? 0.23 : 0.172);
const slant = Math.atan2(rise, w / 2), length = Math.hypot(w / 2, rise);
const trim = glassSchool ? IRON : LIGHT;
k.custom(p.gable, 0, h, 0, w, rise, d, glassSchool ? '#69898b' : STONE);
for (const sign of [-1, 1]) {
k.box(sign * w / 4, h + rise / 2, 0, length + 0.28, 0.125, d + 0.57,
glassSchool ? '#79a1a2' : SLATE, 0, 0, -sign * slant);
const n = Math.round(d / 0.82);
for (let i = 0; i <= n; i++) {
k.box(sign * w / 4, h + rise / 2 + 0.08, (i / n - 0.5) * d,
length + 0.17, 0.066, 0.07, glassSchool ? IRON : '#65717a', 0, 0, -sign * slant);
}
for (const end of [-1, 1]) {
k.box(sign * w / 4, h + rise / 2, end * (d / 2 + 0.22),
length + 0.41, 0.23, 0.23, trim, 0, 0, -sign * slant);
}
}
if (!glassSchool) {
for (const end of [-1, 1]) {
k.custom(p.gable, 0, h + 0.18, end * (d / 2 + 0.01), w * 0.745, rise * 0.73, 0.12, '#c4ad8c');
k.custom(p.gable, 0, h + 0.19, end * (d / 2 + 0.045), w * 0.63, rise * 0.61, 0.13, '#ecdab9');
}
}
k.box(0, h + rise + 0.08, 0, 0.18, 0.15, d + 0.63, trim);
}
function operaRoof(k, p, w, d, h) {
const r = Math.min(w, d) * 0.325, base = h + 1.33;
k.custom(p.roof, 0, h, 0, w + 0.14, 1.48, d + 0.14, p.verdigris);
k.cyl(0, base, 0, r, r, 1.85, STONE, 24);
k.cyl(0, base + 0.77, 0, r + 0.14, r + 0.14, 0.25, GOLD, 24);
for (let i = 0; i < 24; i++) {
const a = (i + 0.5) * PI / 12;
k.box(Math.sin(a) * r, base + 0.22, Math.cos(a) * r, r * 0.073, 0.38, 0.06, '#544434', a);
}
if (!p.dome) {
p.dome = new window.THREE.SphereGeometry(1, 48, 8, 0, PI * 2, 0, PI / 2);
const pos = p.dome.attributes.position;
for (let i = 0; i < pos.count; i++) {
const scale = i % 49 % 3 ? 1 : 1.034;
pos.setXYZ(i, pos.getX(i) * scale, pos.getY(i), pos.getZ(i) * scale);
}
p.dome.computeVertexNormals();
}
const height = r * 0.87, top = base + 0.89 + height;
k.custom(p.dome, 0, base + 0.89, 0, r, height, r, COPPER);
k.cyl(0, top, 0, 0.66, 0.66, 0.17, GOLD, 24);
k.cyl(0, top + 0.25, 0, 0.45, 0.45, 0.4, IRON, 10);
k.cyl(0, top + 0.48, 0, 0.55, 0.55, 0.13, COPPER, 10);
k.cyl(0, top + 0.76, 0, 0.085, 0.085, 0.56, GOLD, 10);
}
function cinemaRoof(k, w, d, h) {
k.box(0, h, 0, w, 0.14, d, '#725e56');
k.box(0, h + 0.075, 0, w - 0.45, 0.075, d - 0.45, '#988880');
const front = k.child(0, 0, d / 2, 0);
const span = w * 0.56;
for (let i = 0; i < 3; i++) {
const level = h + 0.58 + i * 0.45;
const width = span * (1 - 0.25 * i), z = 0.12 + 0.09 * i;
front.box(0, (level + 3) / 2, z - 0.65, width, level - 3, 1.3, i % 2 ? '#812823' : RED);
front.box(0, level, z - 0.65, width + 0.1, 0.09, 1.36, GOLD);
for (const sign of [-1, 1]) {
front.box(sign * (width / 2 - 0.13), (level + 3) / 2, z + 0.045, 0.12, level - 3, 0.095, GOLD);
}
}
for (let i = -2; i <= 2; i++) {
const height = h * 0.64 - Math.abs(i) * 0.35;
front.box(i * 0.33, h + 0.83 - height / 2, 0.36, 0.117, height, 0.105, CREAM);
}
const width = Math.min(w - 0.9, span + 1.2);
front.box(0, 2.98, 0.52, width, 0.56, 1.05, '#802622');
front.box(0, 2.97, 0.54, width + 0.05, 0.34, 1.12, CREAM);
for (const y of [2.77, 3.2]) front.box(0, y, 0.55, width + 0.15, 0.09, 1.16, GOLD);
for (let i = -8; i <= 8; i++) front.box(i * width / 18, 2.97, 1.11, 0.09, 0.09, 0.046, '#fffbda');
}
window.CAMPUS.drawParisBuilding = function (k, spec) {
const {w, d, h, kind} = spec;
const seed = spec.seed >>> 0;
const p = k.cache.facades || (k.cache.facades = makePalette(window.THREE));
const house = kind === 'house' || kind === 'cafe';
const glassSchool = kind === 'glass', cinema = kind === 'cinema';
const bank = kind === 'bank', opera = kind === 'opera';
const variant = seed % 3, shop = kind === 'cafe' ? 0 : (seed >>> 3) % 3;
const trim = cinema ? GOLD : glassSchool ? IRON : LIGHT;
const stone = cinema ? RED : glassSchool ? IRON : house ? walls[variant] : STONE;
const mat = house ? p.upper[variant] : cinema ? p.deco : glassSchool ? p.glass :
kind === 'library' ? p.books : p.arch;
const ground = 3, rise = 2.12 + (seed % 5) * 0.1;
const floors = Math.max(1, Math.round((h - ground) / (house ? 2.65 : 3.55)));
const storey = (h - ground) / floors;
k.box(0, h / 2, 0, w, h, d, stone);
for (let i = 0; i < 4; i++) {
const span = i % 2 ? d : w, depth = i % 2 ? w : d;
const face = k.child(0, 0, 0, i * PI / 2).child(0, 0, depth / 2, 0);
const front = i === 0;
if (front) entrance(face, p, trim, house ? shops[shop] : stone);
const bottom = house ? p.shop[shop] : mat;
const gap = front ? 2.34 : 0;
const run = (span - 0.36 - gap) / (front ? 2 : 1);
const bays = Math.max(1, Math.round(run / (house ? 2.42 : 2.9)));
for (let side = 0; side < (front ? 2 : 1); side++) {
const x = front ? (side ? 1 : -1) * (run + gap) / 2 : 0;
for (let j = 0; j < bays; j++) {
panel(face, p, bottom, x + ((j + 0.5) / bays - 0.5) * run, ground / 2, 0.018, run / bays, ground);
}
face.box(x, 0.1, 0.045, run + 0.06, 0.2, 0.16, house ? shops[shop] : stone);
if (kind === 'cafe' && (front || i === (seed % 2 ? 1 : 3))) awning(face, p, x, run - 0.15);
}
const n = Math.max(2, Math.round((span - 0.44) / (house ? 2.32 : 2.95)));
const bay = (span - 0.44) / n;
for (let floor = 0; floor < floors; floor++) {
const y = ground + floor * storey;
const gallery = house && (floor === 0 || floor === floors - 1);
for (let j = 0; j < n; j++) {
const x = (j - (n - 1) / 2) * bay;
panel(face, p, mat, x, y + storey / 2, 0.018, bay, storey);
if (house) {
panel(face, p, p.iron, x, y + storey * 0.275, gallery ? 0.295 : 0.065,
gallery ? bay : bay * 0.66, storey * 0.22);
}
}
if (gallery) {
face.box(0, y + storey * 0.155, 0.16, span - 0.39, 0.125, 0.33, LIGHT);
face.box(0, y + storey * 0.384, 0.295, span - 0.42, 0.045, 0.05, IRON);
}
}
if (house || kind === 'library') mansard(face, p, span, depth, h, rise);
if ((bank || opera) && (front || i === 2)) colonnade(face, span, h, opera);
}
for (const x of [-1, 1]) {
for (const z of [-1, 1]) {
k.box(x * (w / 2 - 0.08), h / 2, z * (d / 2 - 0.08), 0.34, h, 0.34, stone);
}
}
k.box(0, ground - 0.09, 0, w + 0.25, 0.21, d + 0.25, house ? shops[shop] : stone);
k.box(0, ground + 0.055, 0, w + 0.37, 0.1, d + 0.37, trim);
k.box(0, h - 0.265, 0, w + 0.31, 0.14, d + 0.31, house ? SHADOW : stone);
k.box(0, h - 0.1, 0, w + 0.51, 0.2, d + 0.51, trim);
if (opera) operaRoof(k, p, w, d, h);
else if (bank || glassSchool) pitchedRoof(k, p, w, d, h, glassSchool);
else if (cinema) cinemaRoof(k, w, d, h);
else {
k.custom(p.roof, 0, h, 0, w + 0.1, rise, d + 0.1, p.slate);
k.box(0, h + rise, 0, w * 0.57, 0.085, 0.14, '#7d8890');
chimneys(k, w, d, h + rise, seed);
}
};
})();
