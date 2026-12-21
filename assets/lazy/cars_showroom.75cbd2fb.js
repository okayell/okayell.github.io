/* js/cars_showroom.js */
(function () {
'use strict';
var C = (window.CAMPUS = window.CAMPUS || {});
if (!C.cars) return;
var esc = (C.util && C.util.esc) || function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); };
var LIST = C.cars.LIST, shadeHex = C.cars.shadeHex, _cardSeq = 0;
function hexRgb(hex) {
var h = String(hex || '#2563eb').replace('#', '');
if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
if (isNaN(r) || isNaN(g) || isNaN(b)) return { r: 37, g: 99, b: 235, lum: 95 };
return { r: r, g: g, b: b, lum: (r * 299 + g * 587 + b * 114) / 1000 };
}
function renderTwoWheelerSvg(car, uid) {
var id = car.id || '';
var col = car.color || '#10b981';
var rgb = hexRgb(col);
var cMain = esc(rgb.lum > 235 ? '#f1f5f9' : col);
var cHi = esc(rgb.lum > 235 ? '#ffffff' : shadeHex(col, 46));
var cLo = esc(rgb.lum > 235 ? '#cbd5e1' : shadeHex(col, -42));
var ac = esc(car.accent || '#fde68a');
var stageHead = '<svg viewBox="0 0 240 136" class="car-art-svg" aria-hidden="true">' +
'<defs>' +
'<linearGradient id="' + uid + '_bd" x1="0" y1="0" x2="0.2" y2="1">' +
'<stop offset="0%" stop-color="' + cHi + '"/>' +
'<stop offset="52%" stop-color="' + cMain + '"/>' +
'<stop offset="100%" stop-color="' + cLo + '"/>' +
'</linearGradient>' +
'<radialGradient id="' + uid + '_sh" cx="50%" cy="50%" r="50%">' +
'<stop offset="0%" stop-color="#0f172a" stop-opacity="0.22"/>' +
'<stop offset="65%" stop-color="#0f172a" stop-opacity="0.08"/>' +
'<stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>' +
'</radialGradient>' +
'</defs>' +
'<rect width="240" height="136" fill="#ffffff"/>';
if (car.body === 'walk') {
return stageHead +
'<ellipse cx="120" cy="116" rx="74" ry="8" fill="url(#' + uid + '_sh)"/>' +
'<path d="M44 112 Q120 104 198 112" fill="none" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round" stroke-dasharray="10 8"/>' +
'<g transform="translate(56, 42)">' +
'<path d="M14 10 Q24 -2 34 10" fill="none" stroke="#78350f" stroke-width="3.2" stroke-linecap="round"/>' +
'<rect x="6" y="10" width="36" height="44" rx="11" fill="#d97706" stroke="#451a03" stroke-width="1.8"/>' +
'<path d="M8 24 Q24 31 40 24 L40 16 Q24 8 8 16 Z" fill="#f59e0b" stroke="#451a03" stroke-width="1.4"/>' +
'<rect x="13" y="32" width="22" height="15" rx="4" fill="#fef3c7" stroke="#92400e" stroke-width="1.3"/>' +
'<rect x="21" y="24" width="6" height="7" rx="1.5" fill="#fbbf24" stroke="#78350f" stroke-width="1.1"/>' +
'</g>' +
'<g transform="translate(104, 52)">' +
'<path d="M8 44 L14 18 Q22 16 28 24 L42 26 Q58 31 74 37 Q84 40 84 48 L82 54 L6 54 Z" fill="#ffffff" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/>' +
'<path d="M12 34 Q34 31 56 42 L42 48 L10 46 Z" fill="#f59e0b"/>' +
'<path d="M30 24 L38 29 M37 26 L45 31 M44 28 L52 33" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round"/>' +
'<rect x="5" y="48" width="80" height="8" rx="4" fill="#fef3c7" stroke="#0f172a" stroke-width="1.6"/>' +
'<line x1="12" y1="52" x2="78" y2="52" stroke="#d97706" stroke-width="1.4" stroke-dasharray="5 3"/>' +
'</g>' +
'<g transform="translate(154, 24)">' +
'<rect x="0" y="0" width="52" height="20" rx="10" fill="#fffbeb" stroke="#fcd34d" stroke-width="1.2"/>' +
'<text x="26" y="13.5" text-anchor="middle" font-size="9.5" font-weight="800" fill="#92400e">🚶 5 km/h</text>' +
'</g>' +
'</svg>';
}
if (car.body === 'bike') {
var isYB = id.indexOf('youbike') !== -1;
var spokeLines = function (cx, cy, r) {
var s = '';
for (var a = 0; a < 180; a += 30) {
var rad = a * Math.PI / 180;
var dx = (Math.cos(rad) * r).toFixed(1), dy = (Math.sin(rad) * r).toFixed(1);
s += '<line x1="' + (cx - +dx).toFixed(1) + '" y1="' + (cy - +dy).toFixed(1) + '" x2="' + (cx + +dx).toFixed(1) + '" y2="' + (cy + +dy).toFixed(1) + '" stroke="#cbd5e1" stroke-width="0.9"/>';
}
return s;
};
var wxF = 72, wyF = 91, wxR = 168, wyR = 91, wr = 24;
return stageHead +
'<ellipse cx="120" cy="117" rx="76" ry="7.5" fill="url(#' + uid + '_sh)"/>' +
'<ellipse cx="' + wxF + '" cy="116.5" rx="18" ry="3.2" fill="rgba(15,23,42,.20)"/>' +
'<ellipse cx="' + wxR + '" cy="116.5" rx="18" ry="3.2" fill="rgba(15,23,42,.20)"/>' +
spokeLines(wxF, wyF, wr - 3.5) + spokeLines(wxR, wyR, wr - 3.5) +
'<circle cx="' + wxF + '" cy="' + wyF + '" r="' + wr + '" fill="none" stroke="#1e293b" stroke-width="4.2"/>' +
'<circle cx="' + wxF + '" cy="' + wyF + '" r="' + (wr - 2.6) + '" fill="none" stroke="#e2e8f0" stroke-width="1.6"/>' +
'<circle cx="' + wxR + '" cy="' + wyR + '" r="' + wr + '" fill="none" stroke="#1e293b" stroke-width="4.2"/>' +
'<circle cx="' + wxR + '" cy="' + wyR + '" r="' + (wr - 2.6) + '" fill="none" stroke="#e2e8f0" stroke-width="1.6"/>' +
'<path d="M50 83 A25.5 25.5 0 0 1 95 79" fill="none" stroke="' + (isYB ? '#f97316' : '#94a3b8') + '" stroke-width="2.8" stroke-linecap="round"/>' +
'<path d="M144 84 A26 26 0 0 1 193 86" fill="none" stroke="' + (isYB ? '#f97316' : '#94a3b8') + '" stroke-width="3.2" stroke-linecap="round"/>' +
(isYB
? '<path d="M72 91 L88 47 M86 55 Q106 94 126 92 L168 91 M126 92 L139 51 M137 64 L168 91" fill="none" stroke="url(#' + uid + '_bd)" stroke-width="6.2" stroke-linecap="round" stroke-linejoin="round"/>' +
'<rect x="131" y="64" width="10" height="23" rx="3" transform="rotate(14 136 75)" fill="#1e293b" stroke="#0f172a" stroke-width="1.2"/>' +
'<path d="M147 73 Q168 65 186 79 L168 91 Z" fill="#f97316" stroke="#1e293b" stroke-width="1.3"/>' +
'<rect x="61" y="46" width="21" height="17" rx="3" fill="#1e293b" stroke="#0f172a" stroke-width="1.4"/>' +
'<rect x="64" y="50" width="9" height="9" rx="1.5" fill="#ffffff"/>'
: '<path d="M72 91 L89 45 M87 54 Q108 78 125 91 L168 91 M88 61 Q112 83 125 91 M125 91 L138 50 M136 58 L168 91" fill="none" stroke="url(#' + uid + '_bd)" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>' +
'<path d="M141 62 L182 62 L168 91" fill="none" stroke="' + cMain + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
'<path d="M62 46 L83 46 L80 63 L65 63 Z" fill="#fcd34d" stroke="#92400e" stroke-width="1.4" stroke-linejoin="round"/>' +
'<line x1="64" y1="52" x2="81" y2="52" stroke="#b45309" stroke-width="1"/><line x1="65" y1="57" x2="80" y2="57" stroke="#b45309" stroke-width="1"/>') +
'<path d="M124 85 L168 87 A6 6 0 0 1 168 96 L124 97 A6 6 0 0 1 124 85 Z" fill="' + (isYB ? '#fed7aa' : cHi) + '" stroke="#1e293b" stroke-width="1.3"/>' +
'<circle cx="125" cy="91" r="5.5" fill="#475569" stroke="#1e293b" stroke-width="1.2"/>' +
'<line x1="125" y1="91" x2="120" y2="102" stroke="#334155" stroke-width="2.2" stroke-linecap="round"/>' +
'<rect x="116" y="101" width="8" height="2.8" rx="1" fill="#0f172a"/>' +
'<path d="M89 45 L93 36 L104 38" fill="none" stroke="#64748b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
'<rect x="101" y="36" width="8" height="3.8" rx="1.8" fill="#1e293b"/>' +
'<path d="M129 48 Q139 44 148 48 Q146 53 131 52 Z" fill="' + (isYB ? '#1e293b' : '#92400e') + '" stroke="#0f172a" stroke-width="1.3"/>' +
'<circle cx="' + wxF + '" cy="' + wyF + '" r="3.5" fill="#64748b"/><circle cx="' + wxR + '" cy="' + wyR + '" r="3.8" fill="#64748b"/>' +
'</svg>';
}
if (id.indexOf('vespa') !== -1) {
return stageHead +
'<ellipse cx="122" cy="117" rx="74" ry="7.5" fill="url(#' + uid + '_sh)"/>' +
'<circle cx="72" cy="96" r="19" fill="#1e293b"/><circle cx="72" cy="96" r="11.5" fill="#e2e8f0" stroke="#475569" stroke-width="1.4"/><circle cx="72" cy="96" r="4" fill="#64748b"/>' +
'<circle cx="168" cy="96" r="19" fill="#1e293b"/><circle cx="168" cy="96" r="11.5" fill="#e2e8f0" stroke="#475569" stroke-width="1.4"/><circle cx="168" cy="96" r="4" fill="#64748b"/>' +
'<rect x="142" y="92" width="32" height="7" rx="3.2" fill="#64748b" stroke="#1e293b" stroke-width="1.2"/>' +
'<path d="M54 88 Q62 72 82 77 L77 92 Z" fill="url(#' + uid + '_bd)" stroke="#1e293b" stroke-width="1.5" stroke-linejoin="round"/>' +
'<path d="M84 42 Q76 64 83 89 L95 97 L134 97 Q132 76 144 65 L182 65 Q194 74 188 92 L152 93 Q146 98 130 99 L88 99 Q74 96 75 78 Q71 58 80 41 Z" fill="url(#' + uid + '_bd)" stroke="#1e293b" stroke-width="1.6" stroke-linejoin="round"/>' +
'<path d="M80 44 Q74 64 79 84" fill="none" stroke="#f8fafc" stroke-width="2.2" stroke-linecap="round"/>' +
'<path d="M126 63 Q154 57 180 63 Q183 68 176 69 L128 69 Z" fill="#b45309" stroke="#451a03" stroke-width="1.4"/>' +
'<path d="M180 64 Q194 62 193 70 L184 70" fill="none" stroke="#cbd5e1" stroke-width="2.4" stroke-linecap="round"/>' +
'<path d="M82 42 Q88 33 97 37 L93 45 Z" fill="url(#' + uid + '_bd)" stroke="#1e293b" stroke-width="1.4"/>' +
'<ellipse cx="81" cy="39" rx="4.2" ry="5.6" fill="#fef9c3" stroke="#e2e8f0" stroke-width="1.8"/>' +
'<line x1="92" y1="36" x2="97" y2="23" stroke="#94a3b8" stroke-width="1.8"/><circle cx="98" cy="21" r="4.2" fill="#e2e8f0" stroke="#475569" stroke-width="1.2"/>' +
'</svg>';
}
if (id.indexOf('gogoro') !== -1) {
var isPulse = id.indexOf('pulse') !== -1;
return stageHead +
'<ellipse cx="122" cy="117" rx="75" ry="7.5" fill="url(#' + uid + '_sh)"/>' +
'<circle cx="71" cy="96" r="19" fill="#1e293b"/><circle cx="71" cy="96" r="11.5" fill="#334155" stroke="#cbd5e1" stroke-width="1.5"/><circle cx="71" cy="96" r="3.8" fill="' + ac + '"/>' +
'<circle cx="169" cy="96" r="19" fill="#1e293b"/><circle cx="169" cy="96" r="11.5" fill="#334155" stroke="#cbd5e1" stroke-width="1.5"/><circle cx="169" cy="96" r="3.8" fill="' + ac + '"/>' +
'<rect x="138" y="92" width="33" height="7" rx="3" fill="#334155" stroke="#0f172a" stroke-width="1.2"/>' +
(isPulse
? '<path d="M56 85 L74 76 L80 88 L59 91 Z" fill="url(#' + uid + '_bd)" stroke="#1e293b" stroke-width="1.4"/>' +
'<path d="M64 52 L88 43 L97 52 L93 88 L131 88 L143 64 L189 61 L183 84 L148 95 L81 95 L72 72 Z" fill="url(#' + uid + '_bd)" stroke="#1e293b" stroke-width="1.6" stroke-linejoin="round"/>' +
'<rect x="62" y="51" width="12" height="7" rx="2" fill="#0f172a" stroke="#38bdf8" stroke-width="1.2"/>' +
'<line x1="64" y1="54.5" x2="72" y2="54.5" stroke="#e0f2fe" stroke-width="2.2"/>'
: '<path d="M56 87 Q65 74 81 79 L77 91 Z" fill="#f8fafc" stroke="#1e293b" stroke-width="1.4"/>' +
'<path d="M76 46 Q68 66 77 91 L136 94 Q143 68 152 65 L186 65 Q191 79 180 90 L142 96 L82 96 Q70 92 71 76 Z" fill="url(#' + uid + '_bd)" stroke="#1e293b" stroke-width="1.6" stroke-linejoin="round"/>' +
'<path d="M136 93 Q142 72 184 72 Q187 83 178 90 Z" fill="#f8fafc" opacity=".88" stroke="#1e293b" stroke-width="1.2"/>' +
'<rect x="69" y="54" width="9" height="5.5" rx="2.7" fill="#fef9c3" stroke="#1e293b" stroke-width="1.2"/>') +
'<path d="M126 64 Q156 59 185 62 Q186 68 178 69 L128 69 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.3"/>' +
'<path d="M88 43 L94 35 L105 37" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round"/>' +
'<line x1="93" y1="35" x2="96" y2="24" stroke="#475569" stroke-width="1.7"/><ellipse cx="97" cy="23" rx="3.8" ry="2.8" fill="#1e293b"/>' +
'</svg>';
}
var isCommuter = (id.indexOf('duke') !== -1 || id.indexOf('gp125') !== -1);
var isDrg = id.indexOf('drg') !== -1;
return stageHead +
'<ellipse cx="122" cy="117" rx="77" ry="7.5" fill="url(#' + uid + '_sh)"/>' +
'<circle cx="69" cy="95" r="19.5" fill="#1e293b"/><circle cx="69" cy="95" r="12" fill="#334155" stroke="#cbd5e1" stroke-width="1.5"/>' +
'<circle cx="69" cy="95" r="6.5" fill="none" stroke="#94a3b8" stroke-width="1.3"/><circle cx="74" cy="91" r="2.3" fill="#ef4444"/>' +
'<circle cx="171" cy="95" r="19.5" fill="#1e293b"/><circle cx="171" cy="95" r="12" fill="#334155" stroke="#cbd5e1" stroke-width="1.5"/>' +
'<path d="M148 95 L186 84 L189 89 L150 100 Z" fill="#334155" stroke="#0f172a" stroke-width="1.2"/>' +
'<line x1="81" y1="68" x2="69" y2="95" stroke="#94a3b8" stroke-width="3.6" stroke-linecap="round"/>' +
(isCommuter
? '<path d="M55 85 Q65 74 79 79 L74 89 Z" fill="url(#' + uid + '_bd)" stroke="#1e293b" stroke-width="1.4"/>' +
'<path d="M76 48 L91 48 L95 88 L129 88 L138 66 L186 63 L180 84 L142 95 L80 95 L68 73 Z" fill="url(#' + uid + '_bd)" stroke="#1e293b" stroke-width="1.6" stroke-linejoin="round"/>' +
'<path d="M78 37 L95 35 L98 45 L79 46 Z" fill="url(#' + uid + '_bd)" stroke="#1e293b" stroke-width="1.4"/>' +
'<polygon points="77,38 85,38 83,45 77,45" fill="#fef08a" stroke="#1e293b" stroke-width="1"/>'
: '<path d="M53 84 L73 74 L78 86 L58 89 Z" fill="url(#' + uid + '_bd)" stroke="#1e293b" stroke-width="1.4"/>' +
'<path d="M62 63 L85 45 L95 53 L91 88 L128 88 L142 63 ' + (isDrg ? 'L195 52 L176 74 L152 79' : 'L192 56 L181 79 L146 93') + ' L79 95 L60 72 Z" fill="url(#' + uid + '_bd)" stroke="#1e293b" stroke-width="1.6" stroke-linejoin="round"/>' +
'<polygon points="62,64 78,56 76,65 63,69" fill="#e0f2fe" stroke="#0f172a" stroke-width="1.2"/>' +
'<line x1="63" y1="62" x2="80" y2="53" stroke="' + ac + '" stroke-width="2" stroke-linecap="round"/>' +
'<path d="M84 44 L92 34 L103 38 L95 47 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.2"/>' +
'<line x1="158" y1="74" x2="169" y2="92" stroke="#eab308" stroke-width="2.8"/>') +
'<path d="M122 65 Q148 61 186 ' + (isCommuter ? '61' : '54') + ' L182 ' + (isCommuter ? '68' : '63') + ' L126 71 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.4"/>' +
'<line x1="93" y1="36" x2="96" y2="24" stroke="#334155" stroke-width="1.8"/><polygon points="91,22 102,20 100,26 92,26" fill="#0f172a"/>' +
'</svg>';
}
function renderCartoonSvg(car, uid) {
var bd = car.body || 'molcar';
var head = '<svg viewBox="0 0 240 136" class="car-art-svg is-cartoon-svg" aria-hidden="true">' +
'<defs>' +
'<radialGradient id="' + uid + '_sh" cx="50%" cy="50%" r="50%">' +
'<stop offset="0%" stop-color="#0f172a" stop-opacity="0.24"/>' +
'<stop offset="68%" stop-color="#0f172a" stop-opacity="0.08"/>' +
'<stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>' +
'</radialGradient>' +
'</defs>' +
'<rect class="car-svg-bg" width="240" height="136" fill="#ffffff"/>';
if (bd === 'molcar') {
return head +
'<ellipse cx="122" cy="116" rx="76" ry="8.5" fill="url(#' + uid + '_sh)"/>' +
'<circle cx="72" cy="103" r="13" fill="#451a03" stroke="#292524" stroke-width="1.5"/>' +
'<circle cx="158" cy="103" r="13" fill="#451a03" stroke="#292524" stroke-width="1.5"/>' +
'<path d="M52 84 Q45 50 76 38 Q112 28 158 36 Q192 43 194 74 Q194 98 170 102 L68 102 Q48 100 52 84 Z" fill="#fef3c7" stroke="#92400e" stroke-width="2.0" stroke-linejoin="round"/>' +
'<path d="M124 33 Q166 35 185 52 Q178 76 146 72 Q122 68 124 33 Z" fill="#f97316" opacity=".88"/>' +
'<ellipse cx="174" cy="86" rx="18" ry="12" fill="#ea580c" opacity=".82"/>' +
'<path d="M84 37 Q116 32 146 37" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity=".7"/>' +
'<path d="M104 42 Q108 40 112 43 M140 44 Q145 42 149 45 M164 62 Q169 60 173 63" fill="none" stroke="#b45309" stroke-width="1.1" stroke-linecap="round" opacity=".45"/>' +
'<path d="M74 52 Q88 45 104 48 L106 72 Q88 74 72 70 Z" fill="#bae6fd" stroke="#78350f" stroke-width="1.6" stroke-linejoin="round"/>' +
'<path d="M112 49 L146 50 Q154 60 150 72 L112 72 Z" fill="#e0f2fe" stroke="#78350f" stroke-width="1.6" stroke-linejoin="round"/>' +
'<circle cx="94" cy="64" r="5" fill="none" stroke="#475569" stroke-width="1.6"/>' +
'<polygon points="116,52 132,52 122,70 114,70" fill="#ffffff" opacity=".45"/>' +
'<path d="M98 44 Q91 56 97 65 Q107 64 109 53 Q108 44 98 44 Z" fill="#ea580c" stroke="#78350f" stroke-width="1.6"/>' +
'<path d="M100 50 Q98 58 102 61" fill="none" stroke="#fed7aa" stroke-width="2" stroke-linecap="round"/>' +
'<circle cx="66" cy="66" r="7.5" fill="#0f172a"/><circle cx="63.5" cy="63.2" r="2.7" fill="#ffffff"/><circle cx="68.5" cy="68.5" r="1.2" fill="#ffffff"/>' +
'<ellipse cx="74" cy="77" rx="5.5" ry="3.2" fill="#fda4af" opacity=".65"/>' +
'<path d="M47 74 Q52 79 56 76 Q58 83 52 85 Q47 83 47 74 Z" fill="#f472b6" stroke="#be185d" stroke-width="1.3"/>' +
'<circle cx="51" cy="89" r="3.6" fill="#fef08a" stroke="#b45309" stroke-width="1.2"/>' +
'<circle cx="195" cy="78" r="6.2" fill="#f59e0b" stroke="#78350f" stroke-width="1.6"/>' +
'<circle cx="84" cy="102" r="15.5" fill="#7c2d12" stroke="#451a03" stroke-width="2.0"/>' +
'<circle cx="84" cy="102" r="7.5" fill="#fed7aa" stroke="#92400e" stroke-width="1.4"/><circle cx="84" cy="102" r="2.6" fill="#78350f"/>' +
'<circle cx="166" cy="102" r="15.5" fill="#7c2d12" stroke="#451a03" stroke-width="2.0"/>' +
'<circle cx="166" cy="102" r="7.5" fill="#fed7aa" stroke="#92400e" stroke-width="1.4"/><circle cx="166" cy="102" r="2.6" fill="#78350f"/>' +
'<g transform="translate(18, 42) rotate(-18)">' +
'<path d="M10 14 L24 6 Q28 11 22 18 L10 20 Z" fill="#f97316" stroke="#9a3412" stroke-width="1.3"/>' +
'<path d="M23 7 Q28 1 32 4 M24 9 Q31 6 33 10" fill="none" stroke="#16a34a" stroke-width="2.0" stroke-linecap="round"/>' +
'</g>' +
'</svg>';
}
if (bd === 'thomas') {
return head +
'<ellipse cx="122" cy="117" rx="86" ry="8.5" fill="url(#' + uid + '_sh)"/>' +
'<g fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.2">' +
'<circle cx="86" cy="24" r="7.5"/><circle cx="98" cy="18" r="9.5"/><circle cx="114" cy="14" r="11"/><circle cx="131" cy="15" r="8"/>' +
'</g>' +
'<path d="M74 34 L88 34 L86 52 L76 52 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.6"/>' +
'<rect x="72" y="31" width="18" height="4.5" rx="1.6" fill="#334155" stroke="#0f172a" stroke-width="1.3"/>' +
'<path d="M108 52 Q115 35 122 52 Z" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.5"/>' +
'<rect x="131" y="42" width="4.5" height="10" rx="1.5" fill="#facc15" stroke="#a16207" stroke-width="1.1"/>' +
'<rect x="138" y="34" width="42" height="58" rx="3" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.8"/>' +
'<path d="M134 35 Q159 27 184 35 L182 40 L136 40 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.5"/>' +
'<rect x="145" y="44" width="16" height="18" rx="3" fill="#e0f2fe" stroke="#facc15" stroke-width="1.6"/>' +
'<rect x="180" y="54" width="22" height="38" rx="2" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.8"/>' +
'<path d="M181 54 Q186 44 192 48 Q197 43 201 54 Z" fill="#1e293b"/>' +
'<rect x="72" y="50" width="68" height="40" rx="4" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.8"/>' +
'<rect x="92" y="58" width="46" height="32" rx="2" fill="#1d4ed8" stroke="#ef4444" stroke-width="1.8"/>' +
'<text x="163" y="84" text-anchor="middle" font-size="22" font-weight="900" fill="#facc15" stroke="#dc2626" stroke-width="1.2">1</text>' +
'<rect x="58" y="50" width="24" height="40" rx="3" fill="#1e293b" stroke="#0f172a" stroke-width="1.8"/>' +
'<ellipse cx="58" cy="70" rx="14" ry="18" fill="#e2e8f0" stroke="#475569" stroke-width="1.8"/>' +
'<circle cx="53" cy="65" r="2.6" fill="#0f172a"/><circle cx="62" cy="65" r="2.6" fill="#0f172a"/>' +
'<path d="M51 60 Q54 58 56 60 M60 60 Q63 58 65 60" fill="none" stroke="#334155" stroke-width="1.3" stroke-linecap="round"/>' +
'<ellipse cx="57" cy="71" rx="2.0" ry="2.5" fill="#cbd5e1" stroke="#64748b" stroke-width=".9"/>' +
'<path d="M51 77 Q57 83 64 77" fill="none" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round"/>' +
'<rect x="40" y="88" width="166" height="10" rx="2.5" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.6"/>' +
'<rect x="33" y="90" width="9" height="6" rx="1.5" fill="#334155" stroke="#0f172a" stroke-width="1.2"/>' +
'<circle cx="48" cy="83" r="3.6" fill="#fef08a" stroke="#b45309" stroke-width="1.2"/>' +
'<g>' +
'<circle cx="76" cy="102" r="14" fill="#1e293b" stroke="#0f172a" stroke-width="1.8"/><circle cx="76" cy="102" r="10.5" fill="#2563eb" stroke="#e2e8f0" stroke-width="1.4"/><circle cx="76" cy="102" r="3.5" fill="#ef4444"/>' +
'<circle cx="118" cy="102" r="14" fill="#1e293b" stroke="#0f172a" stroke-width="1.8"/><circle cx="118" cy="102" r="10.5" fill="#2563eb" stroke="#e2e8f0" stroke-width="1.4"/><circle cx="118" cy="102" r="3.5" fill="#ef4444"/>' +
'<circle cx="164" cy="102" r="14" fill="#1e293b" stroke="#0f172a" stroke-width="1.8"/><circle cx="164" cy="102" r="10.5" fill="#2563eb" stroke="#e2e8f0" stroke-width="1.4"/><circle cx="164" cy="102" r="3.5" fill="#ef4444"/>' +
'<rect x="74" y="100" width="92" height="4.5" rx="2" fill="#e2e8f0" stroke="#475569" stroke-width="1.2"/>' +
'</g>' +
'</svg>';
}
if (bd === 'catbus') {
return head +
'<ellipse cx="120" cy="118" rx="88" ry="8" fill="url(#' + uid + '_sh)"/>' +
'<path d="M188 76 Q216 74 220 50 Q222 32 204 34 Q192 36 196 48 Q200 58 188 62" fill="#d97706" stroke="#78350f" stroke-width="2.0" stroke-linecap="round"/>' +
'<path d="M210 38 L216 45 M215 56 L220 62 M200 68 L206 74" stroke="#78350f" stroke-width="2.4" stroke-linecap="round"/>' +
'<g fill="#b45309" stroke="#451a03" stroke-width="1.5">' +
'<path d="M62 94 Q54 108 46 112 Q52 118 62 112 L72 96 Z"/>' +
'<path d="M88 96 Q84 110 78 115 Q86 119 94 112 L98 96 Z"/>' +
'<path d="M116 96 Q116 110 122 115 Q130 116 128 106 L126 96 Z"/>' +
'<path d="M144 96 Q148 110 156 114 Q164 114 160 104 L154 96 Z"/>' +
'<path d="M172 94 Q180 108 190 110 Q196 108 188 98 L182 92 Z"/>' +
'</g>' +
'<path d="M40 76 Q36 42 74 36 L170 36 Q196 38 196 72 Q196 98 170 98 L62 98 Q40 96 40 76 Z" fill="#d97706" stroke="#78350f" stroke-width="2.0"/>' +
'<path d="M56 84 Q120 90 184 84 L178 96 L62 96 Z" fill="#fef3c7" opacity=".88"/>' +
'<path d="M108 37 L112 52 M126 37 L130 52 M146 37 L150 52 M166 38 L169 52" stroke="#78350f" stroke-width="4.5" stroke-linecap="round"/>' +
'<polygon points="48,44 40,22 64,36" fill="#b45309" stroke="#78350f" stroke-width="1.8"/>' +
'<polygon points="74,36 86,20 92,38" fill="#b45309" stroke="#78350f" stroke-width="1.8"/>' +
'<rect x="64" y="29" width="28" height="11" rx="2.5" fill="#fef9c3" stroke="#78350f" stroke-width="1.4"/>' +
'<text x="78" y="37" text-anchor="middle" font-size="6.8" font-weight="900" fill="#78350f">學園行</text>' +
'<rect x="104" y="54" width="22" height="24" rx="5" fill="#fef08a" stroke="#78350f" stroke-width="1.7"/>' +
'<rect x="132" y="54" width="22" height="24" rx="5" fill="#fef08a" stroke="#78350f" stroke-width="1.7"/>' +
'<rect x="160" y="54" width="22" height="24" rx="5" fill="#fef08a" stroke="#78350f" stroke-width="1.7"/>' +
'<circle cx="52" cy="56" r="7.5" fill="#fef08a" stroke="#92400e" stroke-width="1.5"/><circle cx="50.5" cy="56" r="2.8" fill="#0f172a"/>' +
'<circle cx="75" cy="56" r="7.5" fill="#fef08a" stroke="#92400e" stroke-width="1.5"/><circle cx="73.5" cy="56" r="2.8" fill="#0f172a"/>' +
'<path d="M43 72 Q66 86 91 71 Q86 88 66 89 Q46 88 43 72 Z" fill="#ffffff" stroke="#78350f" stroke-width="1.6"/>' +
'<path d="M52 76 L52 86 M60 78 L60 88 M68 78 L68 88 M76 77 L76 86 M84 74 L84 82" stroke="#92400e" stroke-width="1.1"/>' +
'<path d="M38 66 L26 63 M38 71 L25 72 M39 76 L28 80" stroke="#78350f" stroke-width="1.4" stroke-linecap="round"/>' +
'<circle cx="26" cy="40" r="2.4" fill="#fde047"/><circle cx="218" cy="24" r="2.0" fill="#fde047"/>' +
'</svg>';
}
if (bd === 'seatrain') {
return head +
'<ellipse cx="120" cy="112" rx="96" ry="12" fill="#bae6fd" opacity=".55"/>' +
'<path d="M36 112 Q82 106 126 112 Q168 118 206 111" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round"/>' +
'<path d="M56 120 Q102 115 150 120 Q176 123 196 119" fill="none" stroke="#7dd3fc" stroke-width="1.6" stroke-linecap="round"/>' +
'<path d="M104 38 L120 22 L136 38 M112 22 L128 22" fill="none" stroke="#475569" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"/>' +
'<rect x="66" y="34" width="16" height="6" rx="2.5" fill="#94a3b8" stroke="#334155" stroke-width="1.3"/>' +
'<rect x="158" y="34" width="16" height="6" rx="2.5" fill="#94a3b8" stroke="#334155" stroke-width="1.3"/>' +
'<rect x="34" y="40" width="172" height="62" rx="10" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.0"/>' +
'<rect x="36" y="46" width="168" height="32" rx="4" fill="#fef3c7" stroke="#b91c1c" stroke-width="1.4"/>' +
'<path d="M34 44 Q120 35 206 44 L204 49 L36 49 Z" fill="#cbd5e1" stroke="#475569" stroke-width="1.4"/>' +
'<rect x="44" y="51" width="18" height="22" rx="3" fill="#fef08a" stroke="#92400e" stroke-width="1.5"/>' +
'<rect x="70" y="51" width="22" height="22" rx="3" fill="#fef08a" stroke="#92400e" stroke-width="1.5"/>' +
'<rect x="100" y="51" width="22" height="22" rx="3" fill="#fef08a" stroke="#92400e" stroke-width="1.5"/>' +
'<ellipse cx="111" cy="64" rx="5.5" ry="9" fill="#1e293b" opacity=".82"/><ellipse cx="111" cy="60" rx="3.2" ry="3.8" fill="#f8fafc"/><circle cx="109.8" cy="59.5" r=".7" fill="#0f172a"/><circle cx="112.2" cy="59.5" r=".7" fill="#0f172a"/>' +
'<rect x="130" y="51" width="22" height="22" rx="3" fill="#fef08a" stroke="#92400e" stroke-width="1.5"/>' +
'<rect x="160" y="51" width="22" height="22" rx="3" fill="#fef08a" stroke="#92400e" stroke-width="1.5"/>' +
'<rect x="35" y="79" width="170" height="4.5" fill="#facc15"/>' +
'<circle cx="38" cy="40" r="5.5" fill="#fef08a" stroke="#b45309" stroke-width="1.6"/>' +
'<rect x="52" y="100" width="38" height="8" rx="3" fill="#334155"/><rect x="150" y="100" width="38" height="8" rx="3" fill="#334155"/>' +
'</svg>';
}
if (bd === 'poli') {
return head +
'<ellipse cx="120" cy="117" rx="76" ry="8.5" fill="url(#' + uid + '_sh)"/>' +
'<rect x="102" y="25" width="36" height="11" rx="4.5" fill="#1e293b" stroke="#0f172a" stroke-width="1.5"/>' +
'<rect x="104" y="27" width="15" height="7" rx="3" fill="#ef4444"/><rect x="121" y="27" width="15" height="7" rx="3" fill="#38bdf8"/>' +
'<path d="M120 13 L120 20 M108 16 L112 21 M132 16 L128 21" stroke="#38bdf8" stroke-width="2.0" stroke-linecap="round"/>' +
'<path d="M44 82 Q44 64 62 60 L78 40 Q94 33 144 35 Q168 38 178 58 L192 64 Q200 72 198 92 L192 100 L48 100 Q40 96 44 82 Z" fill="#0284c7" stroke="#0c4a6e" stroke-width="2.0" stroke-linejoin="round"/>' +
'<path d="M78 41 Q94 34 144 36 Q164 39 174 58 L64 60 Z" fill="#ffffff" stroke="#0284c7" stroke-width="1.6"/>' +
'<path d="M98 64 L160 64 L160 94 L98 94 Z" fill="#ffffff" stroke="#0284c7" stroke-width="1.5"/>' +
'<path d="M68 58 L83 41 L114 41 L114 58 Z" fill="#bae6fd" stroke="#0369a1" stroke-width="1.6" stroke-linejoin="round"/>' +
'<ellipse cx="86" cy="51" rx="4.8" ry="6.0" fill="#ffffff"/><circle cx="84.8" cy="51.5" r="2.7" fill="#0284c7"/><circle cx="84.2" cy="50.5" r="1.1" fill="#0f172a"/>' +
'<ellipse cx="101" cy="51" rx="4.8" ry="6.0" fill="#ffffff"/><circle cx="99.8" cy="51.5" r="2.7" fill="#0284c7"/><circle cx="99.2" cy="50.5" r="1.1" fill="#0f172a"/>' +
'<path d="M122 41 L156 42 L166 58 L122 58 Z" fill="#e0f2fe" stroke="#0369a1" stroke-width="1.6" stroke-linejoin="round"/>' +
'<path d="M122 70 L134 70 L134 81 Q128 89 122 81 Z" fill="#0284c7" stroke="#facc15" stroke-width="1.4"/>' +
'<text x="128" y="80" text-anchor="middle" font-size="8.5" font-weight="900" fill="#ffffff">P</text>' +
'<circle cx="52" cy="76" r="5.5" fill="#fef08a" stroke="#0c4a6e" stroke-width="1.5"/>' +
'<path d="M46 89 Q58 95 70 89" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>' +
'<circle cx="78" cy="100" r="16.5" fill="#1e293b" stroke="#0f172a" stroke-width="2.0"/><circle cx="78" cy="100" r="9.5" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.0"/><circle cx="78" cy="100" r="3.5" fill="#0284c7"/>' +
'<circle cx="164" cy="100" r="16.5" fill="#1e293b" stroke="#0f172a" stroke-width="2.0"/><circle cx="164" cy="100" r="9.5" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.0"/><circle cx="164" cy="100" r="3.5" fill="#0284c7"/>' +
'</svg>';
}
if (bd === 'mariokart') {
return head +
'<ellipse cx="120" cy="117" rx="82" ry="8" fill="url(#' + uid + '_sh)"/>' +
'<path d="M174 68 L206 54 L210 62 L178 76 Z" fill="#94a3b8" stroke="#1e293b" stroke-width="1.6"/>' +
'<path d="M178 78 L208 68 L211 75 L181 86 Z" fill="#64748b" stroke="#1e293b" stroke-width="1.6"/>' +
'<circle cx="62" cy="96" r="13" fill="#0f172a"/><circle cx="162" cy="94" r="15" fill="#0f172a"/>' +
'<path d="M36 86 Q44 68 78 66 L104 66 L112 76 L174 72 Q186 74 188 94 L50 96 Q34 95 36 86 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="2.0" stroke-linejoin="round"/>' +
'<path d="M38 86 Q48 72 80 71 L96 78 L42 92 Z" fill="#ffffff"/>' +
'<circle cx="62" cy="79" r="8.2" fill="#ffffff" stroke="#dc2626" stroke-width="1.6"/>' +
'<text x="62" y="82.5" text-anchor="middle" font-size="10.5" font-weight="900" fill="#dc2626">M</text>' +
'<line x1="94" y1="68" x2="108" y2="54" stroke="#334155" stroke-width="3.2" stroke-linecap="round"/>' +
'<ellipse cx="109" cy="54" rx="4" ry="8.5" transform="rotate(-24 109 54)" fill="none" stroke="#1e293b" stroke-width="3.0"/>' +
'<path d="M126 76 L138 44 Q148 42 154 50 L152 80 Z" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.8" stroke-linejoin="round"/>' +
'<circle cx="76" cy="99" r="17.5" fill="#1e293b" stroke="#0f172a" stroke-width="2.0"/><circle cx="76" cy="99" r="9.5" fill="#facc15" stroke="#a16207" stroke-width="1.8"/><circle cx="76" cy="99" r="3.5" fill="#1e293b"/>' +
'<circle cx="166" cy="97" r="20.5" fill="#1e293b" stroke="#0f172a" stroke-width="2.0"/><circle cx="166" cy="97" r="11.2" fill="#facc15" stroke="#a16207" stroke-width="1.8"/><circle cx="166" cy="97" r="4.0" fill="#1e293b"/>' +
'<polygon points="196,24 199,31 207,31 201,36 203,43 196,39 189,43 191,36 185,31 193,31" fill="#facc15" stroke="#b45309" stroke-width="1.3"/>' +
'</svg>';
}
if (bd === 'mcqueen') {
return head +
'<ellipse cx="122" cy="117" rx="88" ry="8.5" fill="url(#' + uid + '_sh)"/>' +
'<path d="M188 54 L208 46 L210 53 L194 64 Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width="1.6"/>' +
'<path d="M32 86 Q34 66 64 62 L92 42 Q114 36 150 40 L182 58 Q202 62 204 82 L200 98 L40 98 Q30 96 32 86 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.0" stroke-linejoin="round"/>' +
'<path d="M72 60 L96 44 L132 43 L118 60 Z" fill="#f8fafc" stroke="#1e293b" stroke-width="1.7" stroke-linejoin="round"/>' +
'<circle cx="93" cy="53" r="4.8" fill="#2563eb"/><circle cx="92" cy="53" r="2.2" fill="#0f172a"/><circle cx="90.8" cy="51.6" r="1.1" fill="#ffffff"/>' +
'<circle cx="108" cy="53" r="4.8" fill="#2563eb"/><circle cx="107" cy="53" r="2.2" fill="#0f172a"/><circle cx="105.8" cy="51.6" r="1.1" fill="#ffffff"/>' +
'<path d="M84 48 L116 47" stroke="#dc2626" stroke-width="3.2" stroke-linecap="round"/>' +
'<path d="M136 44 L154 46 L172 60 L126 60 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.4"/>' +
'<polygon points="82,78 134,64 128,74 196,68 136,88 142,78" fill="#facc15" stroke="#ea580c" stroke-width="1.4" stroke-linejoin="round"/>' +
'<text x="128" y="86" text-anchor="middle" font-size="22" font-weight="900" font-style="italic" fill="#fde047" stroke="#991b1b" stroke-width="1.6">95</text>' +
'<path d="M36 86 Q50 93 66 86" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>' +
'<circle cx="72" cy="99" r="17" fill="#0f172a" stroke="#dc2626" stroke-width="2.2"/><circle cx="72" cy="99" r="9.5" fill="#dc2626" stroke="#facc15" stroke-width="1.4"/><circle cx="72" cy="99" r="3.5" fill="#e2e8f0"/>' +
'<circle cx="168" cy="99" r="17" fill="#0f172a" stroke="#dc2626" stroke-width="2.2"/><circle cx="168" cy="99" r="9.5" fill="#dc2626" stroke="#facc15" stroke-width="1.4"/><circle cx="168" cy="99" r="3.5" fill="#e2e8f0"/>' +
'</svg>';
}
if (bd === 'timemachine') {
return head +
'<ellipse cx="122" cy="116" rx="84" ry="10" fill="#a78bfa" opacity=".26"/>' +
'<ellipse cx="122" cy="116" rx="58" ry="6" fill="#38bdf8" opacity=".32"/>' +
'<line x1="168" y1="68" x2="188" y2="34" stroke="#475569" stroke-width="3.2" stroke-linecap="round"/>' +
'<circle cx="190" cy="31" r="7.5" fill="#f59e0b" stroke="#92400e" stroke-width="1.6"/>' +
'<line x1="184" y1="74" x2="204" y2="46" stroke="#475569" stroke-width="3.0" stroke-linecap="round"/>' +
'<circle cx="206" cy="43" r="6.5" fill="#38bdf8" stroke="#0369a1" stroke-width="1.6"/>' +
'<path d="M44 82 L76 66 L192 66 L166 94 L44 94 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="2.0" stroke-linejoin="round"/>' +
'<path d="M44 88 L166 88 L192 66 L192 76 L166 99 L44 99 Z" fill="#0284c7" stroke="#0c4a6e" stroke-width="1.8" stroke-linejoin="round"/>' +
'<path d="M56 76 L176 76" stroke="#f59e0b" stroke-width="4.5" stroke-linecap="round"/>' +
'<ellipse cx="86" cy="102" rx="18" ry="4.5" fill="#fde047" stroke="#b45309" stroke-width="1.2"/>' +
'<ellipse cx="146" cy="102" rx="18" ry="4.5" fill="#fde047" stroke="#b45309" stroke-width="1.2"/>' +
'<rect x="70" y="48" width="24" height="30" rx="4" fill="#0ea5e9" stroke="#0369a1" stroke-width="1.8"/>' +
'<line x1="88" y1="54" x2="100" y2="40" stroke="#475569" stroke-width="2.6" stroke-linecap="round"/>' +
'<circle cx="101" cy="39" r="4.5" fill="#ef4444" stroke="#991b1b" stroke-width="1.3"/>' +
'<circle cx="62" cy="58" r="10.5" fill="#facc15" stroke="#b45309" stroke-width="1.8"/>' +
'<circle cx="59" cy="55" r="3.5" fill="#fef9c3"/>' +
'<rect x="128" y="48" width="26" height="28" rx="6" fill="#f59e0b" stroke="#92400e" stroke-width="1.8"/>' +
'<circle cx="38" cy="40" r="2.6" fill="#a78bfa"/><circle cx="152" cy="24" r="2.4" fill="#38bdf8"/>' +
'</svg>';
}
if (bd === 'asurada') {
return head +
'<ellipse cx="122" cy="117" rx="90" ry="8" fill="url(#' + uid + '_sh)"/>' +
'<path d="M196 58 L226 52 L208 64 L224 70 L196 72 Z" fill="#38bdf8" opacity=".82"/>' +
'<path d="M196 62 L214 60 L204 67 L196 68 Z" fill="#e0f2fe"/>' +
'<path d="M174 68 L188 38 L206 38 L194 68 Z" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.7"/>' +
'<rect x="164" y="54" width="34" height="16" rx="5" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8"/>' +
'<circle cx="194" cy="62" r="5" fill="#38bdf8"/>' +
'<path d="M22 92 L58 76 L98 64 L132 58 L194 68 L196 96 L30 98 Z" fill="#f8fafc" stroke="#1e3a8a" stroke-width="2.0" stroke-linejoin="round"/>' +
'<path d="M28 92 L188 78 L192 92 L34 96 Z" fill="#2563eb"/>' +
'<path d="M46 84 L120 72 L126 78 L52 89 Z" fill="#ef4444"/>' +
'<path d="M18 94 L52 88 L48 98 L20 98 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.4"/>' +
'<path d="M84 68 Q112 44 152 54 L160 68 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/>' +
'<path d="M96 64 Q116 50 144 56 L138 64 Z" fill="#38bdf8" opacity=".55"/>' +
'<circle cx="64" cy="99" r="14" fill="#0f172a" stroke="#334155" stroke-width="1.8"/><circle cx="64" cy="99" r="7.5" fill="#e2e8f0" stroke="#2563eb" stroke-width="1.8"/>' +
'<circle cx="96" cy="99" r="14" fill="#0f172a" stroke="#334155" stroke-width="1.8"/><circle cx="96" cy="99" r="7.5" fill="#e2e8f0" stroke="#2563eb" stroke-width="1.8"/>' +
'<circle cx="166" cy="97" r="19" fill="#0f172a" stroke="#334155" stroke-width="1.8"/><circle cx="166" cy="97" r="10.5" fill="#e2e8f0" stroke="#2563eb" stroke-width="2.0"/><circle cx="166" cy="97" r="3.8" fill="#38bdf8"/>' +
'</svg>';
}
return head +
'<ellipse cx="116" cy="116" rx="74" ry="8" fill="#facc15" opacity=".28"/>' +
'<path d="M168 78 Q198 76 218 66 Q204 88 176 92 Z" fill="#fde047" stroke="#ca8a04" stroke-width="1.5"/>' +
'<path d="M180 62 Q204 54 222 44 Q210 64 186 70 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="1.3"/>' +
'<path d="M52 96 Q30 94 32 74 Q34 56 54 54 Q62 32 90 32 Q112 24 134 36 Q158 32 172 52 Q192 56 190 76 Q188 96 164 96 Z" fill="#facc15" stroke="#b45309" stroke-width="2.2" stroke-linejoin="round"/>' +
'<path d="M56 84 Q42 82 44 68 Q46 58 60 56 Q68 40 92 40 Q112 34 130 44 Q150 42 162 58 Q176 62 174 74 Q172 86 156 86 Z" fill="#fef08a"/>' +
'<ellipse cx="94" cy="54" rx="22" ry="12" fill="#fef9c3" opacity=".85"/>' +
'<path d="M62 74 Q74 62 86 74 Q82 82 72 78" fill="none" stroke="#b45309" stroke-width="2.0" stroke-linecap="round"/>' +
'<path d="M122 68 Q136 56 148 70 Q142 79 132 75" fill="none" stroke="#b45309" stroke-width="2.0" stroke-linecap="round"/>' +
'<polygon points="40,30 43,37 50,40 43,43 40,50 37,43 30,40 37,37" fill="#facc15" stroke="#b45309" stroke-width="1.0"/>' +
'<polygon points="184,22 186,27 191,29 186,31 184,36 182,31 177,29 182,27" fill="#fde047" stroke="#b45309" stroke-width="1.0"/>' +
'<circle cx="152" cy="24" r="2.6" fill="#fef08a"/>' +
'</svg>';
}
function pureCarSvg(car) {
if (!car) car = LIST[0];
var callUid = 'pc_' + (++_cardSeq);
if (car._pureTpl) return car._pureTpl.replace(/__UID__/g, callUid);
var uid = '__UID__';
if (car.special || car.tier === 'cartoon') {
car._pureTpl = renderCartoonSvg(car, uid);
return car._pureTpl.replace(/__UID__/g, callUid);
}
if (car.body === 'walk' || car.body === 'bike' || car.body === 'scooter') {
car._pureTpl = renderTwoWheelerSvg(car, uid);
return car._pureTpl.replace(/__UID__/g, callUid);
}
var id = car.id || '';
var brand = car.brand || '';
var bd = car.body || 'sedan';
var rawCol = car.color || '#2563eb';
var rgb = hexRgb(rawCol);
var isWhite = rgb.lum > 222;
var isDark = rgb.lum < 58;
var cSkyHi = esc(isWhite ? '#ffffff' : isDark ? shadeHex(rawCol, 92) : shadeHex(rawCol, 55));
var cTop   = esc(isWhite ? '#ffffff' : isDark ? shadeHex(rawCol, 64) : shadeHex(rawCol, 36));
var cMain  = esc(isWhite ? '#f1f5f9' : isDark ? shadeHex(rawCol, 28) : rawCol);
var cLower = esc(isWhite ? '#dbe3ee' : isDark ? rawCol : shadeHex(rawCol, -24));
var cDeep  = esc(isWhite ? '#bac6d6' : isDark ? '#020617' : shadeHex(rawCol, -52));
var strokeCol = isWhite ? '#334155' : '#0f172a';
var P_CFG = {
hatch:       { L: 95,  W: 20.5, wr: 10.6, fx: 21.5, rx: 78.5, clr: 5.8, noseY: 14.8, hoodX: 31, beltY: 21.8, roofF: 47, roofR: 81, roofY: 34.4, tailX: 93.5, tailY: 22.8, archClad: 0 },
sedan:       { L: 103, W: 21.0, wr: 10.8, fx: 22.0, rx: 82.0, clr: 5.6, noseY: 14.4, hoodX: 34, beltY: 21.2, roofF: 50, roofR: 76, roofY: 33.0, tailX: 101.5, tailY: 21.6, archClad: 0 },
wagon:       { L: 105, W: 21.0, wr: 10.8, fx: 22.0, rx: 83.0, clr: 5.7, noseY: 14.6, hoodX: 34, beltY: 21.4, roofF: 49, roofR: 93, roofY: 33.4, tailX: 103.0, tailY: 22.8, archClad: 0 },
suv:         { L: 101, W: 21.8, wr: 11.8, fx: 22.0, rx: 81.0, clr: 7.6, noseY: 19.2, hoodX: 33, beltY: 25.0, roofF: 47, roofR: 88, roofY: 37.8, tailX: 99.0, tailY: 26.5, archClad: 1 },
offroad:     { L: 97,  W: 22.0, wr: 12.6, fx: 21.0, rx: 79.0, clr: 9.8, noseY: 23.8, hoodX: 32, beltY: 27.2, roofF: 39, roofR: 93, roofY: 41.2, tailX: 95.5, tailY: 28.5, archClad: 2 },
mpv:         { L: 104, W: 21.8, wr: 10.9, fx: 21.5, rx: 84.0, clr: 6.0, noseY: 20.2, hoodX: 25, beltY: 24.8, roofF: 39, roofR: 96, roofY: 40.2, tailX: 102.0, tailY: 26.5, archClad: 0 },
pickup:      { L: 107, W: 22.4, wr: 12.6, fx: 22.0, rx: 84.5, clr: 9.8, noseY: 23.2, hoodX: 34, beltY: 26.8, roofF: 45, roofR: 70, roofY: 39.8, tailX: 105.0, tailY: 27.0, archClad: 2 },
coupe:       { L: 102, W: 21.5, wr: 11.0, fx: 22.0, rx: 81.5, clr: 5.2, noseY: 13.5, hoodX: 36, beltY: 20.4, roofF: 52, roofR: 74, roofY: 31.2, tailX: 100.0, tailY: 21.2, archClad: 0 },
convertible: { L: 99,  W: 21.2, wr: 10.8, fx: 21.5, rx: 79.5, clr: 5.2, noseY: 13.5, hoodX: 36, beltY: 20.0, roofF: 50, roofR: 73, roofY: 30.0, tailX: 97.0, tailY: 20.6, archClad: 0 },
supercar:    { L: 103, W: 22.6, wr: 11.3, fx: 22.0, rx: 82.5, clr: 4.5, noseY: 11.6, hoodX: 32, beltY: 18.8, roofF: 46, roofR: 70, roofY: 28.4, tailX: 101.0, tailY: 19.8, archClad: 0 },
luxury:      { L: 107, W: 22.0, wr: 11.4, fx: 22.5, rx: 86.0, clr: 5.6, noseY: 17.6, hoodX: 37, beltY: 22.8, roofF: 52, roofR: 82, roofY: 34.6, tailX: 105.0, tailY: 23.0, archClad: 0 },
cyber:       { L: 107, W: 22.4, wr: 12.5, fx: 22.0, rx: 85.0, clr: 9.2, noseY: 20.8, hoodX: 28, beltY: 26.2, roofF: 52, roofR: 53, roofY: 39.6, tailX: 105.0, tailY: 28.2, archClad: 2 }
};
var cfg = {};
var baseCfg = P_CFG[bd] || P_CFG.sedan;
for (var k in baseCfg) cfg[k] = baseCfg[k];
if (id === 'honda-fit' || id === 'mitsubishi-colt') {
cfg.hoodX = 22; cfg.roofF = 40; cfg.roofY = 35.6; cfg.noseY = 14.5; cfg.L = 93; cfg.rx = 76.5; cfg.tailX = 91.5;
}
if (id === 'suzuki-jimny') {
cfg.L = 89; cfg.rx = 72; cfg.tailX = 88; cfg.roofR = 86; cfg.roofY = 41.6;
}
if (id === 'honda-hrv' || id === 'mazda-cx30' || id === 'audi-q5-sb' || id === 'porsche-cayenne' || id === 'porsche-macan-ev' || id === 'lambo-urus' || id === 'ferrari-purosangue' || id === 'kia-ev6' || id === 'vw-troc') {
cfg.roofR = 79; cfg.roofY = 36.0; cfg.noseY = 18.0;
if (id.indexOf('porsche') !== -1 || id.indexOf('ferrari') !== -1 || id === 'audi-q5-sb') cfg.archClad = 0;
}
if (id === 'toyota-alphard' || id === 'lexus-lm') {
cfg.hoodX = 21; cfg.roofF = 35; cfg.roofR = 98; cfg.roofY = 42.0; cfg.noseY = 22.8;
}
if (id === 'vw-idbuzz' || id === 'toyota-townace' || id === 'mitsubishi-delica') {
cfg.hoodX = 17; cfg.roofF = 29; cfg.roofR = 98; cfg.roofY = 41.5; cfg.noseY = 23.8;
}
if (brand.indexOf('Rolls-Royce') !== -1) {
cfg.noseY = 21.0; cfg.beltY = 24.4; cfg.roofY = bd === 'suv' ? 40.2 : 35.8;
}
var ox = 51 - (cfg.L - 99) * 0.55;
var oy = 109;
function P(x, y, z) {
return [
+(ox + x * 1.31 + z * 1.12).toFixed(1),
+(oy - x * 0.115 + z * 0.21 - y * 1.85).toFixed(1)
];
}
function ps(x, y, z) { var p = P(x, y, z); return p[0] + ',' + p[1]; }
var W = cfg.W, L = cfg.L, wr = cfg.wr;
var noseSweep = (bd === 'offroad' || id === 'vw-idbuzz' || brand.indexOf('Rolls') !== -1) ? 3.5 : (bd === 'supercar' ? 8.2 : 6.2);
var roofZ = W * (bd === 'offroad' || bd === 'mpv' ? 0.83 : 0.73);
function noseX(z) { var u = z / W; return noseSweep * u * u; }
var roofCustomCol = '';
if (id === 'mini-cooper' || id === 'hyundai-venue' || id === 'vw-idbuzz') roofCustomCol = '#ffffff';
else if (id === 'mini-countryman' || id === 'toyota-townace') roofCustomCol = '#fef3c7';
else if (id === 'nissan-kicks' || id === 'nissan-xtrail' || id === 'toyota-rav4') roofCustomCol = '#1e293b';
function drawWheel3D(wx, wz, r, isFar) {
var cOut = P(wx, r, wz);
var cIn = P(wx, r, wz - (isFar ? -4.5 : 4.8));
var rx = +(r * 1.34).toFixed(1);
var ry = +(r * 1.72).toFixed(1);
if (isFar) {
return '<ellipse cx="' + cOut[0] + '" cy="' + (cOut[1] + 0.5).toFixed(1) + '" rx="' + (rx * 0.88).toFixed(1) + '" ry="' + (ry * 0.88).toFixed(1) + '" transform="rotate(-4 ' + cOut[0] + ' ' + cOut[1] + ')" fill="#0f172a"/>';
}
var rimRx = +(rx * 0.68).toFixed(1), rimRy = +(ry * 0.68).toFixed(1);
var caliperCol = (car.cat === 'supercar' || id === 'honda-ctr' || id === 'vw-golf-gti' || id === 'benz-g63') ? '#ef4444'
: (car.cat === 'ev_euro' ? '#0284c7' : (car.cat === 'sport' ? '#f59e0b' : '#94a3b8'));
var spokes = '';
for (var i = 0; i < 5; i++) {
var a1 = (i * 72 - 16) * Math.PI / 180;
var a2 = (i * 72 + 14) * Math.PI / 180;
var sx1 = (cOut[0] + Math.cos(a1) * rimRx * 0.94).toFixed(1);
var sy1 = (cOut[1] + Math.sin(a1) * rimRy * 0.94).toFixed(1);
var sx2 = (cOut[0] + Math.cos(a2) * rimRx * 0.94).toFixed(1);
var sy2 = (cOut[1] + Math.sin(a2) * rimRy * 0.94).toFixed(1);
spokes += '<line x1="' + cOut[0] + '" y1="' + cOut[1] + '" x2="' + sx1 + '" y2="' + sy1 + '" stroke="#f8fafc" stroke-width="1.65" stroke-linecap="round"/>' +
'<line x1="' + cOut[0] + '" y1="' + cOut[1] + '" x2="' + sx2 + '" y2="' + sy2 + '" stroke="#cbd5e1" stroke-width="1.25" stroke-linecap="round"/>';
}
return '<g transform="rotate(-4 ' + cOut[0] + ' ' + cOut[1] + ')">' +
'<path d="M' + cIn[0] + ',' + (cIn[1] - ry).toFixed(1) + ' L' + cOut[0] + ',' + (cOut[1] - ry).toFixed(1) +
' A' + rx + ',' + ry + ' 0 0,0 ' + cOut[0] + ',' + (cOut[1] + ry).toFixed(1) +
' L' + cIn[0] + ',' + (cIn[1] + ry).toFixed(1) + ' A' + rx + ',' + ry + ' 0 0,1 ' + cIn[0] + ',' + (cIn[1] - ry).toFixed(1) + ' Z" fill="#090d16"/>' +
'<ellipse cx="' + cOut[0] + '" cy="' + cOut[1] + '" rx="' + rx + '" ry="' + ry + '" fill="#1e293b" stroke="#090d16" stroke-width="1.2"/>' +
'<ellipse cx="' + cOut[0] + '" cy="' + cOut[1] + '" rx="' + (rx * 0.85).toFixed(1) + '" ry="' + (ry * 0.85).toFixed(1) + '" fill="none" stroke="#475569" stroke-width="0.8"/>' +
'<ellipse cx="' + cOut[0] + '" cy="' + cOut[1] + '" rx="' + rimRx + '" ry="' + rimRy + '" fill="#1e293b" stroke="#f1f5f9" stroke-width="1.6"/>' +
'<ellipse cx="' + cOut[0] + '" cy="' + cOut[1] + '" rx="' + (rimRx * 0.68).toFixed(1) + '" ry="' + (rimRy * 0.68).toFixed(1) + '" fill="#64748b"/>' +
'<ellipse cx="' + (cOut[0] - rimRx * 0.42).toFixed(1) + '" cy="' + (cOut[1] - rimRy * 0.20).toFixed(1) + '" rx="2.4" ry="4.0" fill="' + caliperCol + '"/>' +
spokes +
'<ellipse cx="' + cOut[0] + '" cy="' + cOut[1] + '" rx="2.6" ry="3.4" fill="#0f172a" stroke="#f8fafc" stroke-width="0.95"/>' +
'</g>';
}
var shFront = P(4, 0, 0), shRear = P(L - 4, 0, 4);
var shCx = ((shFront[0] + shRear[0]) * 0.5 + 8).toFixed(1);
var shCy = ((shFront[1] + shRear[1]) * 0.5 + 2.2).toFixed(1);
var floorShadow =
'<ellipse cx="' + shCx + '" cy="' + shCy + '" rx="96" ry="12" transform="rotate(-4 ' + shCx + ' ' + shCy + ')" fill="url(#' + uid + '_sh)"/>' +
'<ellipse cx="' + shCx + '" cy="' + shCy + '" rx="74" ry="6.2" transform="rotate(-4 ' + shCx + ' ' + shCy + ')" fill="rgba(15,23,42,0.16)"/>';
if (bd === 'cyber') {
var ctNoseL = ps(3, 9.5, -W), ctNoseC = ps(0, 9.5, 0), ctNoseR = ps(3, 9.5, W);
var ctLightL = ps(3, 20.8, -W), ctLightC = ps(0, 20.8, 0), ctLightR = ps(3, 20.8, W);
var ctPeakL = ps(51, 39.6, -W * 0.78), ctPeakR = ps(51, 39.6, W * 0.78);
var ctTailTopL = ps(105, 28.5, -W * 0.85), ctTailTopR = ps(105, 28.5, W);
var ctTailBotR = ps(105, 11.8, W);
var outSvg = '<svg viewBox="0 0 240 136" class="car-art-svg" aria-hidden="true">' +
'<defs>' +
'<linearGradient id="' + uid + '_stTop" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0%" stop-color="#f8fafc"/><stop offset="55%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#94a3b8"/></linearGradient>' +
'<linearGradient id="' + uid + '_stSide" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f1f5f9"/><stop offset="48%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#475569"/></linearGradient>' +
'<radialGradient id="' + uid + '_sh" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#0f172a" stop-opacity="0.26"/><stop offset="70%" stop-color="#0f172a" stop-opacity="0.09"/><stop offset="100%" stop-color="#0f172a" stop-opacity="0"/></radialGradient>' +
'</defs>' +
'<rect width="240" height="136" fill="#ffffff"/>' +
floorShadow +
drawWheel3D(cfg.fx, -W + 3, wr, true) +
'<polygon points="' + ctNoseL + ' ' + ctNoseC + ' ' + ctNoseR + ' ' + ctLightR + ' ' + ctLightC + ' ' + ctLightL + '" fill="#64748b" stroke="#0f172a" stroke-width="1.25" stroke-linejoin="round"/>' +
'<polygon points="' + ps(4, 9.2, -W) + ' ' + ps(1, 9.0, 0) + ' ' + ps(4, 9.2, W) + ' ' + ps(5, 13.0, W) + ' ' + ps(2, 12.8, 0) + ' ' + ps(5, 13.0, -W) + '" fill="#1e293b"/>' +
'<polygon points="' + ctLightL + ' ' + ctLightC + ' ' + ctLightR + ' ' + ctPeakR + ' ' + ctPeakL + '" fill="url(#' + uid + '_stTop)" stroke="#0f172a" stroke-width="1.25" stroke-linejoin="round"/>' +
'<polygon points="' + ctPeakL + ' ' + ctPeakR + ' ' + ctTailTopR + ' ' + ctTailTopL + '" fill="#334155" stroke="#0f172a" stroke-width="1.2"/>' +
'<polygon points="' + ps(24, 25.8, -W * 0.80) + ' ' + ps(24, 25.8, W * 0.80) + ' ' + ps(50, 38.6, W * 0.74) + ' ' + ps(50, 38.6, -W * 0.74) + '" fill="#0f172a" stroke="#1e293b" stroke-width="1"/>' +
'<polygon points="' + ps(27, 27.2, -W * 0.65) + ' ' + ps(34, 27.2, -W * 0.1) + ' ' + ps(48, 37.2, -W * 0.15) + ' ' + ps(44, 37.2, -W * 0.62) + '" fill="rgba(224,242,254,0.38)"/>' +
'<polygon points="' + ctLightR + ' ' + ctPeakR + ' ' + ctTailTopR + ' ' + ctTailBotR + ' ' + ps(3, 9.5, W) + '" fill="url(#' + uid + '_stSide)" stroke="#0f172a" stroke-width="1.3" stroke-linejoin="round"/>' +
'<line x1="' + P(3, 20.8, W)[0] + '" y1="' + P(3, 20.8, W)[1] + '" x2="' + P(105, 28.5, W)[0] + '" y2="' + P(105, 28.5, W)[1] + '" stroke="#ffffff" stroke-width="1.4"/>' +
'<polygon points="' + ps(27, 25.8, W * 0.96) + ' ' + ps(51, 37.8, W * 0.80) + ' ' + ps(77, 32.6, W * 0.88) + ' ' + ps(77, 26.5, W * 0.96) + '" fill="#0f172a" stroke="#334155" stroke-width="1"/>' +
'<polygon points="' + ps(9, 9.6, W + 0.3) + ' ' + ps(14, 22.2, W + 0.3) + ' ' + ps(30, 22.2, W + 0.3) + ' ' + ps(35, 9.6, W + 0.3) + '" fill="#0f172a"/>' +
'<polygon points="' + ps(72, 10.2, W + 0.3) + ' ' + ps(77, 22.6, W + 0.3) + ' ' + ps(93, 22.6, W + 0.3) + ' ' + ps(98, 11.2, W + 0.3) + '" fill="#0f172a"/>' +
'<polyline points="' + ctLightL + ' ' + ctLightC + ' ' + ctLightR + '" fill="none" stroke="#f8fafc" stroke-width="3.0" stroke-linecap="round"/>' +
'<polyline points="' + ctLightL + ' ' + ctLightC + ' ' + ctLightR + '" fill="none" stroke="#38bdf8" stroke-width="1.2" stroke-linecap="round"/>' +
drawWheel3D(cfg.fx, W, wr, false) +
drawWheel3D(cfg.rx, W, wr, false) +
'</svg>';
car._pureTpl = outSvg;
return outSvg.replace(/__UID__/g, callUid);
}
var nxL = noseX(-W), nxC = 0, nxR = noseX(W);
var clr = cfg.clr, noseY = cfg.noseY, hoodX = cfg.hoodX, beltY = cfg.beltY;
var roofF = cfg.roofF, roofR = cfg.roofR, roofY = cfg.roofY, tailX = cfg.tailX, tailY = cfg.tailY;
var midHoodY = noseY + (beltY - noseY) * 0.64;
var hoodPath = 'M ' + ps(nxL, noseY, -W * 0.92) +
' Q ' + ps(nxC - 1.4, noseY + 0.5, 0) + ' ' + ps(nxR, noseY, W * 0.94) +
' Q ' + ps((nxR + hoodX) * 0.45, midHoodY, W * 0.94) + ' ' + ps(hoodX, beltY, W * 0.92) +
' L ' + ps(hoodX, beltY, -W * 0.86) +
' Q ' + ps((nxL + hoodX) * 0.45, midHoodY, -W * 0.90) + ' ' + ps(nxL, noseY, -W * 0.92) + ' Z';
var hoodCreaseSvg =
'<path d="M ' + ps(nxL + 2, noseY + 0.5, -W * 0.62) + ' Q ' + ps((nxL + hoodX) * 0.5, midHoodY + 0.3, -W * 0.66) + ' ' + ps(hoodX - 1, beltY - 0.2, -W * 0.72) + '" fill="none" stroke="' + cSkyHi + '" stroke-width="1.0" opacity="0.7"/>' +
'<path d="M ' + ps(nxR + 1, noseY + 0.4, W * 0.58) + ' Q ' + ps((nxR + hoodX) * 0.5, midHoodY + 0.3, W * 0.65) + ' ' + ps(hoodX - 1, beltY - 0.2, W * 0.72) + '" fill="none" stroke="' + cSkyHi + '" stroke-width="1.1" opacity="0.8"/>';
var wsBotL = ps(hoodX - 0.5, beltY + 0.1, -W * 0.85);
var wsBotR = ps(hoodX - 0.5, beltY + 0.1, W * 0.88);
var wsTopR = ps(roofF, roofY - 0.3, roofZ);
var wsTopL = ps(roofF, roofY - 0.3, -roofZ * 0.92);
var windshieldSvg =
'<polygon points="' + wsBotL + ' ' + wsBotR + ' ' + wsTopR + ' ' + wsTopL + '" fill="url(#' + uid + '_glass)" stroke="' + strokeCol + '" stroke-width="1.2" stroke-linejoin="round"/>' +
'<circle cx="' + P(roofF - 3, beltY + 4.5, -4)[0] + '" cy="' + P(roofF - 3, beltY + 4.5, -4)[1] + '" r="2.6" fill="#1e293b" opacity="0.65"/>' +
'<circle cx="' + P(roofF - 3, beltY + 4.5, 6)[0] + '" cy="' + P(roofF - 3, beltY + 4.5, 6)[1] + '" r="2.8" fill="#1e293b" opacity="0.65"/>' +
'<polygon points="' + ps(hoodX + 2, beltY + 1.4, -W * 0.68) + ' ' + ps(hoodX + 2, beltY + 1.4, -W * 0.05) + ' ' + ps(roofF - 1.5, roofY - 1.3, -roofZ * 0.15) + ' ' + ps(roofF - 1.5, roofY - 1.3, -roofZ * 0.72) + '" fill="rgba(224,242,254,0.36)"/>';
var roofSvg = '';
if (bd === 'convertible') {
roofSvg = '<polygon points="' + wsTopL + ' ' + wsTopR + ' ' + ps(roofR + 2, beltY + 1.0, W * 0.86) + ' ' + ps(roofR + 2, beltY + 1.0, -W * 0.80) + '" fill="#292524" stroke="#0f172a" stroke-width="1.1"/>' +
'<ellipse cx="' + P(62, beltY + 4.2, -4)[0] + '" cy="' + P(62, beltY + 4.2, -4)[1] + '" rx="3.8" ry="4.8" fill="#b45309" stroke="#0f172a" stroke-width="1"/>' +
'<ellipse cx="' + P(62, beltY + 4.2, 8)[0] + '" cy="' + P(62, beltY + 4.2, 8)[1] + '" rx="4.0" ry="5.0" fill="#d97706" stroke="#0f172a" stroke-width="1"/>';
} else {
var rFill = roofCustomCol ? esc(roofCustomCol) : 'url(#' + uid + '_top)';
roofSvg = '<path d="M ' + wsTopL + ' L ' + wsTopR +
' Q ' + ps((roofF + roofR) * 0.5, roofY + 1.2, roofZ) + ' ' + ps(roofR, roofY - 0.6, roofZ * 0.94) +
' L ' + ps(roofR, roofY - 0.6, -roofZ * 0.90) +
' Q ' + ps((roofF + roofR) * 0.5, roofY + 1.2, -roofZ * 0.92) + ' ' + wsTopL + ' Z" fill="' + rFill + '" stroke="' + strokeCol + '" stroke-width="1.15" stroke-linejoin="round"/>';
if (bd === 'suv' || bd === 'luxury' || car.cat === 'ev_euro') {
roofSvg += '<polygon points="' + ps(roofF + 4, roofY + 0.1, -roofZ * 0.58) + ' ' + ps(roofF + 4, roofY + 0.1, roofZ * 0.62) + ' ' + ps(roofR - 6, roofY - 0.2, roofZ * 0.58) + ' ' + ps(roofR - 6, roofY - 0.2, -roofZ * 0.55) + '" fill="#0f172a" opacity="0.58"/>';
}
if (bd === 'suv' || bd === 'wagon' || bd === 'offroad') {
roofSvg += '<line x1="' + P(roofF + 3, roofY + 1.0, roofZ * 0.92)[0] + '" y1="' + P(roofF + 3, roofY + 1.0, roofZ * 0.92)[1] + '" x2="' + P(roofR - 3, roofY + 0.2, roofZ * 0.90)[0] + '" y2="' + P(roofR - 3, roofY + 0.2, roofZ * 0.90)[1] + '" stroke="#475569" stroke-width="1.6" stroke-linecap="round"/>';
}
}
var pickupBedSvg = '';
if (bd === 'pickup') {
pickupBedSvg = '<polygon points="' + ps(roofR, beltY + 1.2, -W * 0.88) + ' ' + ps(roofR, beltY + 1.2, W * 0.92) + ' ' + ps(tailX - 2, tailY, W * 0.92) + ' ' + ps(tailX - 2, tailY, -W * 0.88) + '" fill="#1e293b" stroke="#0f172a" stroke-width="1.1"/>' +
'<path d="M ' + ps(roofR + 1, roofY - 1, W * 0.78) + ' L ' + ps(roofR + 14, beltY + 1.5, W * 0.86) + '" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/>';
}
var cPillarSeg = '';
if (bd === 'pickup') {
cPillarSeg = ' L ' + ps(roofR, roofY - 0.5, roofZ) +
' L ' + ps(roofR + 1, beltY + 1.2, W * 0.94) +
' L ' + ps(tailX, tailY, W * 0.94);
} else if (bd === 'convertible') {
cPillarSeg = ' L ' + ps(roofF + 2.5, beltY + 0.8, W * 0.90) +
' L ' + ps(tailX, tailY, W * 0.92);
} else if (bd === 'suv' || bd === 'wagon' || bd === 'mpv' || bd === 'offroad' || bd === 'hatch') {
cPillarSeg = ' Q ' + ps((roofF + roofR) * 0.5, roofY + 1.2, roofZ) + ' ' + ps(roofR, roofY - 0.6, roofZ * 0.94) +
' Q ' + ps((roofR + tailX) * 0.52, (roofY + tailY) * 0.54, W * 0.92) + ' ' + ps(tailX - 1.2, tailY + 0.4, W * 0.92);
} else {
cPillarSeg = ' Q ' + ps((roofF + roofR) * 0.5, roofY + 1.2, roofZ) + ' ' + ps(roofR, roofY - 0.6, roofZ * 0.94) +
' Q ' + ps(roofR + 9, beltY + 2.0, W * 0.90) + ' ' + ps(roofR + 14, beltY + 0.5, W * 0.92) +
' L ' + ps(tailX, tailY, W * 0.92);
}
var unifiedBodyPath =
'M ' + ps(nxL, noseY, -W * 0.92) +
' Q ' + ps(nxL - 0.8, (noseY + clr) * 0.52, -W * 0.96) + ' ' + ps(nxL + 0.5, clr + 1.2, -W * 0.92) +
' Q ' + ps(nxC - 1.6, clr + 0.2, 0) + ' ' + ps(nxR + 1.5, clr + 0.8, W) +
' L ' + ps(tailX - 1.5, clr + 1.8, W * 0.94) +
' Q ' + ps(tailX + 1.4, (tailY + clr) * 0.54, W * 0.94) + ' ' + ps(tailX - 0.5, tailY, W * 0.92) +
cPillarSeg + ' ' + // 逆向回推？注意：上方順時針改由引擎蓋連回！
'';
var topReturnSeg = '';
if (bd === 'pickup') {
topReturnSeg = ' L ' + ps(roofR + 1, beltY + 1.2, W * 0.94) +
' L ' + ps(roofR, roofY - 0.5, roofZ) +
' L ' + ps(roofF, roofY - 0.3, roofZ);
} else if (bd === 'convertible') {
topReturnSeg = ' L ' + ps(roofF + 2.5, beltY + 0.8, W * 0.90) +
' L ' + ps(roofF, roofY - 0.3, roofZ);
} else if (bd === 'suv' || bd === 'wagon' || bd === 'mpv' || bd === 'offroad' || bd === 'hatch') {
topReturnSeg = ' Q ' + ps((roofR + tailX) * 0.52, (roofY + tailY) * 0.56, W * 0.92) + ' ' + ps(roofR, roofY - 0.6, roofZ * 0.94) +
' Q ' + ps((roofF + roofR) * 0.5, roofY + 1.2, roofZ) + ' ' + ps(roofF, roofY - 0.3, roofZ);
} else {
topReturnSeg = ' L ' + ps(roofR + 14, beltY + 0.5, W * 0.92) +
' Q ' + ps(roofR + 9, beltY + 2.0, W * 0.90) + ' ' + ps(roofR, roofY - 0.6, roofZ * 0.94) +
' Q ' + ps((roofF + roofR) * 0.5, roofY + 1.2, roofZ) + ' ' + ps(roofF, roofY - 0.3, roofZ);
}
unifiedBodyPath =
'M ' + ps(nxL, noseY, -W * 0.92) +
' Q ' + ps(nxL - 0.8, (noseY + clr) * 0.52, -W * 0.96) + ' ' + ps(nxL + 0.5, clr + 1.2, -W * 0.92) +
' Q ' + ps(nxC - 1.6, clr + 0.1, 0) + ' ' + ps(nxR + 1.2, clr + 0.8, W) +
' L ' + ps(tailX - 1.2, clr + 1.8, W * 0.94) +
' Q ' + ps(tailX + 1.5, (tailY + clr) * 0.54, W * 0.94) + ' ' + ps(tailX - 0.6, tailY, W * 0.92) +
topReturnSeg +
' L ' + ps(hoodX, beltY, W * 0.92) +
' Q ' + ps((nxR + hoodX) * 0.45, midHoodY, W * 0.94) + ' ' + ps(nxR, noseY, W * 0.94) +
' Q ' + ps(nxC - 1.4, noseY + 0.5, 0) + ' ' + ps(nxL, noseY, -W * 0.92) + ' Z';
var noseShadeSvg =
'<path d="M ' + ps(nxL, noseY, -W * 0.92) +
' Q ' + ps(nxL - 0.8, (noseY + clr) * 0.52, -W * 0.96) + ' ' + ps(nxL + 0.5, clr + 1.2, -W * 0.92) +
' Q ' + ps(nxC - 1.6, clr + 0.1, 0) + ' ' + ps(nxR + 1.2, clr + 0.8, W) +
' L ' + ps(nxR + 2.5, noseY, W * 0.95) +
' Q ' + ps(nxC - 1.4, noseY + 0.5, 0) + ' ' + ps(nxL, noseY, -W * 0.92) + ' Z" fill="url(#' + uid + '_front)" opacity="0.65"/>';
var sideWinSvg = '';
if (bd !== 'convertible') {
var winRearTopX = (bd === 'pickup') ? roofR - 2 : roofR - 1.5;
var winRearBotX = (bd === 'pickup') ? roofR - 1.2 : (bd === 'sedan' || bd === 'coupe' || bd === 'supercar' || bd === 'luxury' ? roofR + 11.5 : tailX - 3.8);
var winTrimCol = (car.cat === 'luxury' || brand.indexOf('Lexus') !== -1 || brand.indexOf('Mercedes') !== -1 || brand.indexOf('Volvo') !== -1 || brand.indexOf('Rolls') !== -1 || brand.indexOf('Bentley') !== -1 || id === 'toyota-cc' || id === 'nissan-sentra') ? '#e2e8f0' : '#1e293b';
sideWinSvg = '<path d="M ' + ps(hoodX + 1.5, beltY + 0.4, W * 0.91) +
' L ' + ps(roofF + 0.8, roofY - 1.2, roofZ + 0.4) +
' Q ' + ps((roofF + winRearTopX) * 0.5, roofY - 0.1, roofZ + 0.4) + ' ' + ps(winRearTopX, roofY - 1.5, roofZ + 0.4) +
' L ' + ps(winRearBotX, beltY + 1.6, W * 0.91) +
' L ' + ps(winRearBotX - 5, beltY + 0.7, W * 0.91) + ' Z" fill="url(#' + uid + '_glass)" stroke="' + winTrimCol + '" stroke-width="1.15" stroke-linejoin="round"/>';
var bPx = hoodX + (winRearBotX - hoodX) * 0.44;
var cPx = hoodX + (winRearBotX - hoodX) * 0.78;
sideWinSvg += '<line x1="' + P(bPx, roofY - 0.9, roofZ + 0.6)[0] + '" y1="' + P(bPx, roofY - 0.9, roofZ + 0.6)[1] + '" x2="' + P(bPx + 1.2, beltY + 0.6, W * 0.91)[0] + '" y2="' + P(bPx + 1.2, beltY + 0.6, W * 0.91)[1] + '" stroke="#0f172a" stroke-width="2.1"/>';
if (bd === 'suv' || bd === 'wagon' || bd === 'mpv') {
sideWinSvg += '<line x1="' + P(cPx, roofY - 1.2, roofZ + 0.6)[0] + '" y1="' + P(cPx, roofY - 1.2, roofZ + 0.6)[1] + '" x2="' + P(cPx + 1.5, beltY + 1.0, W * 0.91)[0] + '" y2="' + P(cPx + 1.5, beltY + 1.0, W * 0.91)[1] + '" stroke="#0f172a" stroke-width="1.7"/>';
}
if (id === 'honda-fit') {
var qTopX = hoodX + 1.5 + (roofF + 0.8 - (hoodX + 1.5)) * 0.46;
var qTopY = beltY + 0.4 + (roofY - 1.2 - (beltY + 0.4)) * 0.46;
var qTopZ = W * 0.91 + (roofZ + 0.4 - W * 0.91) * 0.46;
sideWinSvg += '<line x1="' + P(qTopX, qTopY, qTopZ)[0] + '" y1="' + P(qTopX, qTopY, qTopZ)[1] + '" x2="' + P(hoodX + 7.2, beltY + 0.5, W * 0.91)[0] + '" y2="' + P(hoodX + 7.2, beltY + 0.5, W * 0.91)[1] + '" stroke="#0f172a" stroke-width="1.7"/>';
}
sideWinSvg += '<polygon points="' + ps(hoodX + 5, beltY + 1.2, W * 0.91) + ' ' + ps(hoodX + 12, beltY + 1.2, W * 0.91) + ' ' + ps(roofF + 9, roofY - 1.4, roofZ + 0.4) + ' ' + ps(roofF + 3, roofY - 1.4, roofZ + 0.4) + '" fill="rgba(224,242,254,0.28)"/>';
}
var archR = wr + 1.4;
function wheelWellSvg(wx) {
var c0 = P(wx, wr, W);
var rx = +(archR * 1.35).toFixed(1), ry = +(archR * 1.66).toFixed(1);
var clad = '';
if (cfg.archClad > 0) {
var crx = +(rx + (cfg.archClad === 2 ? 2.6 : 1.7)).toFixed(1);
var cry = +(ry + (cfg.archClad === 2 ? 2.6 : 1.7)).toFixed(1);
clad = '<path d="M ' + (c0[0] - crx).toFixed(1) + ',' + (c0[1] + 2.5).toFixed(1) +
' A ' + crx + ',' + cry + ' 0 0,1 ' + (c0[0] + crx).toFixed(1) + ',' + (c0[1] + 0.5).toFixed(1) + ' Z" fill="#1e293b"/>';
}
return clad + '<path d="M ' + (c0[0] - rx).toFixed(1) + ',' + (c0[1] + 3.2).toFixed(1) +
' A ' + rx + ',' + ry + ' 0 1,1 ' + (c0[0] + rx).toFixed(1) + ',' + (c0[1] + 1.2).toFixed(1) + ' Z" fill="#090d16"/>';
}
var skirtCol = cfg.archClad > 0 ? '#1e293b' : cDeep;
var sideDetailsSvg =
'<polygon points="' + ps(cfg.fx + wr - 1, clr + 0.7, W + 0.1) + ' ' + ps(cfg.rx - wr + 1, clr + 1.2, W + 0.1) + ' ' + ps(cfg.rx - wr + 1, clr + 3.4, W + 0.1) + ' ' + ps(cfg.fx + wr - 1, clr + 2.9, W + 0.1) + '" fill="' + skirtCol + '"/>' +
'<path d="M ' + ps(cfg.fx - 2, beltY - 1.8, W) + ' Q ' + ps((cfg.fx + tailX) * 0.5, beltY - 1.5, W) + ' ' + ps(tailX - 3, tailY - 2.0, W * 0.94) + '" fill="none" stroke="' + cSkyHi + '" stroke-width="1.6" opacity="0.72" stroke-linecap="round"/>' +
'<path d="M ' + ps(cfg.fx + wr + 2, clr + 6.8, W) + ' L ' + ps(cfg.rx - wr - 2, clr + 8.0, W) + '" fill="none" stroke="' + cDeep + '" stroke-width="1.3" opacity="0.55" stroke-linecap="round"/>' +
'<line x1="' + P(50, beltY - 2.4, W)[0] + '" y1="' + P(50, beltY - 2.4, W)[1] + '" x2="' + P(54.5, beltY - 2.3, W)[0] + '" y2="' + P(54.5, beltY - 2.3, W)[1] + '" stroke="' + (isWhite ? '#64748b' : '#0f172a') + '" stroke-width="1.5" stroke-linecap="round"/>' +
((bd === 'coupe' || bd === 'convertible' || bd === 'supercar' || id === 'suzuki-jimny' || id === 'mini-cooper') ? ''
: '<line x1="' + P(68, beltY - 2.0, W)[0] + '" y1="' + P(68, beltY - 2.0, W)[1] + '" x2="' + P(72.5, beltY - 1.9, W)[0] + '" y2="' + P(72.5, beltY - 1.9, W)[1] + '" stroke="' + (isWhite ? '#64748b' : '#0f172a') + '" stroke-width="1.5" stroke-linecap="round"/>') +
(id === 'bugatti-chiron'
? '<path d="M ' + ps(44, roofY - 1.0, roofZ + 0.6) + ' Q ' + ps(66, roofY - 2, roofZ + 0.8) + ' ' + ps(64, beltY - 6, W + 0.3) + ' L ' + ps(42, clr + 3, W + 0.3) + '" fill="none" stroke="#e2e8f0" stroke-width="2.2" stroke-linecap="round"/>'
: (bd === 'supercar' && id.indexOf('porsche-911') === -1
? '<polygon points="' + ps(60, beltY - 1.2, W + 0.2) + ' ' + ps(68, beltY - 0.5, W + 0.2) + ' ' + ps(65, clr + 5.8, W + 0.2) + '" fill="#0f172a"/>'
: '')) +
'<polygon points="' + ps(tailX - 4.2, tailY - 1.0, W * 0.94) + ' ' + ps(tailX + 0.5, tailY - 1.4, W * 0.93) + ' ' + ps(tailX + 0.2, tailY - 4.6, W * 0.94) + ' ' + ps(tailX - 3.2, tailY - 3.8, W * 0.94) + '" fill="#ef4444" stroke="#7f1d1d" stroke-width="0.7"/>' +
(bd === 'offroad'
? '<ellipse cx="' + P(tailX + 2.0, beltY - 2, W * 0.65)[0] + '" cy="' + P(tailX + 2.0, beltY - 2, W * 0.65)[1] + '" rx="4.2" ry="9.5" fill="#1e293b" stroke="#0f172a" stroke-width="1.1"/>'
: '') +
((id === 'honda-ctr' || id === 'porsche-911-gt3rs' || id === 'porsche-718-gt4rs' || id === 'nissan-gtr' || id === 'ferrari-sf90')
? '<path d="M ' + ps(tailX - 5, tailY, W * 0.72) + ' L ' + ps(tailX - 2, tailY + 5.6, W * 0.78) + ' M ' + ps(tailX - 6, tailY + 5.6, -W * 0.45) + ' L ' + ps(tailX + 1, tailY + 5.9, W * 0.88) + '" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>'
: '') +
'<path d="M ' + (P(hoodX + 3.2, beltY + 0.7, W * 0.91)[0]).toFixed(1) + ',' + (P(hoodX + 3.2, beltY + 0.7, W * 0.91)[1]).toFixed(1) +
' L ' + (P(hoodX + 5.2, beltY + 2.2, W * 0.92)[0]).toFixed(1) + ',' + (P(hoodX + 5.2, beltY + 2.2, W * 0.92)[1]).toFixed(1) + '" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round"/>' +
'<ellipse cx="' + P(hoodX + 6.2, beltY + 2.3, W * 0.92)[0] + '" cy="' + P(hoodX + 6.2, beltY + 2.3, W * 0.92)[1] + '" rx="3.7" ry="2.2" fill="' + (roofCustomCol === '#ffffff' ? '#ffffff' : cTop) + '" stroke="#0f172a" stroke-width="1.1"/>';
var gTop = noseY - 0.8, gBot = clr + 3.8;
function wrapHeadlights(style) {
if (style === 'round') {
var hlL = P(nxL + 0.2, noseY - 1.4, -W * 0.68);
var hlR = P(nxR + 1.2, noseY - 1.2, W * 0.72);
var isQuad = brand.indexOf('Bentley') !== -1;
var isSlope = brand.indexOf('Porsche') !== -1;
return '<ellipse cx="' + hlL[0] + '" cy="' + hlL[1] + '" rx="' + (isSlope ? 4.0 : 3.4) + '" ry="' + (isSlope ? 2.8 : 4.0) + '" transform="rotate(' + (isSlope ? -20 : -6) + ' ' + hlL[0] + ' ' + hlL[1] + ')" fill="#ffffff" stroke="#1e293b" stroke-width="1.2"/>' +
'<ellipse cx="' + hlL[0] + '" cy="' + hlL[1] + '" rx="1.8" ry="2.2" fill="#7dd3fc"/>' +
'<ellipse cx="' + hlR[0] + '" cy="' + hlR[1] + '" rx="' + (isSlope ? 5.2 : 4.4) + '" ry="' + (isSlope ? 3.4 : 4.8) + '" transform="rotate(' + (isSlope ? -16 : -5) + ' ' + hlR[0] + ' ' + hlR[1] + ')" fill="#ffffff" stroke="#1e293b" stroke-width="1.3"/>' +
'<ellipse cx="' + hlR[0] + '" cy="' + hlR[1] + '" rx="2.3" ry="2.6" fill="#7dd3fc"/>' +
(isQuad ? '<circle cx="' + (hlR[0] + 5.6).toFixed(1) + '" cy="' + (hlR[1] + 0.8).toFixed(1) + '" r="2.4" fill="#ffffff" stroke="#1e293b" stroke-width="1"/>' : '');
}
if (style === 'lightbar') {
return '<path d="M ' + ps(nxL + 1.2, noseY - 0.5, -W * 0.90) + ' Q ' + ps(nxC - 1.4, noseY - 0.4, 0) + ' ' + ps(nxR + 1.0, noseY - 0.5, W * 0.92) + ' L ' + ps(nxR + 7.5, noseY + 1.0, W * 0.96) + '" fill="none" stroke="#1e293b" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>' +
'<path d="M ' + ps(nxL + 1.2, noseY - 0.5, -W * 0.88) + ' Q ' + ps(nxC - 1.4, noseY - 0.4, 0) + ' ' + ps(nxR + 1.0, noseY - 0.5, W * 0.92) + ' L ' + ps(nxR + 7.2, noseY + 1.0, W * 0.96) + '" fill="none" stroke="#f0f9ff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>';
}
var isBigEye = (id === 'honda-fit' || id === 'mitsubishi-colt' || id === 'kia-picanto' || id === 'suzuki-swift' || id === 'suzuki-ignis');
var hDrop = isBigEye ? 3.8 : 2.7;
var sweepX = isBigEye ? nxR + 8.5 : nxR + 7.2;
return '<polygon points="' + ps(nxL + 1.5, noseY + 0.1, -W * 0.92) + ' ' + ps(nxC + 0.8, noseY - 1.0, -W * 0.42) + ' ' + ps(nxC + 1.0, noseY - hDrop, -W * 0.46) + ' ' + ps(nxL + 1.2, noseY - hDrop + 0.6, -W * 0.94) + '" fill="#e2e8f0" stroke="#1e293b" stroke-width="1.0" stroke-linejoin="round"/>' +
'<circle cx="' + P(nxL + 0.8, noseY - 1.3, -W * 0.68)[0] + '" cy="' + P(nxL + 0.8, noseY - 1.3, -W * 0.68)[1] + '" r="1.3" fill="#38bdf8"/>' +
'<polygon points="' + ps(nxC + 0.8, noseY - 1.0, W * 0.40) + ' ' + ps(nxR + 0.5, noseY - 0.2, W * 0.92) + ' ' + ps(sweepX, noseY + 1.6, W * 0.96) + ' ' + ps(sweepX - 1.5, noseY - hDrop + 1.5, W * 0.97) + ' ' + ps(nxR + 0.6, noseY - hDrop + 0.2, W * 0.94) + ' ' + ps(nxC + 1.0, noseY - hDrop, W * 0.44) + '" fill="#f8fafc" stroke="#1e293b" stroke-width="1.1" stroke-linejoin="round"/>' +
'<ellipse cx="' + P(nxR + 1.5, noseY - 1.1, W * 0.72)[0] + '" cy="' + P(nxR + 1.5, noseY - 1.1, W * 0.72)[1] + '" rx="2.0" ry="1.6" fill="#0284c7"/>' +
'<circle cx="' + P(nxR + 1.5, noseY - 1.1, W * 0.72)[0] + '" cy="' + P(nxR + 1.5, noseY - 1.1, W * 0.72)[1] + '" r="0.9" fill="#ffffff"/>' +
'<polyline points="' + ps(nxC + 0.9, noseY - 1.2, W * 0.42) + ' ' + ps(nxR + 0.6, noseY - 0.4, W * 0.90) + ' ' + ps(sweepX - 0.5, noseY + 1.3, W * 0.95) + '" fill="none" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round"/>';
}
var lowerBumperSvg =
'<polygon points="' + ps(1.0, clr + 1.0, -W * 0.64) + ' ' + ps(1.0, clr + 1.0, W * 0.64) + ' ' + ps(0.8, clr + 3.4, W * 0.54) + ' ' + ps(0.8, clr + 3.4, -W * 0.54) + '" fill="#0f172a" stroke="#64748b" stroke-width="0.75" stroke-linejoin="round"/>' +
'<polygon points="' + ps(nxR + 0.2, clr + 1.8, W * 0.72) + ' ' + ps(nxR + 2.4, clr + 2.0, W * 0.94) + ' ' + ps(nxR + 2.0, clr + 5.2, W * 0.92) + ' ' + ps(nxR + 0.2, clr + 4.6, W * 0.74) + '" fill="#0f172a" stroke="#64748b" stroke-width="0.65" stroke-linejoin="round"/>';
var faceSvg = '';
if (brand.indexOf('BMW') !== -1) {
var tallKidney = (id === 'bmw-m3-touring' || id === 'bmw-m4' || id === 'bmw-ix');
var kbBot = tallKidney ? clr + 2.2 : gTop - 4.6;
faceSvg = wrapHeadlights('sharp') +
'<polygon points="' + ps(0.4, gTop, -W * 0.37) + ' ' + ps(0.1, gTop, -W * 0.04) + ' ' + ps(0.1, kbBot, -W * 0.04) + ' ' + ps(0.5, kbBot, -W * 0.35) + '" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.35" stroke-linejoin="round"/>' +
'<polygon points="' + ps(0.1, gTop, W * 0.04) + ' ' + ps(0.4, gTop, W * 0.37) + ' ' + ps(0.5, kbBot, W * 0.35) + ' ' + ps(0.1, kbBot, W * 0.04) + '" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.35" stroke-linejoin="round"/>' +
(!tallKidney ? lowerBumperSvg : '');
} else if (brand.indexOf('Lexus') !== -1) {
faceSvg = wrapHeadlights('sharp') +
'<polygon points="' + ps(0.3, gTop, -W * 0.34) + ' ' + ps(0.3, gTop, W * 0.34) + ' ' + ps(0.1, (gTop + clr) * 0.56, W * 0.24) + ' ' + ps(0.6, clr + 1.4, W * 0.50) + ' ' + ps(0.6, clr + 1.4, -W * 0.50) + ' ' + ps(0.1, (gTop + clr) * 0.56, -W * 0.24) + '" fill="#1e293b" stroke="#e2e8f0" stroke-width="1.2" stroke-linejoin="round"/>' +
'<circle cx="' + P(0.0, gTop - 1.5, 0)[0] + '" cy="' + P(0.0, gTop - 1.5, 0)[1] + '" r="1.5" fill="#e2e8f0"/>';
} else if (brand.indexOf('Mercedes') !== -1) {
var isG = id === 'benz-g63';
var isLuxStar = (id === 'benz-e300' || id === 'benz-s500');
faceSvg = wrapHeadlights(isG ? 'round' : 'sharp') +
'<polygon points="' + ps(0.3, gTop, -W * 0.40) + ' ' + ps(0.3, gTop, W * 0.40) + ' ' + ps(0.5, gBot + 0.4, W * 0.44) + ' ' + ps(0.5, gBot + 0.4, -W * 0.44) + '" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.3" stroke-linejoin="round"/>' +
(isLuxStar
? '<line x1="' + P(0.3, gTop - 1.6, -W * 0.38)[0] + '" y1="' + P(0.3, gTop - 1.6, -W * 0.38)[1] + '" x2="' + P(0.3, gTop - 1.6, W * 0.38)[0] + '" y2="' + P(0.3, gTop - 1.6, W * 0.38)[1] + '" stroke="#e2e8f0" stroke-width="1.0"/>' +
'<line x1="' + P(0.4, gTop - 3.2, -W * 0.40)[0] + '" y1="' + P(0.4, gTop - 3.2, -W * 0.40)[1] + '" x2="' + P(0.4, gTop - 3.2, W * 0.40)[0] + '" y2="' + P(0.4, gTop - 3.2, W * 0.40)[1] + '" stroke="#e2e8f0" stroke-width="1.0"/>' +
'<circle cx="' + P(0, noseY + 1.6, 0)[0] + '" cy="' + P(0, noseY + 1.6, 0)[1] + '" r="1.6" fill="none" stroke="#f8fafc" stroke-width="1.0"/>'
: '<line x1="' + P(0.3, (gTop + gBot) * 0.52, -W * 0.38)[0] + '" y1="' + P(0.3, (gTop + gBot) * 0.52, -W * 0.38)[1] + '" x2="' + P(0.3, (gTop + gBot) * 0.52, W * 0.38)[0] + '" y2="' + P(0.3, (gTop + gBot) * 0.52, W * 0.38)[1] + '" stroke="#f8fafc" stroke-width="1.5"/>' +
'<circle cx="' + P(0.1, (gTop + gBot) * 0.52, 0)[0] + '" cy="' + P(0.1, (gTop + gBot) * 0.52, 0)[1] + '" r="2.6" fill="#0f172a" stroke="#ffffff" stroke-width="1.2"/>') +
lowerBumperSvg;
} else if (brand.indexOf('Audi') !== -1) {
var agC = P(0.1, gTop - 1.8, 0);
faceSvg = wrapHeadlights('sharp') +
'<polygon points="' + ps(0.3, gTop, -W * 0.38) + ' ' + ps(0.3, gTop, W * 0.38) + ' ' + ps(0.4, (gTop + clr) * 0.55, W * 0.46) + ' ' + ps(0.6, clr + 1.8, W * 0.36) + ' ' + ps(0.6, clr + 1.8, -W * 0.36) + ' ' + ps(0.4, (gTop + clr) * 0.55, -W * 0.46) + '" fill="#0f172a" stroke="#cbd5e1" stroke-width="1.25" stroke-linejoin="round"/>' +
'<text x="' + agC[0] + '" y="' + (agC[1] + 2).toFixed(1) + '" text-anchor="middle" font-size="5.5" font-weight="900" fill="#f8fafc" letter-spacing="-1">oooo</text>';
} else if (brand.indexOf('Porsche') !== -1) {
faceSvg = wrapHeadlights('round') +
'<polygon points="' + ps(1.2, clr + 1.2, -W * 0.80) + ' ' + ps(1.2, clr + 1.2, W * 0.80) + ' ' + ps(0.8, clr + 4.4, W * 0.72) + ' ' + ps(0.8, clr + 4.4, -W * 0.72) + '" fill="#0f172a" stroke="#475569" stroke-width="0.8"/>';
} else if (brand.indexOf('Tesla') !== -1) {
faceSvg = (id === 'tesla-modely' ? wrapHeadlights('lightbar') : wrapHeadlights('sharp')) +
'<polygon points="' + ps(1.0, clr + 1.2, -W * 0.60) + ' ' + ps(1.0, clr + 1.2, W * 0.60) + ' ' + ps(0.8, clr + 3.0, W * 0.50) + ' ' + ps(0.8, clr + 3.0, -W * 0.50) + '" fill="#0f172a" stroke="#64748b" stroke-width="0.7"/>';
} else if (brand.indexOf('Rolls-Royce') !== -1) {
var rrSlats = '';
for (var rz = -6; rz <= 6; rz += 3) {
rrSlats += '<line x1="' + P(0.15, gTop + 0.5, rz)[0] + '" y1="' + P(0.15, gTop + 0.5, rz)[1] + '" x2="' + P(0.3, clr + 3.0, rz)[0] + '" y2="' + P(0.3, clr + 3.0, rz)[1] + '" stroke="#f8fafc" stroke-width="0.95"/>';
}
faceSvg = wrapHeadlights('sharp') +
'<polygon points="' + ps(0.2, gTop + 0.8, -W * 0.34) + ' ' + ps(0.2, gTop + 0.8, W * 0.34) + ' ' + ps(0.4, clr + 2.8, W * 0.34) + ' ' + ps(0.4, clr + 2.8, -W * 0.34) + '" fill="#334155" stroke="#ffffff" stroke-width="1.5"/>' +
rrSlats +
'<circle cx="' + P(0.1, noseY + 1.8, 0)[0] + '" cy="' + P(0.1, noseY + 1.8, 0)[1] + '" r="1.4" fill="#fde68a"/>';
} else if (brand.indexOf('Bugatti') !== -1) {
faceSvg = wrapHeadlights('sharp') +
'<path d="M ' + ps(0.4, clr + 1.2, -W * 0.22) + ' L ' + ps(0.2, gTop, -W * 0.18) + ' Q ' + ps(0, gTop + 1.4, 0) + ' ' + ps(0.2, gTop, W * 0.18) + ' L ' + ps(0.4, clr + 1.2, W * 0.22) + ' Z" fill="#0f172a" stroke="#f8fafc" stroke-width="1.4"/>';
} else if (brand.indexOf('Alfa Romeo') !== -1) {
faceSvg = wrapHeadlights('sharp') + lowerBumperSvg +
'<polygon points="' + ps(0.2, gTop + 0.2, -W * 0.22) + ' ' + ps(0.2, gTop + 0.2, W * 0.22) + ' ' + ps(0.4, clr + 1.6, 0) + '" fill="#0f172a" stroke="#f8fafc" stroke-width="1.35" stroke-linejoin="round"/>';
} else if (brand.indexOf('MINI') !== -1 || id === 'suzuki-jimny' || brand.indexOf('Bentley') !== -1) {
faceSvg = wrapHeadlights('round') +
'<polygon points="' + ps(0.3, gTop - 0.2, -W * 0.38) + ' ' + ps(0.3, gTop - 0.2, W * 0.38) + ' ' + ps(0.5, gBot + 0.2, W * 0.38) + ' ' + ps(0.5, gBot + 0.2, -W * 0.38) + '" fill="#1e293b" stroke="#e2e8f0" stroke-width="1.3" stroke-linejoin="round"/>';
} else if (id === 'vw-idbuzz') {
var vwC = P(0.2, noseY - 2.8, 0);
faceSvg = '<path d="M ' + ps(nxL, noseY - 0.3, -W * 0.92) + ' Q ' + ps(nxC - 1, noseY - 5.0, 0) + ' ' + ps(nxR, noseY - 0.3, W * 0.92) + ' L ' + ps(nxR, noseY + 0.3, W * 0.92) + ' L ' + ps(nxL, noseY + 0.3, -W * 0.92) + ' Z" fill="#ffffff"/>' +
wrapHeadlights('lightbar') +
'<circle cx="' + vwC[0] + '" cy="' + vwC[1] + '" r="3.4" fill="#ffffff" stroke="#1e293b" stroke-width="1.15"/>';
} else if (id === 'luxgen-n7' || id === 'hyundai-ioniq5' || id === 'hyundai-ioniq6' || id === 'hyundai-ioniq5n' || id === 'kia-ev6' || id === 'kia-ev9') {
faceSvg = wrapHeadlights('lightbar') + lowerBumperSvg;
} else if (id === 'toyota-alphard') {
faceSvg = wrapHeadlights('sharp') +
'<polygon points="' + ps(0.2, gTop + 0.5, -W * 0.48) + ' ' + ps(0.2, gTop + 0.5, W * 0.48) + ' ' + ps(0.5, clr + 1.6, W * 0.54) + ' ' + ps(0.5, clr + 1.6, -W * 0.54) + '" fill="#1e293b" stroke="#f8fafc" stroke-width="1.35"/>' +
'<line x1="' + P(0.3, noseY - 4.2, -W * 0.46)[0] + '" y1="' + P(0.3, noseY - 4.2, -W * 0.46)[1] + '" x2="' + P(0.3, noseY - 4.2, W * 0.46)[0] + '" y2="' + P(0.3, noseY - 4.2, W * 0.46)[1] + '" stroke="#e2e8f0" stroke-width="1.15"/>' +
'<line x1="' + P(0.4, noseY - 7.6, -W * 0.48)[0] + '" y1="' + P(0.4, noseY - 7.6, -W * 0.48)[1] + '" x2="' + P(0.4, noseY - 7.6, W * 0.48)[0] + '" y2="' + P(0.4, noseY - 7.6, W * 0.48)[1] + '" stroke="#e2e8f0" stroke-width="1.15"/>';
} else if (bd === 'supercar') {
faceSvg = wrapHeadlights('sharp') +
'<polygon points="' + ps(0.8, clr + 1.0, -W * 0.82) + ' ' + ps(0.8, clr + 1.0, W * 0.82) + ' ' + ps(0.5, clr + 4.2, W * 0.68) + ' ' + ps(0.5, clr + 4.2, -W * 0.68) + '" fill="#0f172a" stroke="#64748b" stroke-width="0.9"/>';
} else {
var isHondaClean = (id === 'honda-fit' || id === 'honda-hrv');
var grilleMidY = (gTop + gBot) * 0.52;
faceSvg = wrapHeadlights('sharp') +
(isHondaClean
? '<line x1="' + P(0.2, gTop - 1.2, -W * 0.36)[0] + '" y1="' + P(0.2, gTop - 1.2, -W * 0.36)[1] + '" x2="' + P(0.2, gTop - 1.2, W * 0.36)[0] + '" y2="' + P(0.2, gTop - 1.2, W * 0.36)[1] + '" stroke="#64748b" stroke-width="1.2"/>' +
'<line x1="' + P(0.3, gTop - 2.6, -W * 0.34)[0] + '" y1="' + P(0.3, gTop - 2.6, -W * 0.34)[1] + '" x2="' + P(0.3, gTop - 2.6, W * 0.34)[0] + '" y2="' + P(0.3, gTop - 2.6, W * 0.34)[1] + '" stroke="#64748b" stroke-width="1.2"/>'
: '<polygon points="' + ps(0.3, gTop, -W * 0.41) + ' ' + ps(0.3, gTop, W * 0.41) + ' ' + ps(0.5, gBot + 0.5, W * 0.37) + ' ' + ps(0.5, gBot + 0.5, -W * 0.37) + '" fill="#0f172a" stroke="#cbd5e1" stroke-width="1.2" stroke-linejoin="round"/>' +
'<line x1="' + P(0.35, grilleMidY, -W * 0.38)[0] + '" y1="' + P(0.35, grilleMidY, -W * 0.38)[1] + '" x2="' + P(0.35, grilleMidY, W * 0.38)[0] + '" y2="' + P(0.35, grilleMidY, W * 0.38)[1] + '" stroke="#64748b" stroke-width="0.9"/>') +
'<circle cx="' + P(0.1, gTop - 1.4, 0)[0] + '" cy="' + P(0.1, gTop - 1.4, 0)[1] + '" r="1.65" fill="' + (id === 'honda-ctr' ? '#dc2626' : '#f8fafc') + '" stroke="#0f172a" stroke-width="0.6"/>' +
lowerBumperSvg;
}
var outSvg = '<svg viewBox="0 0 240 136" class="car-art-svg" aria-hidden="true">' +
'<defs>' +
'<linearGradient id="' + uid + '_top" x1="0" y1="0" x2="0.4" y2="1">' +
'<stop offset="0%" stop-color="' + cSkyHi + '"/>' +
'<stop offset="100%" stop-color="' + cTop + '"/>' +
'</linearGradient>' +
'<linearGradient id="' + uid + '_body" x1="0.1" y1="0" x2="0.2" y2="1">' +
'<stop offset="0%" stop-color="' + cSkyHi + '"/>' +
'<stop offset="28%" stop-color="' + cMain + '"/>' +
'<stop offset="76%" stop-color="' + cLower + '"/>' +
'<stop offset="100%" stop-color="' + cDeep + '"/>' +
'</linearGradient>' +
'<linearGradient id="' + uid + '_front" x1="0" y1="0" x2="1" y2="0.4">' +
'<stop offset="0%" stop-color="' + cDeep + '"/>' +
'<stop offset="55%" stop-color="' + cLower + '"/>' +
'<stop offset="100%" stop-color="' + cMain + '" stop-opacity="0"/>' +
'</linearGradient>' +
'<linearGradient id="' + uid + '_glass" x1="0" y1="0" x2="0.3" y2="1">' +
'<stop offset="0%" stop-color="#475569"/>' +
'<stop offset="48%" stop-color="#0f172a"/>' +
'<stop offset="100%" stop-color="#020617"/>' +
'</linearGradient>' +
'<radialGradient id="' + uid + '_sh" cx="50%" cy="50%" r="50%">' +
'<stop offset="0%" stop-color="#0f172a" stop-opacity="0.25"/>' +
'<stop offset="68%" stop-color="#0f172a" stop-opacity="0.09"/>' +
'<stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>' +
'</radialGradient>' +
'</defs>' +
'<rect width="240" height="136" fill="#ffffff"/>' +
floorShadow +
drawWheel3D(cfg.fx, -W + 3.2, wr, true) +
pickupBedSvg +
'<path d="' + unifiedBodyPath + '" fill="url(#' + uid + '_body)" stroke="' + strokeCol + '" stroke-width="1.3" stroke-linejoin="round"/>' +
noseShadeSvg +
'<path d="' + hoodPath + '" fill="url(#' + uid + '_top)" stroke="' + strokeCol + '" stroke-width="0.9" stroke-linejoin="round"/>' +
hoodCreaseSvg +
windshieldSvg +
roofSvg +
sideWinSvg +
wheelWellSvg(cfg.fx) +
wheelWellSvg(cfg.rx) +
sideDetailsSvg +
faceSvg +
drawWheel3D(cfg.fx, W, wr, false) +
drawWheel3D(cfg.rx, W, wr, false) +
'</svg>';
car._pureTpl = outSvg;
return outSvg.replace(/__UID__/g, callUid);
}
function cardSvg(car, opts) {
if (!car) car = LIST[0];
if (opts && opts.locked) {
var isReady = !!opts.ready;
return '<div class="car-photo-stage is-pure-car is-silhouette' + (isReady ? ' is-ready' : '') + '">' +
pureCarSvg(car) +
'<span class="sil-badge">' + (isReady ? '🎁 條件達成 · 點擊揭曉' : '❓ 神秘奇幻車') + '</span>' +
'</div>';
}
return '<div class="car-photo-stage is-pure-car' + (car.special ? ' is-cartoon-stage' : '') + '">' + pureCarSvg(car) + '</div>';
}
C.carsShowroom = { cardSvg: cardSvg, pureCarSvg: pureCarSvg, renderTwoWheelerSvg: renderTwoWheelerSvg, renderCartoonSvg: renderCartoonSvg };
})();
