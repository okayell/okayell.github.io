/* js/town3d_models.js */
(function () {
'use strict';
var T = window.THREE;
var HT = window.CAMPUS_3D;
if (!T || !HT) return;
var U = HT.util;
var M = (HT.models = {});
var INK = '#2b241e';
var WIN_DAY = '#7aa4bd';
var DOOR = '#5c4230';
var STONE = '#ddd2bc';
var STONE_DARK = '#bfb299';
var tmpColA = new T.Color(), tmpColB = new T.Color();
function mix(a, b, t) { return '#' + tmpColA.set(a).lerp(tmpColB.set(b), t).getHexString(); }
M.mix = mix;
M.INK = INK;
var toonGrad = (function () {
var data = new Uint8Array([
138, 134, 128, 255,
196, 194, 190, 255,
244, 242, 238, 255,
255, 255, 255, 255,
]);
var tex = new T.DataTexture(data, 4, 1, T.RGBAFormat);
tex.minFilter = T.NearestFilter;
tex.magFilter = T.NearestFilter;
tex.generateMipmaps = false;
tex.needsUpdate = true;
return tex;
})();
M.toonGrad = toonGrad;
var inkLineMat = new T.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.72 });
var inkSoftMat = new T.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.45 });
var inkGhostMat = new T.LineBasicMaterial({ color: '#475569', transparent: true, opacity: 0.34 });
var inkHullMat = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
M.inkLineMat = inkLineMat;
M.inkHullMat = inkHullMat;
var mats = {};
var basicMats = {};
var nightMats = [];       // 支援入夜亮窗的立面材質清單
var nightAmount = 0;
function mat(color, ghost) {
var key = color + (ghost ? '|g' : '');
if (!mats[key]) {
mats[key] = new T.MeshToonMaterial({
color: color,
gradientMap: toonGrad,
transparent: !!ghost,
opacity: ghost ? 0.46 : 1,
});
}
return mats[key];
}
function basicMat(color, opts) {
var key = color + (opts ? JSON.stringify(opts) : '');
if (!basicMats[key]) {
basicMats[key] = new T.MeshBasicMaterial(Object.assign({ color: color }, opts || {}));
}
return basicMats[key];
}
M.mat = mat;
M.basicMat = basicMat;
var tmpHsl = { h: 0, s: 0, l: 0 };
function storyRoof(hex) {
tmpColA.set(hex).getHSL(tmpHsl);
tmpHsl.s = Math.min(tmpHsl.s, 0.42);
tmpHsl.l = U.clamp(tmpHsl.l, 0.34, 0.54);
tmpColA.setHSL(tmpHsl.h, tmpHsl.s, tmpHsl.l);
return '#' + tmpColA.lerp(tmpColB.set('#8c5f47'), 0.22).getHexString();
}
function storyWall(soft) { return mix(soft, '#f2e8d4', 0.72); }
function storyTrim(hex) { return mix(storyRoof(hex), '#ece0c8', 0.56); }
var geoBox = new T.BoxGeometry(1, 1, 1); geoBox.translate(0, 0.5, 0);
var geoBoxEdges = new T.EdgesGeometry(geoBox, 20);
var geoCyls = {};
var geoCylEdges = {};
function cylGeo(seg) {
seg = seg || 14;
if (!geoCyls[seg]) {
var g = new T.CylinderGeometry(1, 1, 1, seg); g.translate(0, 0.5, 0);
geoCyls[seg] = g;
geoCylEdges[seg] = new T.EdgesGeometry(g, 28);
}
return geoCyls[seg];
}
var geoPyramid = new T.ConeGeometry(1 / Math.SQRT2, 1, 4); geoPyramid.rotateY(Math.PI / 4); geoPyramid.translate(0, 0.5, 0);
var geoPyramidEdges = new T.EdgesGeometry(geoPyramid, 18);
var geoDome = new T.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
var geoWheel = new T.CylinderGeometry(0.34, 0.34, 0.26, 10); geoWheel.rotateX(Math.PI / 2);
var geoCone = new T.ConeGeometry(0.42, 1.1, 8);
var geoClockFace = new T.CylinderGeometry(1.0, 1.0, 0.2, 20); geoClockFace.rotateX(Math.PI / 2);
var geoPlane = new T.PlaneGeometry(1, 1);
var geoWing = null;
function addEdges(mesh, edgeGeo, ghost, soft) {
var line = new T.LineSegments(edgeGeo, ghost ? inkGhostMat : soft ? inkSoftMat : inkLineMat);
line.scale.setScalar(1.003);
mesh.add(line);
return mesh;
}
M.addEdges = addEdges;
var texs = {};
function facadeMat(cols, rows, wall, win, ghost, opts) {
opts = opts || {};
var awning = opts.awning || '';
var brick = opts.brick ? 1 : 0;
var key = [cols, rows, wall, win, ghost ? 1 : 0, awning, brick].join('|');
if (texs[key]) return texs[key];
var cw = 32, ch = 32;
var w = Math.max(1, cols) * cw, h = Math.max(1, rows) * ch;
var c = document.createElement('canvas'); c.width = w; c.height = h;
var g = c.getContext('2d');
var ec = document.createElement('canvas'); ec.width = w; ec.height = h;
var eg = ec.getContext('2d');
eg.fillStyle = '#000000'; eg.fillRect(0, 0, w, h);
g.fillStyle = wall; g.fillRect(0, 0, w, h);
g.fillStyle = 'rgba(43,36,30,0.06)';
for (var y = 0; y < h; y += (brick ? 8 : 16)) g.fillRect(0, y, w, 1);
if (brick) {
g.fillStyle = 'rgba(43,36,30,0.05)';
for (var by = 0; by < h; by += 8) {
var off = ((by / 8) % 2) * 8;
for (var bx = off; bx < w; bx += 16) g.fillRect(bx, by, 1, 8);
}
}
g.fillStyle = 'rgba(43,36,30,0.12)';
g.fillRect(0, h - 5, w, 5);
g.fillStyle = INK;
g.fillRect(0, h - 6, w, 1);
for (var r = 1; r < rows; r++) {
g.fillStyle = 'rgba(255,250,240,0.45)'; g.fillRect(0, r * ch - 2, w, 2);
g.fillStyle = 'rgba(43,36,30,0.28)'; g.fillRect(0, r * ch, w, 1);
}
var rnd = U.seeded(U.hash(key));
for (var row = 0; row < rows; row++) {
for (var i = 0; i < cols; i++) {
var wx = i * cw + 6, wy = row * ch + 6, ww = cw - 12, wh = ch - 13;
g.fillStyle = 'rgba(43,36,30,0.18)';
g.fillRect(wx - 1, wy + wh + 1, ww + 2, 3);
g.fillStyle = '#f6efe0';
g.fillRect(wx - 2, wy + wh - 1, ww + 4, 2);
g.fillStyle = INK;
g.fillRect(wx - 1.5, wy - 1.5, ww + 3, wh + 3);
g.fillStyle = win;
g.fillRect(wx, wy, ww, wh);
g.fillStyle = 'rgba(255,255,255,0.34)';
g.fillRect(wx, wy, ww, 4);
g.fillRect(wx + 2, wy + 5, Math.max(3, ww * 0.3), wh - 8);
g.fillStyle = '#f8f2e6';
g.fillRect(wx + Math.floor(ww / 2) - 1, wy, 2, wh);
g.fillRect(wx, wy + Math.floor(wh * 0.48), ww, 2);
if (!ghost && rnd() < 0.72) {
eg.fillStyle = rnd() < 0.5 ? '#ffe199' : '#ffbf66';
eg.fillRect(wx + 1, wy + 1, ww - 2, wh - 2);
}
}
}
if (awning && rows >= 1) {
var ay = h - 10;
for (var sx = 0; sx < w; sx += 8) {
g.fillStyle = (sx / 8) % 2 === 0 ? awning : '#faf4e6';
g.fillRect(sx, ay, 8, 5);
}
g.fillStyle = INK;
g.fillRect(0, ay, w, 1);
g.fillRect(0, ay + 5, w, 1);
}
var tex = new T.CanvasTexture(c);
tex.colorSpace = T.SRGBColorSpace;
tex.anisotropy = 4;
var etex = new T.CanvasTexture(ec);
etex.colorSpace = T.SRGBColorSpace;
var m = new T.MeshToonMaterial({
map: tex,
emissive: new T.Color('#ffb84d'),
emissiveMap: etex,
emissiveIntensity: nightAmount * 0.85,
gradientMap: toonGrad,
transparent: !!ghost,
opacity: ghost ? 0.48 : 1,
});
texs[key] = m;
if (!ghost) nightMats.push(m);
return m;
}
var roofTexs = {};
function roofMat(color, ghost) {
var key = 'r|' + color + (ghost ? '|g' : '');
if (roofTexs[key]) return roofTexs[key];
var c = document.createElement('canvas'); c.width = 64; c.height = 64;
var g = c.getContext('2d');
g.fillStyle = color; g.fillRect(0, 0, 64, 64);
for (var y = 0; y < 64; y += 8) {
g.fillStyle = (y / 8) % 2 ? 'rgba(255,250,240,0.08)' : 'rgba(43,36,30,0.09)';
g.fillRect(0, y, 64, 4);
g.fillStyle = 'rgba(43,36,30,0.22)';
g.fillRect(0, y + 7, 64, 1);
var off = ((y / 8) % 2) * 8;
for (var x = off; x < 64; x += 16) g.fillRect(x, y, 1, 8);
}
var tex = new T.CanvasTexture(c);
tex.colorSpace = T.SRGBColorSpace;
tex.wrapS = tex.wrapT = T.RepeatWrapping;
tex.repeat.set(2, 2);
roofTexs[key] = new T.MeshToonMaterial({
color: '#ffffff',
map: tex,
gradientMap: toonGrad,
transparent: !!ghost,
opacity: ghost ? 0.46 : 1,
});
return roofTexs[key];
}
var clockTex = null;
function clockFaceMat(ghost) {
if (!clockTex) {
var c = document.createElement('canvas'); c.width = 96; c.height = 96;
var g = c.getContext('2d');
g.fillStyle = '#fbf5e4'; g.beginPath(); g.arc(48, 48, 44, 0, Math.PI * 2); g.fill();
g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
g.lineWidth = 3;
for (var a = 0; a < 12; a++) {
var rad = a * Math.PI / 6;
g.beginPath();
g.moveTo(48 + Math.cos(rad) * 32, 48 + Math.sin(rad) * 32);
g.lineTo(48 + Math.cos(rad) * 39, 48 + Math.sin(rad) * 39);
g.stroke();
}
g.strokeStyle = '#7c2d12'; g.lineWidth = 4; g.lineCap = 'round';
g.beginPath(); g.moveTo(48, 48); g.lineTo(48, 22); g.moveTo(48, 48); g.lineTo(66, 52); g.stroke();
g.fillStyle = INK; g.beginPath(); g.arc(48, 48, 4, 0, Math.PI * 2); g.fill();
clockTex = new T.CanvasTexture(c);
clockTex.colorSpace = T.SRGBColorSpace;
}
return new T.MeshBasicMaterial({ map: clockTex, transparent: !!ghost, opacity: ghost ? 0.5 : 1 });
}
M.setNight = function (amount) {
nightAmount = amount;
for (var i = 0; i < nightMats.length; i++) {
nightMats[i].emissiveIntensity = amount * 0.9;
}
};
function shadowed(mesh) { mesh.castShadow = true; mesh.receiveShadow = true; return mesh; }
function box(w, h, d, color, ghost, noInk) {
var m = shadowed(new T.Mesh(geoBox, typeof color === 'string' ? mat(color, ghost) : color));
m.scale.set(w, h, d);
if (!noInk) addEdges(m, geoBoxEdges, ghost);
return m;
}
function windowBox(w, h, d, wall, win, cols, rows, top, ghost, opts) {
var sideCols = Math.max(1, Math.round(cols * d / w));
var front = facadeMat(cols, rows, wall, win, ghost, opts);
var side = facadeMat(sideCols, rows, mix(wall, '#3d2e22', 0.06), win, ghost, opts);
var cap = mat(top || wall, ghost);
var m = shadowed(new T.Mesh(geoBox, [side, side, cap, cap, front, front]));
m.scale.set(w, h, d);
addEdges(m, geoBoxEdges, ghost);
return m;
}
function gable(w, rh, d, color, axis, ghost) {
var span = axis === 'x' ? d : w, len = axis === 'x' ? w : d;
var s = new T.Shape();
s.moveTo(-span / 2, 0); s.lineTo(span / 2, 0); s.lineTo(0, rh); s.closePath();
var g = new T.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
g.translate(0, 0, -len / 2);
if (axis === 'x') g.rotateY(Math.PI / 2);
var m = shadowed(new T.Mesh(g, roofMat(color, ghost)));
addEdges(m, new T.EdgesGeometry(g, 20), ghost);
return m;
}
function pyramid(w, h, color, ghost) {
var m = shadowed(new T.Mesh(geoPyramid, roofMat(color, ghost)));
m.scale.set(w, h, w);
addEdges(m, geoPyramidEdges, ghost);
return m;
}
function cyl(r, h, color, seg, ghost, noInk) {
seg = seg || 14;
var m = shadowed(new T.Mesh(cylGeo(seg), mat(color, ghost)));
m.scale.set(r, h, r);
if (!noInk && seg <= 16) addEdges(m, geoCylEdges[seg], ghost, true);
return m;
}
function dome(r, color, ghost) {
var m = shadowed(new T.Mesh(geoDome, mat(color, ghost)));
m.scale.setScalar(r);
if (!ghost) {
var hull = new T.Mesh(geoDome, inkHullMat);
hull.scale.setScalar(1.045);
m.add(hull);
}
return m;
}
function at(mesh, x, y, z) { mesh.position.set(x, y, z); return mesh; }
M.box = box; M.cyl = cyl; M.at = at; M.dome = dome; M.gable = gable; M.roofMat = roofMat;
function addPorch(g, x, z, w, h, awningColor, ghost) {
g.add(at(box(w * 0.56, h, 0.45, DOOR, ghost), x, 0.25, z + 0.08));
g.add(at(box(w, 0.28, 1.35, STONE, ghost), x, 0, z + 0.65));
g.add(at(box(w * 0.84, 0.28, 1.3, awningColor, ghost), x, h + 0.35, z + 0.58));
}
function addChimney(g, x, y, z, h, ghost) {
g.add(at(box(0.85, h, 0.85, '#b66a54', ghost), x, y, z));
g.add(at(box(1.05, 0.2, 1.05, STONE_DARK, ghost), x, y + h, z));
}
var ARCH = {};
ARCH.hall = function (p) {
var g = new T.Group();
var bh = p.fh * 0.64, rh = p.fw * 0.31;
g.add(box(p.fw + 0.8, 0.45, p.fd + 0.8, STONE, p.ghost));
g.add(at(windowBox(p.fw, bh, p.fd, p.wall, WIN_DAY, Math.max(3, Math.round(p.fw / 2.2)), 2, p.wall, p.ghost, { awning: p.roof, brick: true }), 0, 0.45, 0));
g.add(at(box(p.fw + 0.9, 0.35, p.fd + 0.9, p.trim, p.ghost), 0, bh + 0.4, 0));
g.add(at(gable(p.fw + 1.4, rh, p.fd + 1.4, p.roof, 'z', p.ghost), 0, bh + 0.72, 0));
addChimney(g, -p.fw * 0.28, bh + rh * 0.45, -p.fd * 0.16, 1.7, p.ghost);
g.add(at(box(2.0, 1.2, 1.4, p.wall, p.ghost), p.fw * 0.22, bh + rh * 0.25, p.fd * 0.28));
g.add(at(gable(2.3, 0.85, 1.7, p.roof, 'z', p.ghost), p.fw * 0.22, bh + rh * 0.25 + 1.2, p.fd * 0.28));
addPorch(g, 0, p.fd / 2, 3.8, Math.min(2.1, bh * 0.56), p.roof, p.ghost);
return { group: g, height: bh + rh + 0.9 };
};
ARCH.block = function (p) {
var g = new T.Group();
var bh = p.fh * 0.78;
var rows = Math.max(2, Math.round(bh / 2.6));
g.add(box(p.fw + 0.7, 0.45, p.fd + 0.7, STONE, p.ghost));
g.add(at(windowBox(p.fw, bh, p.fd, p.wall, WIN_DAY, Math.max(4, Math.round(p.fw / 1.9)), rows, mix(p.wall, '#ffffff', 0.25), p.ghost, { awning: p.roof }), 0, 0.45, 0));
g.add(at(box(p.fw + 0.6, 0.65, p.fd + 0.6, p.roof, p.ghost), 0, bh + 0.45, 0));
g.add(at(box(p.fw - 0.5, 0.35, p.fd - 0.5, STONE, p.ghost), 0, bh + 1.1, 0));
g.add(at(box(2.1, 1.0, 1.6, '#d9d3c5', p.ghost), -p.fw * 0.22, bh + 1.45, -p.fd * 0.1));
g.add(at(gable(2.3, 0.75, 1.8, '#85b3c9', 'x', p.ghost), p.fw * 0.18, bh + 1.45, -p.fd * 0.05)); // 玻璃採光天窗
var wingH = bh * 0.54;
var ww = p.fw * 0.34, wd = p.fd * 0.54;
g.add(at(windowBox(ww, wingH, wd, mix(p.wall, p.roof, 0.16), WIN_DAY, 2, 1, p.wall, p.ghost, { brick: true }), p.fw * 0.5 + ww * 0.42, 0.45, p.fd * 0.16));
g.add(at(gable(ww + 0.5, 1.25, wd + 0.6, p.roof, 'x', p.ghost), p.fw * 0.5 + ww * 0.42, wingH + 0.45, p.fd * 0.16));
addPorch(g, -p.fw * 0.12, p.fd / 2, 3.8, 2.0, p.roof, p.ghost);
return { group: g, height: bh + 2.4 };
};
ARCH.clock = function (p) {
var g = new T.Group();
var bh = p.fh * 0.54, rh = p.fd * 0.44;
g.add(box(p.fw + 0.9, 0.5, p.fd + 0.9, STONE, p.ghost));
g.add(at(windowBox(p.fw, bh, p.fd, p.wall, WIN_DAY, Math.max(4, Math.round(p.fw / 2)), 2, p.wall, p.ghost, { brick: true }), 0, 0.5, 0));
g.add(at(gable(p.fw + 1.2, rh, p.fd + 1.2, p.roof, 'x', p.ghost), 0, bh + 0.5, 0));
addChimney(g, -p.fw * 0.35, bh + rh * 0.55, -p.fd * 0.1, 1.8, p.ghost);
var tw = 3.2, th = bh + rh + 5.4, tz = p.fd / 2 - tw / 2 + 0.65;
g.add(at(box(tw + 0.4, 0.5, tw + 0.4, STONE_DARK, p.ghost), 0, 0, tz));
g.add(at(windowBox(tw, th, tw, mix(p.wall, '#ffffff', 0.25), WIN_DAY, 1, 2, p.wall, p.ghost), 0, 0.5, tz));
g.add(at(box(tw + 0.8, 0.5, tw + 0.8, STONE, p.ghost), 0, th + 0.5, tz));
g.add(at(pyramid(tw + 0.6, 3.6, p.roof, p.ghost), 0, th + 1.0, tz));
g.add(at(cyl(0.12, 1.2, '#c89b3c', 6, p.ghost, true), 0, th + 4.5, tz));
var fMat = clockFaceMat(p.ghost);
var face1 = new T.Mesh(geoClockFace, fMat);
face1.scale.set(1.05, 1.05, 0.7);
g.add(at(face1, 0, th - 1.3, tz + tw / 2 + 0.08));
var face2 = new T.Mesh(geoClockFace, fMat);
face2.rotation.y = Math.PI / 2;
face2.scale.set(1.05, 1.05, 0.7);
g.add(at(face2, tw / 2 + 0.08, th - 1.3, tz));
addPorch(g, 0, tz + tw / 2, 2.8, 2.0, p.roof, p.ghost);
return { group: g, height: th + 5.6 };
};
ARCH.dome = function (p) {
var g = new T.Group();
var bh = p.fh * 0.54;
g.add(box(p.fw + 1.0, 0.55, p.fd + 1.0, STONE, p.ghost));
g.add(at(windowBox(p.fw, bh, p.fd, p.wall, WIN_DAY, Math.max(4, Math.round(p.fw / 2.2)), 1, mix(p.wall, '#ffffff', 0.25), p.ghost), 0, 0.55, 0));
g.add(at(box(p.fw + 0.8, 0.5, p.fd + 0.8, STONE, p.ghost), 0, bh + 0.55, 0));
var r = Math.min(p.fw, p.fd) * 0.42;
g.add(at(cyl(r, 1.6, mix(p.wall, '#ffffff', 0.22), 14, p.ghost), 0, bh + 1.05, 0));
g.add(at(dome(r * 1.03, p.roof, p.ghost), 0, bh + 2.6, 0));
g.add(at(cyl(r * 0.24, 0.9, '#f6efe0', 8, p.ghost), 0, bh + 2.55 + r, 0));
g.add(at(cyl(0.11, 1.5, '#c89b3c', 6, p.ghost, true), 0, bh + 3.4 + r, 0));
var pw = p.fw * 0.68;
for (var i = -1.5; i <= 1.5; i += 1) {
g.add(at(cyl(0.28, bh * 0.94, '#faf4e8', 8, p.ghost), i * (p.fw * 0.16), 0.55, p.fd / 2 + 1.05));
}
g.add(at(box(pw, 0.48, 1.8, STONE, p.ghost), 0, bh * 0.94 + 0.55, p.fd / 2 + 0.85));
g.add(at(gable(pw + 0.3, 1.65, 1.9, p.roof, 'z', p.ghost), 0, bh * 0.94 + 1.02, p.fd / 2 + 0.85));
g.add(at(box(pw + 0.6, 0.35, 2.3, STONE_DARK, p.ghost), 0, 0, p.fd / 2 + 1.1));
return { group: g, height: bh + 4.4 + r };
};
ARCH.arena = function (p) {
var g = new T.Group();
var bh = p.fh * 0.52;
g.add(box(p.fw + 0.8, 0.45, p.fd + 0.8, STONE, p.ghost));
g.add(at(windowBox(p.fw, bh, p.fd, p.wall, WIN_DAY, 4, 1, p.wall, p.ghost), 0, 0.45, 0));
var roofG = new T.CylinderGeometry(p.fd / 2, p.fd / 2, p.fw + 0.9, 14, 1, false, 0, Math.PI);
roofG.rotateZ(Math.PI / 2); roofG.scale(1, 0.44, 1);
var roofMesh = shadowed(new T.Mesh(roofG, roofMat(p.roof, p.ghost)));
addEdges(roofMesh, new T.EdgesGeometry(roofG, 24), p.ghost);
g.add(at(roofMesh, 0, bh + 0.45, 0));
g.add(at(box(p.fw + 0.7, 0.42, p.fd + 0.7, STONE, p.ghost), 0, bh + 0.25, 0));
var screen = new T.Mesh(geoPlane, tickerMat(p.roof, p.ghost));
screen.scale.set(p.fw * 0.68, bh * 0.58, 1);
g.add(at(screen, 0, bh * 0.58 + 0.45, p.fd / 2 + 0.14));
g.add(at(box(p.fw * 0.74, bh * 0.66, 0.24, '#2b241e', p.ghost), 0, bh * 0.24 + 0.45, p.fd / 2));
addPorch(g, p.fw * 0.34, p.fd / 2, 2.8, 1.65, p.roof, p.ghost);
return { group: g, height: bh + 0.45 + p.fd * 0.22 };
};
ARCH.tower = function (p) {
var g = new T.Group();
var floors = HT.floorsOf(p.b);
var n = Math.max(3, floors.length);
var fhh = 3.4, w = p.fw * 0.74, d = p.fd * 0.86, y = 0.65;
g.add(box(w + 1.8, 0.65, d + 1.8, STONE, p.ghost));
for (var i = 0; i < n; i++) {
var theme = storyRoof(floors[i] ? floors[i].theme : p.roof);
var planned = floors[i] && floors[i].status === 'planned';
g.add(at(windowBox(w, fhh - 0.48, d, planned ? '#e3dfd7' : p.wall, planned ? '#c4beb2' : WIN_DAY,
Math.max(4, Math.round(w / 1.45)), 1, p.wall, p.ghost, i === 0 ? { awning: theme } : null), 0, y, 0));
g.add(at(box(w + 0.55, 0.48, d + 0.55, planned ? '#c4beb2' : theme, p.ghost), 0, y + fhh - 0.48, 0));
y += fhh;
}
g.add(at(box(w * 0.54, 1.15, d * 0.54, STONE, p.ghost), -w * 0.1, y, 0));
g.add(at(gable(w * 0.58, 0.85, d * 0.58, p.roof, 'x', p.ghost), -w * 0.1, y + 1.15, 0));
g.add(at(cyl(0.55, 0.9, '#b9976f', 10, p.ghost), w * 0.24, y + 0.4, -d * 0.16));
g.add(at(cyl(0.1, 2.7, '#5a534c', 6, p.ghost, true), w * 0.24, y + 1.3, -d * 0.16));
addPorch(g, 0, d / 2, 3.6, 1.9, p.roof, p.ghost);
return { group: g, height: y + 2.2 };
};
ARCH.houses = function (p) {
var g = new T.Group();
var roofs = ['#c86b4b', '#5e8868', '#d49a47', '#6a7fa0'];
var walls = ['#f6eddc', '#efe3cc', '#f4e6d4', '#ede4d5'];
var spots = [[-0.29, -0.18], [0.29, -0.18], [-0.25, 0.22], [0.3, 0.2]];
var top = 0;
g.add(box(p.fw + 0.6, 0.22, p.fd + 0.6, STONE, p.ghost));
spots.forEach(function (s, i) {
var w = p.fw * 0.31, d = p.fd * 0.36, h = 2.4 + (i % 2) * 0.55;
var house = new T.Group();
house.add(windowBox(w, h, d, walls[i], WIN_DAY, 2, 1, walls[i], p.ghost, { brick: i % 2 === 0 }));
house.add(at(gable(w + 0.7, w * 0.44, d + 0.7, roofs[i], i % 2 ? 'x' : 'z', p.ghost), 0, h, 0));
addChimney(house, w * 0.22, h + w * 0.22, -d * 0.12, 1.0, p.ghost);
house.add(at(box(0.8, 1.25, 0.3, DOOR, p.ghost), 0, 0, d / 2 + 0.06));
house.position.set(s[0] * p.fw, 0.22, s[1] * p.fd);
g.add(house);
top = Math.max(top, h + w * 0.44 + 0.4);
});
return { group: g, height: top };
};
M.building = function (b, S) {
var d = HT.district(b.district);
var ghost = b.status === 'planned';
var rnd = U.seeded(U.hash(b.id));
var p = {
b: b, ghost: ghost, rnd: rnd,
fw: b.slot.w * S * 0.8, fd: b.slot.w * S * 0.5, fh: b.slot.h * S * 0.85,
wall: storyWall(d.soft), roof: storyRoof(d.color), trim: storyTrim(d.color),
};
if (ghost) { p.wall = '#ece9e2'; p.roof = '#94a3b8'; p.trim = '#cbd5e1'; }
var arch = HT.archOf(b);
var out = ARCH[arch](p);
if (ghost) {
[[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (c) {
var cone = new T.Mesh(geoCone, mat('#e67e3b'));
cone.castShadow = true;
out.group.add(at(cone, c[0] * (p.fw / 2 + 1), 0.55, c[1] * (p.fd / 2 + 1)));
});
}
out.fw = p.fw; out.fd = p.fd; out.arch = arch;
return out;
};
M.cottage = function (w, d, h, wall, roof, axis, awning) {
var g = new T.Group();
g.add(box(w + 0.35, 0.26, d + 0.35, STONE));
var cols = Math.max(2, Math.round(w / 2.2));
var rows = h > 3.6 ? 2 : 1;
g.add(at(windowBox(w, h, d, wall, WIN_DAY, cols, rows, wall, false, { awning: awning || '', brick: rows === 1 }), 0, 0.26, 0));
var rh = Math.min(w, d) * 0.42;
g.add(at(gable(w + 0.65, rh, d + 0.65, roof, axis || 'z'), 0, h + 0.26, 0));
addChimney(g, -w * 0.24, h + rh * 0.55, -d * 0.14, 1.05);
g.add(at(box(0.85, 1.35, 0.3, DOOR), 0, 0.26, d / 2 + 0.06));
return g;
};
M.baseballField = function (w, d) {
var g = new T.Group();
g.add(box(w, 0.18, d, '#cfc4ac'));
g.add(at(box(w - 0.8, 0.14, d - 0.8, '#6e9451'), 0, 0.16, 0));
var r = Math.min(w, d) * 0.43;
var outfield = new T.Shape();
outfield.moveTo(0, 0);
outfield.absarc(0, 0, r * 1.82, Math.PI * 0.05, Math.PI * 0.45, false);
outfield.closePath();
var og = new T.ShapeGeometry(outfield, 18); og.rotateX(-Math.PI / 2);
var om = new T.Mesh(og, mat('#8ab365'));
om.position.set(-w * 0.36, 0.33, d * 0.36); om.receiveShadow = true;
g.add(om);
var dirt = box(r * 1.24, 0.09, r * 1.24, '#d9a46f', false, true);
dirt.rotation.y = Math.PI / 4;
dirt.position.set(-w * 0.08, 0.35, d * 0.06);
g.add(dirt);
var inGrass = box(r * 0.74, 0.10, r * 0.74, '#83ab5f', false, true);
inGrass.rotation.y = Math.PI / 4;
inGrass.position.set(-w * 0.08, 0.36, d * 0.06);
g.add(inGrass);
var foul1 = box(r * 1.75, 0.06, 0.18, '#faf6ea', false, true);
foul1.position.set(-w * 0.36 + r * 0.87, 0.38, d * 0.36);
g.add(foul1);
var foul3 = box(0.18, 0.06, r * 1.5, '#faf6ea', false, true);
foul3.position.set(-w * 0.36, 0.38, d * 0.36 - r * 0.75);
g.add(foul3);
g.add(at(cyl(0.58, 0.15, '#d9a46f', 10, false, true), -w * 0.08, 0.37, d * 0.06));
[[0, 0.6], [0.6, 0], [0, -0.6], [-0.6, 0]].forEach(function (b) {
g.add(at(box(0.46, 0.13, 0.46, '#ffffff', false, true), -w * 0.08 + b[0] * r, 0.39, d * 0.06 + b[1] * r));
});
g.add(at(box(3.4, 1.15, 1.3, '#b85c42'), -w * 0.32, 0.3, d * 0.32));
g.add(at(box(2.6, 1.1, 0.9, '#4e6d85'), w * 0.28, 0.3, -d * 0.32));
[[-w * 0.42, -d * 0.38], [w * 0.42, d * 0.36]].forEach(function (lp) {
g.add(at(cyl(0.11, 3.6, '#5c5852', 6, false, true), lp[0], 0.2, lp[1]));
g.add(at(box(0.95, 0.42, 0.3, '#fff3c4'), lp[0], 3.7, lp[1]));
});
return g;
};
M.waterTower = function () {
var g = new T.Group();
g.add(box(3.8, 0.28, 3.8, STONE));
[[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]].forEach(function (c) {
g.add(at(box(0.24, 4.6, 0.24, '#6e645b'), c[0], 0.28, c[1]));
});
g.add(at(box(2.7, 0.2, 2.7, '#6e645b'), 0, 2.6, 0));
g.add(at(cyl(1.7, 0.28, '#8a7a68', 12), 0, 4.7, 0));
g.add(at(cyl(1.55, 2.6, '#bfa07a', 12), 0, 4.98, 0));
g.add(at(cyl(1.6, 0.16, '#4d463f', 12, false, true), 0, 5.7, 0));
g.add(at(cyl(1.6, 0.16, '#4d463f', 12, false, true), 0, 6.8, 0));
var roof = new T.Mesh(new T.ConeGeometry(1.85, 1.45, 12), roofMat('#637a8c'));
roof.position.y = 8.3; roof.castShadow = true;
addEdges(roof, new T.EdgesGeometry(roof.geometry, 26));
g.add(roof);
return g;
};
M.gazebo = function (roofColor) {
var g = new T.Group();
g.add(cyl(2.1, 0.35, STONE, 8));
for (var i = 0; i < 6; i++) {
var a = i * Math.PI / 3;
g.add(at(cyl(0.11, 2.1, '#f4ebd9', 6, false, true), Math.cos(a) * 1.55, 0.35, Math.sin(a) * 1.55));
}
var r = new T.Mesh(new T.ConeGeometry(2.4, 1.5, 8), roofMat(roofColor || '#b85a43'));
r.position.y = 3.15; r.castShadow = true;
addEdges(r, new T.EdgesGeometry(r.geometry, 22));
g.add(r);
return g;
};
M.cafePatio = function (w, d) {
var g = new T.Group();
g.add(box(w, 0.2, d, '#dfd5bf'));
var cols = ['#c85a46', '#4c7c92', '#d29743'];
[[-0.28, -0.2], [0.25, -0.15], [0, 0.24]].forEach(function (p, i) {
var ux = p[0] * w, uz = p[1] * d;
g.add(at(cyl(0.55, 0.5, '#f6efe0', 8, false, true), ux, 0.2, uz));
g.add(at(cyl(0.08, 1.65, '#594b3e', 6, false, true), ux, 0.2, uz));
var umb = new T.Mesh(new T.ConeGeometry(1.15, 0.55, 8), mat(cols[i]));
umb.position.set(ux, 2.0, uz); umb.castShadow = true;
addEdges(umb, new T.EdgesGeometry(umb.geometry, 22), false, true);
g.add(umb);
});
return g;
};
M.greenhouse = function (w, d) {
var g = new T.Group();
g.add(box(w + 0.4, 0.3, d + 0.4, STONE));
g.add(at(box(w, 1.6, d, '#b7dce8'), 0, 0.3, 0));
g.add(at(gable(w + 0.2, 1.25, d + 0.2, '#8fc1d4', 'x'), 0, 1.9, 0));
return g;
};
M.parkBench = function () {
var g = new T.Group();
g.add(at(box(1.5, 0.22, 0.55, '#a66d43'), 0, 0.32, 0));
g.add(at(box(1.5, 0.42, 0.14, '#8f5b35'), 0, 0.48, -0.22));
g.add(at(box(0.14, 0.35, 0.52, '#3d3732', false, true), -0.62, 0, 0));
g.add(at(box(0.14, 0.35, 0.52, '#3d3732', false, true), 0.62, 0, 0));
return g;
};
M.miniFountain = function () {
var g = new T.Group();
g.add(cyl(2.2, 0.22, STONE, 12));
g.add(at(cyl(1.75, 0.46, '#cfc3ab', 12), 0, 0.22, 0));
g.add(at(cyl(1.45, 0.5, '#6cb8d4', 12, false, true), 0, 0.24, 0));
g.add(at(cyl(0.42, 1.05, '#efe6d2', 8), 0, 0.45, 0));
g.add(at(cyl(0.16, 1.15, '#eff9fc', 8, false, true), 0, 1.2, 0));
return g;
};
M.treeProp = function (leafColor) {
var g = new T.Group();
g.add(cyl(0.24, 1.2, '#7b5438', 6, false, true));
var col = leafColor || '#668f4a';
var crown = shadowed(new T.Mesh(new T.IcosahedronGeometry(1.38, 1), mat(col)));
crown.position.y = 2.25;
var hull = new T.Mesh(crown.geometry, inkHullMat);
hull.scale.setScalar(1.075);
crown.add(hull);
g.add(crown);
return g;
};
M.benchCorner = function () {
var g = new T.Group();
g.add(box(3.4, 0.16, 2.6, STONE));
g.add(at(M.parkBench(), 0, 0.16, -0.35));
g.add(at(box(0.7, 0.42, 0.7, '#b8684b'), -1.15, 0.16, 0.55));
g.add(at(box(0.7, 0.42, 0.7, '#b8684b'), 1.15, 0.16, 0.55));
g.add(at(cyl(0.45, 0.45, '#5d8b49', 8, false, true), -1.15, 0.55, 0.55));
g.add(at(cyl(0.45, 0.45, '#d4953d', 8, false, true), 1.15, 0.55, 0.55));
return g;
};
M.upgradeKit = function (level, fw, fd, height, accent) {
var g = new T.Group();
if (level < 2) return g;
var flagCol = storyRoof(accent || '#c85a46');
[-fw * 0.28, fw * 0.28].forEach(function (ox) {
g.add(at(box(0.55, 1.35, 0.55, STONE), ox, 0, fd / 2 + 1.05));
var lamp = new T.Mesh(new T.SphereGeometry(0.32, 8, 6), basicMat('#ffe38f'));
g.add(at(lamp, ox, 1.55, fd / 2 + 1.05));
g.add(at(box(1.3, 0.48, 0.65, '#b6684c'), ox * 1.45, 0, fd / 2 + 0.55));
g.add(at(box(1.15, 0.36, 0.52, '#5c8c49', false, true), ox * 1.45, 0.46, fd / 2 + 0.55));
});
var poleX = fw * 0.24, poleZ = -fd * 0.14;
g.add(at(cyl(0.08, 2.8, '#5a5046', 6, false, true), poleX, height - 0.6, poleZ));
g.add(at(box(1.4, 0.72, 0.12, flagCol), poleX + 0.72, height + 1.35, poleZ));
if (level >= 3) {
g.add(at(cyl(0.82, 0.42, '#e6d8bd', 10), 0, height - 0.2, 0));
g.add(at(dome(0.84, '#d9a336'), 0, height + 0.2, 0));
g.add(at(cyl(0.11, 1.45, '#f2c85b', 6, false, true), 0, height + 1.0, 0));
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) {
var px = c[0] * (fw / 2 + 0.85), pz = c[1] * (fd / 2 + 0.85);
g.add(at(box(0.52, 0.95, 0.52, STONE), px, 0, pz));
g.add(at(dome(0.3, '#d9a336'), px, 0.95, pz));
});
var ringGeo = new T.RingGeometry(Math.max(fw, fd) * 0.62, Math.max(fw, fd) * 0.7, 36);
ringGeo.rotateX(-Math.PI / 2);
var aura = new T.Mesh(ringGeo, basicMat('#e5b246', { transparent: true, opacity: 0.48 }));
aura.position.y = 0.08;
g.add(aura);
}
return g;
};
var tickers = {};
function tickerMat(accent, ghost) {
var key = accent + (ghost ? 'g' : '');
if (tickers[key]) return tickers[key];
var c = document.createElement('canvas'); c.width = 256; c.height = 96;
var g = c.getContext('2d');
g.fillStyle = '#18212e'; g.fillRect(0, 0, 256, 96);
var rnd = U.seeded(U.hash(accent));
g.strokeStyle = '#52c48c'; g.lineWidth = 3; g.beginPath();
var y = 60;
for (var x = 8; x <= 150; x += 10) { y = U.clamp(y + rnd(-14, 12), 14, 82); if (x === 8) g.moveTo(x, y); else g.lineTo(x, y); }
g.stroke();
for (var i = 0; i < 7; i++) {
var h = rnd(14, 70);
g.fillStyle = i % 3 === 1 ? '#e26a5b' : accent;
g.fillRect(166 + i * 12, 86 - h, 8, h);
}
var tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
tickers[key] = new T.MeshBasicMaterial({ map: tex, transparent: !!ghost, opacity: ghost ? 0.5 : 1 });
return tickers[key];
}
function wheels(g, len, wid) {
[[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (c) {
g.add(at(new T.Mesh(geoWheel, mat('#2b241e')), c[0] * len * 0.32, 0.34, c[1] * wid * 0.5));
});
}
M.bus = function (body, roof) {
var g = new T.Group();
g.add(at(box(5.0, 1.9, 2.0, body), 0, 0.35, 0));
g.add(at(box(5.06, 0.75, 2.06, '#2b3a4a'), 0, 1.25, 0));
g.add(at(box(5.0, 0.3, 2.0, roof), 0, 2.25, 0));
g.add(at(box(0.12, 0.3, 1.3, '#fde68a', false, true), 2.52, 0.6, 0));
wheels(g, 5.0, 2.0);
return g;
};
M.car = function (body) {
var g = new T.Group();
g.add(at(box(2.9, 0.75, 1.5, body), 0, 0.3, 0));
g.add(at(box(1.5, 0.65, 1.3, mix(body, '#faf4e6', 0.58)), -0.15, 1.05, 0));
wheels(g, 2.9, 1.5);
return g;
};
M.van = function (body) {
var g = new T.Group();
g.add(at(box(2.4, 1.55, 1.6, body), -0.45, 0.32, 0));
g.add(at(box(1.0, 1.05, 1.5, mix(body, '#faf4e6', 0.62)), 1.25, 0.32, 0));
wheels(g, 3.3, 1.6);
return g;
};
M.playerCar = function () {
var g = new T.Group();
g.add(at(box(3.2, 0.72, 1.56, '#2a8f6a'), 0, 0.30, 0));
g.add(at(box(3.22, 0.06, 0.30, '#faf4e6', false, true), 0, 1.02, 0));
g.add(at(box(1.42, 0.56, 1.26, '#faf4e6'), -0.22, 1.02, 0));
g.add(at(box(1.48, 0.42, 1.30, '#2b3a4a', false, true), -0.18, 1.05, 0));
g.add(at(box(0.56, 0.12, 1.28, '#faf4e6', false, true), -0.22, 1.58, 0));
wheels(g, 3.2, 1.56);
var headMat = basicMat('#fde68a');
var tailMat = basicMat('#e05246');
var coneMat = basicMat('#fde68a', { transparent: true, opacity: 0.24, depthWrite: false, side: T.DoubleSide });
var beamGeo = new T.ConeGeometry(1.05, 3.6, 12, 1, true);
beamGeo.rotateZ(Math.PI / 2); beamGeo.scale(0.35, 1, 1);
[-0.46, 0.46].forEach(function (z) {
var hl = new T.Mesh(geoBox, headMat);
hl.scale.set(0.12, 0.22, 0.32); hl.position.set(1.62, 0.51, z); g.add(hl);
var tl = new T.Mesh(geoBox, tailMat);
tl.scale.set(0.10, 0.20, 0.30); tl.position.set(-1.62, 0.52, z); g.add(tl);
var beam = new T.Mesh(beamGeo, coneMat);
beam.position.set(3.45, 0.34, z); g.add(beam);
});
return g;
};
M.playerPerson = function () {
var g = new T.Group();
var legGeo = new T.CylinderGeometry(0.11, 0.10, 0.54, 7); legGeo.translate(0, -0.27, 0);
var armGeo = new T.CylinderGeometry(0.09, 0.08, 0.48, 7); armGeo.translate(0, -0.24, 0);
var legL = new T.Mesh(legGeo, mat('#2b241e')); legL.position.set(0, 0.54, -0.13); legL.castShadow = true;
var legR = new T.Mesh(legGeo, mat('#2b241e')); legR.position.set(0, 0.54, 0.13); legR.castShadow = true;
var armL = new T.Mesh(armGeo, mat('#1d6b57')); armL.position.set(0, 1.12, -0.34); armL.castShadow = true;
var armR = new T.Mesh(armGeo, mat('#1d6b57')); armR.position.set(0, 1.12, 0.34); armR.castShadow = true;
var torsoGeo = new T.CylinderGeometry(0.26, 0.33, 0.68, 8); torsoGeo.translate(0, 0.34, 0);
var torso = shadowed(new T.Mesh(torsoGeo, mat('#1d6b57'))); torso.position.set(0, 0.52, 0);
var scarf = shadowed(cyl(0.28, 0.14, '#d49a3a', 10, false, true)); scarf.position.set(0, 1.16, 0);
var pack = at(box(0.26, 0.52, 0.44, '#3b7ea1'), -0.32, 0.60, 0);
var head = shadowed(new T.Mesh(new T.SphereGeometry(0.28, 10, 8), mat('#f4d5b5')));
head.position.set(0, 1.48, 0);
var cap = shadowed(dome(0.29, '#d98a36')); cap.position.set(0, 1.54, 0);
var visor = at(box(0.28, 0.07, 0.40, '#d98a36', false, true), 0.24, 1.55, 0);
g.add(legL, legR, armL, armR, torso, scarf, pack, head, cap, visor);
g.scale.setScalar(1.45);
g.userData.limbs = { legL: legL, legR: legR, armL: armL, armR: armR };
return g;
};
var bodyGeo, headGeo;
M.person = function (color) {
if (!bodyGeo) {
bodyGeo = new T.CylinderGeometry(0.26, 0.36, 1.05, 8); bodyGeo.translate(0, 0.52, 0);
headGeo = new T.SphereGeometry(0.3, 10, 8); headGeo.translate(0, 1.32, 0);
}
var g = new T.Group();
var b = new T.Mesh(bodyGeo, mat(color)); b.castShadow = true;
var h = new T.Mesh(headGeo, mat('#f4d5b5')); h.castShadow = true;
g.add(b); g.add(h);
return g;
};
M.bird = function (color) {
if (!geoWing) {
geoWing = new T.BufferGeometry();
geoWing.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0.5, 0, 0, -0.5, 1.5, 0, -0.1], 3));
geoWing.computeVertexNormals();
}
var g = new T.Group();
var m = basicMat(color, { side: T.DoubleSide });
var l = new T.Mesh(geoWing, m), r = new T.Mesh(geoWing, m);
r.scale.x = -1;
g.add(l); g.add(r);
g.userData.wings = [l, r];
return g;
};
})();
