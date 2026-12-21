/* js/town3d_world.js */
(function () {
'use strict';
var T = window.THREE;
var HT = window.CAMPUS_3D;
if (!HT) return;
var U = HT.util, D = HT.data, M = HT.models;
var S = 0.1;                                   // 地圖 px → 世界單位
var MW = D.map.W, MH = D.map.H;
function wx(x) { return (x - MW / 2) * S; }
function wz(y) { return (y - MH / 2) * S; }
var HOME = { az: 0.56, el: 0.68 };             // 經典等距小鎮視角
var PAD_Y = 0.34;                              // 學區街廓頂面高度
var ROAD_W = { main: 5.0, ave: 4.4, st: 3.6 };
var PEOPLE_COLORS = ['#4a78a8', '#c85a46', '#4c8c6e', '#d2953d', '#7c6699', '#b86a7a', '#4a8ca3'];
var st = {
root: null, canvas: null, renderer: null, scene: null, cam: null, raf: 0, running: false, lastT: 0, time: 0,
az: HOME.az, el: HOME.el, zoom: 1, target: null, baseViewH: 200, w: 1, h: 1,
spin: false, labelsOn: true, tween: null, hoverId: null, selId: null, hoverXY: null, hoverDirty: false,
camDirty: true, labelsDirty: true, uiBlockers: [], doorTipId: null,
ctrlMode: 'cam', nearId: null, player: null,
tod: 'afternoon', simSpeed: 1, lights: null, lampBulbMat: null,
bld: {}, bldList: [], propBoxes: [], movers: [], birds: [], idlers: [], bus: null, graph: null,
labels: [], zoneLabels: [], bldLabels: [], cards: [], ring: null,
};
var tmpV = null;
function rrShape(x0, z0, x1, z1, r) {
var s = new T.Shape();
var a = x0, b = -z1, c = x1, d = -z0;
s.moveTo(a + r, b); s.lineTo(c - r, b); s.quadraticCurveTo(c, b, c, b + r);
s.lineTo(c, d - r); s.quadraticCurveTo(c, d, c - r, d);
s.lineTo(a + r, d); s.quadraticCurveTo(a, d, a, d - r);
s.lineTo(a, b + r); s.quadraticCurveTo(a, b, a + r, b);
return s;
}
function slab(shape, y0, h, color, cast, inkRim) {
var g = new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 10 });
g.rotateX(-Math.PI / 2);
var m = new T.Mesh(g, M.mat(color));
m.position.y = y0; m.receiveShadow = true; m.castShadow = !!cast;
if (inkRim) M.addEdges(m, new T.EdgesGeometry(g, 32), false, true);
return m;
}
function lakeShape() {
var nums = (D.map.lake.d.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
var s = new T.Shape();
s.moveTo(wx(nums[0]), -wz(nums[1]));
for (var i = 2; i + 5 < nums.length; i += 6) {
s.bezierCurveTo(wx(nums[i]), -wz(nums[i + 1]), wx(nums[i + 2]), -wz(nums[i + 3]), wx(nums[i + 4]), -wz(nums[i + 5]));
}
return s;
}
function buildWorld() {
var sc = st.scene;
var meadow = new T.Mesh(new T.PlaneGeometry(580, 400), M.mat('#8da466'));
meadow.rotation.x = -Math.PI / 2;
meadow.position.y = -0.35;
meadow.receiveShadow = true;
sc.add(meadow);
[[-170, -75, 76, 52, '#99af71'], [168, -68, 74, 58, '#83995d'], [-168, 66, 72, 54, '#849b5f'],
[165, 72, 80, 48, '#97ad6e'], [0, -104, 150, 44, '#95ab6d'], [8, 102, 165, 42, '#869d60']].forEach(function (p) {
var patch = new T.Mesh(new T.PlaneGeometry(p[2], p[3]), M.mat(p[4]));
patch.rotation.x = -Math.PI / 2;
patch.position.set(p[0], -0.31, p[1]);
patch.receiveShadow = true;
sc.add(patch);
});
sc.add(slab(rrShape(-130, -66, 130, 67, 8), -0.32, 0.34, '#98ae70', false, true));
var ASPHALT = '#52504b';
var CURB = '#d9cfba';
D.map.roads.forEach(function (r) {
var x1 = wx(r[0]), z1 = wz(r[1]), x2 = wx(r[2]), z2 = wz(r[3]);
var wd = ROAD_W[r[4]] || 3.6, len = Math.hypot(x2 - x1, z2 - z1);
var ang = -Math.atan2(z2 - z1, x2 - x1);
var curb = M.box(len + wd + 1.1, 0.09, wd + 1.1, CURB, false, true);
curb.castShadow = false;
curb.position.set((x1 + x2) / 2, -0.01, (z1 + z2) / 2);
curb.rotation.y = ang;
sc.add(curb);
var road = M.box(len + wd, 0.13, wd, ASPHALT, false, true);
road.castShadow = false;
road.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
road.rotation.y = ang;
sc.add(road);
});
buildRoadMarkings();
Object.keys(D.map.zones).forEach(function (zid) {
var z = D.map.zones[zid], b = z.box, d = HT.district(zid);
var x0 = wx(b[0]), z0 = wz(b[1]), x1 = wx(b[2]), z1 = wz(b[3]);
sc.add(slab(rrShape(x0, z0, x1, z1, 2.4), 0, PAD_Y, '#ddd3bd', false, true));
var lawnCol = M.mix(d.soft, '#9cb374', 0.62);
sc.add(slab(rrShape(x0 + 0.95, z0 + 0.95, x1 - 0.95, z1 - 0.95, 1.8), PAD_Y - 0.01, 0.05, lawnCol, false, false));
var sg = z.sign || [b[0] + 20, b[1] + 14];
addLabel({ text: d.name, cls: 'zone', color: '#2b241e', bg: M.mix(d.soft, '#faf5e8', 0.45), accent: d.color,
pos: new T.Vector3(wx(sg[0]), PAD_Y + 0.2, wz(sg[1] + 8)) });
});
var shape = lakeShape();
var rim = slab(shape, 0, 0.28, '#d9ceb5', false, true);
var lc = { x: wx(1120), z: wz(226) };
rim.scale.set(1.038, 1, 1.075); rim.position.x = lc.x * (1 - 1.038); rim.position.z = lc.z * (1 - 1.075);
sc.add(rim);
var water = slab(shape, 0.14, 0.16, '#6bb2cb', false, true);
sc.add(water);
[[-24, -41, 4.2], [-17, -36, 3.0], [-4, -44, 3.8], [6, -34, 4.0], [-19, -32, 2.6]].forEach(function (w) {
var rip = new T.Mesh(new T.PlaneGeometry(w[2], 0.22), M.basicMat('#d9f1fa', { transparent: true, opacity: 0.72 }));
rip.rotation.x = -Math.PI / 2; rip.position.set(w[0], 0.315, w[1]);
sc.add(rip);
});
var br = D.map.lake.bridge;
if (br) {
var bl = (br.y2 - br.y1) * S + 2.2;
var bx = wx(br.x), bz = wz((br.y1 + br.y2) / 2);
var deck = M.box(2.6, 0.42, bl, '#c8925a'); deck.position.set(bx, 0.55, bz); sc.add(deck);
[-1.25, 1.25].forEach(function (o) {
var rail = M.box(0.18, 0.75, bl, '#8c5f3b'); rail.position.set(bx + o, 0.96, bz); sc.add(rail);
});
}
if (D.map.lake.island) {
var ix = wx(D.map.lake.island[0]), iz = wz(D.map.lake.island[1]);
var isl = M.cyl(2.8, 0.55, '#9ab56e', 14); isl.position.set(ix, 0.1, iz); sc.add(isl);
var pier = M.box(2.6, 0.18, 1.1, '#b88454'); pier.position.set(ix - 2.6, 0.28, iz + 1.2); sc.add(pier);
var boat = M.box(1.7, 0.35, 0.75, '#c45b44'); boat.position.set(ix - 4.4, 0.24, iz + 1.7); boat.rotation.y = 0.25; sc.add(boat);
}
addLabel({ text: '學園湖', cls: 'zone', color: '#1f546e', bg: '#e6f4f8', accent: '#3d8aa8', pos: new T.Vector3(wx(980), 0.5, wz(226)) });
var P = D.map.plaza, px = wx(P.x), pz = wz(P.y), lr = P.laneR * S;
var rCurb = new T.Mesh(new T.RingGeometry(lr - 2.9, lr + 2.9, 48), M.mat(CURB));
rCurb.rotation.x = -Math.PI / 2; rCurb.position.set(px, 0.07, pz); rCurb.receiveShadow = true; sc.add(rCurb);
var ring = new T.Mesh(new T.RingGeometry(lr - 2.5, lr + 2.5, 48), M.mat(ASPHALT));
ring.rotation.x = -Math.PI / 2; ring.position.set(px, 0.13, pz); ring.receiveShadow = true; sc.add(ring);
var isle = M.cyl(lr - 2.5, 0.38, '#e3d9c3', 28); isle.position.set(px, 0, pz); sc.add(isle);
var rimPool = M.cyl(2.65, 0.55, '#cfc3ab', 16); rimPool.position.set(px, 0.26, pz); sc.add(rimPool);
var pool = M.cyl(2.3, 0.62, '#6eb7d1', 16, false, true); pool.position.set(px, 0.28, pz); sc.add(pool);
var pedestal = M.cyl(0.65, 1.35, '#e8dfc9', 10); pedestal.position.set(px, 0.5, pz); sc.add(pedestal);
var jet = M.cyl(0.24, 1.6, '#eff9fc', 8, false, true); jet.position.set(px, 1.45, pz); sc.add(jet);
[0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach(function (a) {
var bn = M.parkBench();
bn.position.set(px + Math.cos(a) * 3.1, 0.38, pz + Math.sin(a) * 3.1);
bn.rotation.y = -a + Math.PI / 2;
sc.add(bn);
});
var G = D.map.gate, gx = wx(G.x), gz = wz(G.y) + 2.6;
[-5.2, 5.2].forEach(function (o) {
var pil = M.box(1.8, 5.6, 1.8, '#e7dcc5'); pil.position.set(gx + o, 0, gz); sc.add(pil);
var cap = M.box(2.3, 0.55, 2.3, '#b8563f'); cap.position.set(gx + o, 5.6, gz); sc.add(cap);
});
var beam = M.box(12.6, 1.35, 1.6, '#2a6f59'); beam.position.set(gx, 4.35, gz); sc.add(beam);
var roof = M.gable(13.2, 1.0, 2.2, '#b8563f', 'x'); roof.position.set(gx, 5.7, gz); sc.add(roof);
addLabel({ text: '校門', cls: 'zone', color: '#1d5a48', bg: '#e6f2ec', accent: '#2a6f59', pos: new T.Vector3(gx, 7.2, gz) });
var pk = D.map.parking;
if (pk) {
var px0 = wx(pk[0]), pz0 = wz(pk[1]), px1 = wx(pk[0] + pk[2]), pz1 = wz(pk[1] + pk[3]);
sc.add(slab(rrShape(px0, pz0, px1, pz1, 2.0), 0, 0.22, '#d9cfba', false, true));
sc.add(slab(rrShape(px0 + 0.8, pz0 + 0.8, px1 - 0.8, pz1 - 0.8, 1.4), 0.21, 0.04, '#63615c', false, false));
var parkCols = ['#c85a46', '#4a7ea6', '#d49a42', '#4c8e6d', '#7d6699'];
parkCols.forEach(function (c, i) {
var cx = wx(pk[0] + 44 + i * 52), cz = wz(pk[1] + pk[3] * 0.56);
var line = new T.Mesh(new T.PlaneGeometry(0.18, 4.4), M.basicMat('#ebe5d8'));
line.rotation.x = -Math.PI / 2; line.position.set(cx - 2.3, 0.26, cz); sc.add(line);
var car = M.car(c); car.position.set(cx, 0.25, cz); car.rotation.y = Math.PI / 2;
sc.add(car);
});
addLabel({ text: '開心車行', cls: 'zone', color: '#3b3530', bg: '#ede6d8', accent: '#645c53', pos: new T.Vector3(wx(pk[0] + pk[2] / 2), 0.5, wz(pk[1] + 18)) });
}
}
function buildRoadMarkings() {
var dashes = [];
var stripes = [];
var P = D.map.plaza, px = wx(P.x), pz = wz(P.y), lr = P.laneR * S;
D.map.roads.forEach(function (r) {
var x1 = wx(r[0]), z1 = wz(r[1]), x2 = wx(r[2]), z2 = wz(r[3]);
var dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
if (len < 6) return;
var ux = dx / len, uz = dz / len, ang = -Math.atan2(dz, dx);
for (var t = 4.5; t < len - 4.5; t += 4.2) {
var mx = x1 + ux * t, mz = z1 + uz * t;
if (Math.hypot(mx - px, mz - pz) < lr + 2.8) continue;
dashes.push({ x: mx, z: mz, ang: ang });
}
});
st.graph.list.forEach(function (n) {
if (n.nb.length < 3 || n.ring) return;
n.nb.forEach(function (nb) {
if (nb.ring) return;
var dx = nb.wx - n.wx, dz = nb.wz - n.wz, len = Math.hypot(dx, dz);
if (len < 10.5) return;
var ux = dx / len, uz = dz / len, nx = -uz, nz = ux;
var ang = -Math.atan2(dz, dx);
var cx = n.wx + ux * 3.3, cz = n.wz + uz * 3.3;
for (var k = -1.5; k <= 1.5; k += 1) {
stripes.push({ x: cx + nx * (k * 0.82), z: cz + nz * (k * 0.82), ang: ang });
}
});
});
var markMat = M.basicMat('#f4efe2');
var m4 = new T.Matrix4(), q = new T.Quaternion(), pos = new T.Vector3(), scl = new T.Vector3(1, 1, 1);
if (dashes.length) {
var dashGeo = new T.PlaneGeometry(1.9, 0.2); dashGeo.rotateX(-Math.PI / 2);
var dashMesh = new T.InstancedMesh(dashGeo, markMat, dashes.length);
dashes.forEach(function (d, i) {
pos.set(d.x, 0.142, d.z);
q.setFromAxisAngle(T.Object3D.DEFAULT_UP, d.ang);
m4.compose(pos, q, scl);
dashMesh.setMatrixAt(i, m4);
});
dashMesh.instanceMatrix.needsUpdate = true;
st.scene.add(dashMesh);
}
if (stripes.length) {
var strGeo = new T.PlaneGeometry(1.55, 0.42); strGeo.rotateX(-Math.PI / 2);
var strMesh = new T.InstancedMesh(strGeo, markMat, stripes.length);
stripes.forEach(function (s, i) {
pos.set(s.x, 0.145, s.z);
q.setFromAxisAngle(T.Object3D.DEFAULT_UP, s.ang);
m4.compose(pos, q, scl);
strMesh.setMatrixAt(i, m4);
});
strMesh.instanceMatrix.needsUpdate = true;
st.scene.add(strMesh);
}
}
function buildBuildings() {
HT.placed.forEach(function (b) {
var out = M.building(b, S);
var x = wx(b.slot.x), z = wz(b.slot.y) - out.fd / 2 - 1.2;
out.group.position.set(x, PAD_Y, z);
st.scene.add(out.group);
var box3 = new T.Box3().setFromObject(out.group);
var d = HT.district(b.district);
var rec = { b: b, group: out.group, lift: 0, box: box3, x: x, z: z, fw: out.fw, fd: out.fd, height: out.height,
top: new T.Vector3(x, PAD_Y + out.height + 1.3, z) };
st.bld[b.id] = rec;
st.bldList.push(rec);
var visitors = HT.visitorsOf(b);
var badge = visitors > 0 ? 'hot' : (b.status === 'new' ? 'up' : '');
rec.label = addLabel({
text: b.name, cls: b.status === 'planned' ? 'planned' : '', dot: d.color, badge: badge,
pos: rec.top, id: b.id,
alt: new T.Vector3(x, PAD_Y, z + out.fd / 2 + 4.2),
});
});
}
function placeProp(mesh, x, z, rotY, bw, bd) {
mesh.position.set(x, PAD_Y + 0.04, z);
if (rotY) mesh.rotation.y = rotY;
st.scene.add(mesh);
st.propBoxes.push([x - bw / 2 - 1.2, z - bd / 2 - 1.2, x + bw / 2 + 1.2, z + bd / 2 + 1.2]);
}
function buildTownLife() {
var WALLS = ['#f4ead6', '#efe1c6', '#f2e5d2', '#e9dec9', '#f6efe0'];
var ROOFS = ['#c25f45', '#5b8266', '#cc9243', '#5f7b96', '#9e5d5b', '#756689'];
var AWNS = ['#b8543d', '#4c7c92', '#528061', '#c78b39'];
function addRow(items) {
items.forEach(function (it, idx) {
var c = M.cottage(it[2], it[3], it[4], WALLS[(idx + it[5]) % WALLS.length], ROOFS[(idx * 2 + it[5]) % ROOFS.length],
it[6] || 'z', idx % 2 === 0 ? AWNS[(idx + it[5]) % AWNS.length] : '');
placeProp(c, it[0], it[1], it[7] || 0, it[2], it[3]);
});
}
placeProp(M.baseballField(16.8, 10.6), 23.2, -0.4, 0, 17.0, 10.8);
placeProp(M.gazebo('#b85a43'), 7.8, -0.6, 0, 4.6, 4.6);
addRow([
[-2.2, -1.8, 5.4, 3.8, 2.7, 1, 'x'],
[-2.0, 3.2, 5.0, 3.6, 2.4, 3, 'z'],
]);
addRow([
[-104.5, -44.8, 6.2, 4.2, 3.1, 0, 'x'],
[-94.5, -45.2, 5.8, 4.0, 2.6, 2, 'z'],
[-70.5, -44.8, 6.2, 4.2, 3.0, 4, 'x'],
[-60.2, -45.2, 5.8, 4.0, 2.7, 1, 'z'],
]);
placeProp(M.gazebo('#5c8267'), -82.5, -45.2, 0, 4.8, 4.8);
placeProp(M.parkBench(), -82.5, -41.4, 0, 1.8, 1.0);
addRow([
[33.0, -45.5, 6.4, 4.4, 3.5, 2, 'x'],
[41.8, -45.5, 5.6, 4.2, 2.9, 5, 'z'],
[79.6, -44.5, 5.4, 3.8, 2.8, 3, 'x'],
]);
placeProp(M.cafePatio(7.4, 4.6), 37.5, -39.0, 0, 7.6, 4.8);
placeProp(M.cafePatio(7.6, 5.4), -82.5, 1.2, 0, 7.8, 5.6);
placeProp(M.gazebo('#c25f45'), -106.2, 19.5, 0, 4.8, 4.8);
placeProp(M.parkBench(), -101.5, 19.5, Math.PI / 2, 1.4, 1.8);
addRow([
[48.2, 0.2, 5.6, 4.0, 2.9, 1, 'x'],
[55.6, 0.4, 5.2, 3.8, 2.5, 4, 'z'],
]);
placeProp(M.cafePatio(6.8, 4.6), 71.5, 19.5, 0, 7.0, 4.8);
placeProp(M.greenhouse(6.8, 4.2), 96.5, 0.8, 0, 7.2, 4.6);
addRow([[106.8, 0.8, 5.4, 3.8, 2.5, 2, 'z']]);
placeProp(M.gazebo('#4f8368'), -73.0, 44.0, 0, 4.6, 4.6);
placeProp(M.parkBench(), -45.2, 44.0, 0, 2.0, 1.2);
placeProp(M.waterTower(), 3.6, 43.8, 0, 4.6, 4.6);
addRow([
[10.2, 44.4, 5.2, 3.8, 2.6, 0, 'x'],
[37.8, 44.2, 5.8, 4.0, 3.0, 3, 'x'],
[45.4, 44.2, 5.2, 3.8, 2.5, 1, 'z'],
[74.2, 44.2, 5.8, 4.0, 2.8, 4, 'x'],
[109.6, 44.2, 5.4, 4.0, 2.7, 2, 'z'],
]);
var lotPad = M.box(6.4, 0.14, 7.6, '#615f5a', false, true);
placeProp(lotPad, 82.0, 44.2, 0, 6.6, 7.8);
['#c85a46', '#4a7ea6', '#d49a42'].forEach(function (col, i) {
var car = M.car(col);
car.position.set(82.0, PAD_Y + 0.18, 41.8 + i * 2.4);
st.scene.add(car);
});
}
function buildGreenery() {
var obstacles = st.propBoxes.slice();
Object.keys(st.bld).forEach(function (id) {
var bx = st.bld[id].box;
obstacles.push([bx.min.x - 2.0, bx.min.z - 2.0, bx.max.x + 2.0, bx.max.z + 3.4]);
});
var roadSegs = (D.map.roads || []).map(function (r) {
return { ax: wx(r[0]), az: wz(r[1]), bx: wx(r[2]), bz: wz(r[3]), hw: (ROAD_W[r[4]] || 3.6) / 2 + 1.8 };
});
function onRoad(x, z) {
for (var i = 0; i < roadSegs.length; i++) {
var s = roadSegs[i];
if (distToSeg(x, z, s.ax, s.az, s.bx, s.bz).d < s.hw) return true;
}
return false;
}
var TREE_COLS = ['#5b8444', '#6f9650', '#486e3b', '#7da258', '#628a49', '#c8823c', '#cf9c46'];
var cones = [], balls = [];
Object.keys(D.map.zones).forEach(function (zid) {
var b = D.map.zones[zid].box;
var x0 = wx(b[0]) + 1.8, x1 = wx(b[2]) - 1.8, z0 = wz(b[1]) + 2.4, z1 = wz(b[3]) - 1.8;
var rnd = U.seeded(U.hash('tree2:' + zid));
var want = U.clamp(Math.round((x1 - x0) * (z1 - z0) / 88), 10, 42), mine = [];
for (var tries = 0; tries < want * 9 && mine.length < want; tries++) {
var x = rnd(x0, x1), z = rnd(z0, z1), ok = !onRoad(x, z), i;
for (i = 0; ok && i < obstacles.length; i++) {
var o = obstacles[i];
if (x > o[0] && x < o[2] && z > o[1] && z < o[3]) ok = false;
}
for (i = 0; ok && i < mine.length; i++) if (Math.hypot(mine[i].x - x, mine[i].z - z) < 2.9) ok = false;
if (!ok) continue;
var col = TREE_COLS[Math.floor(rnd(0, TREE_COLS.length))];
var t = { x: x, z: z, s: rnd(0.85, 1.38), c: col };
mine.push(t);
(rnd() < 0.36 ? cones : balls).push(t);
}
});
if (D.map.lake.island) {
var ix = wx(D.map.lake.island[0]), iz = wz(D.map.lake.island[1]);
cones.push({ x: ix + 0.6, z: iz - 0.5, s: 1.05, c: '#486e3b', y: 0.62 });
balls.push({ x: ix - 0.9, z: iz + 0.4, s: 0.85, c: '#cf9c46', y: 0.62 });
}
var P = D.map.plaza, px = wx(P.x), pz = wz(P.y);
[0.78, 2.35, 3.92, 5.5].forEach(function (a, i) {
balls.push({ x: px + Math.cos(a) * 3.15, z: pz + Math.sin(a) * 3.15, s: 0.72, c: i % 2 ? '#6f9650' : '#c8823c', y: 0.38 });
});
var outRnd = U.seeded(918273);
for (var k = 0; k < 95; k++) {
var side = k % 4, ox, oz;
if (side === 0) { ox = outRnd(-155, -133); oz = outRnd(-85, 85); }
else if (side === 1) { ox = outRnd(133, 158); oz = outRnd(-85, 85); }
else if (side === 2) { ox = outRnd(-145, 145); oz = outRnd(-88, -69); }
else { ox = outRnd(-145, 145); oz = outRnd(70, 90); }
var ot = { x: ox, z: oz, s: outRnd(1.0, 1.65), c: TREE_COLS[Math.floor(outRnd(0, TREE_COLS.length))], y: -0.32 };
(outRnd() < 0.42 ? cones : balls).push(ot);
}
function instanced(geo, list, baseColor, withInkHull) {
if (!list.length) return;
var matOpts = { color: '#ffffff', gradientMap: M.toonGrad };
var mesh = new T.InstancedMesh(geo, new T.MeshToonMaterial(matOpts), list.length);
var hull = withInkHull ? new T.InstancedMesh(geo, M.inkHullMat, list.length) : null;
var m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(), col = new T.Color();
list.forEach(function (t, i) {
p.set(t.x, t.y != null ? t.y : PAD_Y, t.z);
s.set(t.s, t.s, t.s);
q.setFromAxisAngle(T.Object3D.DEFAULT_UP, (i * 1.7) % 6.28);
m4.compose(p, q, s);
mesh.setMatrixAt(i, m4);
mesh.setColorAt(i, col.set(baseColor || t.c));
if (hull) {
s.set(t.s * 1.075, t.s * 1.055, t.s * 1.075);
m4.compose(p, q, s);
hull.setMatrixAt(i, m4);
}
});
mesh.instanceMatrix.needsUpdate = true;
if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
mesh.castShadow = true; mesh.receiveShadow = false;
st.scene.add(mesh);
if (hull) {
hull.instanceMatrix.needsUpdate = true;
st.scene.add(hull);
}
}
var trunk = new T.CylinderGeometry(0.18, 0.26, 1.1, 6); trunk.translate(0, 0.55, 0);
var cone = new T.ConeGeometry(1.18, 3.1, 7); cone.translate(0, 2.5, 0);
var ball = new T.IcosahedronGeometry(1.28, 1); ball.translate(0, 2.15, 0);
instanced(trunk, cones.concat(balls), '#7b5438', false);
instanced(cone, cones, null, true);
instanced(ball, balls, null, true);
var lamps = [];
st.graph.list.forEach(function (n) {
if (n.nb.length >= 3 && !n.ring) lamps.push({ x: n.wx + 3.0, z: n.wz + 3.0, s: 1, y: 0 });
});
var pole = new T.CylinderGeometry(0.08, 0.11, 2.9, 6); pole.translate(0, 1.45, 0);
var bulb = new T.SphereGeometry(0.32, 8, 6); bulb.translate(0, 3.0, 0);
instanced(pole, lamps, '#423c36', false);
st.lampBulbMat = new T.MeshBasicMaterial({ color: '#f7df99' });
var bulbs = new T.InstancedMesh(bulb, st.lampBulbMat, lamps.length);
var m4 = new T.Matrix4();
lamps.forEach(function (l, i) { m4.makeTranslation(l.x, 0, l.z); bulbs.setMatrixAt(i, m4); });
bulbs.instanceMatrix.needsUpdate = true;
st.scene.add(bulbs);
}
function buildGraph() {
var nodes = {}, list = [];
function node(x, y) {
var k = Math.round(x) + '|' + Math.round(y);
if (!nodes[k]) { nodes[k] = { k: k, x: Math.round(x), y: Math.round(y), wx: wx(x), wz: wz(y), nb: [] }; list.push(nodes[k]); }
return nodes[k];
}
function link(a, b) { if (a !== b && a.nb.indexOf(b) < 0) { a.nb.push(b); b.nb.push(a); } }
var segs = D.map.roads.map(function (r) { return { ax: r[0], ay: r[1], bx: r[2], by: r[3] }; });
function isect(s, o) {
var rx = s.bx - s.ax, ry = s.by - s.ay, qx = o.bx - o.ax, qy = o.by - o.ay;
var den = rx * qy - ry * qx;
if (Math.abs(den) < 1e-9) return null;
var t = ((o.ax - s.ax) * qy - (o.ay - s.ay) * qx) / den, u = ((o.ax - s.ax) * ry - (o.ay - s.ay) * rx) / den;
if (t < -0.002 || t > 1.002 || u < -0.002 || u > 1.002) return null;
return [s.ax + rx * t, s.ay + ry * t];
}
function tOn(p, s) {
var rx = s.bx - s.ax, ry = s.by - s.ay, l2 = rx * rx + ry * ry;
var t = ((p[0] - s.ax) * rx + (p[1] - s.ay) * ry) / l2;
if (t < -0.002 || t > 1.002) return null;
return Math.hypot(s.ax + rx * t - p[0], s.ay + ry * t - p[1]) < 2 ? t : null;
}
var spots = D.map.parkSpots || {};
segs.forEach(function (s, i) {
var pts = [[s.ax, s.ay], [s.bx, s.by]];
segs.forEach(function (o, j) { if (i !== j) { var p = isect(s, o); if (p) pts.push(p); } });
Object.keys(spots).forEach(function (id) { if (tOn(spots[id], s) != null) pts.push(spots[id]); });
pts.sort(function (a, b) { return tOn(a, s) - tOn(b, s); });
for (var k = 1; k < pts.length; k++) link(node(pts[k - 1][0], pts[k - 1][1]), node(pts[k][0], pts[k][1]));
});
var P = D.map.plaza, prev = null, first = null;
for (var a = 0; a < 8; a++) {
var n = node(P.x + P.laneR * Math.cos(a * Math.PI / 4), P.y + P.laneR * Math.sin(a * Math.PI / 4));
n.ring = true;
if (prev) link(prev, n); else first = n;
prev = n;
}
link(prev, first);
st.graph = { nodes: nodes, list: list, node: node };
}
function nearestNode(x, y) {
var best = null, bd = 1e9;
st.graph.list.forEach(function (n) { var d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; best = n; } });
return best;
}
function edgeLen(a, b) { return Math.hypot(b.wx - a.wx, b.wz - a.wz); }
function shortestPath(from, to) {
var dist = {}, prev = {}, done = {}, list = st.graph.list;
list.forEach(function (n) { dist[n.k] = 1e9; });
dist[from.k] = 0;
for (;;) {
var cur = null, bd = 1e9;
for (var i = 0; i < list.length; i++) if (!done[list[i].k] && dist[list[i].k] < bd) { bd = dist[list[i].k]; cur = list[i]; }
if (!cur || cur === to) break;
done[cur.k] = true;
cur.nb.forEach(function (nb) {
var nd = bd + edgeLen(cur, nb);
if (nd < dist[nb.k]) { dist[nb.k] = nd; prev[nb.k] = cur; }
});
}
if (dist[to.k] >= 1e9) return null;
var path = [to];
while (path[0] !== from) path.unshift(prev[path[0].k]);
return path;
}
function angLerp(a, b, t) {
var d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
return a + d * t;
}
function makeMover(mesh, start, opts) {
var v = { mesh: mesh, cur: start, prev: null, next: null, t: 0, heading: 0, dwell: 0, speed: opts.speed, side: opts.side,
y: opts.y || 0, bob: opts.bob || 0, phase: Math.random() * 6, route: null, ri: 0, onArrive: opts.onArrive || null };
v.next = start.nb[Math.floor(Math.random() * start.nb.length)];
v.heading = Math.atan2(v.next.wz - start.wz, v.next.wx - start.wx);
mesh.scale.setScalar(opts.scale || 1);
st.scene.add(mesh);
st.movers.push(v);
return v;
}
function pickNext(v) {
if (v.route) {
v.ri++;
if (v.ri + 1 < v.route.length) return v.route[v.ri + 1];
v.route = null;
if (v.onArrive) v.onArrive(v);
if (v.route && v.route.length > 1) { v.ri = 0; return v.route[1]; }
}
var opts = v.cur.nb.filter(function (n) { return n !== v.prev; });
if (!opts.length) return v.prev || v.cur.nb[0];
return opts[Math.floor(Math.random() * opts.length)];
}
function stepMover(v, dt) {
if (v.dwell > 0) { v.dwell -= dt; return; }
v.t += v.speed * dt;
var len = edgeLen(v.cur, v.next), guard = 0;
while (v.t >= len && guard++ < 8) {
v.t -= len;
var arrived = v.next;
v.prev = v.cur; v.cur = arrived;
v.next = pickNext(v);
len = edgeLen(v.cur, v.next) || 0.001;
if (v.dwell > 0) { v.t = 0; break; }
}
var f = U.clamp(v.t / len, 0, 1);
var x = U.lerp(v.cur.wx, v.next.wx, f), z = U.lerp(v.cur.wz, v.next.wz, f);
v.heading = angLerp(v.heading, Math.atan2(v.next.wz - v.cur.wz, v.next.wx - v.cur.wx), 1 - Math.exp(-dt * 8));
var y = v.y;
if (v.bob) { v.phase += dt * 9; y += Math.abs(Math.sin(v.phase)) * v.bob; }
v.mesh.position.set(x - Math.sin(v.heading) * v.side, y, z + Math.cos(v.heading) * v.side);
v.mesh.rotation.y = -v.heading;
}
function routeLeft(v) {
if (!v.route) return 0;
var d = edgeLen(v.cur, v.next) - v.t;
for (var i = v.ri + 1; i + 1 < v.route.length; i++) d += edgeLen(v.route[i], v.route[i + 1]);
return Math.max(0, d);
}
function spawnTraffic() {
var list = st.graph.list, rnd = U.seeded(20261122);
function anyNode() { return list[Math.floor(rnd(0, list.length))]; }
var stops = [];
HT.placed.forEach(function (b) {
var p = D.map.parkSpots[b.id];
if (p) stops.push({ b: b, node: st.graph.node(p[0], p[1]) });
});
var G = D.map.gate, order = [], cur = nearestNode(G.x, G.y - 12), pool = stops.slice();
while (pool.length) {
var bi = 0, bd = 1e9;
pool.forEach(function (s, i) { var d = Math.hypot(s.node.x - cur.x, s.node.y - cur.y); if (d < bd) { bd = d; bi = i; } });
cur = pool[bi].node; order.push(pool.splice(bi, 1)[0]);
}
var busMesh = M.bus('#df9d36', '#faf4e6');
var bus = makeMover(busMesh, nearestNode(G.x, G.y - 12), { speed: 11, side: 1.2, y: 0.13, scale: 1.2 });
bus.stops = order; bus.si = -1; bus.riders = 9; bus.cap = 24; bus.nextStop = null;
function nextLeg(v) {
for (var tries = 0; tries < order.length; tries++) {
v.si = (v.si + 1) % order.length;
var path = shortestPath(v.cur, order[v.si].node);
if (path && path.length > 1) { v.route = path; v.ri = 0; v.nextStop = order[v.si].b; return; }
}
}
bus.onArrive = function (v) {
v.dwell = 2.2;
v.riders = U.clamp(v.riders + Math.round(rnd(-6, 7)), 2, v.cap);
nextLeg(v);
};
nextLeg(bus);
if (bus.route) { bus.next = bus.route[1]; bus.heading = Math.atan2(bus.next.wz - bus.cur.wz, bus.next.wx - bus.cur.wx); }
st.bus = bus;
[['car', '#c85a46'], ['van', '#6d5e8c'], ['car', '#4c809e'], ['van', '#efe7d6'], ['car', '#4c8c68'],
['car', '#d4953d'], ['car', '#b66963'], ['van', '#5d7c6f'], ['car', '#d9b55c']].forEach(function (c) {
makeMover(M[c[0]](c[1]), anyNode(), { speed: rnd(7.5, 11.5), side: 1.1, y: 0.13, scale: 1.18 });
});
for (var i = 0; i < 30; i++) {
makeMover(M.person(PEOPLE_COLORS[i % PEOPLE_COLORS.length]), anyNode(),
{ speed: rnd(1.5, 2.3), side: (i % 2 ? 1 : -1) * rnd(2.8, 3.2), y: 0.13, bob: 0.16, scale: 1.28 });
}
Object.keys(st.bld).forEach(function (id) {
var r = st.bld[id], n = Math.min(3, HT.visitorsOf(r.b));
for (var k = 0; k < n; k++) {
var p = M.person(PEOPLE_COLORS[(U.hash(id) + k) % PEOPLE_COLORS.length]);
p.position.set(r.x + (k - (n - 1) / 2) * 1.3 + r.fw * 0.22, PAD_Y, r.z + r.fd / 2 + 2.6);
p.scale.setScalar(1.28);
st.scene.add(p);
st.idlers.push({ mesh: p, phase: k * 2.1 + (U.hash(id) % 7) });
}
});
['#4a7ea6', '#cc733d', '#b56a7a', '#645c53'].forEach(function (c, i) {
var b = M.bird(c);
st.scene.add(b);
st.birds.push({ mesh: b, a: i * 1.7, r: 42 + i * 17, h: 27 + i * 2.4, sp: (i % 2 ? -1 : 1) * (0.16 + i * 0.03), cx: (i - 1.5) * 22, cz: (i % 2 ? 8 : -10) });
});
}
function stepLife(dt) {
var sdt = dt * st.simSpeed;
if (sdt <= 0) return;
var i;
for (i = 0; i < st.movers.length; i++) stepMover(st.movers[i], sdt);
for (i = 0; i < st.idlers.length; i++) {
var p = st.idlers[i];
p.mesh.position.y = PAD_Y + Math.max(0, Math.sin(st.time * 2.2 + p.phase)) * 0.1;
}
for (i = 0; i < st.birds.length; i++) {
var b = st.birds[i];
b.a += b.sp * sdt;
b.mesh.position.set(b.cx + b.r * Math.cos(b.a), b.h + Math.sin(st.time * 0.9 + i) * 1.4, b.cz + b.r * 0.55 * Math.sin(b.a));
b.mesh.rotation.y = -b.a + (b.sp < 0 ? Math.PI : 0);
var flap = Math.sin(st.time * 11 + i * 2) * 0.55;
b.mesh.userData.wings[0].rotation.z = flap;
b.mesh.userData.wings[1].rotation.z = -flap;
}
}
function addLabel(o) {
var el = document.createElement('div');
el.className = 't3-lb' + (o.cls ? ' ' + o.cls : '');
if (o.dot) { var dot = document.createElement('i'); dot.style.background = o.dot; el.appendChild(dot); }
el.appendChild(document.createTextNode(o.text));
if (o.badge) {
var em = document.createElement('em');
em.className = 't3-lb-badge is-' + o.badge;
em.textContent = o.badge === 'hot' ? '↑' : '★';
el.appendChild(em);
}
if (o.color) el.style.color = o.color;
if (o.bg) el.style.background = o.bg;
if (o.accent) el.style.borderLeftColor = o.accent;
document.getElementById('t3Labels').appendChild(el);
var rec = { el: el, pos: o.pos, alt: o.alt || null, id: o.id || null, zone: o.cls === 'zone', w: 0, h: 0, shown: true, tx: -9999, ty: -9999 };
st.labels.push(rec);
if (rec.zone) st.zoneLabels.push(rec); else st.bldLabels.push(rec);
return rec;
}
function project(v, out) {
if (!tmpV) tmpV = new T.Vector3();
tmpV.copy(v).project(st.cam);
out.x = (tmpV.x + 1) / 2 * st.w; out.y = (1 - tmpV.y) / 2 * st.h; out.z = tmpV.z;
return out;
}
var scr = { x: 0, y: 0, z: 0 };
var kept = [];
function overlapsKept(x0, y0, x1, y1) {
for (var k = 0; k < kept.length; k++) {
var o = kept[k];
if (x0 < o[2] && x1 > o[0] && y0 < o[3] && y1 > o[1]) return true;
}
return false;
}
function updateLabels(force) {
if (!st.labelsOn || (!force && !st.labelsDirty)) return;
st.labelsDirty = false;
kept.length = 0;
var i, L, pad = 4;
for (i = 0; i < st.uiBlockers.length; i++) kept.push(st.uiBlockers[i]);
var liftScale = (st.h / (st.baseViewH / st.zoom)) * Math.cos(st.el);
for (i = 0; i < st.labels.length; i++) {
L = st.labels[i];
if (!L.w) { L.w = L.el.offsetWidth; L.h = L.el.offsetHeight; }
project(L.pos, scr);
if (L.id && st.bld[L.id]) scr.y -= st.bld[L.id].lift * liftScale;
L.sx = scr.x; L.sy = scr.y; L.sz = scr.z;
if (L.alt) { project(L.alt, scr); L.ax = scr.x; L.ay = scr.y + L.h; }
L.prio = (L.id === st.selId ? -3 : L.id === st.hoverId ? -2 : 0) + L.sz;
}
for (i = 0; i < st.zoneLabels.length; i++) {
L = st.zoneLabels[i];
var zx0 = L.sx, zy0 = L.sy - L.h, zx1 = zx0 + L.w, zy1 = L.sy;
L.show = zx0 >= pad && zx1 <= st.w - pad && zy0 >= pad && zy1 <= st.h - pad && !overlapsKept(zx0 - 2, zy0 - 2, zx1 + 2, zy1 + 2);
if (L.show) kept.push([zx0 - 2, zy0 - 2, zx1 + 2, zy1 + 2]);
}
st.bldLabels.sort(function (a, b) { return a.prio - b.prio; });
for (i = 0; i < st.bldLabels.length; i++) {
L = st.bldLabels[i];
if (st.doorTipId && L.id === st.doorTipId) { L.show = false; continue; }
var show = false, px = 0, py = 0;
for (var t = 0; !show && t < (L.alt ? 2 : 1); t++) {
var cx = t === 0 ? L.sx : L.ax, cy = t === 0 ? L.sy : L.ay;
var x0 = cx - L.w / 2, y0 = cy - L.h, x1 = x0 + L.w, y1 = cy;
if (x0 >= pad && x1 <= st.w - pad && y0 >= pad && y1 <= st.h - pad && !overlapsKept(x0, y0, x1, y1)) {
show = true; px = x0; py = y0;
kept.push([x0 - 3, y0 - 2, x1 + 3, y1 + 2]);
}
}
L.show = show; L.px = px; L.py = py;
}
for (i = 0; i < st.labels.length; i++) {
L = st.labels[i];
var vis = L.show;
if (vis !== L.shown) { L.el.style.visibility = vis ? 'visible' : 'hidden'; L.shown = vis; }
if (vis) {
var nx = L.zone ? L.sx : L.px, ny = L.zone ? L.sy - L.h : L.py;
if (Math.abs(nx - L.tx) >= 0.15 || Math.abs(ny - L.ty) >= 0.15) {
L.tx = nx; L.ty = ny;
L.el.style.transform = 'translate(' + nx.toFixed(1) + 'px,' + ny.toFixed(1) + 'px)';
}
}
}
}
var navGeo = null;
function ensureNavGeo() {
if (navGeo) return navGeo;
var lakePoly = lakeShape().getPoints(48);
var br = D.map.lake.bridge;
var bridgeBox = br ? { x: wx(br.x), halfW: 1.05, z0: Math.min(wz(br.y1), wz(br.y2)) - 0.8, z1: Math.max(wz(br.y1), wz(br.y2)) + 0.8 } : null;
var roadSegs = (D.map.roads || []).map(function (r) {
return { ax: wx(r[0]), az: wz(r[1]), bx: wx(r[2]), bz: wz(r[3]), hw: (ROAD_W[r[4]] || 3.6) / 2 + 0.9 };
});
var zoneBoxes = Object.keys(D.map.zones || {}).map(function (zid) {
var b = D.map.zones[zid].box;
return [wx(b[0]), wz(b[1]), wx(b[2]), wz(b[3])];
});
var P = D.map.plaza, G = D.map.gate, pk = D.map.parking;
navGeo = {
lakePoly: lakePoly, bridgeBox: bridgeBox, roadSegs: roadSegs, zoneBoxes: zoneBoxes,
plaza: { px: wx(P.x), pz: wz(P.y), lr: P.laneR * S },
gate: { gx: wx(G.x), gz: wz(G.y) + 2.6 },
parkBox: pk ? [wx(pk[0]), wz(pk[1]), wx(pk[0] + pk[2]), wz(pk[1] + pk[3])] : null,
};
return navGeo;
}
function pointInPoly(px, py, poly) {
var inside = false;
for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
var xi = poly[i].x, yi = poly[i].y, xj = poly[j].x, yj = poly[j].y;
if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-12) + xi) inside = !inside;
}
return inside;
}
function distToSeg(px, pz, ax, az, bx, bz) {
var dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1e-9;
var t = U.clamp(((px - ax) * dx + (pz - az) * dz) / l2, 0, 1);
var cx = ax + dx * t, cz = az + dz * t;
return { d: Math.hypot(px - cx, pz - cz), x: cx, z: cz };
}
function onBridge(x, z) {
var b = ensureNavGeo().bridgeBox;
return !!(b && Math.abs(x - b.x) <= b.halfW && z >= b.z0 && z <= b.z1);
}
function inLakeWater(x, z) {
return pointInPoly(x, -z, ensureNavGeo().lakePoly) && !onBridge(x, z);
}
function onPaved(x, z) {
var g = ensureNavGeo(), i, s;
for (i = 0; i < g.roadSegs.length; i++) {
s = g.roadSegs[i];
if (distToSeg(x, z, s.ax, s.az, s.bx, s.bz).d <= s.hw) return true;
}
if (Math.abs(Math.hypot(x - g.plaza.px, z - g.plaza.pz) - g.plaza.lr) <= 2.95) return true;
if (Math.abs(x - g.gate.gx) <= 7 && z >= g.gate.gz - 10 && z <= g.gate.gz + 2) return true;
if (g.parkBox && x >= g.parkBox[0] && x <= g.parkBox[2] && z >= g.parkBox[1] && z <= g.parkBox[3]) return true;
return false;
}
function nearestPaved(x, z) {
var g = ensureNavGeo(), best = { x: x, z: z, d: 1e9 }, i, s, hit;
for (i = 0; i < g.roadSegs.length; i++) {
s = g.roadSegs[i];
hit = distToSeg(x, z, s.ax, s.az, s.bx, s.bz);
if (hit.d < best.d) best = hit;
}
var dx = x - g.plaza.px, dz = z - g.plaza.pz, r = Math.hypot(dx, dz) || 1;
var rx = g.plaza.px + dx / r * g.plaza.lr, rz = g.plaza.pz + dz / r * g.plaza.lr;
var rd = Math.hypot(x - rx, z - rz);
if (rd < best.d) best = { x: rx, z: rz, d: rd };
return { x: best.x, z: best.z };
}
function inZonePad(x, z) {
var zb = ensureNavGeo().zoneBoxes;
for (var i = 0; i < zb.length; i++) {
var b = zb[i];
if (x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3]) return true;
}
return false;
}
function inPlazaIsle(x, z) {
var p = ensureNavGeo().plaza;
return Math.hypot(x - p.px, z - p.pz) < p.lr - 2.3;
}
function resolveObstacles(x, z, rad, allowBridge, prevX, prevZ) {
x = U.clamp(x, -125, 125);
z = U.clamp(z, -63, 64);
var list = st.bldList, i, bx, minX, maxX, minZ, maxZ;
for (i = 0; i < list.length; i++) {
bx = list[i].box;
minX = bx.min.x - rad; maxX = bx.max.x + rad;
minZ = bx.min.z - rad; maxZ = bx.max.z + rad;
if (x > minX && x < maxX && z > minZ && z < maxZ) {
var dL = x - minX, dR = maxX - x, dT = z - minZ, dB = maxZ - z;
var m = Math.min(dL, dR, dT, dB);
if (m === dL) x = minX;
else if (m === dR) x = maxX;
else if (m === dT) z = minZ;
else z = maxZ;
}
}
var p = ensureNavGeo().plaza;
var pd = Math.hypot(x - p.px, z - p.pz), minR = 2.65 + rad;
if (pd < minR) {
var k = pd > 1e-4 ? minR / pd : 1;
x = p.px + (pd > 1e-4 ? (x - p.px) * k : minR);
z = p.pz + (pd > 1e-4 ? (z - p.pz) * k : 0);
}
function waterBlocked(px, pz) { return inLakeWater(px, pz) || (!allowBridge && onBridge(px, pz)); }
if (waterBlocked(x, z)) {
if (prevX != null && !waterBlocked(x, prevZ)) z = prevZ;
else if (prevZ != null && !waterBlocked(prevX, z)) x = prevX;
else if (prevX != null && prevZ != null) { x = prevX; z = prevZ; }
}
return { x: x, z: z };
}
function nearestBuilding(x, z, maxDist) {
var best = null, bd = maxDist, list = st.bldList;
for (var i = 0; i < list.length; i++) {
var r = list[i], bx = r.box;
var doorDist = Math.hypot(x - r.x, z - (r.z + r.fd / 2 + 1.4));
var cx = U.clamp(x, bx.min.x, bx.max.x), cz = U.clamp(z, bx.min.z, bx.max.z);
var boxDist = Math.hypot(x - cx, z - cz);
var d = Math.min(doorDist, boxDist + 1.4);
if (d <= bd) { bd = d; best = r.b.id; }
}
return best;
}
function syncPlayerMeshes() {
var pl = st.player;
if (!pl) return;
var active = st.ctrlMode === 'roam';
pl.carMesh.visible = active;
pl.carMesh.position.set(pl.carX, pl.carY, pl.carZ);
pl.carMesh.rotation.y = -pl.carHeading;
pl.personMesh.visible = active && pl.mode === 'walk';
pl.personMesh.position.set(pl.walkX, pl.walkY, pl.walkZ);
pl.personMesh.rotation.y = -pl.walkHeading;
var limbs = pl.personMesh.userData.limbs;
if (limbs) {
var swing = pl.walkMoving ? Math.sin(pl.walkPhase) * 0.65 : 0;
limbs.legL.rotation.z = swing;
limbs.legR.rotation.z = -swing;
limbs.armL.rotation.z = -swing * 0.8;
limbs.armR.rotation.z = swing * 0.8;
}
}
function ensurePlayer() {
if (st.player) return st.player;
ensureNavGeo();
var carMesh = M.playerCar();
carMesh.scale.setScalar(1.1);
carMesh.visible = false;
st.scene.add(carMesh);
var personMesh = M.playerPerson();
personMesh.visible = false;
st.scene.add(personMesh);
var cx = wx(D.map.gate.x) + 1.2, cz = wz(D.map.gate.y) - 8.0;
st.player = {
mode: 'car',
carMesh: carMesh, personMesh: personMesh,
carX: cx, carZ: cz, carY: 0.13, carHeading: -Math.PI / 2, speed: 0,
walkX: cx, walkZ: cz, walkY: 0.13, walkHeading: -Math.PI / 2, walkPhase: 0, walkMoving: false,
};
return st.player;
}
function mergeInkLines(root) {
root.updateMatrixWorld(true);
var invRoot = new T.Matrix4().copy(root.matrixWorld).invert();
var m4 = new T.Matrix4(), v = new T.Vector3();
var buckets = new Map();
var removeList = [];
root.traverse(function (obj) {
if (!obj.isLineSegments || !obj.geometry) return;
var posAttr = obj.geometry.getAttribute('position');
if (!posAttr) return;
var mat = obj.material;
if (!buckets.has(mat)) buckets.set(mat, []);
var arr = buckets.get(mat);
m4.multiplyMatrices(invRoot, obj.matrixWorld);
for (var i = 0; i < posAttr.count; i++) {
v.fromBufferAttribute(posAttr, i).applyMatrix4(m4);
arr.push(v.x, v.y, v.z);
}
removeList.push(obj);
});
for (var k = 0; k < removeList.length; k++) {
if (removeList[k].parent) removeList[k].parent.remove(removeList[k]);
}
buckets.forEach(function (coords, mat) {
if (!coords.length) return;
var geo = new T.BufferGeometry();
geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3));
root.add(new T.LineSegments(geo, mat));
});
}
function batchAllInk() {
st.bldList.forEach(function (r) { mergeInkLines(r.group); });
var staticLines = new T.Group();
staticLines.name = 'staticInkBatch';
var bldGroups = {};
st.bldList.forEach(function (r) { bldGroups[r.group.uuid] = true; });
var m4 = new T.Matrix4(), v = new T.Vector3();
var buckets = new Map(), removeList = [];
st.scene.updateMatrixWorld(true);
st.scene.children.forEach(function (child) {
if (bldGroups[child.uuid]) return;
if (st.movers.some(function (mv) { return mv.mesh === child; })) return;
child.traverse(function (obj) {
if (!obj.isLineSegments || !obj.geometry) return;
var posAttr = obj.geometry.getAttribute('position');
if (!posAttr) return;
var mat = obj.material;
if (!buckets.has(mat)) buckets.set(mat, []);
var arr = buckets.get(mat);
m4.copy(obj.matrixWorld);
for (var i = 0; i < posAttr.count; i++) {
v.fromBufferAttribute(posAttr, i).applyMatrix4(m4);
arr.push(v.x, v.y, v.z);
}
removeList.push(obj);
});
});
for (var k = 0; k < removeList.length; k++) {
if (removeList[k].parent) removeList[k].parent.remove(removeList[k]);
}
buckets.forEach(function (coords, mat) {
if (!coords.length) return;
var geo = new T.BufferGeometry();
geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3));
staticLines.add(new T.LineSegments(geo, mat));
});
st.scene.add(staticLines);
}
HT._dash = { st: st, wx: wx, wz: wz, S: S, PAD_Y: PAD_Y, HOME: HOME, project: project, angLerp: angLerp,
buildWorld: buildWorld, buildBuildings: buildBuildings, buildTownLife: buildTownLife, buildGreenery: buildGreenery, buildGraph: buildGraph,
spawnTraffic: spawnTraffic, batchAllInk: batchAllInk, stepLife: stepLife, updateLabels: updateLabels, routeLeft: routeLeft,
ensurePlayer: ensurePlayer, syncPlayerMeshes: syncPlayerMeshes, onBridge: onBridge, inLakeWater: inLakeWater,
onPaved: onPaved, nearestPaved: nearestPaved, inZonePad: inZonePad, inPlazaIsle: inPlazaIsle,
resolveObstacles: resolveObstacles, nearestBuilding: nearestBuilding };
})();
(function () {
'use strict';
var T = window.THREE;
var HT = window.CAMPUS_3D;
var C = window.CAMPUS;
if (!T || !HT || !HT._dash) return;
var U = HT.util, D = HT.data, K = HT._dash, st = K.st;
var HOME = K.HOME;
var ZOOM_MIN = 0.72, ZOOM_MAX = 7;
var ray, ndc, groundPlane, dirV, vA, vB, vC;
var mqNarrow = window.matchMedia ? window.matchMedia('(max-width: 760px)') : { matches: false };
var keys = Object.create(null);
function clearKeys() { keys = Object.create(null); }
var camSnap = { az: NaN, el: NaN, zoom: NaN, x: NaN, z: NaN, w: 0, h: 0 };
function applyCam(force) {
if (!force && !st.camDirty &&
camSnap.az === st.az && camSnap.el === st.el && camSnap.zoom === st.zoom &&
camSnap.x === st.target.x && camSnap.z === st.target.z && camSnap.w === st.w && camSnap.h === st.h) {
return false;
}
st.camDirty = false;
camSnap.az = st.az; camSnap.el = st.el; camSnap.zoom = st.zoom;
camSnap.x = st.target.x; camSnap.z = st.target.z; camSnap.w = st.w; camSnap.h = st.h;
var ce = Math.cos(st.el), se = Math.sin(st.el);
dirV.set(ce * Math.sin(st.az), se, ce * Math.cos(st.az));
st.cam.position.copy(st.target).addScaledVector(dirV, 500);
st.cam.lookAt(st.target);
var hh = st.baseViewH / 2 / st.zoom, hw = hh * st.w / st.h;
var yShift = (st.w / st.h < 0.8) ? hh * 0.14 / Math.max(1, st.zoom) : 0;
st.cam.left = -hw; st.cam.right = hw; st.cam.top = hh - yShift; st.cam.bottom = -hh - yShift;
st.cam.updateProjectionMatrix();
st.cam.updateMatrixWorld();
st.labelsDirty = true;
return true;
}
function homeAngles() { return st.w / st.h < 0.8 ? { az: 1.25, el: 0.8 } : HOME; }
function fitHome() {
var H = homeAngles();
var ce = Math.cos(H.el), se = Math.sin(H.el), sa = Math.sin(H.az), ca = Math.cos(H.az);
var right = [ca, 0, -sa], up = [-se * sa, ce, -se * ca];
var minR = 1e9, maxR = -1e9, minU = 1e9, maxU = -1e9;
[-127, 127].forEach(function (x) {
[-64, 66].forEach(function (z) {
[0, 15].forEach(function (y) {
var r = x * right[0] + z * right[2], u = x * up[0] + y * up[1] + z * up[2];
minR = Math.min(minR, r); maxR = Math.max(maxR, r); minU = Math.min(minU, u); maxU = Math.max(maxU, u);
});
});
});
var needW = (maxR - minR), needH = (maxU - minU);
st.baseViewH = Math.max(needH, needW / Math.max(0.3, st.w / st.h)) * 1.06;
}
function clampTarget() {
st.target.x = U.clamp(st.target.x, -125, 125);
st.target.z = U.clamp(st.target.z, -64, 64);
st.target.y = 0;
}
function groundAt(cx, cy, out) {
var r = st.canvas.getBoundingClientRect();
ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
ray.setFromCamera(ndc, st.cam);
return ray.ray.intersectPlane(groundPlane, out);
}
function zoomAt(cx, cy, f) {
var before = groundAt(cx, cy, vA) ? vA.clone() : null;
st.zoom = U.clamp(st.zoom * f, ZOOM_MIN, ZOOM_MAX);
applyCam();
if (before && groundAt(cx, cy, vB)) { st.target.add(before.sub(vB)); clampTarget(); }
}
function panBy(dx, dy) {
var upp = (st.baseViewH / st.zoom) / st.h;
var sa = Math.sin(st.az), ca = Math.cos(st.az);
st.target.x += -ca * dx * upp + (-sa) * dy * upp / Math.sin(st.el);
st.target.z += sa * dx * upp + (-ca) * dy * upp / Math.sin(st.el);
clampTarget();
}
function tweenTo(to, dur) {
var d = ((to.az - st.az + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
st.tween = { t: 0, dur: dur || 0.7,
from: { az: st.az, el: st.el, zoom: st.zoom, x: st.target.x, z: st.target.z },
to: { az: st.az + d, el: to.el, zoom: to.zoom, x: to.x, z: to.z } };
}
function homeView() { var H = homeAngles(); return { az: H.az, el: H.el, zoom: 1, x: 0, z: 0 }; }
function stepTween(dt) {
var tw = st.tween;
if (!tw) return;
tw.t = Math.min(1, tw.t + dt / tw.dur);
var e = tw.t * tw.t * (3 - 2 * tw.t);
st.az = U.lerp(tw.from.az, tw.to.az, e); st.el = U.lerp(tw.from.el, tw.to.el, e);
st.zoom = Math.exp(U.lerp(Math.log(tw.from.zoom), Math.log(tw.to.zoom), e));
st.target.x = U.lerp(tw.from.x, tw.to.x, e); st.target.z = U.lerp(tw.from.z, tw.to.z, e);
if (tw.t >= 1) st.tween = null;
}
function pick(cx, cy) {
var r = st.canvas.getBoundingClientRect();
ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
ray.setFromCamera(ndc, st.cam);
var best = null, bd = 1e9, list = st.bldList;
for (var i = 0; i < list.length; i++) {
var hit = ray.ray.intersectBox(list[i].box, vC);
if (hit) { var d = hit.distanceTo(ray.ray.origin); if (d < bd) { bd = d; best = list[i].b.id; } }
}
return best;
}
function setHover(id) {
if (id === st.hoverId) return;
if (st.hoverId && st.bld[st.hoverId]) st.bld[st.hoverId].label.el.classList.remove('hot');
st.hoverId = id;
st.labelsDirty = true;
st.canvas.classList.toggle('hot', !!id);
var tip = document.getElementById('t3Tip');
if (!tip) return;
if (!id) { tip.hidden = true; return; }
var b = st.bld[id].b;
st.bld[id].label.el.classList.add('hot');
var v = HT.visitorsOf(b);
tip.innerHTML = '<b>' + U.esc(b.name) + '</b><span>' + U.esc(HT.STATUS[b.status] || '') + (v ? '・👣 ' + v + ' 位在線' : '') +
'<br>' + U.esc(b.tagline || '') + '</span>';
tip.hidden = false;
}
function placeTip(cx, cy) {
var tip = document.getElementById('t3Tip');
if (!tip || tip.hidden) return;
var r = st.root.getBoundingClientRect();
var x = U.clamp(cx - r.left + 16, 8, Math.max(8, st.w - tip.offsetWidth - 8));
var y = U.clamp(cy - r.top + 18, 8, Math.max(8, st.h - tip.offsetHeight - 8));
tip.style.transform = 'translate(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px)';
}
function refreshUiBlockers() {
var blockers = [];
if (st.root) {
var rr = st.root.getBoundingClientRect();
['t3Hud', 't3Dock', 't3BuildTray'].forEach(function (id) {
var el = document.getElementById(id);
if (!el || el.hidden) return;
var br = el.getBoundingClientRect();
if (br.width > 0 && br.height > 0) {
blockers.push([br.left - rr.left - 4, br.top - rr.top - 4, br.right - rr.left + 4, br.bottom - rr.top + 4]);
}
});
var pn = document.getElementById('panel');
if (pn && pn.classList.contains('open')) {
var pr = pn.getBoundingClientRect();
if (pr.width > 0 && pr.height > 0) {
blockers.push([pr.left - rr.left - 4, pr.top - rr.top - 4, pr.right - rr.left + 4, pr.bottom - rr.top + 4]);
}
}
}
st.uiBlockers = blockers;
st.labelsDirty = true;
}
function setSpin(on) {
st.spin = on;
var btn = document.querySelector('#t3Dock button[data-act="spin"]');
if (btn) btn.setAttribute('aria-pressed', on ? 'true' : 'false');
}
function syncDockUi() {
var roamBtn = document.querySelector('#t3Dock button[data-act="roam"]');
var stepBtn = document.querySelector('#t3Dock button[data-act="stepout"]');
var hint = document.getElementById('t3Hint');
var roam = st.ctrlMode === 'roam';
if (roamBtn) roamBtn.setAttribute('aria-pressed', roam ? 'true' : 'false');
if (stepBtn) {
stepBtn.hidden = !roam;
stepBtn.textContent = (st.player && st.player.mode === 'walk') ? '🚗 上車' : '🚶 下車';
}
if (hint && !(HT.town && HT.town.isBuilding())) {
hint.textContent = !roam
? '拖曳旋轉・右鍵平移・滾輪縮放・按 C 3D 開車漫遊・按 B 自由佈置小鎮'
: (st.player && st.player.mode === 'walk')
? 'WASD／方向鍵自由步行・Shift 快跑・F 上車・靠近建築按 Enter 開介紹・C 回巡航'
: 'W S 前進倒車・A D 轉向・F 下車走路（可走草皮與湖橋）・Enter 開學院・C 回巡航';
}
}
function setCtrlMode(mode) {
mode = mode === 'roam' ? 'roam' : 'cam';
if (st.ctrlMode !== mode) HT.sfx(mode === 'roam' ? 'car' : 'open');
st.ctrlMode = mode;
if (mode === 'roam') {
if (HT.town && HT.town.isBuilding()) HT.town.toggleBuild(false);
K.ensurePlayer();
setSpin(false);
st.tween = null;
st.zoom = Math.max(st.zoom, 2.35);
K.syncPlayerMeshes();
} else {
st.nearId = null;
if (st.player) { st.player.speed = 0; K.syncPlayerMeshes(); }
var pt = document.getElementById('t3PlayerTag'); if (pt) pt.hidden = true;
var dt = document.getElementById('t3DoorTip'); if (dt) dt.hidden = true;
}
syncDockUi();
}
function toggleStepOut() {
if (st.ctrlMode !== 'roam') return;
var pl = K.ensurePlayer();
if (pl.mode === 'car') {
pl.speed = 0;
var wx0 = pl.carX + Math.sin(pl.carHeading) * 2.0, wz0 = pl.carZ - Math.cos(pl.carHeading) * 2.0;
var res = K.resolveObstacles(wx0, wz0, 0.7, true, pl.carX, pl.carZ);
pl.walkX = res.x; pl.walkZ = res.z;
pl.walkHeading = pl.carHeading;
pl.walkY = K.onBridge(pl.walkX, pl.walkZ) ? 0.76 : K.inPlazaIsle(pl.walkX, pl.walkZ) ? 0.35 : K.inZonePad(pl.walkX, pl.walkZ) ? K.PAD_Y : 0.13;
pl.walkMoving = false;
pl.mode = 'walk';
} else {
if (Math.hypot(pl.walkX - pl.carX, pl.walkZ - pl.carZ) > 9.5) {
var np = K.nearestPaved(pl.walkX, pl.walkZ);
var cr = K.resolveObstacles(np.x, np.z, 1.35, false, pl.carX, pl.carZ);
pl.carX = cr.x; pl.carZ = cr.z;
pl.carY = K.inZonePad(pl.carX, pl.carZ) ? K.PAD_Y + 0.04 : 0.13;
}
pl.speed = 0;
pl.mode = 'car';
}
HT.sfx('car');
K.syncPlayerMeshes();
syncDockUi();
}
function bindControls() {
var cv = st.canvas, ptrs = {}, drag = null;
function count() { return Object.keys(ptrs).length; }
function two() { var k = Object.keys(ptrs); return [ptrs[k[0]], ptrs[k[1]]]; }
function userAct() {
var h = document.getElementById('t3Hint'); if (h) h.classList.add('fade');
st.tween = null;
if (st.spin) setSpin(false);
}
cv.addEventListener('pointerdown', function (e) {
try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
setHover(null);
if (count() === 1) {
drag = { mode: (e.button === 2 || e.button === 1 || e.shiftKey) ? 'pan' : 'rot', sx: e.clientX, sy: e.clientY, moved: false };
} else if (count() === 2) {
var p = two();
drag = { mode: 'pinch', d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), mx: (p[0].x + p[1].x) / 2, my: (p[0].y + p[1].y) / 2, moved: true };
userAct();
}
});
cv.addEventListener('pointermove', function (e) {
var p = ptrs[e.pointerId];
if (!p) {
if (e.pointerType === 'mouse') {
st.hoverXY = [e.clientX, e.clientY]; st.hoverDirty = true;
if (HT.town && HT.town.isBuilding()) HT.town.handlePointerMove(groundAt(e.clientX, e.clientY, vA));
}
return;
}
var dx = e.clientX - p.x, dy = e.clientY - p.y;
p.x = e.clientX; p.y = e.clientY;
if (!drag) return;
if (drag.mode === 'pinch' && count() >= 2) {
var q = two();
var d = Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y), mx = (q[0].x + q[1].x) / 2, my = (q[0].y + q[1].y) / 2;
if (drag.d > 0) zoomAt(mx, my, d / drag.d);
panBy(mx - drag.mx, my - drag.my);
drag.d = d; drag.mx = mx; drag.my = my;
return;
}
if (!drag.moved) {
if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < (e.pointerType === 'mouse' ? 5 : 12)) return;
drag.moved = true; cv.classList.add('dragging'); userAct();
return;
}
if (drag.mode === 'pan') panBy(dx, dy);
else { st.az -= dx * 0.006; st.el = U.clamp(st.el + dy * 0.005, 0.3, 1.32); }
});
function up(e) {
var had = ptrs[e.pointerId];
delete ptrs[e.pointerId];
if (!had || !drag) return;
if (!drag.moved && e.type === 'pointerup') {
var id = pick(e.clientX, e.clientY);
if (HT.town && HT.town.isBuilding()) {
HT.town.handleClick(groundAt(e.clientX, e.clientY, vA), id);
} else {
if (id) HT.openBuilding(id); else HT.closeBuilding();
}
}
cv.classList.remove('dragging');
drag = count() === 1 ? { mode: 'rot', moved: true, sx: 0, sy: 0 } : null;
}
cv.addEventListener('pointerup', up);
cv.addEventListener('pointercancel', up);
cv.addEventListener('pointerleave', function () { st.hoverXY = null; setHover(null); });
cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
cv.addEventListener('wheel', function (e) {
e.preventDefault();
userAct();
zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0016)));
}, { passive: false });
cv.addEventListener('dblclick', function (e) {
var id = pick(e.clientX, e.clientY);
if (id) api.focusBuilding(id);
});
document.getElementById('t3Dock').addEventListener('click', function (e) {
var btn = e.target.closest ? e.target.closest('button[data-act]') : null;
if (!btn) return;
var act = btn.getAttribute('data-act');
if (act === 'build') { if (HT.town) HT.town.toggleBuild(); }
else if (act === 'roam') setCtrlMode(st.ctrlMode === 'cam' ? 'roam' : 'cam');
else if (act === 'stepout') toggleStepOut();
else if (act === 'reset') api.reset();
else if (act === 'labels') {
st.labelsOn = !st.labelsOn;
btn.setAttribute('aria-pressed', st.labelsOn ? 'true' : 'false');
document.getElementById('t3Labels').classList.toggle('off', !st.labelsOn);
if (st.labelsOn) K.updateLabels(true);
} else if (act === 'spin') setSpin(!st.spin);
});
document.getElementById('t3DoorTip').addEventListener('click', function (e) {
e.stopPropagation();
if (st.nearId) HT.openBuilding(st.nearId);
});
window.addEventListener('keydown', function (e) {
if (!st.running || U.ignoreKey(e)) return;
if (document.querySelector('.modal-bd.open')) return;
var c = e.code;
if (c === 'KeyW' || c === 'KeyA' || c === 'KeyS' || c === 'KeyD' ||
c === 'ArrowUp' || c === 'ArrowDown' || c === 'ArrowLeft' || c === 'ArrowRight' ||
c === 'KeyQ' || c === 'KeyE' || c === 'KeyZ' || c === 'KeyX' ||
c === 'Equal' || c === 'NumpadAdd' || c === 'Minus' || c === 'NumpadSubtract' ||
c === 'ShiftLeft' || c === 'ShiftRight') {
if (c !== 'ShiftLeft' && c !== 'ShiftRight') e.preventDefault();
keys[c] = true;
var h = document.getElementById('t3Hint'); if (h) h.classList.add('fade');
} else if (c === 'KeyB' && !e.repeat) {
e.preventDefault();
if (HT.town) HT.town.toggleBuild();
} else if (c === 'KeyR' && !e.repeat && HT.town && HT.town.isBuilding()) {
e.preventDefault();
HT.town.rotatePreview();
} else if (c === 'Escape' && HT.town && HT.town.isBuilding()) {
e.preventDefault();
HT.town.toggleBuild(false);
} else if ((c === 'KeyC' || c === 'KeyV') && !e.repeat) {
e.preventDefault();
setCtrlMode(st.ctrlMode === 'cam' ? 'roam' : 'cam');
} else if (c === 'KeyF' && !e.repeat && st.ctrlMode === 'roam') {
e.preventDefault();
toggleStepOut();
} else if ((c === 'Digit0' || c === 'Numpad0' || c === 'Home') && !e.repeat) {
e.preventDefault();
api.reset();
} else if ((c === 'Enter' || c === 'NumpadEnter') && !e.repeat) {
var targetId = st.ctrlMode === 'roam' ? st.nearId : (st.selId || st.hoverId);
if (targetId) { e.preventDefault(); HT.openBuilding(targetId); }
}
});
window.addEventListener('keyup', function (e) { delete keys[e.code]; });
window.addEventListener('blur', clearKeys);
document.addEventListener('visibilitychange', function () { if (document.hidden) clearKeys(); });
}
var TOD_ORDER = ['afternoon', 'dusk', 'night'];
var TOD_PRESETS = {
afternoon: { icon: '☀️', clock: '13:10', label: '午後', hemiSky: 0xfff8e8, hemiGround: 0x8ea06e, hemiInt: 1.24, sunCol: 0xffecc9, sunInt: 1.85, sunPos: [-85, 145, 72], night: 0, bulb: '#f7df99' },
dusk: { icon: '🌇', clock: '17:45', label: '黃昏', hemiSky: 0xffd0a0, hemiGround: 0x675b73, hemiInt: 1.05, sunCol: 0xff9b54, sunInt: 1.62, sunPos: [-125, 70, 95], night: 0.55, bulb: '#ffd166' },
night: { icon: '🌙', clock: '20:30', label: '夜晚', hemiSky: 0x6d89bd, hemiGround: 0x263042, hemiInt: 0.96, sunCol: 0x9bb8e8, sunInt: 0.92, sunPos: [82, 132, -64], night: 1.0, bulb: '#ffe68c' },
};
function applyTod(tod) {
if (!TOD_PRESETS[tod]) tod = 'afternoon';
st.tod = tod;
var p = TOD_PRESETS[tod];
if (st.lights) {
st.lights.hemi.color.setHex(p.hemiSky);
st.lights.hemi.groundColor.setHex(p.hemiGround);
st.lights.hemi.intensity = p.hemiInt;
st.lights.sun.color.setHex(p.sunCol);
st.lights.sun.intensity = p.sunInt;
st.lights.sun.position.set(p.sunPos[0], p.sunPos[1], p.sunPos[2]);
}
if (HT.models && HT.models.setNight) HT.models.setNight(p.night);
if (st.lampBulbMat) st.lampBulbMat.color.set(p.bulb);
if (st.renderer && st.renderer.shadowMap) st.renderer.shadowMap.needsUpdate = true;
if (st.root) {
st.root.classList.toggle('is-dusk', tod === 'dusk');
st.root.classList.toggle('is-night', tod === 'night');
}
var btn = document.getElementById('t3TodBtn');
if (btn) btn.innerHTML = p.icon + ' <b>' + p.clock + '</b> <small>' + p.label + '</small>';
if (HT.town && HT.town.onTod) HT.town.onTod(tod);
}
function setSpeed(spd) {
st.simSpeed = Number(spd);
if (!isFinite(st.simSpeed) || st.simSpeed < 0) st.simSpeed = 1;
var seg = document.getElementById('t3SpdSeg');
if (seg) {
seg.querySelectorAll('button[data-spd]').forEach(function (b) {
b.setAttribute('aria-pressed', Number(b.getAttribute('data-spd')) === st.simSpeed ? 'true' : 'false');
});
}
}
function bindHud() {
var todBtn = document.getElementById('t3TodBtn');
if (todBtn) {
todBtn.addEventListener('click', function () {
applyTod(TOD_ORDER[(TOD_ORDER.indexOf(st.tod) + 1) % TOD_ORDER.length]);
HT.sfx('open');
});
}
var spdSeg = document.getElementById('t3SpdSeg');
if (spdSeg) {
spdSeg.addEventListener('click', function (e) {
var btn = e.target.closest ? e.target.closest('button[data-spd]') : null;
if (btn) setSpeed(Number(btn.getAttribute('data-spd')));
});
}
}
function stepCamKeys(dt) {
var shift = !!(keys.ShiftLeft || keys.ShiftRight);
if (st.ctrlMode === 'cam') {
var fwd = ((keys.KeyW || keys.ArrowUp) ? 1 : 0) - ((keys.KeyS || keys.ArrowDown) ? 1 : 0);
var right = ((keys.KeyD || keys.ArrowRight) ? 1 : 0) - ((keys.KeyA || keys.ArrowLeft) ? 1 : 0);
if (fwd !== 0 || right !== 0) {
var mag = Math.hypot(right, fwd) || 1; right /= mag; fwd /= mag;
var sa = Math.sin(st.az), ca = Math.cos(st.az);
var panSpeed = (82 / st.zoom) * (shift ? 1.75 : 1);
st.target.x += (ca * right - sa * fwd) * panSpeed * dt;
st.target.z += (-sa * right - ca * fwd) * panSpeed * dt;
clampTarget(); setSpin(false); st.tween = null;
}
}
var rot = (keys.KeyE ? 1 : 0) - (keys.KeyQ ? 1 : 0);
if (rot !== 0) { st.az += rot * 1.35 * dt; setSpin(false); st.tween = null; }
var zoomDir = ((keys.Equal || keys.NumpadAdd || keys.KeyZ) ? 1 : 0) - ((keys.Minus || keys.NumpadSubtract || keys.KeyX) ? 1 : 0);
if (zoomDir !== 0) {
st.zoom = U.clamp(st.zoom * Math.exp(zoomDir * 1.55 * dt), ZOOM_MIN, ZOOM_MAX);
if (st.ctrlMode === 'cam') st.tween = null;
}
}
function stepRoam(dt) {
var pl = K.ensurePlayer(), shift = !!(keys.ShiftLeft || keys.ShiftRight);
if (pl.mode === 'car') {
var throttle = ((keys.KeyW || keys.ArrowUp) ? 1 : 0) - ((keys.KeyS || keys.ArrowDown) ? 1 : 0);
var steer = ((keys.KeyD || keys.ArrowRight) ? 1 : 0) - ((keys.KeyA || keys.ArrowLeft) ? 1 : 0);
var maxFwd = shift ? 34 : 24, maxRev = -12;
if (throttle !== 0) {
var tgt = throttle > 0 ? maxFwd : maxRev, diff = tgt - pl.speed, stepS = 42 * dt;
pl.speed += Math.abs(diff) <= stepS ? diff : Math.sign(diff) * stepS;
} else { pl.speed *= Math.exp(-dt * 3.5); if (Math.abs(pl.speed) < 0.08) pl.speed = 0; }
if (steer !== 0 && (Math.abs(pl.speed) > 0.2 || throttle !== 0)) {
pl.carHeading += steer * (pl.speed >= -0.3 ? 1 : -1) * 2.6 * Math.min(1, Math.max(0.4, Math.abs(pl.speed) / 5)) * dt;
}
var nx = pl.carX + Math.cos(pl.carHeading) * pl.speed * dt;
var nz = pl.carZ + Math.sin(pl.carHeading) * pl.speed * dt;
if (!K.onPaved(nx, nz)) {
if (K.onPaved(nx, pl.carZ)) { nz = pl.carZ; pl.speed *= 0.9; }
else if (K.onPaved(pl.carX, nz)) { nx = pl.carX; pl.speed *= 0.9; }
else { var np = K.nearestPaved(nx, nz); nx = np.x; nz = np.z; pl.speed *= 0.7; }
}
var cres = K.resolveObstacles(nx, nz, 1.35, false, pl.carX, pl.carZ);
pl.carX = cres.x; pl.carZ = cres.z;
pl.carY = K.inZonePad(pl.carX, pl.carZ) ? K.PAD_Y + 0.04 : 0.13;
} else {
var fwd = ((keys.KeyW || keys.ArrowUp) ? 1 : 0) - ((keys.KeyS || keys.ArrowDown) ? 1 : 0);
var right = ((keys.KeyD || keys.ArrowRight) ? 1 : 0) - ((keys.KeyA || keys.ArrowLeft) ? 1 : 0);
var sa = Math.sin(st.az), ca = Math.cos(st.az);
var vx = ca * right - sa * fwd, vz = -sa * right - ca * fwd, mag = Math.hypot(vx, vz);
if (mag > 0.01) {
vx /= mag; vz /= mag;
var spW = shift ? 16 : 9.8;
var wres = K.resolveObstacles(pl.walkX + vx * spW * dt, pl.walkZ + vz * spW * dt, 0.7, true, pl.walkX, pl.walkZ);
pl.walkX = wres.x; pl.walkZ = wres.z;
pl.walkHeading = K.angLerp(pl.walkHeading, Math.atan2(vz, vx), 1 - Math.exp(-dt * 12));
pl.walkPhase += dt * (shift ? 15 : 10);
pl.walkMoving = true;
} else pl.walkMoving = false;
var baseY = K.onBridge(pl.walkX, pl.walkZ) ? 0.76 : K.inPlazaIsle(pl.walkX, pl.walkZ) ? 0.35 : K.inZonePad(pl.walkX, pl.walkZ) ? K.PAD_Y : 0.13;
pl.walkY = baseY + (pl.walkMoving ? Math.abs(Math.sin(pl.walkPhase)) * 0.2 : 0);
}
K.syncPlayerMeshes();
var ax = pl.mode === 'car' ? pl.carX : pl.walkX, az = pl.mode === 'car' ? pl.carZ : pl.walkZ;
st.target.x = U.lerp(st.target.x, ax, 1 - Math.exp(-dt * 8));
st.target.z = U.lerp(st.target.z, az, 1 - Math.exp(-dt * 8));
clampTarget();
st.nearId = K.nearestBuilding(ax, az, pl.mode === 'car' ? 11.5 : 8.2);
}
var sp = { x: 0, y: 0, z: 0 };
function updateRoamOverlays() {
var tag = document.getElementById('t3PlayerTag'), tip = document.getElementById('t3DoorTip');
if (!tag || !tip) return;
var nextDoorId = null;
if (st.ctrlMode !== 'roam' || !st.player) { tag.hidden = true; tip.hidden = true; }
else {
var pl = st.player;
var ax = pl.mode === 'car' ? pl.carX : pl.walkX, ay = pl.mode === 'car' ? pl.carY : pl.walkY, az = pl.mode === 'car' ? pl.carZ : pl.walkZ;
K.project(vA.set(ax, ay + (pl.mode === 'car' ? 2.4 : 2.9), az), sp);
if (sp.x > -20 && sp.x < st.w + 20 && sp.y > 0 && sp.y < st.h + 20) {
tag.hidden = false;
tag.style.transform = 'translate(' + sp.x.toFixed(1) + 'px,' + sp.y.toFixed(1) + 'px) translate(-50%,-100%)';
} else tag.hidden = true;
if (st.nearId && HT.openCardId() !== st.nearId && st.bld[st.nearId]) {
var r = st.bld[st.nearId];
K.project(r.top, sp);
if (sp.x > 24 && sp.x < st.w - 24 && sp.y > 24 && sp.y < st.h - 24) {
if (tip.getAttribute('data-id') !== st.nearId) { tip.setAttribute('data-id', st.nearId); tip.textContent = '⏎ ' + r.b.name; }
tip.style.transform = 'translate(' + sp.x.toFixed(1) + 'px,' + (sp.y - 6).toFixed(1) + 'px) translate(-50%,-100%)';
tip.hidden = false;
nextDoorId = st.nearId;
} else tip.hidden = true;
} else tip.hidden = true;
}
if (nextDoorId !== st.doorTipId) { st.doorTipId = nextDoorId; st.labelsDirty = true; }
}
var shadowClock = 0;
function step(dt, skipRender) {
if (st.spin) st.az += dt * 0.1;
stepCamKeys(dt);
if (st.ctrlMode === 'roam') stepRoam(dt);
else stepTween(dt);
applyCam();
K.stepLife(dt);
if (st.hoverDirty && st.hoverXY) { st.hoverDirty = false; setHover(pick(st.hoverXY[0], st.hoverXY[1])); placeTip(st.hoverXY[0], st.hoverXY[1]); }
var list = st.bldList;
for (var i = 0; i < list.length; i++) {
var r = list[i], id = r.b.id;
var want = (id === st.hoverId || id === st.selId || (st.ctrlMode === 'roam' && id === st.nearId)) ? 0.9 : 0;
if (Math.abs(want - r.lift) > 0.001) {
r.lift += (want - r.lift) * Math.min(1, dt * 12);
r.group.position.y = K.PAD_Y + r.lift;
st.labelsDirty = true;
}
}
if (st.ring.visible) { var sc = 1 + Math.sin(st.time * 3) * 0.04; st.ring.scale.set(st.ring.userData.r * sc, 1, st.ring.userData.r * sc); }
shadowClock += dt;
if (skipRender) return;
if (shadowClock >= 0.2) { shadowClock = 0; st.renderer.shadowMap.needsUpdate = true; }
st.renderer.render(st.scene, st.cam);
updateRoamOverlays();
K.updateLabels();
}
function frame(now) {
if (!st.running) return;
st.raf = requestAnimationFrame(frame);
if (document.body.classList.contains('modal-open') || document.body.classList.contains('map-covered')) return;
var dt = Math.min(0.05, (now - st.lastT) / 1000 || 0.016);
st.lastT = now; st.time += dt;
step(dt);
}
function resize() {
if (!st.root || !st.renderer) return;
var r = st.root.getBoundingClientRect();
if (r.width < 2 || r.height < 2) return;
st.w = r.width; st.h = r.height;
st.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
st.renderer.setSize(st.w, st.h, false);
fitHome();
st.labels.forEach(function (l) { l.w = 0; l.tx = -9999; });
refreshUiBlockers();
applyCam(true);
}
var api = {
init: function (root) {
if (!T) throw new Error('Three.js 未載入');
st.root = root;
st.canvas = document.getElementById('t3Canvas');
st.renderer = new T.WebGLRenderer({ canvas: st.canvas, antialias: true, alpha: true });
st.renderer.setClearColor(0x000000, 0);
st.renderer.shadowMap.enabled = true;
st.renderer.shadowMap.autoUpdate = false;
st.renderer.shadowMap.needsUpdate = true;
st.renderer.shadowMap.type = T.PCFSoftShadowMap;
st.scene = new T.Scene();
st.cam = new T.OrthographicCamera(-100, 100, 100, -100, 1, 1400);
st.target = new T.Vector3(0, 0, 0);
ray = new T.Raycaster(); ndc = new T.Vector2(); groundPlane = new T.Plane(new T.Vector3(0, 1, 0), 0);
dirV = new T.Vector3(); vA = new T.Vector3(); vB = new T.Vector3(); vC = new T.Vector3();
var hemi = new T.HemisphereLight(0xfff8e8, 0x8ea06e, 1.24);
st.scene.add(hemi);
var sun = new T.DirectionalLight(0xffecc9, 1.85);
sun.position.set(-85, 145, 72);
sun.castShadow = true;
var smSize = mqNarrow.matches ? 1024 : 2048;
sun.shadow.mapSize.set(smSize, smSize);
var sc = sun.shadow.camera;
sc.left = -165; sc.right = 165; sc.top = 120; sc.bottom = -120; sc.near = 10; sc.far = 420;
sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.35;
st.scene.add(sun);
st.lights = { hemi: hemi, sun: sun };
K.buildGraph();
K.buildWorld();
K.buildBuildings();
K.buildTownLife();
K.buildGreenery();
K.spawnTraffic();
K.batchAllInk();
var ringGeo = new T.RingGeometry(1, 1.12, 56); ringGeo.rotateX(-Math.PI / 2);
st.ring = new T.Mesh(ringGeo, new T.MeshBasicMaterial({ color: '#2b241e', transparent: true, opacity: 0.72 }));
st.ring.visible = false; st.ring.userData.r = 1;
st.scene.add(st.ring);
bindControls();
bindHud();
if (HT.town && HT.town.init) HT.town.init();
applyTod('afternoon');
setSpeed(1);
if (window.ResizeObserver) new ResizeObserver(resize).observe(root); else window.addEventListener('resize', resize);
resize();
var hv = homeView();
st.az = hv.az; st.el = hv.el; st.zoom = hv.zoom;
},
start: function () {
if (st.running) return;
st.running = true;
resize();
st.lastT = performance.now();
st.raf = requestAnimationFrame(frame);
},
stop: function () {
st.running = false;
cancelAnimationFrame(st.raf);
setHover(null);
if (HT.town && HT.town.isBuilding()) HT.town.toggleBuild(false);
var qp = document.getElementById('t3QuestPop'); if (qp) qp.hidden = true;
clearKeys();
},
select: function (id) {
st.selId = id && st.bld[id] ? id : null;
if (st.ring) {
st.ring.visible = !!st.selId;
if (st.selId) {
var r = st.bld[st.selId];
st.ring.position.set(r.x, K.PAD_Y + 0.08, r.z);
st.ring.userData.r = Math.max(r.fw, r.fd) * 0.78;
}
}
refreshUiBlockers();
K.updateLabels(true);
},
focusBuilding: function (id) {
var b = HT.building(id);
if (b && b.inside && b.parent) id = b.parent;
var r = st.bld[id];
if (!r) return;
if (st.ctrlMode === 'roam') setCtrlMode('cam');
setSpin(false);
tweenTo({ az: st.az, el: st.el, zoom: Math.max(st.zoom, 2.35), x: r.x, z: r.z }, 0.75);
api.select(id);
},
focusDistrict: function (did) {
var z = D.map.zones && D.map.zones[did];
if (!z || !z.box) return;
if (st.ctrlMode === 'roam') setCtrlMode('cam');
setSpin(false);
var cx = K.wx((z.box[0] + z.box[2]) / 2), cz = K.wz((z.box[1] + z.box[3]) / 2);
tweenTo({ az: st.az, el: st.el, zoom: 2.1, x: cx, z: cz }, 0.7);
},
reset: function () {
if (st.ctrlMode === 'roam') { st.az = HOME.az; st.el = HOME.el; st.zoom = 2.5; }
else { setSpin(false); tweenTo(homeView(), 0.75); }
},
resize: resize,
setCtrlMode: setCtrlMode,
setTod: applyTod,
setSpeed: setSpeed,
refreshUi: refreshUiBlockers,
debugStep: function (seconds) {
var n = Math.max(1, Math.round((seconds || 1) * 30));
for (var i = 0; i < n; i++) { st.time += 1 / 30; step(1 / 30, i < n - 1); }
return st.time;
},
state: st,
};
HT.world = api;
})();
