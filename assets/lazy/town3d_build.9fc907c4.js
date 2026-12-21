/* js/town3d_build.js */
(function () {
'use strict';
var T = window.THREE;
var HT = window.CAMPUS_3D;
var C = window.CAMPUS;
if (!T || !HT) return;
var U = HT.util;
var STORE_KEY = 'okayell.campus.town3d.v1';
var START_COINS = 320;
var UPGRADE_COST = { 2: 80, 3: 150 };
var LEVEL_TITLE = { 1: 'Lv.1 基礎館舍', 2: 'Lv.2 典雅進階', 3: 'Lv.3 金頂地標' };
var PROP_CATALOG = [
{ id: 'tree',     icon: '🌳', name: '景觀樹',   cost: 20, rad: 1.7, build: function (seed) {
var cols = ['#5d8646', '#729952', '#c8823c', '#cf9c46', '#4a703d'];
return HT.models.treeProp(cols[seed % cols.length]);
} },
{ id: 'bench',    icon: '🪑', name: '花園長椅', cost: 15, rad: 2.0, build: function () { return HT.models.benchCorner(); } },
{ id: 'cafe',     icon: '☕', name: '露天咖啡', cost: 45, rad: 3.3, build: function () { return HT.models.cafePatio(5.4, 4.0); } },
{ id: 'gazebo',   icon: '⛺', name: '公園涼亭', cost: 50, rad: 2.7, build: function (seed) {
var cols = ['#b85a43', '#4f8065', '#5f7b96', '#cc9040'];
return HT.models.gazebo(cols[seed % cols.length]);
} },
{ id: 'fountain', icon: '⛲', name: '小噴水池', cost: 60, rad: 2.5, build: function () { return HT.models.miniFountain(); } },
{ id: 'cottage',  icon: '🏠', name: '街角小屋', cost: 70, rad: 3.2, build: function (seed) {
var roofs = ['#c25f45', '#5b8266', '#cc9243', '#5f7b96'];
var walls = ['#f4ead6', '#efe1c6', '#f2e5d2', '#f6efe0'];
return HT.models.cottage(4.8, 3.6, 2.5, walls[seed % walls.length], roofs[seed % roofs.length], seed % 2 ? 'x' : 'z', roofs[(seed + 1) % roofs.length]);
} },
];
var propById = {};
PROP_CATALOG.forEach(function (p) { propById[p.id] = p; });
var QUESTS = [
{ id: 'q_visit2', title: '探索 2 間學院（點擊建築開介紹卡）', reward: 60,
progress: function (s) { return [Math.min(2, s.visited.length), 2]; },
action: function () { var b = HT.placed[0]; if (b && HT.world) HT.world.focusBuilding(b.id); } },
{ id: 'q_up1', title: '將任 1 棟學院升級到 Lv.2', reward: 90,
progress: function (s) { var n = Object.keys(s.levels).filter(function (k) { return s.levels[k] >= 2; }).length; return [Math.min(1, n), 1]; },
action: function () { town.toggleBuild(true); town.setTool('upgrade'); } },
{ id: 'q_prop2', title: '在空地佈置 2 個小鎮裝飾', reward: 80,
progress: function (s) { return [Math.min(2, s.props.length), 2]; },
action: function () { town.toggleBuild(true); town.setTool('tree'); } },
{ id: 'q_tod', title: '切換一次黃昏或夜晚欣賞燈火', reward: 50,
progress: function (s) { return [s.todUsed ? 1 : 0, 1]; },
action: function () { if (HT.world && HT.world.setTod) HT.world.setTod('dusk'); } },
{ id: 'q_up3', title: '打造 1 棟 Lv.3 金頂地標學院', reward: 120,
progress: function (s) { var n = Object.keys(s.levels).filter(function (k) { return s.levels[k] >= 3; }).length; return [Math.min(1, n), 1]; },
action: function () { town.toggleBuild(true); town.setTool('upgrade'); } },
];
function defaultSave() {
return { coins: START_COINS, levels: {}, props: [], visited: [], todUsed: false, claimed: [], seq: 1, campusSynced: {} };
}
function loadSave() {
try {
var raw = localStorage.getItem(STORE_KEY);
if (!raw) return defaultSave();
var d = JSON.parse(raw);
return {
coins: typeof d.coins === 'number' && isFinite(d.coins) ? Math.max(0, Math.round(d.coins)) : START_COINS,
levels: d.levels && typeof d.levels === 'object' ? d.levels : {},
props: Array.isArray(d.props) ? d.props : [],
visited: Array.isArray(d.visited) ? d.visited : [],
todUsed: !!d.todUsed,
claimed: Array.isArray(d.claimed) ? d.claimed : [],
seq: typeof d.seq === 'number' ? d.seq : 1,
campusSynced: d.campusSynced && typeof d.campusSynced === 'object' ? d.campusSynced : {},
};
} catch (e) {
return defaultSave();
}
}
var save = loadSave();
function persist() {
try { localStorage.setItem(STORE_KEY, JSON.stringify(save)); } catch (e) { /* 忽略私密瀏覽限制 */ }
}
function levelOf(id) { return U.clamp(Number(save.levels[id] || 1), 1, 3); }
function nextCost(id) { var lv = levelOf(id); return lv < 3 ? UPGRADE_COST[lv + 1] : 0; }
function prosperity() {
var upSum = 0;
Object.keys(save.levels).forEach(function (k) { upSum += Math.max(0, (save.levels[k] || 1) - 1); });
return U.clamp(82 + upSum * 2 + Math.min(10, save.props.length) + Math.min(6, save.visited.length), 82, 100);
}
var bldKits = {};          // buildingId -> THREE.Group（升級裝飾件）
var userMeshes = {};       // prop.id -> { prop, mesh, rad }
var buildMode = false;
var activeTool = 'tree';   // 'upgrade' | 'erase' | propId
var previewRot = 0;
var previewGroup = null;
var previewRing = null;
var previewTool = null;
var previewValid = false;
var previewPos = { x: 0, z: 0 };
var toastTimer = 0;
var inited = false;
function dash() { return HT._dash; }
function scene() { return dash() && dash().st && dash().st.scene; }
function toast(msg, isWarn) {
var el = document.getElementById('t3Toast');
if (!el) return;
el.textContent = msg;
el.classList.toggle('is-warn', !!isWarn);
el.hidden = false;
clearTimeout(toastTimer);
toastTimer = setTimeout(function () { el.hidden = true; }, isWarn ? 2400 : 2800);
}
function syncBuildingVisual(id) {
var K = dash();
if (!K || !K.st || !K.st.bld[id]) return;
var r = K.st.bld[id];
if (bldKits[id]) {
r.group.remove(bldKits[id]);
delete bldKits[id];
}
var lv = levelOf(id);
if (lv >= 2) {
var d = HT.district(r.b.district);
var kit = HT.models.upgradeKit(lv, r.fw, r.fd, r.height, d.color);
r.group.add(kit);
bldKits[id] = kit;
}
if (r.label && r.label.el) {
var lvEl = r.label.el.querySelector('.t3-lb-lv');
if (lv >= 2) {
if (!lvEl) {
lvEl = document.createElement('span');
lvEl.className = 't3-lb-lv';
r.label.el.appendChild(lvEl);
}
lvEl.textContent = 'Lv.' + lv;
lvEl.classList.toggle('is-max', lv >= 3);
} else if (lvEl) {
lvEl.remove();
}
r.label.w = 0; // 重新量測標籤寬度避免重疊
}
if (K.st.renderer && K.st.renderer.shadowMap) K.st.renderer.shadowMap.needsUpdate = true;
K.st.labelsDirty = true;
}
function upgrade(id) {
var b = HT.building(id);
if (!b || !b.slot) return false;
if (b.status === 'planned') { toast('🚧 這棟建築還在建設中，暫時無法升級', true); return false; }
var lv = levelOf(id);
if (lv >= 3) { toast('🏆 ' + b.name + ' 已達最高 Lv.3 金頂地標！'); return false; }
var cost = UPGRADE_COST[lv + 1];
if (save.coins < cost) {
toast('🪙 校園幣不足（需要 ' + cost + '，目前 ' + save.coins + '），逛逛學院或解任務即可獲得！', true);
return false;
}
save.coins -= cost;
save.levels[id] = lv + 1;
persist();
syncBuildingVisual(id);
var K = dash();
if (K && K.st.bld[id]) K.st.bld[id].lift = 2.0; // 升級小跳躍回饋
if (HT.sfx) HT.sfx('open');
toast('⬆️ ' + b.name + ' 升級為 ' + LEVEL_TITLE[lv + 1] + '！繁榮度提升');
syncTown3dRewardsToCampus('upgrade', { lv: lv + 1, name: b.name });
checkQuests();
syncHud();
if (C && C.panel && C.panel.current && C.panel.current() === id) C.panel.open(id);
return true;
}
function spawnUserProp(p) {
var sc = scene();
var spec = propById[p.kind];
if (!sc || !spec) return null;
var mesh = spec.build(U.hash(String(p.id)));
mesh.position.set(p.x, dash().PAD_Y + 0.04, p.z);
mesh.rotation.y = p.rot || 0;
sc.add(mesh);
userMeshes[p.id] = { prop: p, mesh: mesh, rad: spec.rad };
if (dash().st.renderer && dash().st.renderer.shadowMap) dash().st.renderer.shadowMap.needsUpdate = true;
return mesh;
}
function validateSpot(x, z, rad) {
var K = dash();
if (!K) return { ok: false, reason: '場景尚未載入' };
if (x < -123 || x > 123 || z < -61 || z > 62) return { ok: false, reason: '超出校園範圍，請擺在學區草地內' };
if (K.inLakeWater(x, z) || K.onBridge(x, z)) return { ok: false, reason: '這裡是學園湖水面，無法擺放裝飾' };
if (K.onPaved(x, z)) return { ok: false, reason: '這裡是車道或停車場，請擺在學區空地' };
var list = K.st.bldList, i;
for (i = 0; i < list.length; i++) {
var bx = list[i].box;
if (x > bx.min.x - rad - 0.8 && x < bx.max.x + rad + 0.8 && z > bx.min.z - rad - 0.8 && z < bx.max.z + rad + 1.8) {
return { ok: false, reason: '太靠近「' + list[i].b.name + '」，請留出門口動線' };
}
}
var props = K.st.propBoxes || [];
for (i = 0; i < props.length; i++) {
var o = props[i];
if (x > o[0] - rad * 0.55 && x < o[2] + rad * 0.55 && z > o[1] - rad * 0.55 && z < o[3] + rad * 0.55) {
return { ok: false, reason: '這裡已有街區設施，請換一塊空地' };
}
}
var keys = Object.keys(userMeshes);
for (i = 0; i < keys.length; i++) {
var u = userMeshes[keys[i]];
if (Math.hypot(u.prop.x - x, u.prop.z - z) < u.rad + rad * 0.75) {
return { ok: false, reason: '這裡已經擺放了其他裝飾' };
}
}
return { ok: true, reason: '' };
}
function placeAt(kind, x, z, rot) {
var spec = propById[kind];
if (!spec) return false;
var chk = validateSpot(x, z, spec.rad);
if (!chk.ok) { toast('⚠️ ' + chk.reason, true); return false; }
if (save.coins < spec.cost) {
toast('🪙 校園幣不足（' + spec.name + '需要 ' + spec.cost + ' 🪙）', true);
return false;
}
save.coins -= spec.cost;
var p = { id: 'p' + (save.seq++), kind: kind, x: Number(x.toFixed(1)), z: Number(z.toFixed(1)), rot: rot || 0 };
save.props.push(p);
persist();
spawnUserProp(p);
if (HT.sfx) HT.sfx('open');
toast('✨ 已擺放「' + spec.name + '」（-' + spec.cost + ' 🪙）');
syncTown3dRewardsToCampus('prop', { count: save.props.length });
checkQuests();
syncHud();
return true;
}
function eraseNear(x, z) {
var keys = Object.keys(userMeshes), best = null, bd = 4.6;
for (var i = 0; i < keys.length; i++) {
var u = userMeshes[keys[i]];
var d = Math.hypot(u.prop.x - x, u.prop.z - z);
if (d < Math.max(bd, u.rad + 1.4)) { bd = d; best = u; }
}
if (!best) { toast('點選你親手擺放的裝飾即可收回（退還 80% 🪙）', true); return false; }
var sc = scene();
if (sc) sc.remove(best.mesh);
delete userMeshes[best.prop.id];
save.props = save.props.filter(function (p) { return p.id !== best.prop.id; });
var spec = propById[best.prop.kind];
var refund = spec ? Math.round(spec.cost * 0.8) : 10;
save.coins += refund;
persist();
if (dash().st.renderer && dash().st.renderer.shadowMap) dash().st.renderer.shadowMap.needsUpdate = true;
toast('🧹 已收回「' + (spec ? spec.name : '裝飾') + '」（退還 +' + refund + ' 🪙）');
syncHud();
return true;
}
function ensurePreviewRing() {
if (previewRing || !scene()) return;
var g = new T.RingGeometry(0.86, 1.04, 32); g.rotateX(-Math.PI / 2);
previewRing = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#22c55e', transparent: true, opacity: 0.78 }));
previewRing.visible = false;
scene().add(previewRing);
}
function clearPreview() {
var sc = scene();
if (previewGroup && sc) sc.remove(previewGroup);
previewGroup = null;
previewTool = null;
if (previewRing) previewRing.visible = false;
}
function ensurePreview(kind) {
if (previewTool === kind && previewGroup) return;
clearPreview();
var spec = propById[kind];
if (!spec || !scene()) return;
var g = spec.build(save.seq);
g.traverse(function (o) {
if (o.isMesh && o.material) {
o.castShadow = false;
o.material = o.material.clone();
o.material.transparent = true;
o.material.opacity = 0.62;
}
});
g.visible = false;
scene().add(g);
previewGroup = g;
previewTool = kind;
ensurePreviewRing();
}
function syncTown3dRewardsToCampus(kind, info) {
save.campusSynced = save.campusSynced || {};
var ptsAwarded = 0;
if (kind === 'quest' && info && info.id && !save.campusSynced['q_' + info.id]) {
save.campusSynced['q_' + info.id] = 1;
ptsAwarded += 12;
if (C && C.dorm && C.dorm.unlockRewardFurniture) {
C.dorm.unlockRewardFurniture('town3d_snowglobe', '🔮 3D 繪本小鎮聯動：已解鎖限定宿舍擺飾「3D 繪本小鎮紀念水晶球」＋12 主站點數！');
}
}
if (kind === 'prop' && save.props.length >= 2 && !save.campusSynced.dorm_cafe) {
save.campusSynced.dorm_cafe = 1;
ptsAwarded += 10;
if (C && C.dorm && C.dorm.unlockRewardFurniture) {
C.dorm.unlockRewardFurniture('town3d_cafe_mini', '☕ 3D 繪本小鎮聯動：已解鎖限定宿舍擺飾「繪本小鎮露天咖啡微縮模型」＋10 主站點數！');
}
}
if (kind === 'upgrade' && info && info.lv >= 2) {
var uk = 'up_' + (info.name || '') + '_' + info.lv;
if (!save.campusSynced[uk]) {
save.campusSynced[uk] = 1;
ptsAwarded += info.lv >= 3 ? 20 : 8;
}
if (info.lv >= 3 && !save.campusSynced.dorm_lighthouse) {
save.campusSynced.dorm_lighthouse = 1;
if (C && C.dorm && C.dorm.unlockRewardFurniture) {
C.dorm.unlockRewardFurniture('town3d_lighthouse', '🗼 3D 繪本小鎮聯動：已解鎖限定宿舍擺飾「黃金地標微縮燈塔擺飾」＋20 主站點數！');
}
}
}
if (ptsAwarded > 0) {
persist();
if (C && C.fun && C.fun.addBonusPts) {
C.fun.addBonusPts(ptsAwarded, '3D 繪本小鎮回饋');
}
}
}
function checkQuests() {
var gained = 0, lastTitle = '';
QUESTS.forEach(function (q) {
if (save.claimed.indexOf(q.id) >= 0) return;
var pr = q.progress(save);
if (pr[0] >= pr[1]) {
save.claimed.push(q.id);
save.coins += q.reward;
gained += q.reward;
lastTitle = q.title;
syncTown3dRewardsToCampus('quest', { id: q.id, title: q.title });
}
});
if (gained > 0) {
persist();
toast('🎉 任務完成：' + lastTitle + '（+' + gained + ' 🪙 · 同步回饋主站點數！）');
}
}
function nextQuest() {
for (var i = 0; i < QUESTS.length; i++) {
if (save.claimed.indexOf(QUESTS[i].id) < 0) return { q: QUESTS[i], idx: i + 1 };
}
return null;
}
function syncHud() {
var happyEl = document.getElementById('t3HappyVal');
var coinEl = document.getElementById('t3CoinVal');
if (happyEl) happyEl.textContent = prosperity() + '%';
if (coinEl) coinEl.textContent = String(save.coins);
var nq = nextQuest();
var numEl = document.getElementById('t3QuestNum');
var txtEl = document.getElementById('t3QuestTxt');
if (numEl && txtEl) {
if (nq) {
var pr = nq.q.progress(save);
numEl.textContent = String(nq.idx);
numEl.classList.remove('is-done');
txtEl.textContent = nq.q.title.replace(/（.*）/, '') + ' (' + pr[0] + '/' + pr[1] + ')';
} else {
numEl.textContent = '✓';
numEl.classList.add('is-done');
txtEl.textContent = '今日校園任務全完成！';
}
}
renderQuestPop();
syncTrayUi();
}
function renderQuestPop() {
var pop = document.getElementById('t3QuestPop');
if (!pop || pop.hidden) return;
var h = '<div class="t3-qp-head"><b>📋 今日校園任務</b><span>完成賺 🪙 升級與佈置</span></div><ul class="t3-qp-list">';
QUESTS.forEach(function (q, i) {
var done = save.claimed.indexOf(q.id) >= 0;
var pr = q.progress(save);
h += '<li class="' + (done ? 'is-done' : '') + '">';
h += '<span class="t3-qp-n">' + (done ? '✓' : (i + 1)) + '</span>';
h += '<div class="t3-qp-info"><b>' + U.esc(q.title) + '</b><small>' + (done ? '已完成領獎' : '進度 ' + pr[0] + '/' + pr[1] + '・獎勵 +' + q.reward + ' 🪙') + '</small></div>';
if (!done) h += '<button type="button" class="t3-qp-go" data-qgo="' + i + '">前往</button>';
h += '</li>';
});
h += '</ul>';
h += '<div class="t3-qp-foot"><span>已升級 ' + Object.keys(save.levels).length + ' 棟・已佈置 ' + save.props.length + ' 件</span>';
h += '<button type="button" class="t3-qp-reset" id="t3ResetTown">↺ 重置佈置</button></div>';
pop.innerHTML = h;
pop.querySelectorAll('[data-qgo]').forEach(function (btn) {
btn.addEventListener('click', function () {
var q = QUESTS[Number(btn.getAttribute('data-qgo'))];
pop.hidden = true;
if (q && q.action) q.action();
});
});
var rst = document.getElementById('t3ResetTown');
if (rst) rst.addEventListener('click', function () { town.reset(); pop.hidden = true; });
}
function buildTrayDom() {
var tray = document.getElementById('t3BuildTray');
if (!tray) return;
var h = '<button type="button" class="t3-bt-item" data-tool="upgrade" title="點擊地圖上的學院直接升級外觀"><em>⬆️</em><span>升級學院</span><small>80+</small></button>';
PROP_CATALOG.forEach(function (p) {
h += '<button type="button" class="t3-bt-item" data-tool="' + p.id + '" title="在學區空地擺放' + p.name + '"><em>' + p.icon + '</em><span>' + p.name + '</span><small>' + p.cost + '🪙</small></button>';
});
h += '<span class="t3-bt-sep" aria-hidden="true"></span>';
h += '<button type="button" class="t3-bt-act" data-bact="rot" title="旋轉 90° (R)">🔄 轉向</button>';
h += '<button type="button" class="t3-bt-item is-erase" data-tool="erase" title="點選自己擺放的裝飾拆除並退還 80% 校園幣"><em>🧹</em><span>拆除</span><small>退80%</small></button>';
h += '<button type="button" class="t3-bt-act is-close" data-bact="close" title="結束佈置 (Esc)">✕</button>';
tray.innerHTML = h;
tray.addEventListener('click', function (e) {
var toolBtn = e.target.closest ? e.target.closest('button[data-tool]') : null;
if (toolBtn) { setTool(toolBtn.getAttribute('data-tool')); return; }
var actBtn = e.target.closest ? e.target.closest('button[data-bact]') : null;
if (!actBtn) return;
var act = actBtn.getAttribute('data-bact');
if (act === 'rot') rotatePreview();
else if (act === 'close') toggleBuild(false);
});
}
function syncTrayUi() {
var root = document.getElementById('town3dWrap');
if (root) root.classList.toggle('is-building', buildMode);
var tray = document.getElementById('t3BuildTray');
var btn = document.querySelector('#t3Dock button[data-act="build"]');
if (btn) btn.setAttribute('aria-pressed', buildMode ? 'true' : 'false');
if (tray) {
tray.hidden = !buildMode;
tray.querySelectorAll('button[data-tool]').forEach(function (b) {
b.setAttribute('aria-pressed', b.getAttribute('data-tool') === activeTool ? 'true' : 'false');
});
}
var hint = document.getElementById('t3Hint');
if (hint && buildMode) {
if (activeTool === 'upgrade') hint.textContent = '🛠️ 升級模式：點擊地圖上任意學院升級外觀（Lv.2 80🪙／Lv.3 150🪙）・Esc 離開';
else if (activeTool === 'erase') hint.textContent = '🧹 拆除模式：點選自己擺放的裝飾收回並退還 80% 校園幣・Esc 離開';
else {
var sp = propById[activeTool];
hint.textContent = '🛠️ 佈置模式：左鍵在學區空地擺放「' + (sp ? sp.name : '') + '」・R 旋轉方向・Esc 離開';
}
}
}
function toggleBuild(force) {
var next = force != null ? !!force : !buildMode;
if (next && HT.world && HT.world.state.ctrlMode === 'roam') {
HT.world.setCtrlMode('cam');
}
buildMode = next;
if (!buildMode) {
clearPreview();
var hint = document.getElementById('t3Hint');
if (hint) hint.textContent = 'WASD／方向鍵平移・Q E 旋轉・Z X 縮放・Tab 選建築・按 C 開車漫遊・按 B 佈置校園';
} else {
if (C && C.panel && C.panel.close) C.panel.close();
setTool(activeTool);
}
syncTrayUi();
if (HT.world && HT.world.refreshUi) HT.world.refreshUi();
}
function setTool(tool) {
activeTool = tool;
if (!buildMode) return;
if (propById[tool]) ensurePreview(tool);
else clearPreview();
syncTrayUi();
}
function rotatePreview() {
previewRot = (previewRot + Math.PI / 2) % (Math.PI * 2);
if (previewGroup) previewGroup.rotation.y = previewRot;
if (HT.sfx) HT.sfx('open');
}
function handlePointerMove(groundPt) {
if (!buildMode) return false;
if (!propById[activeTool]) { clearPreview(); return false; }
if (!groundPt) {
if (previewGroup) previewGroup.visible = false;
if (previewRing) previewRing.visible = false;
return true;
}
ensurePreview(activeTool);
var spec = propById[activeTool];
var gx = Math.round(groundPt.x / 1.5) * 1.5;
var gz = Math.round(groundPt.z / 1.5) * 1.5;
previewPos.x = gx; previewPos.z = gz;
var chk = validateSpot(gx, gz, spec.rad);
previewValid = chk.ok;
if (previewGroup) {
previewGroup.visible = true;
previewGroup.position.set(gx, dash().PAD_Y + 0.06, gz);
previewGroup.rotation.y = previewRot;
}
if (previewRing) {
previewRing.visible = true;
previewRing.position.set(gx, dash().PAD_Y + 0.14, gz);
previewRing.scale.set(spec.rad, 1, spec.rad);
previewRing.material.color.set(chk.ok ? '#22c55e' : '#dc2626');
}
return true;
}
function handleClick(groundPt, pickedBldId) {
if (!buildMode) return false;
if (activeTool === 'upgrade') {
if (pickedBldId) upgrade(pickedBldId);
else toast('點選任意一棟學院即可升級外觀（Lv.2 80🪙／Lv.3 150🪙）');
return true;
}
if (activeTool === 'erase') {
if (groundPt) eraseNear(groundPt.x, groundPt.z);
return true;
}
if (propById[activeTool] && groundPt) {
var gx = Math.round(groundPt.x / 1.5) * 1.5;
var gz = Math.round(groundPt.z / 1.5) * 1.5;
placeAt(activeTool, gx, gz, previewRot);
return true;
}
return true;
}
function renderCardUpgrade(b) {
if (!b || !b.id) return '';
var tb = HT.building(b.id);
if (!tb || !tb.slot) return '';
b = tb;
var lv = levelOf(b.id);
var cost = nextCost(b.id);
var h = '<div class="pn-up">';
h += '<div class="pn-up-info"><span class="pn-lv-pill is-lv' + lv + '">' + U.esc(LEVEL_TITLE[lv]) + '</span>';
h += '<small>' + (lv < 3 ? '升級可解鎖進階建築外觀與繁榮度' : '已解鎖最高金頂地標外觀') + '</small></div>';
if (b.status !== 'planned' && lv < 3) {
var can = save.coins >= cost;
h += '<button type="button" class="pn-up-btn' + (can ? '' : ' is-dim') + '" data-up-bld="' + U.esc(b.id) + '">⬆️ 升級 Lv.' + (lv + 1) + '（' + cost + ' 🪙）</button>';
} else if (lv >= 3) {
h += '<span class="pn-up-max">🏆 滿等</span>';
}
h += '</div>';
return h;
}
function onVisit(id) {
if (!id || save.visited.indexOf(id) >= 0) return;
var b = HT.building(id);
if (!b || !b.slot) return;
save.visited.push(id);
save.coins += 25;
persist();
toast('🪙 首次造訪「' + b.name + '」獲得 +25 校園幣！');
checkQuests();
syncHud();
}
function onTod(tod) {
if ((tod === 'dusk' || tod === 'night') && !save.todUsed) {
save.todUsed = true;
persist();
checkQuests();
syncHud();
}
}
function reset() {
var sc = scene();
Object.keys(userMeshes).forEach(function (k) { if (sc) sc.remove(userMeshes[k].mesh); });
userMeshes = {};
var prevLvIds = Object.keys(save.levels);
save = defaultSave();
persist();
prevLvIds.forEach(syncBuildingVisual);
if (dash() && dash().st.renderer && dash().st.renderer.shadowMap) dash().st.renderer.shadowMap.needsUpdate = true;
toast('↺ 已重置校園升級與佈置（校園幣恢復 ' + START_COINS + ' 🪙）');
syncHud();
}
function init() {
if (inited) return;
inited = true;
buildTrayDom();
Object.keys(save.levels).forEach(syncBuildingVisual);
save.props.forEach(spawnUserProp);
var qBtn = document.getElementById('t3QuestBtn');
var qPop = document.getElementById('t3QuestPop');
if (qBtn && qPop) {
qBtn.addEventListener('click', function (e) {
e.stopPropagation();
var open = qPop.hidden;
if (open) {
var mp = document.getElementById('musicPop'); if (mp) mp.hidden = true;
if (C && C.panel && C.panel.close) C.panel.close();
}
qPop.hidden = !open;
if (open) renderQuestPop();
});
document.addEventListener('click', function (e) {
if (!qPop.hidden && !qPop.contains(e.target) && !qBtn.contains(e.target)) qPop.hidden = true;
});
}
syncHud();
}
var town = (HT.town = {
init: init,
upgrade: upgrade,
placeAt: placeAt,
eraseNear: eraseNear,
toggleBuild: toggleBuild,
setTool: setTool,
rotatePreview: rotatePreview,
handlePointerMove: handlePointerMove,
handleClick: handleClick,
renderCardUpgrade: renderCardUpgrade,
onVisit: onVisit,
onTod: onTod,
reset: reset,
levelOf: levelOf,
prosperity: prosperity,
isBuilding: function () { return buildMode; },
getSave: function () { return save; },
CATALOG: PROP_CATALOG,
});
})();
