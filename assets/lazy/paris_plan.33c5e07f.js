/* js/paris_plan.js */
(function () {
'use strict';
var C = window.CAMPUS;
var plots = [
['trivia', 'library', -29, -30, 19, 12, 10, 0],
['home-repair', 'house', -34, -17, 11, 9, 8, 1],
['real-estate', 'library', -14, -34, 10, 11, 8, 0],
['smart-iot', 'glass', -2, -34, 11, 10, 8, 0],
['cloud-devops', 'glass', -2, -15, 11, 10, 9, 0],
['coding', 'house', -14, -15, 10, 10, 8, 0],
['ai-tower', 'glass', 25, -33, 12, 12, 10, 0],
['finance', 'bank', -18, 0, 15, 12, 9, 1],
['stock', 'house', -35, -5, 11, 10, 9, 1],
['us-stock', 'house', -35, 6, 10, 10, 8, 1],
['crypto', 'house', -35, 17, 11, 10, 9, 1],
['futures', 'cafe', -35, 29, 12, 10, 8, 1],
['cooking', 'cafe', -20, 21, 11, 13, 7, -1],
['music', 'opera', -5, 21, 16, 14, 8, 0],
['happy-farm', 'house', -19, 36, 16, 9, 8, 2],
['health-care', 'house', -4, 36.5, 12, 9, 8, 0],
['fitness', 'house', 9, 35, 11, 10, 8, 2],
['japanese', 'cafe', 21, 34, 11, 10, 8, 1],
['korean', 'cafe', 34, 21, 11, 10, 8, 0],
['pop-culture', 'house', 20, 6, 12, 11, 8, 0],
['cinema', 'cinema', 34, 8, 13, 10, 7, 1],
['sports-arena', 'house', 34, -6, 13, 10, 8, 1],
['strategy-tower', 'house', 34, -19, 12, 10, 9, -1],
['english', 'tower', -2, -2, 5.8, 5.8, 32, 0],
['', 'house', 36, -33, 9, 9, 8, 0],
['', 'cafe', 23, -13, 8, 8, 7, 0],
['', 'house', -34, 38, 9, 5, 7, 0]
];
var plotsById = Object.create(null);
var sites = plots.map(function (p, i) {
var turns = p[7], angle = turns * Math.PI / 2;
var nx = Math.round(Math.sin(angle)), nz = Math.round(Math.cos(angle));
var b = p[0] && C.building(p[0]);
var site = {
id: p[0], name: b ? b.name : '', kind: p[1], x: p[2], z: p[3], w: p[4], d: p[5], h: p[6],
hw: (nx ? p[5] : p[4]) / 2, hd: (nx ? p[4] : p[5]) / 2,
angle: angle, seed: i + 1, nx: nx, nz: nz,
doorX: p[2] + nx * p[5] / 2, doorZ: p[3] + nz * p[5] / 2
};
if (site.id) plotsById[site.id] = site;
return site;
});
var trees = [], obstacles = [[8, 8, 3.6]];
function row(x, z, dx, dz, count) {
for (var i = 0; i < count; i++) {
var tree = [x + i * dx, z + i * dz];
trees.push(tree); obstacles.push([tree[0], tree[1], .36]);
}
}
row(-42, -36, 0, 6, 13); row(-36, -42, 6, 0, 13);
row(42, -36, 0, 6, 13); row(-36, 42, 6, 0, 13);
row(-24, 11, 4.4, 0, 6); row(-24, -21, 4.5, 0, 7);
row(5.2, -39, 0, 4.1, 4); row(5.2, -18, 0, 4.1, 3);
row(11, 17, 4, 0, 4); row(27, -18, 0, 5, 4);
row(-9, -6, 0, 4.5, 4); row(6, -6, 0, 4, 3);
row(17, 28, 5, 0, 2); row(28, 17, 0, 5, 2);
row(-27, 15, 0, 5, 4);
var radius = .38;
function clear(x, z) {
if (Math.max(Math.abs(x), Math.abs(z)) > 43.3 || x + z > 84) return false;
if (Math.abs(x + z - 80.3) < 1.03 && Math.abs(x - z) > 2.5) return false;
if (x > 6.4 - radius && x < 17.6 + radius && z > -41 - radius && z < -9 + radius && Math.abs(z + 22) > 1.86) return false;
for (var i = 0; i < sites.length; i++) {
var s = sites[i];
if (Math.abs(x - s.x) < s.hw + radius && Math.abs(z - s.z) < s.hd + radius) return false;
}
for (var j = 0; j < obstacles.length; j++) {
var o = obstacles[j];
if ((x - o[0]) ** 2 + (z - o[1]) ** 2 < (o[2] + radius) ** 2) return false;
}
return true;
}
function outside(s, gap) { return { x: s.doorX + gap * s.nx, z: s.doorZ + gap * s.nz }; }
function exit(s) {
for (var gap = 2.4; gap >= 1.1; gap -= 0.1) {
var p = outside(s, gap);
if (clear(p.x, p.z)) return p;
}
return outside(s, 1.1);
}
function near(p, range) {
var best = null, min = range;
sites.forEach(function (s) {
if (!s.id) return;
var dx = p.x - s.doorX, dz = p.z - s.doorZ;
var d = Math.hypot(dx, dz);
if (d < min && dx * s.nx + dz * s.nz > 0) { best = s; min = d; }
});
return best;
}
function step(p, dx, dz) {
var length = Math.hypot(dx, dz);
var n = Math.ceil(length / .12);
for (var i = 0; i < n; i++) {
var x = p.x, z = p.z;
if (clear(x + dx / n, z)) p.x += dx / n;
if (clear(p.x, z + dz / n)) p.z += dz / n;
var s = near(p, 1.7);
if (!s || dx * s.nx + dz * s.nz > -.42 * length) continue;
var old = (x - s.doorX) * s.nx + (z - s.doorZ) * s.nz;
var dist = (p.x - s.doorX) * s.nx + (p.z - s.doorZ) * s.nz;
var side = (p.x - s.doorX) * s.nz - (p.z - s.doorZ) * s.nx;
if (old > .75 && dist <= .75 && Math.abs(side) < 1.14) return s;
}
return null;
}
C.parisPlan = { sites: sites, byId: plotsById, trees: trees, clear: clear, step: step, near: near, outside: outside, exit: exit };
})();
