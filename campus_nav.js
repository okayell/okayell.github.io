/* 開心學園 · 校園導覽與跨學院成就系統（共用片段 campus_nav.js）
 *
 * 唯一來源：~/campus_map_platform/shared/campus_nav.js
 *   各工具 static/ 裡的副本請勿直接修改 —— 改這裡，再跑 python3 ~/campus_map_platform/tools/sync_campus_nav.py 同步。
 *
 * 用法（每個學院／實戰工具）：
 *   1. 在 header 品牌區最前面放 placeholder（工具 id 見 ~/campus_map_platform/registry.json）：
 *        <a class="campus-home" data-campus-home="english" href="https://okayell.github.io/">🏫 校園</a>
 *      深色 header 加 data-campus-theme="dark"。
 *   2. 用一般的 <script src="…/campus_nav.js"></script> 載入（各工具的 build_dist 會把它內嵌進單一 index.html）。
 *   沒有 placeholder 時，會在畫面左上角產生浮動的「🏫 校園」按鈕。
 *
 * 連結目標：
 *   - GitHub Pages（*.github.io）            → 同網域根目錄 /（= https://okayell.github.io/ 校園地圖）
 *   - Cloudtop 本機（已知工具 port，非 localhost）→ 同主機 :8919 的本機校園地圖
 *   - file:// 單一檔、localhost、其他網域        → https://okayell.github.io/
 *   連結會帶 ?from=<工具 id>，校園地圖會標示「你剛剛在這裡」；同網域與跨 port 另透過 Cookie 與 localStorage 同步學習時數與學院成就。
 */
(function () {
  'use strict';
  if (window.CampusNav) return;

  var PUBLIC_CAMPUS = 'https://happycampushub.com/';
  var LOCAL_CAMPUS_PORT = '8919';
  var LOCAL_PORTS = ['8919', '8918', '8911', '8910', '8923', '8922', '8925', '8924', '8927', '8926', '8929', '8928', '8931', '8930', '8933', '8932', '8935', '8934', '8937', '8936', '8939', '8938', '8941', '8940', '8899', '8898',
    '8905', '8904', '8913', '8912', '8915', '8914', '8917', '8916', '8943', '8942', '8955', '8954', '8956', '8958', '8960', '8962', '8964', '8966', '8968', '8970'];
  var TOOL_MAP = {
    english: { port: '8919', mount: true, path: 'english-speak-listen/', name: '英語學院', icon: '🇬🇧' },
    japanese: { port: '8919', mount: true, path: 'japanese/', name: '日語學院', icon: '🇯🇵' },
    korean: { port: '8919', mount: true, path: 'korean/', name: '韓語學院', icon: '🇰🇷' },
    finance: { port: '8919', mount: true, path: 'finance/', name: '財經學院', icon: '🏛️' },
    'addiction-cm': { port: '8919', mount: true, path: 'addiction-cm/', name: '藥癮個管師學院', icon: '💚' },
    'health-care': { port: '8919', mount: true, path: 'health-care/', name: '醫療保健學院', icon: '🩺' },
    coding: { port: '8919', mount: true, path: 'coding/', name: '程式語言學院', icon: '💻' },
    'smart-iot': { port: '8919', mount: true, path: 'smart-iot/', name: '智慧生活與物聯網學院', icon: '🏡' },
    music: { port: '8919', mount: true, path: 'music/', name: '音樂學院', icon: '🎵' },
    cooking: { port: '8919', mount: true, path: 'cooking/', name: '烹飪學院', icon: '🍳' },
    trivia: { port: '8919', mount: true, path: 'trivia/', name: '冷知識學院', icon: '💡' },
    'home-repair': { port: '8919', mount: true, path: 'home-repair/', name: '居家水電修繕學院', icon: '🔧' },
    'real-estate': { port: '8919', mount: true, path: 'real-estate/', name: '房地產學院', icon: '🏘️' },
    fitness: { port: '8919', mount: true, path: 'fitness/', name: '健身學院', icon: '💪' },
    stock: { port: '8919', mount: true, path: 'tw-stock-insight/', name: '台股戰情室', icon: '📈' },
    'us-stock': { port: '8919', mount: true, path: 'us-stock-insight/', name: '美股戰情室', icon: '🗽' },
    poker: { proxyPath: 'poker/', externalUrl: 'https://poker-gto-lab.pages.dev/', name: '德州撲克學院', icon: '♠️' },
    nba: { port: '8919', mount: true, path: 'nba-betting-iq/', name: 'NBA 戰情室', icon: '🏀' },
    epl: { port: '8919', mount: true, path: 'epl-odds-iq/', name: '英超戰情室', icon: '⚽' },
    f1: { port: '8919', mount: true, path: 'f1-odds-iq/', name: 'F1 戰情室', icon: '🏎️' },
    baseball: { port: '8919', mount: true, path: 'baseball/', name: 'MLB 戰情室', icon: '⚾' },
    twbasket: { port: '8919', mount: true, path: 'tw-basketball/', name: '台籃戰情室', icon: '⛹️' },
    cinema: { port: '8919', mount: true, path: 'cinema/', name: '電影學院', icon: '🎬' },
    'ai-agent': { port: '8919', mount: true, path: 'ai-agent/', name: 'AI 工程實戰學院', icon: '🤖' },
    'claude-codex': { port: '8919', mount: true, path: 'claude-codex/', name: 'Claude & Codex 實戰學院', icon: '🎛️' },
    'gemini-dev': { port: '8919', mount: true, path: 'gemini-dev/', name: 'Gemini 實戰學院', icon: '✨' },
    tft: { port: '8919', mount: true, path: 'tft/', name: '聯盟戰棋學院', icon: '🎮' },
    tamagotchi: { port: '8919', mount: true, path: 'tamagotchi/', name: '塔麻可吉博物館', icon: '🥚' },
    'cloud-devops': { port: '8919', mount: true, path: 'cloud-devops/', name: '雲端與系統維運學院', icon: '☁️' },
    xiangqi: { port: '8919', mount: true, path: 'xiangqi/', name: '象棋學院', icon: '🐘' },
    weiqi: { port: '8919', mount: true, path: 'weiqi/', name: '圍棋學院', icon: '⚫' },
    chess: { port: '8919', mount: true, path: 'chess/', name: '西洋棋學院', icon: '♟️' },
    'board-games': { port: '8919', mount: true, path: 'board-games/', name: '經典棋藝學院', icon: '🎲' },
    crypto: { port: '8919', mount: true, path: 'crypto/', name: '區塊鏈學院', icon: '🪙' },
    futures: { port: '8919', mount: true, path: 'futures/', name: '期貨學院', icon: '🛢️' },
    series: { port: '8919', mount: true, path: 'series/', name: '串流與影集學院', icon: '📺' },
    anime: { port: '8919', mount: true, path: 'anime/', name: '動漫與二次元學院', icon: '✧' },
    'pop-music': { port: '8919', mount: true, path: 'pop-music/', name: '流行音樂學院', icon: '♫' },
    'hot-topics': { port: '8919', mount: true, path: 'hot-topics/', name: '發燒話題', icon: '🔥' }
  };
  var ACADEMY_CRESTS = {"english": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"cn-g-english\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#1e3a8a\"/><stop offset=\"100%\" stop-color=\"#1d4ed8\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#cn-g-english)\"/><path d=\"M8 8 L56 56 M56 8 L8 56\" stroke=\"#ffffff\" stroke-width=\"5\" opacity=\".22\"/><path d=\"M32 6 V58 M6 32 H58\" stroke=\"#ef4444\" stroke-width=\"4\" opacity=\".32\"/><rect x=\"11\" y=\"13\" width=\"42\" height=\"31\" rx=\"9\" fill=\"#ffffff\" stroke=\"#bfdbfe\" stroke-width=\"1.5\"/><path d=\"M22 43 L18 52 L30 43 Z\" fill=\"#ffffff\"/><text x=\"32\" y=\"35\" text-anchor=\"middle\" font-family=\"Arial,Helvetica,sans-serif\" font-size=\"19\" font-weight=\"900\" fill=\"#1e3a8a\" letter-spacing=\".5\">EN</text><rect x=\"39\" y=\"10\" width=\"16\" height=\"10\" rx=\"5\" fill=\"#ef4444\"/><circle cx=\"44\" cy=\"15\" r=\"1.4\" fill=\"#fff\"/><circle cx=\"47\" cy=\"15\" r=\"1.4\" fill=\"#fff\"/><circle cx=\"50\" cy=\"15\" r=\"1.4\" fill=\"#fff\"/></svg>", "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%231e3a8a'/%3E%3Cstop offset='100%25' stop-color='%231d4ed8'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Cpath d='M8 8 L56 56 M56 8 L8 56' stroke='%23ffffff' stroke-width='5' opacity='.22'/%3E%3Cpath d='M32 6 V58 M6 32 H58' stroke='%23ef4444' stroke-width='4' opacity='.32'/%3E%3Crect x='11' y='13' width='42' height='31' rx='9' fill='%23ffffff' stroke='%23bfdbfe' stroke-width='1.5'/%3E%3Cpath d='M22 43 L18 52 L30 43 Z' fill='%23ffffff'/%3E%3Ctext x='32' y='35' text-anchor='middle' font-family='Arial,Helvetica,sans-serif' font-size='19' font-weight='900' fill='%231e3a8a' letter-spacing='.5'%3EEN%3C/text%3E%3Crect x='39' y='10' width='16' height='10' rx='5' fill='%23ef4444'/%3E%3Ccircle cx='44' cy='15' r='1.4' fill='%23fff'/%3E%3Ccircle cx='47' cy='15' r='1.4' fill='%23fff'/%3E%3Ccircle cx='50' cy='15' r='1.4' fill='%23fff'/%3E%3C/svg%3E"}, "japanese": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"cn-g-japanese\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#fff1f2\"/><stop offset=\"100%\" stop-color=\"#ffe4e6\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#cn-g-japanese)\" stroke=\"#fda4af\" stroke-width=\"2\"/><circle cx=\"32\" cy=\"31\" r=\"15\" fill=\"#e11d48\" opacity=\".18\"/><path d=\"M11 21 Q32 15 53 21 L51 26 Q32 21 13 26 Z\" fill=\"#dc2626\"/><rect x=\"15\" y=\"29\" width=\"34\" height=\"4.5\" rx=\"2\" fill=\"#dc2626\"/><rect x=\"29.5\" y=\"22\" width=\"5\" height=\"11\" fill=\"#b91c1c\"/><path d=\"M20 24 L18 52 M44 24 L46 52\" stroke=\"#dc2626\" stroke-width=\"5.2\" stroke-linecap=\"round\"/><circle cx=\"49\" cy=\"14\" r=\"4\" fill=\"#fb7185\"/><circle cx=\"49\" cy=\"14\" r=\"1.5\" fill=\"#fef08a\"/></svg>", "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23fff1f2'/%3E%3Cstop offset='100%25' stop-color='%23ffe4e6'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)' stroke='%23fda4af' stroke-width='2'/%3E%3Ccircle cx='32' cy='31' r='15' fill='%23e11d48' opacity='.18'/%3E%3Cpath d='M11 21 Q32 15 53 21 L51 26 Q32 21 13 26 Z' fill='%23dc2626'/%3E%3Crect x='15' y='29' width='34' height='4.5' rx='2' fill='%23dc2626'/%3E%3Crect x='29.5' y='22' width='5' height='11' fill='%23b91c1c'/%3E%3Cpath d='M20 24 L18 52 M44 24 L46 52' stroke='%23dc2626' stroke-width='5.2' stroke-linecap='round'/%3E%3Ccircle cx='49' cy='14' r='4' fill='%23fb7185'/%3E%3Ccircle cx='49' cy='14' r='1.5' fill='%23fef08a'/%3E%3C/svg%3E"}, "korean": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"cn-g-korean\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#1e1b4b\"/><stop offset=\"100%\" stop-color=\"#312e81\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#cn-g-korean)\"/><circle cx=\"32\" cy=\"32\" r=\"19\" fill=\"#ffffff\" opacity=\".12\"/><circle cx=\"32\" cy=\"32\" r=\"16\" fill=\"#2563eb\"/><path d=\"M16 32 A16 16 0 0 1 48 32 A8 8 0 0 1 32 32 A8 8 0 0 0 16 32 Z\" fill=\"#e11d48\"/><circle cx=\"24\" cy=\"32\" r=\"8\" fill=\"#e11d48\"/><circle cx=\"40\" cy=\"32\" r=\"8\" fill=\"#2563eb\"/><rect x=\"11\" y=\"11\" width=\"11\" height=\"3\" rx=\"1.5\" fill=\"#e0e7ff\" transform=\"rotate(-38 16 12)\"/><rect x=\"42\" y=\"49\" width=\"11\" height=\"3\" rx=\"1.5\" fill=\"#e0e7ff\" transform=\"rotate(-38 47 50)\"/></svg>", "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%231e1b4b'/%3E%3Cstop offset='100%25' stop-color='%23312e81'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Ccircle cx='32' cy='32' r='19' fill='%23ffffff' opacity='.12'/%3E%3Ccircle cx='32' cy='32' r='16' fill='%232563eb'/%3E%3Cpath d='M16 32 A16 16 0 0 1 48 32 A8 8 0 0 1 32 32 A8 8 0 0 0 16 32 Z' fill='%23e11d48'/%3E%3Ccircle cx='24' cy='32' r='8' fill='%23e11d48'/%3E%3Ccircle cx='40' cy='32' r='8' fill='%232563eb'/%3E%3Crect x='11' y='11' width='11' height='3' rx='1.5' fill='%23e0e7ff' transform='rotate(-38 16 12)'/%3E%3Crect x='42' y='49' width='11' height='3' rx='1.5' fill='%23e0e7ff' transform='rotate(-38 47 50)'/%3E%3C/svg%3E"}, "finance": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"cn-g-finance\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#065f46\"/><stop offset=\"100%\" stop-color=\"#022c22\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#cn-g-finance)\"/><path d=\"M12 24 L32 11 L52 24 Z\" fill=\"#fbbf24\"/><rect x=\"14\" y=\"24\" width=\"36\" height=\"3.5\" rx=\"1.5\" fill=\"#fde68a\"/><rect x=\"17\" y=\"28\" width=\"4.5\" height=\"19\" rx=\"1.5\" fill=\"#fef3c7\"/><rect x=\"26.5\" y=\"28\" width=\"4.5\" height=\"19\" rx=\"1.5\" fill=\"#fef3c7\"/><rect x=\"36\" y=\"28\" width=\"4.5\" height=\"19\" rx=\"1.5\" fill=\"#fef3c7\"/><rect x=\"45\" y=\"28\" width=\"4.5\" height=\"19\" rx=\"1.5\" fill=\"#fef3c7\"/><rect x=\"12\" y=\"48\" width=\"40\" height=\"5\" rx=\"2\" fill=\"#fbbf24\"/><path d=\"M15 44 L27 35 L35 39 L50 23\" fill=\"none\" stroke=\"#34d399\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M42 23 H50 V31\" fill=\"none\" stroke=\"#34d399\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>", "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23065f46'/%3E%3Cstop offset='100%25' stop-color='%23022c22'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Cpath d='M12 24 L32 11 L52 24 Z' fill='%23fbbf24'/%3E%3Crect x='14' y='24' width='36' height='3.5' rx='1.5' fill='%23fde68a'/%3E%3Crect x='17' y='28' width='4.5' height='19' rx='1.5' fill='%23fef3c7'/%3E%3Crect x='26.5' y='28' width='4.5' height='19' rx='1.5' fill='%23fef3c7'/%3E%3Crect x='36' y='28' width='4.5' height='19' rx='1.5' fill='%23fef3c7'/%3E%3Crect x='45' y='28' width='4.5' height='19' rx='1.5' fill='%23fef3c7'/%3E%3Crect x='12' y='48' width='40' height='5' rx='2' fill='%23fbbf24'/%3E%3Cpath d='M15 44 L27 35 L35 39 L50 23' fill='none' stroke='%2334d399' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M42 23 H50 V31' fill='none' stroke='%2334d399' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"}, "addiction-cm": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"cn-g-addictioncm\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#10b981\"/><stop offset=\"100%\" stop-color=\"#047857\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#cn-g-addictioncm)\"/><path d=\"M32 51 C32 51 12 38 12 24 C12 16.5 18 12 24.5 12 C28.5 12 31 14.5 32 17 C33 14.5 35.5 12 39.5 12 C46 12 52 16.5 52 24 C52 38 32 51 32 51 Z\" fill=\"#ffffff\"/><rect x=\"29\" y=\"21\" width=\"6\" height=\"18\" rx=\"2\" fill=\"#059669\"/><rect x=\"23\" y=\"27\" width=\"18\" height=\"6\" rx=\"2\" fill=\"#059669\"/></svg>", "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%2310b981'/%3E%3Cstop offset='100%25' stop-color='%23047857'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Cpath d='M32 51 C32 51 12 38 12 24 C12 16.5 18 12 24.5 12 C28.5 12 31 14.5 32 17 C33 14.5 35.5 12 39.5 12 C46 12 52 16.5 52 24 C52 38 32 51 32 51 Z' fill='%23ffffff'/%3E%3Crect x='29' y='21' width='6' height='18' rx='2' fill='%23059669'/%3E%3Crect x='23' y='27' width='18' height='6' rx='2' fill='%23059669'/%3E%3C/svg%3E"}, "health-care": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"cn-g-healthcare\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#0d9488\"/><stop offset=\"100%\" stop-color=\"#047857\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#cn-g-healthcare)\"/><circle cx=\"32\" cy=\"28\" r=\"17\" fill=\"#ffffff\"/><rect x=\"28.5\" y=\"17\" width=\"7\" height=\"22\" rx=\"2\" fill=\"#e11d48\"/><rect x=\"21\" y=\"24.5\" width=\"22\" height=\"7\" rx=\"2\" fill=\"#e11d48\"/><path d=\"M11 52 H23 L27 45 L32 57 L36 49 L39 52 H53\" fill=\"none\" stroke=\"#99f6e4\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>", "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%230d9488'/%3E%3Cstop offset='100%25' stop-color='%23047857'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Ccircle cx='32' cy='28' r='17' fill='%23ffffff'/%3E%3Crect x='28.5' y='17' width='7' height='22' rx='2' fill='%23e11d48'/%3E%3Crect x='21' y='24.5' width='22' height='7' rx='2' fill='%23e11d48'/%3E%3Cpath d='M11 52 H23 L27 45 L32 57 L36 49 L39 52 H53' fill='none' stroke='%2399f6e4' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"}, "coding": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"cn-g-coding\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#0f172a\"/><stop offset=\"100%\" stop-color=\"#1e3a8a\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#cn-g-coding)\"/><rect x=\"8\" y=\"11\" width=\"48\" height=\"42\" rx=\"9\" fill=\"#1e293b\" stroke=\"#38bdf8\" stroke-width=\"2\"/><circle cx=\"15\" cy=\"17.5\" r=\"2.2\" fill=\"#fb7185\"/><circle cx=\"22\" cy=\"17.5\" r=\"2.2\" fill=\"#fbbf24\"/><circle cx=\"29\" cy=\"17.5\" r=\"2.2\" fill=\"#34d399\"/><path d=\"M16 29 L26 36 L16 43\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"4.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><line x1=\"31\" y1=\"43\" x2=\"47\" y2=\"43\" stroke=\"#fbbf24\" stroke-width=\"4.2\" stroke-linecap=\"round\"/></svg>", "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%230f172a'/%3E%3Cstop offset='100%25' stop-color='%231e3a8a'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Crect x='8' y='11' width='48' height='42' rx='9' fill='%231e293b' stroke='%2338bdf8' stroke-width='2'/%3E%3Ccircle cx='15' cy='17.5' r='2.2' fill='%23fb7185'/%3E%3Ccircle cx='22' cy='17.5' r='2.2' fill='%23fbbf24'/%3E%3Ccircle cx='29' cy='17.5' r='2.2' fill='%2334d399'/%3E%3Cpath d='M16 29 L26 36 L16 43' fill='none' stroke='%2338bdf8' stroke-width='4.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cline x1='31' y1='43' x2='47' y2='43' stroke='%23fbbf24' stroke-width='4.2' stroke-linecap='round'/%3E%3C/svg%3E"}, "smart-iot": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"cn-g-smartiot\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#0891b2\"/><stop offset=\"100%\" stop-color=\"#0f766e\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#cn-g-smartiot)\"/><path d=\"M12 33 L32 16 L52 33\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"4.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M18 30 V50 H46 V30\" fill=\"#ecfeff\" opacity=\".95\"/><path d=\"M23 36 A13 13 0 0 1 41 36\" fill=\"none\" stroke=\"#0891b2\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><path d=\"M26.5 41 A7.5 7.5 0 0 1 37.5 41\" fill=\"none\" stroke=\"#0891b2\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><circle cx=\"32\" cy=\"45.5\" r=\"3\" fill=\"#f59e0b\"/><circle cx=\"32\" cy=\"11\" r=\"2.5\" fill=\"#fde047\"/></svg>", "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%230891b2'/%3E%3Cstop offset='100%25' stop-color='%230f766e'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Cpath d='M12 33 L32 16 L52 33' fill='none' stroke='%23ffffff' stroke-width='4.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M18 30 V50 H46 V30' fill='%23ecfeff' opacity='.95'/%3E%3Cpath d='M23 36 A13 13 0 0 1 41 36' fill='none' stroke='%230891b2' stroke-width='3.2' stroke-linecap='round'/%3E%3Cpath d='M26.5 41 A7.5 7.5 0 0 1 37.5 41' fill='none' stroke='%230891b2' stroke-width='3.2' stroke-linecap='round'/%3E%3Ccircle cx='32' cy='45.5' r='3' fill='%23f59e0b'/%3E%3Ccircle cx='32' cy='11' r='2.5' fill='%23fde047'/%3E%3C/svg%3E"}, "music": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"cn-g-music\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#6d28d9\"/><stop offset=\"100%\" stop-color=\"#be185d\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#cn-g-music)\"/><path d=\"M25 43 V18 L47 13 V39\" fill=\"none\" stroke=\"#fde68a\" stroke-width=\"4.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M25 25 L47 20\" stroke=\"#fbbf24\" stroke-width=\"4.2\"/><ellipse cx=\"20\" cy=\"45\" rx=\"7.5\" ry=\"5.5\" transform=\"rotate(-18 20 45)\" fill=\"#fef3c7\"/><ellipse cx=\"42\" cy=\"41\" rx=\"7.5\" ry=\"5.5\" transform=\"rotate(-18 42 41)\" fill=\"#fef3c7\"/></svg>", "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%236d28d9'/%3E%3Cstop offset='100%25' stop-color='%23be185d'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Cpath d='M25 43 V18 L47 13 V39' fill='none' stroke='%23fde68a' stroke-width='4.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M25 25 L47 20' stroke='%23fbbf24' stroke-width='4.2'/%3E%3Cellipse cx='20' cy='45' rx='7.5' ry='5.5' transform='rotate(-18 20 45)' fill='%23fef3c7'/%3E%3Cellipse cx='42' cy='41' rx='7.5' ry='5.5' transform='rotate(-18 42 41)' fill='%23fef3c7'/%3E%3C/svg%3E"}, "trivia": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"cn-g-trivia\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#f59e0b\"/><stop offset=\"100%\" stop-color=\"#d97706\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#cn-g-trivia)\"/><path d=\"M32 7 V11 M12 27 H8 M56 27 H52 M17 13 L20 16 M47 13 L44 16\" stroke=\"#fef9c3\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M22 36 C18 32 17 24 22 18.5 C27 13 37 13 42 18.5 C47 24 46 32 42 36 C39.5 38.5 38.5 41 38.5 44 H25.5 C25.5 41 24.5 38.5 22 36 Z\" fill=\"#ffffff\"/><path d=\"M28 33 L32 26 L36 33\" fill=\"none\" stroke=\"#f59e0b\" stroke-width=\"2.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"26\" y=\"46\" width=\"12\" height=\"4\" rx=\"2\" fill=\"#1e293b\"/><rect x=\"28\" y=\"51.5\" width=\"8\" height=\"3.5\" rx=\"1.7\" fill=\"#334155\"/></svg>", "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23f59e0b'/%3E%3Cstop offset='100%25' stop-color='%23d97706'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Cpath d='M32 7 V11 M12 27 H8 M56 27 H52 M17 13 L20 16 M47 13 L44 16' stroke='%23fef9c3' stroke-width='3' stroke-linecap='round'/%3E%3Cpath d='M22 36 C18 32 17 24 22 18.5 C27 13 37 13 42 18.5 C47 24 46 32 42 36 C39.5 38.5 38.5 41 38.5 44 H25.5 C25.5 41 24.5 38.5 22 36 Z' fill='%23ffffff'/%3E%3Cpath d='M28 33 L32 26 L36 33' fill='none' stroke='%23f59e0b' stroke-width='2.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3Crect x='26' y='46' width='12' height='4' rx='2' fill='%231e293b'/%3E%3Crect x='28' y='51.5' width='8' height='3.5' rx='1.7' fill='%23334155'/%3E%3C/svg%3E"}, "fitness": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"cn-g-fitness\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#ea580c\"/><stop offset=\"100%\" stop-color=\"#991b1b\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#cn-g-fitness)\"/><g transform=\"rotate(-28 32 32)\"><rect x=\"16\" y=\"29\" width=\"32\" height=\"6\" rx=\"2.5\" fill=\"#e2e8f0\"/><rect x=\"11\" y=\"18\" width=\"7\" height=\"28\" rx=\"3\" fill=\"#ffffff\"/><rect x=\"6\" y=\"22\" width=\"5\" height=\"20\" rx=\"2.2\" fill=\"#fde047\"/><rect x=\"46\" y=\"18\" width=\"7\" height=\"28\" rx=\"3\" fill=\"#ffffff\"/><rect x=\"53\" y=\"22\" width=\"5\" height=\"20\" rx=\"2.2\" fill=\"#fde047\"/></g></svg>", "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23ea580c'/%3E%3Cstop offset='100%25' stop-color='%23991b1b'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Cg transform='rotate(-28 32 32)'%3E%3Crect x='16' y='29' width='32' height='6' rx='2.5' fill='%23e2e8f0'/%3E%3Crect x='11' y='18' width='7' height='28' rx='3' fill='%23ffffff'/%3E%3Crect x='6' y='22' width='5' height='20' rx='2.2' fill='%23fde047'/%3E%3Crect x='46' y='18' width='7' height='28' rx='3' fill='%23ffffff'/%3E%3Crect x='53' y='22' width='5' height='20' rx='2.2' fill='%23fde047'/%3E%3C/g%3E%3C/svg%3E"}, "poker": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"cn-g-poker\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#065f46\"/><stop offset=\"100%\" stop-color=\"#0f172a\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#cn-g-poker)\"/><circle cx=\"32\" cy=\"32\" r=\"23\" fill=\"none\" stroke=\"#fbbf24\" stroke-width=\"3\" stroke-dasharray=\"6 4\"/><path d=\"M32 13 C23 24 16 29 16 36.5 C16 42 20.5 45.5 25.5 45.5 C28.5 45.5 30.5 44 32 42 C33.5 44 35.5 45.5 38.5 45.5 C43.5 45.5 48 42 48 36.5 C48 29 41 24 32 13 Z\" fill=\"#ffffff\"/><path d=\"M30 41 L26 51 H38 L34 41 Z\" fill=\"#ffffff\"/></svg>", "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23065f46'/%3E%3Cstop offset='100%25' stop-color='%230f172a'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Ccircle cx='32' cy='32' r='23' fill='none' stroke='%23fbbf24' stroke-width='3' stroke-dasharray='6 4'/%3E%3Cpath d='M32 13 C23 24 16 29 16 36.5 C16 42 20.5 45.5 25.5 45.5 C28.5 45.5 30.5 44 32 42 C33.5 44 35.5 45.5 38.5 45.5 C43.5 45.5 48 42 48 36.5 C48 29 41 24 32 13 Z' fill='%23ffffff'/%3E%3Cpath d='M30 41 L26 51 H38 L34 41 Z' fill='%23ffffff'/%3E%3C/svg%3E"}, "stock": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"cn-g-stock\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#0f172a\"/><stop offset=\"100%\" stop-color=\"#1e293b\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#cn-g-stock)\"/><line x1=\"16\" y1=\"24\" x2=\"16\" y2=\"50\" stroke=\"#22c55e\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><rect x=\"12\" y=\"30\" width=\"8\" height=\"14\" rx=\"2\" fill=\"#22c55e\"/><line x1=\"32\" y1=\"18\" x2=\"32\" y2=\"46\" stroke=\"#ef4444\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><rect x=\"28\" y=\"23\" width=\"8\" height=\"16\" rx=\"2\" fill=\"#ef4444\"/><line x1=\"48\" y1=\"11\" x2=\"48\" y2=\"39\" stroke=\"#ef4444\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><rect x=\"44\" y=\"15\" width=\"8\" height=\"18\" rx=\"2\" fill=\"#ef4444\"/><path d=\"M11 47 Q28 42 53 16\" fill=\"none\" stroke=\"#fbbf24\" stroke-width=\"3.2\" stroke-linecap=\"round\"/></svg>", "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%230f172a'/%3E%3Cstop offset='100%25' stop-color='%231e293b'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Cline x1='16' y1='24' x2='16' y2='50' stroke='%2322c55e' stroke-width='2.5' stroke-linecap='round'/%3E%3Crect x='12' y='30' width='8' height='14' rx='2' fill='%2322c55e'/%3E%3Cline x1='32' y1='18' x2='32' y2='46' stroke='%23ef4444' stroke-width='2.5' stroke-linecap='round'/%3E%3Crect x='28' y='23' width='8' height='16' rx='2' fill='%23ef4444'/%3E%3Cline x1='48' y1='11' x2='48' y2='39' stroke='%23ef4444' stroke-width='2.5' stroke-linecap='round'/%3E%3Crect x='44' y='15' width='8' height='18' rx='2' fill='%23ef4444'/%3E%3Cpath d='M11 47 Q28 42 53 16' fill='none' stroke='%23fbbf24' stroke-width='3.2' stroke-linecap='round'/%3E%3C/svg%3E"}, "nba": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><radialGradient id=\"cn-g-nba\" cx=\"35%\" cy=\"30%\" r=\"70%\"><stop offset=\"0%\" stop-color=\"#fb923c\"/><stop offset=\"100%\" stop-color=\"#c2410c\"/></radialGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"#1e293b\"/><circle cx=\"32\" cy=\"32\" r=\"22\" fill=\"url(#cn-g-nba)\" stroke=\"#fed7aa\" stroke-width=\"1.6\"/><path d=\"M10 32 H54 M32 10 V54\" stroke=\"#1e293b\" stroke-width=\"2.8\"/><path d=\"M16 16 Q30 32 16 48 M48 16 Q34 32 48 48\" fill=\"none\" stroke=\"#1e293b\" stroke-width=\"2.8\"/></svg>", "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3CradialGradient id='g' cx='35%25' cy='30%25' r='70%25'%3E%3Cstop offset='0%25' stop-color='%23fb923c'/%3E%3Cstop offset='100%25' stop-color='%23c2410c'/%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='%231e293b'/%3E%3Ccircle cx='32' cy='32' r='22' fill='url(%23g)' stroke='%23fed7aa' stroke-width='1.6'/%3E%3Cpath d='M10 32 H54 M32 10 V54' stroke='%231e293b' stroke-width='2.8'/%3E%3Cpath d='M16 16 Q30 32 16 48 M48 16 Q34 32 48 48' fill='none' stroke='%231e293b' stroke-width='2.8'/%3E%3C/svg%3E"}, "epl": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"cn-g-epl\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#3b0764\"/><stop offset=\"100%\" stop-color=\"#6d28d9\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#cn-g-epl)\"/><circle cx=\"32\" cy=\"34\" r=\"19\" fill=\"#ffffff\"/><polygon points=\"32,25 40,31 37,40 27,40 24,31\" fill=\"#1e1b4b\"/><path d=\"M32 15 V25 M40 31 L49 28 M37 40 L43 48 M27 40 L21 48 M24 31 L15 28\" stroke=\"#1e1b4b\" stroke-width=\"2.5\"/><path d=\"M23 12 L27 7 L32 11 L37 7 L41 12 Z\" fill=\"#fbbf24\"/></svg>", "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%233b0764'/%3E%3Cstop offset='100%25' stop-color='%236d28d9'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Ccircle cx='32' cy='34' r='19' fill='%23ffffff'/%3E%3Cpolygon points='32,25 40,31 37,40 27,40 24,31' fill='%231e1b4b'/%3E%3Cpath d='M32 15 V25 M40 31 L49 28 M37 40 L43 48 M27 40 L21 48 M24 31 L15 28' stroke='%231e1b4b' stroke-width='2.5'/%3E%3Cpath d='M23 12 L27 7 L32 11 L37 7 L41 12 Z' fill='%23fbbf24'/%3E%3C/svg%3E"}, "f1": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"cn-g-f1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#dc2626\"/><stop offset=\"100%\" stop-color=\"#7f1d1d\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#cn-g-f1)\"/><g transform=\"rotate(-24 32 33)\"><rect x=\"11\" y=\"21\" width=\"9\" height=\"5\" rx=\"2\" fill=\"#0f172a\"/><rect x=\"11\" y=\"38\" width=\"9\" height=\"5\" rx=\"2\" fill=\"#0f172a\"/><rect x=\"43\" y=\"22\" width=\"8\" height=\"4.5\" rx=\"1.8\" fill=\"#0f172a\"/><rect x=\"43\" y=\"37.5\" width=\"8\" height=\"4.5\" rx=\"1.8\" fill=\"#0f172a\"/><path d=\"M9 26 H16 L24 27 L42 29 L55 31 L55 33 L42 35 L24 37 L16 38 H9 Z\" fill=\"#ffffff\"/><ellipse cx=\"31\" cy=\"32\" rx=\"6\" ry=\"3.4\" fill=\"#0f172a\"/><circle cx=\"32\" cy=\"32\" r=\"2.2\" fill=\"#fde047\"/><rect x=\"7\" y=\"24\" width=\"3.5\" height=\"16\" rx=\"1\" fill=\"#fde047\"/><rect x=\"52\" y=\"25\" width=\"3\" height=\"14\" rx=\"1\" fill=\"#ffffff\"/></g></svg>", "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23dc2626'/%3E%3Cstop offset='100%25' stop-color='%237f1d1d'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Cg transform='rotate(-24 32 33)'%3E%3Crect x='11' y='21' width='9' height='5' rx='2' fill='%230f172a'/%3E%3Crect x='11' y='38' width='9' height='5' rx='2' fill='%230f172a'/%3E%3Crect x='43' y='22' width='8' height='4.5' rx='1.8' fill='%230f172a'/%3E%3Crect x='43' y='37.5' width='8' height='4.5' rx='1.8' fill='%230f172a'/%3E%3Cpath d='M9 26 H16 L24 27 L42 29 L55 31 L55 33 L42 35 L24 37 L16 38 H9 Z' fill='%23ffffff'/%3E%3Cellipse cx='31' cy='32' rx='6' ry='3.4' fill='%230f172a'/%3E%3Ccircle cx='32' cy='32' r='2.2' fill='%23fde047'/%3E%3Crect x='7' y='24' width='3.5' height='16' rx='1' fill='%23fde047'/%3E%3Crect x='52' y='25' width='3' height='14' rx='1' fill='%23ffffff'/%3E%3C/g%3E%3C/svg%3E"}};
  ACADEMY_CRESTS.twbasket = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cn-g-twb" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e3a8a"/><stop offset="100%" stop-color="#dc2626"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#cn-g-twb)"/><rect x="12" y="13" width="40" height="24" rx="4" fill="#ffffff" opacity=".95"/><rect x="23" y="21" width="18" height="12" fill="none" stroke="#dc2626" stroke-width="2.6"/><line x1="18" y1="36" x2="46" y2="36" stroke="#ea580c" stroke-width="4" stroke-linecap="round"/><path d="M22 36 L25 50 M32 36 V51 M42 36 L39 50 M23 43 H41" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/></svg>',
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%231e3a8a'/%3E%3Cstop offset='100%25' stop-color='%23dc2626'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Crect x='12' y='13' width='40' height='24' rx='4' fill='%23ffffff' opacity='.95'/%3E%3Crect x='23' y='21' width='18' height='12' fill='none' stroke='%23dc2626' stroke-width='2.6'/%3E%3Cline x1='18' y1='36' x2='46' y2='36' stroke='%23ea580c' stroke-width='4' stroke-linecap='round'/%3E%3Cpath d='M22 36 L25 50 M32 36 V51 M42 36 L39 50 M23 43 H41' stroke='%23fde68a' stroke-width='2.2' stroke-linecap='round'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS.series = {
      "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"cn-g-series\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#0284c7\"/><stop offset=\"100%\" stop-color=\"#0c4a6e\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#cn-g-series)\"/><path d=\"M24 11 L32 20 L40 11\" fill=\"none\" stroke=\"#bae6fd\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"10\" y=\"20\" width=\"44\" height=\"29\" rx=\"6\" fill=\"#f0f9ff\"/><rect x=\"14\" y=\"24\" width=\"28\" height=\"21\" rx=\"3\" fill=\"#0f172a\"/><polygon points=\"24,29 24,40 34,34.5\" fill=\"#38bdf8\"/><circle cx=\"48\" cy=\"29\" r=\"2.2\" fill=\"#0284c7\"/><circle cx=\"48\" cy=\"36\" r=\"2.2\" fill=\"#f59e0b\"/><path d=\"M20 53 L44 53\" stroke=\"#bae6fd\" stroke-width=\"2.6\" stroke-linecap=\"round\"/></svg>",
      "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%230284c7'/%3E%3Cstop offset='100%25' stop-color='%230c4a6e'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Cpath d='M24 11 L32 20 L40 11' fill='none' stroke='%23bae6fd' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3Crect x='10' y='20' width='44' height='29' rx='6' fill='%23f0f9ff'/%3E%3Crect x='14' y='24' width='28' height='21' rx='3' fill='%230f172a'/%3E%3Cpolygon points='24,29 24,40 34,34.5' fill='%2338bdf8'/%3E%3Ccircle cx='48' cy='29' r='2.2' fill='%230284c7'/%3E%3Ccircle cx='48' cy='36' r='2.2' fill='%23f59e0b'/%3E%3Cpath d='M20 53 L44 53' stroke='%23bae6fd' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS.anime = {
      "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"cn-g-anime\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#7c3aed\"/><stop offset=\"100%\" stop-color=\"#be185d\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#cn-g-anime)\"/><rect x=\"10\" y=\"12\" width=\"44\" height=\"40\" rx=\"7\" fill=\"#faf5ff\" stroke=\"#e9d5ff\" stroke-width=\"1.6\"/><path d=\"M32 18 L36 28 L46 32 L36 36 L32 46 L28 36 L18 32 L28 28 Z\" fill=\"#7c3aed\"/><circle cx=\"46\" cy=\"20\" r=\"3\" fill=\"#f43f5e\"/><circle cx=\"18\" cy=\"44\" r=\"2.4\" fill=\"#f59e0b\"/></svg>",
      "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%237c3aed'/%3E%3Cstop offset='100%25' stop-color='%23be185d'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Crect x='10' y='12' width='44' height='40' rx='7' fill='%23faf5ff' stroke='%23e9d5ff' stroke-width='1.6'/%3E%3Cpath d='M32 18 L36 28 L46 32 L36 36 L32 46 L28 36 L18 32 L28 28 Z' fill='%237c3aed'/%3E%3Ccircle cx='46' cy='20' r='3' fill='%23f43f5e'/%3E%3Ccircle cx='18' cy='44' r='2.4' fill='%23f59e0b'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS['pop-music'] = {
      "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"cn-g-popmusic\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#db2777\"/><stop offset=\"100%\" stop-color=\"#4338ca\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#cn-g-popmusic)\"/><circle cx=\"32\" cy=\"32\" r=\"21\" fill=\"#0f172a\" stroke=\"#fbcfe8\" stroke-width=\"1.6\"/><circle cx=\"32\" cy=\"32\" r=\"15\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"1.2\" opacity=\".28\"/><circle cx=\"32\" cy=\"32\" r=\"8\" fill=\"#f472b6\"/><circle cx=\"32\" cy=\"32\" r=\"2.8\" fill=\"#ffffff\"/><path d=\"M46 13 V27\" stroke=\"#fde047\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><circle cx=\"43\" cy=\"28\" r=\"3.5\" fill=\"#fde047\"/></svg>",
      "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23db2777'/%3E%3Cstop offset='100%25' stop-color='%234338ca'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Ccircle cx='32' cy='32' r='21' fill='%230f172a' stroke='%23fbcfe8' stroke-width='1.6'/%3E%3Ccircle cx='32' cy='32' r='15' fill='none' stroke='%23ffffff' stroke-width='1.2' opacity='.28'/%3E%3Ccircle cx='32' cy='32' r='8' fill='%23f472b6'/%3E%3Ccircle cx='32' cy='32' r='2.8' fill='%23ffffff'/%3E%3Cpath d='M46 13 V27' stroke='%23fde047' stroke-width='3.2' stroke-linecap='round'/%3E%3Ccircle cx='43' cy='28' r='3.5' fill='%23fde047'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS.futures = {
      "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"cn-g-futures\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#b45309\"/><stop offset=\"100%\" stop-color=\"#78350f\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#cn-g-futures)\"/><ellipse cx=\"26\" cy=\"20\" rx=\"10\" ry=\"4\" fill=\"#334155\" stroke=\"#f59e0b\" stroke-width=\"1.5\"/><path d=\"M16 20 V42 C16 45 36 45 36 42 V20\" fill=\"#1e293b\" stroke=\"#f59e0b\" stroke-width=\"1.5\"/><ellipse cx=\"26\" cy=\"31\" rx=\"10\" ry=\"3.5\" fill=\"none\" stroke=\"#f59e0b\" stroke-width=\"1\"/><ellipse cx=\"26\" cy=\"42\" rx=\"10\" ry=\"4\" fill=\"#334155\" stroke=\"#f59e0b\" stroke-width=\"1.5\"/><path d=\"M26 25 C28 27 28 30 26 32 C24 30 24 27 26 25 Z\" fill=\"#f59e0b\"/><polygon points=\"34,44 48,36 56,40 42,48\" fill=\"#fde68a\" stroke=\"#d97706\" stroke-width=\"1\"/><polygon points=\"34,44 42,48 42,54 34,50\" fill=\"#f59e0b\" stroke=\"#d97706\" stroke-width=\"1\"/><polygon points=\"42,48 56,40 56,46 42,54\" fill=\"#d97706\" stroke=\"#b45309\" stroke-width=\"1\"/></svg>",
      "url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23b45309'/%3E%3Cstop offset='100%25' stop-color='%2378350f'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Cellipse cx='26' cy='20' rx='10' ry='4' fill='%23334155' stroke='%23f59e0b' stroke-width='1.5'/%3E%3Cpath d='M16 20 V42 C16 45 36 45 36 42 V20' fill='%231e293b' stroke='%23f59e0b' stroke-width='1.5'/%3E%3Cellipse cx='26' cy='31' rx='10' ry='3.5' fill='none' stroke='%23f59e0b' stroke-width='1'/%3E%3Cellipse cx='26' cy='42' rx='10' ry='4' fill='%23334155' stroke='%23f59e0b' stroke-width='1.5'/%3E%3Cpath d='M26 25 C28 27 28 30 26 32 C24 30 24 27 26 25 Z' fill='%23f59e0b'/%3E%3Cpolygon points='34,44 48,36 56,40 42,48' fill='%23fde68a' stroke='%23d97706' stroke-width='1'/%3E%3Cpolygon points='34,44 42,48 42,54 34,50' fill='%23f59e0b' stroke='%23d97706' stroke-width='1'/%3E%3Cpolygon points='42,48 56,40 56,46 42,54' fill='%23d97706' stroke='%23b45309' stroke-width='1'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS.cooking = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cn-g-cook" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ea580c"/><stop offset="100%" stop-color="#b91c1c"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#cn-g-cook)"/><path d="M18 30c-5 0-8-4-8-8s4-8 9-7c1-5 6-8 13-8s12 3 13 8c5-1 9 3 9 7s-3 8-8 8z" fill="#fff7ed"/><rect x="19" y="29" width="26" height="12" rx="2" fill="#fff7ed"/><path d="M12 47h40" stroke="#fde68a" stroke-width="5" stroke-linecap="round"/></svg>',
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23ea580c'/%3E%3Cstop offset='100%25' stop-color='%23b91c1c'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Cpath d='M18 30c-5 0-8-4-8-8s4-8 9-7c1-5 6-8 13-8s12 3 13 8c5-1 9 3 9 7s-3 8-8 8z' fill='%23fff7ed'/%3E%3Crect x='19' y='29' width='26' height='12' rx='2' fill='%23fff7ed'/%3E%3Cpath d='M12 47h40' stroke='%23fde68a' stroke-width='5' stroke-linecap='round'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS['home-repair'] = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cn-g-hr" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f766e"/><stop offset="100%" stop-color="#115e59"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#cn-g-hr)"/><path d="M43 14a11 11 0 0 0-10.2 14.8L15.5 46a4.5 4.5 0 0 0 6.4 6.4l17.3-17.3A11 11 0 0 0 53 23l-6.2 6.2-4.8-1.2-1.2-4.8L47 17a11 11 0 0 0-4-3z" fill="#ffffff"/><path d="M21 12 L13 25 H20 L17 35 L27 21 H20 Z" fill="#fde047"/><path d="M48 40 C48 40 42 47.5 42 51.5 A6 6 0 0 0 54 51.5 C54 47.5 48 40 48 40 Z" fill="#38bdf8"/></svg>',
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%230f766e'/%3E%3Cstop offset='100%25' stop-color='%23115e59'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Cpath d='M43 14a11 11 0 0 0-10.2 14.8L15.5 46a4.5 4.5 0 0 0 6.4 6.4l17.3-17.3A11 11 0 0 0 53 23l-6.2 6.2-4.8-1.2-1.2-4.8L47 17a11 11 0 0 0-4-3z' fill='%23ffffff'/%3E%3Cpath d='M21 12 L13 25 H20 L17 35 L27 21 H20 Z' fill='%23fde047'/%3E%3Cpath d='M48 40 C48 40 42 47.5 42 51.5 A6 6 0 0 0 54 51.5 C54 47.5 48 40 48 40 Z' fill='%2338bdf8'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS.baseball = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cn-g-bb" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e3a8a"/><stop offset="100%" stop-color="#991b1b"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#cn-g-bb)"/><circle cx="32" cy="32" r="20" fill="#ffffff"/><path d="M19 18 Q28 32 19 46 M45 18 Q36 32 45 46" fill="none" stroke="#dc2626" stroke-width="2.6" stroke-dasharray="3 2"/></svg>',
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%231e3a8a'/%3E%3Cstop offset='100%25' stop-color='%23991b1b'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Ccircle cx='32' cy='32' r='20' fill='%23ffffff'/%3E%3Cpath d='M19 18 Q28 32 19 46 M45 18 Q36 32 45 46' fill='none' stroke='%23dc2626' stroke-width='2.6' stroke-dasharray='3 2'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS.cinema = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cn-g-cin" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#be123c"/><stop offset="100%" stop-color="#7f1d1d"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#cn-g-cin)"/><rect x="11" y="24" width="42" height="27" rx="4" fill="#1c1917" stroke="#fde68a" stroke-width="1.8"/><path d="M11 16 L53 12 L54 21 L12 25 Z" fill="#fef3c7"/><path d="M18 15 L23 24 M30 14 L35 23 M42 13 L47 22" stroke="#1c1917" stroke-width="3.2"/><polygon points="27,31 27,45 40,38" fill="#fbbf24"/></svg>',
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23be123c'/%3E%3Cstop offset='100%25' stop-color='%237f1d1d'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Crect x='11' y='24' width='42' height='27' rx='4' fill='%231c1917' stroke='%23fde68a' stroke-width='1.8'/%3E%3Cpath d='M11 16 L53 12 L54 21 L12 25 Z' fill='%23fef3c7'/%3E%3Cpath d='M18 15 L23 24 M30 14 L35 23 M42 13 L47 22' stroke='%231c1917' stroke-width='3.2'/%3E%3Cpolygon points='27,31 27,45 40,38' fill='%23fbbf24'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS['ai-agent'] = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cn-g-ai" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#2563eb"/><stop offset="100%" stop-color="#0e7490"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#cn-g-ai)"/><line x1="32" y1="10" x2="32" y2="17" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="9" r="3.5" fill="#bae6fd"/><rect x="13" y="17" width="38" height="31" rx="10" fill="#ffffff"/><circle cx="24.5" cy="31" r="4.2" fill="#2563eb"/><circle cx="39.5" cy="31" r="4.2" fill="#0e7490"/><path d="M23 40.5 Q32 45.5 41 40.5" fill="none" stroke="#1d4ed8" stroke-width="3.2" stroke-linecap="round"/><path d="M18 54 H46" stroke="#bae6fd" stroke-width="3" stroke-linecap="round"/></svg>',
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%232563eb'/%3E%3Cstop offset='100%25' stop-color='%230e7490'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Cline x1='32' y1='10' x2='32' y2='17' stroke='%23ffffff' stroke-width='3.5' stroke-linecap='round'/%3E%3Ccircle cx='32' cy='9' r='3.5' fill='%23bae6fd'/%3E%3Crect x='13' y='17' width='38' height='31' rx='10' fill='%23ffffff'/%3E%3Ccircle cx='24.5' cy='31' r='4.2' fill='%232563eb'/%3E%3Ccircle cx='39.5' cy='31' r='4.2' fill='%230e7490'/%3E%3Cpath d='M23 40.5 Q32 45.5 41 40.5' fill='none' stroke='%231d4ed8' stroke-width='3.2' stroke-linecap='round'/%3E%3Cpath d='M18 54 H46' stroke='%23bae6fd' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS['claude-codex'] = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cn-g-cc" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ea580c"/><stop offset="50%" stop-color="#4338ca"/><stop offset="100%" stop-color="#059669"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#cn-g-cc)"/><rect x="10" y="14" width="20" height="36" rx="6" fill="#ffffff"/><rect x="34" y="14" width="20" height="36" rx="6" fill="#ffffff"/><path d="M16 26 L21 31 L16 36" fill="none" stroke="#ea580c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 26 L45 31 L40 36" fill="none" stroke="#059669" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23ea580c'/%3E%3Cstop offset='50%25' stop-color='%234338ca'/%3E%3Cstop offset='100%25' stop-color='%23059669'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Crect x='10' y='14' width='20' height='36' rx='6' fill='%23ffffff'/%3E%3Crect x='34' y='14' width='20' height='36' rx='6' fill='%23ffffff'/%3E%3Cpath d='M16 26 L21 31 L16 36' fill='none' stroke='%23ea580c' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M40 26 L45 31 L40 36' fill='none' stroke='%23059669' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS['tft'] = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cn-g-tft" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6d3be8"/><stop offset="55%" stop-color="#d6336c"/><stop offset="100%" stop-color="#0e9bb5"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#cn-g-tft)"/><path d="M32 9 L51 20 V44 L32 55 L13 44 V20 Z" fill="none" stroke="#ffffff" stroke-width="4" stroke-linejoin="round"/><path d="M32 22 L35.4 28.8 L42.8 29.8 L37.4 35 L38.7 42.4 L32 38.8 L25.3 42.4 L26.6 35 L21.2 29.8 L28.6 28.8 Z" fill="#ffffff"/></svg>',
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%236d3be8'/%3E%3Cstop offset='55%25' stop-color='%23d6336c'/%3E%3Cstop offset='100%25' stop-color='%230e9bb5'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Cpath d='M32 9 L51 20 V44 L32 55 L13 44 V20 Z' fill='none' stroke='%23ffffff' stroke-width='4' stroke-linejoin='round'/%3E%3Cpath d='M32 22 L35.4 28.8 L42.8 29.8 L37.4 35 L38.7 42.4 L32 38.8 L25.3 42.4 L26.6 35 L21.2 29.8 L28.6 28.8 Z' fill='%23ffffff'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS['gemini-dev'] = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cn-g-gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1a73e8"/><stop offset="52%" stop-color="#4f46e5"/><stop offset="100%" stop-color="#0891b2"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#cn-g-gm)"/><path d="M32 10 C34 24 40 30 54 32 C40 34 34 40 32 54 C30 40 24 34 10 32 C24 30 30 24 32 10 Z" fill="#ffffff"/></svg>',
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%231a73e8'/%3E%3Cstop offset='52%25' stop-color='%234f46e5'/%3E%3Cstop offset='100%25' stop-color='%230891b2'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Cpath d='M32 10 C34 24 40 30 54 32 C40 34 34 40 32 54 C30 40 24 34 10 32 C24 30 30 24 32 10 Z' fill='%23ffffff'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS.tamagotchi = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cn-g-tama" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f472b6"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#cn-g-tama)"/><path d="M32 9C45 9 51 30 51 40C51 51 43 57 32 57C21 57 13 51 13 40C13 30 19 9 32 9Z" fill="#fdf2f8" stroke="#831843" stroke-width="2.5"/><rect x="21" y="25" width="22" height="16" rx="3" fill="#bef264" stroke="#365314" stroke-width="2"/><rect x="29" y="29" width="6" height="6" fill="#365314"/><circle cx="24" cy="48" r="2.6" fill="#db2777"/><circle cx="32" cy="50" r="2.6" fill="#db2777"/><circle cx="40" cy="48" r="2.6" fill="#db2777"/></svg>',
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23f472b6'/%3E%3Cstop offset='100%25' stop-color='%23b45309'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='16' fill='url(%23g)'/%3E%3Cpath d='M32 9C45 9 51 30 51 40C51 51 43 57 32 57C21 57 13 51 13 40C13 30 19 9 32 9Z' fill='%23fdf2f8' stroke='%23831843' stroke-width='2.5'/%3E%3Crect x='21' y='25' width='22' height='16' rx='3' fill='%23bef264' stroke='%23365314' stroke-width='2'/%3E%3Crect x='29' y='29' width='6' height='6' fill='%23365314'/%3E%3Ccircle cx='24' cy='48' r='2.6' fill='%23db2777'/%3E%3Ccircle cx='32' cy='50' r='2.6' fill='%23db2777'/%3E%3Ccircle cx='40' cy='48' r='2.6' fill='%23db2777'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS['real-estate'] = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cn-g-re" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#312e81"/><stop offset="100%" stop-color="#4f46e5"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#cn-g-re)"/><path d="M8 26 L32 8 L56 26 L52 26 L52 54 L12 54 L12 26 Z" fill="#ffffff" opacity=".92"/><path d="M32 8 L8 26 H15 L32 13 L49 26 H56 Z" fill="#d97706"/><rect x="20" y="32" width="10" height="12" rx="2" fill="#312e81"/><rect x="34" y="32" width="10" height="12" rx="2" fill="#312e81"/><circle cx="46" cy="44" r="4" fill="#f59e0b" stroke="#78350f" stroke-width="1.5"/><path d="M46 48 V56 M44 52 H48 M44 55 H48" stroke="#78350f" stroke-width="1.5" stroke-linecap="round"/></svg>',
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23312e81'/%3E%3Cstop offset='100%25' stop-color='%234f46e5'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Cpath d='M8 26 L32 8 L56 26 L52 26 L52 54 L12 54 L12 26 Z' fill='%23ffffff' opacity='.92'/%3E%3Cpath d='M32 8 L8 26 H15 L32 13 L49 26 H56 Z' fill='%23d97706'/%3E%3Crect x='20' y='32' width='10' height='12' rx='2' fill='%23312e81'/%3E%3Crect x='34' y='32' width='10' height='12' rx='2' fill='%23312e81'/%3E%3Ccircle cx='46' cy='44' r='4' fill='%23f59e0b' stroke='%2378350f' stroke-width='1.5'/%3E%3Cpath d='M46 48 V56 M44 52 H48 M44 55 H48' stroke='%2378350f' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS['cloud-devops'] = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cn-g-cld" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0284c7"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#cn-g-cld)"/><path d="M22 42 h20 a8 8 0 0 0 1.5 -15.8 A11 11 0 0 0 24 21 a8 8 0 0 0 -4.5 14 A6 6 0 0 0 22 42 Z" fill="#ffffff"/><circle cx="28" cy="32" r="3.2" fill="#f59e0b"/><circle cx="36" cy="32" r="3.2" fill="#2563eb"/><path d="M20 49 h24" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round"/></svg>',
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%230284c7'/%3E%3Cstop offset='100%25' stop-color='%230f172a'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Cpath d='M22 42 h20 a8 8 0 0 0 1.5 -15.8 A11 11 0 0 0 24 21 a8 8 0 0 0 -4.5 14 A6 6 0 0 0 22 42 Z' fill='%23ffffff'/%3E%3Ccircle cx='28' cy='32' r='3.2' fill='%23f59e0b'/%3E%3Ccircle cx='36' cy='32' r='3.2' fill='%232563eb'/%3E%3Cpath d='M20 49 h24' stroke='%2338bdf8' stroke-width='3.2' stroke-linecap='round'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS.xiangqi = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cn-g-xiangqi" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#b45309"/><stop offset="100%" stop-color="#7c2d12"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#cn-g-xiangqi)"/><circle cx="32" cy="32" r="21" fill="#fef3c7"/><circle cx="32" cy="32" r="16.5" fill="none" stroke="#b91c1c" stroke-width="2.5"/><path d="M32 21v22M24 26h16M24 32h16M25 38h14" stroke="#b91c1c" stroke-width="3" stroke-linecap="round"/></svg>',
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23b45309'/%3E%3Cstop offset='100%25' stop-color='%237c2d12'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Ccircle cx='32' cy='32' r='21' fill='%23fef3c7'/%3E%3Ccircle cx='32' cy='32' r='16.5' fill='none' stroke='%23b91c1c' stroke-width='2.5'/%3E%3Cpath d='M32 21v22M24 26h16M24 32h16M25 38h14' stroke='%23b91c1c' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS.weiqi = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cn-g-weiqi" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1f5c48"/><stop offset="100%" stop-color="#0f2920"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#cn-g-weiqi)"/><rect x="11" y="11" width="42" height="42" rx="6" fill="#dbb060" stroke="#a67c33" stroke-width="1.6"/><path d="M22 15v34M32 15v34M42 15v34M15 22h34M15 32h34M15 42h34" stroke="#3c2a14" stroke-width="1.4" opacity=".68"/><circle cx="24" cy="24" r="8.2" fill="#171b1a"/><circle cx="21.5" cy="21.5" r="2.2" fill="#ffffff" opacity=".28"/><circle cx="40" cy="40" r="8.2" fill="#f7f5ee" stroke="#9aa09a" stroke-width="1"/><circle cx="40" cy="24" r="7.4" fill="#f7f5ee" stroke="#9aa09a" stroke-width="1"/><circle cx="24" cy="40" r="7.4" fill="#171b1a"/></svg>',
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%231f5c48'/%3E%3Cstop offset='100%25' stop-color='%230f2920'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Crect x='11' y='11' width='42' height='42' rx='6' fill='%23dbb060' stroke='%23a67c33' stroke-width='1.6'/%3E%3Cpath d='M22 15v34M32 15v34M42 15v34M15 22h34M15 32h34M15 42h34' stroke='%233c2a14' stroke-width='1.4' opacity='.68'/%3E%3Ccircle cx='24' cy='24' r='8.2' fill='%23171b1a'/%3E%3Ccircle cx='21.5' cy='21.5' r='2.2' fill='%23ffffff' opacity='.28'/%3E%3Ccircle cx='40' cy='40' r='8.2' fill='%23f7f5ee' stroke='%239aa09a' stroke-width='1'/%3E%3Ccircle cx='40' cy='24' r='7.4' fill='%23f7f5ee' stroke='%239aa09a' stroke-width='1'/%3E%3Ccircle cx='24' cy='40' r='7.4' fill='%23171b1a'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS.chess = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cn-g-chess" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7c3aed"/><stop offset="100%" stop-color="#4c1d95"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#cn-g-chess)"/><circle cx="32" cy="19" r="8.5" fill="#ffffff"/><path d="M26 26 C19 34 17 42 17 47 L47 47 C47 42 45 34 38 26 Z" fill="#ffffff"/><rect x="13" y="46" width="38" height="8" rx="3" fill="#ffffff"/></svg>',
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%237c3aed'/%3E%3Cstop offset='100%25' stop-color='%234c1d95'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Ccircle cx='32' cy='19' r='8.5' fill='%23ffffff'/%3E%3Cpath d='M26 26 C19 34 17 42 17 47 L47 47 C47 42 45 34 38 26 Z' fill='%23ffffff'/%3E%3Crect x='13' y='46' width='38' height='8' rx='3' fill='%23ffffff'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS['board-games'] = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cn-g-board-games" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e11d48"/><stop offset="100%" stop-color="#9f1239"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#cn-g-board-games)"/><circle cx="32" cy="32" r="21" fill="none" stroke="#ffe4e6" stroke-width="2.4" opacity=".88"/><path d="M11 32h42M32 11v42" stroke="#ffe4e6" stroke-width="2" opacity=".72"/><circle cx="23" cy="23" r="6" fill="#0f172a" stroke="#ffffff" stroke-width="1.5"/><circle cx="41" cy="23" r="6" fill="#ffffff"/><circle cx="32" cy="41" r="6" fill="#34d399" stroke="#ffffff" stroke-width="1.5"/></svg>',
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23e11d48'/%3E%3Cstop offset='100%25' stop-color='%239f1239'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Ccircle cx='32' cy='32' r='21' fill='none' stroke='%23ffe4e6' stroke-width='2.4' opacity='.88'/%3E%3Cpath d='M11 32h42M32 11v42' stroke='%23ffe4e6' stroke-width='2' opacity='.72'/%3E%3Ccircle cx='23' cy='23' r='6' fill='%230f172a' stroke='%23ffffff' stroke-width='1.5'/%3E%3Ccircle cx='41' cy='23' r='6' fill='%23ffffff'/%3E%3Ccircle cx='32' cy='41' r='6' fill='%2334d399' stroke='%23ffffff' stroke-width='1.5'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS.crypto = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cn-g-crypto" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#cn-g-crypto)"/><circle cx="32" cy="32" r="22" fill="#fffbeb" opacity=".16"/><circle cx="32" cy="32" r="18.5" fill="none" stroke="#fffbeb" stroke-width="2.4"/><rect x="16.5" y="26" width="19" height="12" rx="6" fill="none" stroke="#ffffff" stroke-width="4.2"/><rect x="28.5" y="26" width="19" height="12" rx="6" fill="none" stroke="#fde68a" stroke-width="4.2"/></svg>',
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23f59e0b'/%3E%3Cstop offset='100%25' stop-color='%2392400e'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Ccircle cx='32' cy='32' r='22' fill='%23fffbeb' opacity='.16'/%3E%3Ccircle cx='32' cy='32' r='18.5' fill='none' stroke='%23fffbeb' stroke-width='2.4'/%3E%3Crect x='16.5' y='26' width='19' height='12' rx='6' fill='none' stroke='%23ffffff' stroke-width='4.2'/%3E%3Crect x='28.5' y='26' width='19' height='12' rx='6' fill='none' stroke='%23fde68a' stroke-width='4.2'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS['us-stock'] = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cn-g-uss" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e3a8a"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#cn-g-uss)"/><line x1="16" y1="26" x2="16" y2="50" stroke="#ef4444" stroke-width="2.4" stroke-linecap="round"/><rect x="12.5" y="32" width="7" height="12" rx="1.8" fill="#ef4444"/><line x1="30" y1="19" x2="30" y2="45" stroke="#22c55e" stroke-width="2.4" stroke-linecap="round"/><rect x="26.5" y="24" width="7" height="15" rx="1.8" fill="#22c55e"/><line x1="45" y1="11" x2="45" y2="39" stroke="#22c55e" stroke-width="2.4" stroke-linecap="round"/><rect x="41.5" y="15" width="7" height="17" rx="1.8" fill="#22c55e"/><path d="M11 48 Q28 42 53 16" fill="none" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/><circle cx="51" cy="14" r="3" fill="#fde047"/></svg>',
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%231e3a8a'/%3E%3Cstop offset='100%25' stop-color='%230f172a'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Cline x1='16' y1='26' x2='16' y2='50' stroke='%23ef4444' stroke-width='2.4' stroke-linecap='round'/%3E%3Crect x='12.5' y='32' width='7' height='12' rx='1.8' fill='%23ef4444'/%3E%3Cline x1='30' y1='19' x2='30' y2='45' stroke='%2322c55e' stroke-width='2.4' stroke-linecap='round'/%3E%3Crect x='26.5' y='24' width='7' height='15' rx='1.8' fill='%2322c55e'/%3E%3Cline x1='45' y1='11' x2='45' y2='39' stroke='%2322c55e' stroke-width='2.4' stroke-linecap='round'/%3E%3Crect x='41.5' y='15' width='7' height='17' rx='1.8' fill='%2322c55e'/%3E%3Cpath d='M11 48 Q28 42 53 16' fill='none' stroke='%23fbbf24' stroke-width='3' stroke-linecap='round'/%3E%3Ccircle cx='51' cy='14' r='3' fill='%23fde047'/%3E%3C/svg%3E"
  };
  ACADEMY_CRESTS['hot-topics'] = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cn-g-hottopics" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c86d4b"/><stop offset="100%" stop-color="#8e3d25"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#cn-g-hottopics)"/><rect x="7" y="7" width="50" height="50" rx="10" fill="#231f1b" stroke="#e6ca9a" stroke-opacity=".28" stroke-width="1.2"/><path d="M34 13c1.2 7.5-3.4 12-3.4 12s6.6-1.4 10.6 4.4c3.4 5 4.4 13-1.4 19.4A15.5 15.5 0 0 1 19 47c-4.5-5.6-3-15 4-22 4.6-4.5 9-7.4 11-12Z" fill="#e6ca9a"/><path d="M32 33c2 3.8 5 6 5 10a6 6 0 0 1-12 0c0-3.5 2.7-6.2 7-10Z" fill="#ae4f33"/></svg>',
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23c86d4b'/%3E%3Cstop offset='100%25' stop-color='%238e3d25'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23g)'/%3E%3Crect x='7' y='7' width='50' height='50' rx='10' fill='%23231f1b' stroke='%23e6ca9a' stroke-opacity='.28' stroke-width='1.2'/%3E%3Cpath d='M34 13c1.2 7.5-3.4 12-3.4 12s6.6-1.4 10.6 4.4c3.4 5 4.4 13-1.4 19.4A15.5 15.5 0 0 1 19 47c-4.5-5.6-3-15 4-22 4.6-4.5 9-7.4 11-12Z' fill='%23e6ca9a'/%3E%3Cpath d='M32 33c2 3.8 5 6 5 10a6 6 0 0 1-12 0c0-3.5 2.7-6.2 7-10Z' fill='%23ae4f33'/%3E%3C/svg%3E"
  };
  var VISITS_KEY = 'okayell.campus.visits.v1';
  var STU_KEY = 'okayell.campus.student.v1';
  var STU_COOKIE = 'okayell_campus_stu_v1';
  var FUN_KEY = 'okayell.campus.fun.v1';
  var FUN_COOKIE = 'okayell_campus_fun_v1';
  var NTFY_TOPIC = 'okayell_happy_campus_v4';
  var MQTT_BROKERS = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt'
  ];
  var MQTT_PEER_PREFIX = 'okayell/happy_campus/v5/peers/';
  var MQTT_PEER_WILD = 'okayell/happy_campus/v5/peers/+';
  var MQTT_LIVE_TOPIC = 'okayell/happy_campus/v5/live';
  var MQTT_ONLINE_SNAP_TOPIC = 'okayell/happy_campus/v5/online_snap';
  var MQTT_CTL_TOPIC = 'okayell/happy_campus/v5/ctl';
  var MQTT_INVITE_PREFIX = 'okayell/happy_campus/v5/invite/';
  var INVITE_GAMES = {
    xiangqi: { name: '象棋', icon: '🐘' },
    weiqi: { name: '圍棋', icon: '⚫' },
    chess: { name: '西洋棋', icon: '♟️' },
    'board-games': { name: '經典棋藝', icon: '🎲' },
  };
  var INVITE_COOLDOWN_MS = 30000;
  var INVITE_EXPIRE_SEC = 60;
  var ONLINE_TTL_SEC = 90;
  var AWAY_TTL_SEC = 150;
  var LIVE_CACHE_KEY = 'okayell.campus.live_cache.v1';
  var BC_NAME = 'okayell.campus.presence.v1';
  var TABS_KEY = 'okayell.campus.tabs.v1';
  var NAV_TS_KEY = 'okayell.campus.nav_ts.v1';
  var TAB_LEASE_MS = 28000;
  var MAX_AWAY_SEC = 1800; // 閒置超過 30 分鐘自動下線，停止背景心跳與點名回覆
  var TAB_ID = 't_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  var TEST_UID_RE = /^(u-verify|stu_test|test_|bot_|e2e_|headless_)/i;
  var TEST_NAMES = { '學員': 1, '開心學員': 1, '測試學員': 1, 'TestUser': 1 };
  /* [CAMPUS_TRACKING_CFG_START] */
  var ADS_CFG = {
    metaPixelId: '', // 填入 Meta Pixel ID（10~20 位數字）即啟用；留空則不載入外部腳本
    ga4Id: '',       // 填入 GA4 Measurement ID（G-XXXXXXXXXX）即啟用；留空則不載入外部腳本
  };
  /* [CAMPUS_TRACKING_CFG_END] */
  var UTM_KEY = 'okayell.campus.utm.v1';
  var UTM_TTL_MS = 7 * 86400000;
  var _navUtmDebugOn = false;
  var _navDebugEvents = [];
  var _navPixelBooted = false;
  var _navGa4Booted = false;
  var _navTrackConvFn = null;
  var _navShowRetBarFn = null;
  function getLangDueCount(toolId) {
    try {
      var key = toolId === 'english' ? 'es.state.v1' : (toolId === 'japanese' ? 'ja.state.v1' : (toolId === 'korean' ? 'ko.state.v1' : ''));
      if (!key) return 0;
      var raw = window.localStorage.getItem(key);
      if (!raw) return 0;
      var st = JSON.parse(raw);
      var vocab = (st && st.vocab && typeof st.vocab === 'object') ? st.vocab : {};
      var keys = Object.keys(vocab);
      if (!keys.length) return 0;
      var now = Date.now();
      var tw = new Date(now + 8 * 3600 * 1000);
      var todayStr = tw.getUTCFullYear() + '-' + ('0' + (tw.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + tw.getUTCDate()).slice(-2);
      var due = 0;
      for (var i = 0; i < keys.length; i++) {
        var v = vocab[keys[i]];
        if (!v || v.deleted) continue;
        if (toolId === 'korean') {
          var dStr = String(v.due || '0000-00-00');
          if (dStr <= todayStr) due++;
        } else {
          var dMs = (v.srs && +v.srs.due) || 0;
          if (dMs <= now) due++;
        }
      }
      return due;
    } catch (e) { return 0; }
  }
  function injectLangDuePill(toolId) {
    if (toolId !== 'english' && toolId !== 'japanese' && toolId !== 'korean') return;
    var homeBtn = document.querySelector('[data-campus-home]');
    if (!homeBtn || !homeBtn.parentNode) return;
    var pill = document.getElementById('campusLangDuePill');
    function refresh() {
      var due = getLangDueCount(toolId);
      var onReview = /^#\/review\b/i.test((window.location && window.location.hash) || '');
      if (due <= 0 || onReview) {
        if (pill) pill.hidden = true;
        return;
      }
      if (!pill) {
        pill = document.createElement('a');
        pill.id = 'campusLangDuePill';
        pill.className = 'campus-due-pill';
        pill.href = '#/review';
        if (homeBtn.getAttribute('data-campus-theme') === 'dark') pill.setAttribute('data-campus-theme', 'dark');
        var anchor = document.querySelector('.campus-guest-pill') || homeBtn;
        if (anchor.nextSibling) anchor.parentNode.insertBefore(pill, anchor.nextSibling);
        else anchor.parentNode.appendChild(pill);
      }
      pill.hidden = false;
      pill.title = '你有 ' + due + ' 個到期單字待複習，點擊 60 秒快速複習保連擊';
      pill.textContent = '🔁 待複習 ' + (due > 99 ? '99+' : due);
    }
    refresh();
    window.addEventListener('hashchange', refresh);
    setInterval(function () { if (!document.hidden) refresh(); }, 15000);
  }
  function navCleanUtm(v, maxLen) {
    return String(v || '').trim().toLowerCase().replace(/[^a-z0-9_.:/-]+/g, '').slice(0, maxLen || 48);
  }
  function navParseRefUtm() {
    try {
      var ref = String(document.referrer || '').trim();
      if (!ref) return null;
      var u = new URL(ref);
      var h = String(u.hostname || '').toLowerCase();
      var curH = String((window.location && window.location.hostname) || '').toLowerCase();
      if (!h || h === curH || h === 'localhost' || h === '127.0.0.1' || /(^|\.)(happycampushub\.com|okayell\.github\.io)$/i.test(h)) return null;
      if (/(^|\.)(facebook|fb)\.com$/i.test(h)) return { utm_source: 'facebook', utm_medium: 'social' };
      if (/(^|\.)threads\.(net|com)$/i.test(h)) return { utm_source: 'threads', utm_medium: 'social' };
      if (/(^|\.)instagram\.com$/i.test(h)) return { utm_source: 'instagram', utm_medium: 'social' };
      if (/(^|\.)line\.me$/i.test(h)) return { utm_source: 'line', utm_medium: 'social' };
      if (/(^|\.)(t\.co|x\.com|twitter\.com)$/i.test(h)) return { utm_source: 'x', utm_medium: 'social' };
      if (/(^|\.)(youtube\.com|youtu\.be)$/i.test(h)) return { utm_source: 'youtube', utm_medium: 'video' };
      if (/(^|\.)google\./i.test(h)) return { utm_source: 'google', utm_medium: 'organic' };
      if (/(^|\.)(ptt\.cc|dcard\.tw|mobile01\.com)$/i.test(h)) return { utm_source: navCleanUtm(h.replace(/^www\./, ''), 32), utm_medium: 'community' };
      return { utm_source: navCleanUtm(h.replace(/^www\./, ''), 48), utm_medium: 'referral' };
    } catch (e) { return null; }
  }
  function navReadUtm(storage) {
    try {
      var raw = storage && storage.getItem(UTM_KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || typeof o !== 'object') return null;
      if (o.ts && (Date.now() - o.ts) > UTM_TTL_MS) return null;
      if (!o.utm_source && !o.utm_campaign) return null;
      return {
        utm_source: navCleanUtm(o.utm_source, 48),
        utm_medium: navCleanUtm(o.utm_medium, 48),
        utm_campaign: navCleanUtm(o.utm_campaign, 64),
        utm_content: navCleanUtm(o.utm_content, 64),
        landing: String(o.landing || '').slice(0, 120),
        ts: +o.ts || Date.now()
      };
    } catch (e) { return null; }
  }
  function navSaveUtm(obj) {
    var txt = JSON.stringify(obj);
    try { window.sessionStorage.setItem(UTM_KEY, txt); } catch (e0) { /* ignore */ }
    try { window.localStorage.setItem(UTM_KEY, txt); } catch (e1) { /* ignore */ }
  }
  function navCaptureUtm() {
    var empty = { utm_source: '', utm_medium: '', utm_campaign: '', utm_content: '', landing: '' };
    try {
      var sp = new URLSearchParams((window.location && window.location.search) || '');
      if (sp.get('utm_debug') === '1') {
        _navUtmDebugOn = true;
        try { window.sessionStorage.setItem('okayell.campus.utm_debug', '1'); } catch (e0) { /* ignore */ }
      } else {
        try { if (window.sessionStorage.getItem('okayell.campus.utm_debug') === '1') _navUtmDebugOn = true; } catch (e1) { /* ignore */ }
      }
      var s = navCleanUtm(sp.get('utm_source'), 48);
      var m = navCleanUtm(sp.get('utm_medium'), 48);
      var c = navCleanUtm(sp.get('utm_campaign'), 64);
      var ct = navCleanUtm(sp.get('utm_content'), 64);
      if (s || c) {
        var fresh = {
          utm_source: s || 'tagged',
          utm_medium: m,
          utm_campaign: c,
          utm_content: ct,
          landing: String((window.location && window.location.pathname) || '/').slice(0, 120),
          ts: Date.now()
        };
        navSaveUtm(fresh);
        return fresh;
      }
      var ses = navReadUtm(window.sessionStorage);
      if (ses) return ses;
      var refObj = navParseRefUtm();
      if (refObj && refObj.utm_source) {
        var fromRef = {
          utm_source: refObj.utm_source,
          utm_medium: refObj.utm_medium || 'referral',
          utm_campaign: '',
          utm_content: '',
          landing: String((window.location && window.location.pathname) || '/').slice(0, 120),
          ts: Date.now()
        };
        navSaveUtm(fromRef);
        return fromRef;
      }
      var loc = navReadUtm(window.localStorage);
      if (loc) return loc;
    } catch (e) { /* ignore */ }
    return empty;
  }
  var _navCurrentUtm = navCaptureUtm();
  function navGetUtm() { return _navCurrentUtm || navCaptureUtm(); }
  function navRenderUtmDebug(toolId) {
    if (!_navUtmDebugOn || typeof document === 'undefined' || !document.body) return;
    var el = document.getElementById('campusUtmDebugBadge');
    if (!el) {
      el = document.createElement('div');
      el.id = 'campusUtmDebugBadge';
      el.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:2147483000;max-width:340px;padding:8px 10px;border-radius:10px;background:rgba(15,23,42,.92);color:#f8fafc;font:11.5px/1.45 ui-monospace,SFMono-Regular,Menlo,monospace;box-shadow:0 8px 24px rgba(0,0,0,.35);border:1px solid rgba(56,189,248,.45)';
      document.body.appendChild(el);
    }
    var u = navGetUtm();
    var evTxt = _navDebugEvents.slice(-4).map(function (ev) {
      return ev.name + (ev.surface ? '(' + ev.surface + ')' : '') + ' [' + ev.status + ']';
    }).join(' → ') || '尚無轉換事件（停留 60s + 3 互動觸發 deep_engage）';
    el.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px">' +
        '<b style="color:#38bdf8">🔍 UTM 偵錯 · ' + fbEsc(toolId || '') + '</b>' +
        '<button type="button" id="campusUtmDbgClose" style="background:none;border:none;color:#94a3b8;cursor:pointer;font-size:12px;padding:0 2px">✕</button>' +
      '</div>' +
      '<div>src: <b>' + fbEsc(u.utm_source || '(direct)') + '</b> · med: ' + fbEsc(u.utm_medium || '-') + '</div>' +
      '<div>camp: ' + fbEsc(u.utm_campaign || '-') + ' · cont: ' + fbEsc(u.utm_content || '-') + '</div>' +
      '<div>Meta Pixel: ' + (ADS_CFG.metaPixelId ? '✅ ' + fbEsc(ADS_CFG.metaPixelId) : '⚪ 未設定') + ' · GA4: ' + (ADS_CFG.ga4Id ? '✅ ' + fbEsc(ADS_CFG.ga4Id) : '⚪ 未設定') + '</div>' +
      '<div style="margin-top:3px;color:#a7f3d0">事件：' + fbEsc(evTxt) + '</div>';
    var xBtn = document.getElementById('campusUtmDbgClose');
    if (xBtn) xBtn.onclick = function () {
      _navUtmDebugOn = false;
      try { window.sessionStorage.removeItem('okayell.campus.utm_debug'); } catch (e) { /* ignore */ }
      if (el && el.parentNode) el.parentNode.removeChild(el);
    };
  }
  function navInitAdPixels(canRunRemote) {
    if (!canRunRemote || typeof document === 'undefined') return;
    var pxId = String(ADS_CFG.metaPixelId || '').trim();
    if (/^\d{10,20}$/.test(pxId) && !_navPixelBooted) {
      _navPixelBooted = true;
      try {
        if (!window.fbq) {
          var n = window.fbq = function () {
            n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
          };
          if (!window._fbq) window._fbq = n;
          n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
          var s = document.createElement('script');
          s.async = true;
          s.src = 'https://connect.facebook.net/en_US/fbevents.js';
          document.head.appendChild(s);
        }
        window.fbq('init', pxId);
        window.fbq('track', 'PageView');
      } catch (e) { /* ignore */ }
    }
    var gId = String(ADS_CFG.ga4Id || '').trim();
    if (/^G-[A-Z0-9]{6,14}$/i.test(gId) && !_navGa4Booted) {
      _navGa4Booted = true;
      try {
        window.dataLayer = window.dataLayer || [];
        if (!window.gtag) window.gtag = function () { window.dataLayer.push(arguments); };
        var gs = document.createElement('script');
        gs.async = true;
        gs.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gId);
        document.head.appendChild(gs);
        window.gtag('js', new Date());
        window.gtag('config', gId, { anonymize_ip: true });
      } catch (e) { /* ignore */ }
    }
  }
  function navFirePixels(eventName, meta) {
    var u = navGetUtm();
    var base = {
      academy_id: meta.academyId || '',
      surface: meta.surface || '',
      utm_source: u.utm_source || '',
      utm_medium: u.utm_medium || '',
      utm_campaign: u.utm_campaign || '',
      utm_content: u.utm_content || ''
    };
    try {
      if (typeof window.fbq === 'function' && _navPixelBooted) {
        if (eventName === 'deep_engage') {
          window.fbq('track', 'ViewContent', { content_name: base.academy_id, content_category: 'deep_engage', utm_campaign: base.utm_campaign });
          window.fbq('trackCustom', 'DeepEngage', base);
        } else if (eventName === 'sign_up') {
          window.fbq('track', 'CompleteRegistration', { content_name: base.surface || 'account', status: true, utm_campaign: base.utm_campaign });
        } else if (eventName === 'sponsor_click') {
          window.fbq('track', 'InitiateCheckout', { content_name: 'sponsor_coffee', content_category: base.surface || 'other', utm_campaign: base.utm_campaign });
        } else if (eventName === 'newsletter_sub') {
          window.fbq('track', 'Lead', { content_name: 'weekly_newsletter', utm_campaign: base.utm_campaign });
        }
      }
    } catch (e) { /* ignore */ }
    try {
      if (typeof window.gtag === 'function' && _navGa4Booted) {
        if (eventName === 'deep_engage') window.gtag('event', 'deep_engage', base);
        else if (eventName === 'sign_up') window.gtag('event', 'sign_up', Object.assign({ method: base.surface || 'account' }, base));
        else if (eventName === 'sponsor_click') window.gtag('event', 'begin_checkout', Object.assign({ item_name: 'sponsor_coffee' }, base));
        else if (eventName === 'newsletter_sub') window.gtag('event', 'generate_lead', Object.assign({ lead_type: 'newsletter' }, base));
      }
    } catch (e) { /* ignore */ }
  }
  // 已知爬蟲／連結預覽／監測工具 UA，僅用於使用量統計上報（需與 static/js/cloud_sync.js 的 TELEM_BOT_UA_RE、
  // supabase/admin_analytics_schema.sql 的 v_bot_re 保持一致）。刻意不用泛用的 "bot" 比對，避免誤傷 CUBOT 等手機品牌。
  var TELEM_BOT_UA_RE = /(?:google|bing|msn|duckduck|duckassist|yandex|apple|pinterest|reddit|twitter|linkedin|slack|discord|telegram|gpt|oai-search|claude|perplexity|cc|amazon|ahrefs|semrush|mj12|dot|petal|seznam|dataforseo|imagesift|you|timpi|diff|ads|store|uptime)bot|google-inspectiontool|googleother|mediapartners-google|apis-google|feedfetcher|google-read-aloud|lighthouse|page ?speed|bingpreview|slurp|baiduspider|bytespider|exabot|facebot|facebookexternalhit|meta-externalagent|chatgpt-user|claude-web|anthropic-ai|perplexity-user|cohere-ai|ia_archiver|archive\.org_bot|crawler|spider|scrapy|headlesschrome|phantomjs|playwright|puppeteer|slimerjs|ptst\/|gtmetrix|pingdom|statuscake|site24x7|python-requests|python-urllib|aiohttp|httpx|curl\/|wget\/|node-fetch|axios\/|go-http-client|okhttp|libwww|java\//i;

  /* ------------------------------------------------------------ 🏅 各學院專屬成就與學習時數定義 */
  var ACAD_ACH = {
    acad_en_1: { icon: '🇬🇧', name: '英語開口聽讀', tier: 't1', pts: 8, title: '🇬🇧 英語留學生' },
    acad_en_2: { icon: '🎙️', name: '英語實戰達人', tier: 't2', pts: 20, title: '🎙️ 雙語溝通王' },
    acad_en_3: { icon: '🗣️', name: '英語流利進修生', tier: 't3', pts: 40, title: '🗣️ 英語流利演說家' },
    acad_en_4: { icon: '🎧', name: '道地口語語感王', tier: 't4', pts: 65, title: '🎧 英語道地語感王' },
    acad_en_5: { icon: '📖', name: '英語長篇閱讀博學家', tier: 't5', pts: 120, title: '📖 英語長篇閱讀家' },
    acad_en_6: { icon: '👑', name: '英語母語級傳說院士', tier: 't6', pts: 220, title: '👑 英語首席榮譽院士' },
    acad_jp_1: { icon: '🇯🇵', name: '五十音初心者', tier: 't1', pts: 8, title: '🇯🇵 日語研修生' },
    acad_jp_2: { icon: '⛩️', name: '日語會話達人', tier: 't2', pts: 20, title: '⛩️ 東京自由行達人' },
    acad_jp_3: { icon: '🏯', name: '日檢語感進修生', tier: 't3', pts: 40, title: '🏯 日語商務達人' },
    acad_jp_4: { icon: '🌸', name: '道地日語口語達人', tier: 't4', pts: 65, title: '🌸 日語口語通' },
    acad_jp_5: { icon: '📜', name: '日檢 N1 讀解博學家', tier: 't5', pts: 120, title: '📜 日檢讀解博學家' },
    acad_jp_6: { icon: '👑', name: '日語殿堂傳說宗師', tier: 't6', pts: 220, title: '👑 日語殿堂傳說宗師' },
    acad_kr_1: { icon: '🇰🇷', name: '四十音初心者', tier: 't1', pts: 8, title: '🇰🇷 韓語語學堂新生' },
    acad_kr_2: { icon: '🎎', name: '韓語會話達人', tier: 't2', pts: 20, title: '🎎 首爾自由行達人' },
    acad_kr_3: { icon: '🎤', name: '韓流語感自由行', tier: 't3', pts: 40, title: '🎤 韓語會話特派員' },
    acad_kr_4: { icon: '🌟', name: 'TOPIK 中高級進修生', tier: 't4', pts: 65, title: '🌟 韓語進階特派員' },
    acad_kr_5: { icon: '📚', name: '韓語文化讀解博學家', tier: 't5', pts: 120, title: '📚 韓語讀解博學家' },
    acad_kr_6: { icon: '👑', name: '韓語語學堂傳說院長', tier: 't6', pts: 220, title: '👑 韓語語學堂總院長' },
    acad_fin_1: { icon: '🏛️', name: '財經必修課', tier: 't1', pts: 8, title: '🏛️ 財經研究員' },
    acad_fin_2: { icon: '📊', name: '華爾街特訓生', tier: 't2', pts: 20, title: '📊 華爾街分析師' },
    acad_fin_3: { icon: '🏦', name: '華爾街宏觀策略師', tier: 't3', pts: 40, title: '🏦 宏觀資產配置家' },
    acad_fin_4: { icon: '📈', name: '四分院全修研究員', tier: 't4', pts: 65, title: '📈 四分院資深研究員' },
    acad_fin_5: { icon: '💎', name: '財報估值與週期專家', tier: 't5', pts: 120, title: '💎 價值與週期精算師' },
    acad_fin_6: { icon: '👑', name: '全球總經傳說首席學者', tier: 't6', pts: 220, title: '👑 總體經濟傳說院士' },
    acad_stk_1: { icon: '📈', name: '台股觀測員', tier: 't1', pts: 8, title: '📈 台股觀察家' },
    acad_stk_2: { icon: '🕯️', name: 'K 線選股達人', tier: 't2', pts: 20, title: '🕯️ 台股波段領航員' },
    acad_stk_3: { icon: '📊', name: '台股多因子操盤手', tier: 't3', pts: 40, title: '📊 台股量化投資長' },
    acad_stk_4: { icon: '🔍', name: '產業供應鏈解碼師', tier: 't4', pts: 65, title: '🔍 台股產業解碼師' },
    acad_stk_5: { icon: '🏛️', name: '台股量化回測專家', tier: 't5', pts: 120, title: '🏛️ 台股量化模型專家' },
    acad_stk_6: { icon: '👑', name: '台股傳說首席策略長', tier: 't6', pts: 220, title: '👑 台股傳說首席策略長' },
    acad_uss_1: { icon: '🗽', name: '華爾街敲鐘報到', tier: 't1', pts: 8, title: '🗽 華爾街見習交易員' },
    acad_uss_2: { icon: '🐂', name: '美股七巨頭獵手', tier: 't2', pts: 20, title: '🐂 華爾街量化分析師' },
    acad_uss_3: { icon: '🏛️', name: '華爾街跨海操盤總監', tier: 't3', pts: 40, title: '🏛️ 華爾街首席投資長' },
    acad_uss_4: { icon: '🌐', name: '跨時區 ADR 領航員', tier: 't4', pts: 65, title: '🌐 美股跨海研究總監' },
    acad_uss_5: { icon: '💎', name: '美股五因子模型專家', tier: 't5', pts: 120, title: '💎 美股五因子模型師' },
    acad_uss_6: { icon: '👑', name: '華爾街傳說宏觀巨擘', tier: 't6', pts: 220, title: '👑 華爾街傳說巨擘' },
    acad_cm_1: { icon: '💚', name: '暖心陪伴者', tier: 't1', pts: 8, title: '💚 暖心實習個管師' },
    acad_cm_2: { icon: '🩺', name: '資深個管專家', tier: 't2', pts: 20, title: '🩺 專業藥癮個管師' },
    acad_cm_3: { icon: '🕊️', name: '成癮復原督導專家', tier: 't3', pts: 40, title: '🕊️ 資深臨床個管督導' },
    acad_cm_4: { icon: '📋', name: 'SOAP 紀錄與轉介達人', tier: 't4', pts: 65, title: '📋 臨床評估轉介專家' },
    acad_cm_5: { icon: '💎', name: '全人復原輔導博學家', tier: 't5', pts: 120, title: '💎 成癮防治首席顧問' },
    acad_cm_6: { icon: '👑', name: '藥癮防治傳說總督導', tier: 't6', pts: 220, title: '👑 臨床個管傳說總督導' },
    acad_hc_1: { icon: '🩺', name: '保健室見習生', tier: 't1', pts: 8, title: '🩺 校園保健守護員' },
    acad_hc_2: { icon: '🚑', name: '急救守護達人', tier: 't2', pts: 20, title: '🚑 急救黃金救援王' },
    acad_hc_3: { icon: '🏥', name: '全人健康照護顧問', tier: 't3', pts: 40, title: '🏥 全人健康總顧問' },
    acad_hc_4: { icon: '💊', name: '安全用藥與交互雷達師', tier: 't4', pts: 65, title: '💊 家庭醫藥守護師' },
    acad_hc_5: { icon: '💎', name: '急重症檢傷防線專家', tier: 't5', pts: 120, title: '💎 醫療衛教首席專家' },
    acad_hc_6: { icon: '👑', name: '保健醫學傳說守護院長', tier: 't6', pts: 220, title: '👑 醫療保健傳說院長' },
    acad_mus_1: { icon: '🎵', name: '樂理初體驗', tier: 't1', pts: 8, title: '🎵 樂理練習生' },
    acad_mus_2: { icon: '🎹', name: '絕對音感大師', tier: 't2', pts: 20, title: '🎹 校園鋼琴家' },
    acad_mus_3: { icon: '🎻', name: '皇家樂團交響指揮', tier: 't3', pts: 40, title: '🎻 皇家樂團首席指揮' },
    acad_mus_4: { icon: '🎼', name: '古典名曲與和聲鑑賞家', tier: 't4', pts: 65, title: '🎼 交響和聲鑑賞家' },
    acad_mus_5: { icon: '💎', name: '跨時代音樂史博學者', tier: 't5', pts: 120, title: '💎 皇家音樂院院士' },
    acad_mus_6: { icon: '👑', name: '愛樂殿堂傳說大音樂家', tier: 't6', pts: 220, title: '👑 愛樂殿堂傳說宗師' },
    acad_cook_1: { icon: '🍳', name: '廚房初試啼聲', tier: 't1', pts: 8, title: '🍳 見習小當家' },
    acad_cook_2: { icon: '👨‍🍳', name: '世界料理主廚', tier: 't2', pts: 20, title: '👨‍🍳 特級行政主廚' },
    acad_cook_3: { icon: '🍾', name: '米其林三星行政主廚', tier: 't3', pts: 40, title: '🍾 米其林三星主廚' },
    acad_cook_4: { icon: '🔪', name: '刀工火候科學料理家', tier: 't4', pts: 65, title: '🔪 料理科學主廚' },
    acad_cook_5: { icon: '💎', name: '三十一國風味美食博學家', tier: 't5', pts: 120, title: '💎 環球美食評論宗師' },
    acad_cook_6: { icon: '👑', name: '食神殿堂傳說總料理長', tier: 't6', pts: 220, title: '👑 傳說御膳總料理長' },
    acad_trv_1: { icon: '💡', name: '冷知識好奇寶寶', tier: 't1', pts: 8, title: '💡 冷知識蒐集家' },
    acad_trv_2: { icon: '🎰', name: '冷知識轉蛋王', tier: 't2', pts: 20, title: '🧠 行走百科全書' },
    acad_trv_3: { icon: '🦉', name: '跨領域百科博學者', tier: 't3', pts: 40, title: '🦉 皇家百科博學者' },
    acad_trv_4: { icon: '🔎', name: '流言終結考據達人', tier: 't4', pts: 65, title: '🔎 真相考據偵探' },
    acad_trv_5: { icon: '💎', name: '十八領域萬事通博士', tier: 't5', pts: 120, title: '💎 萬事通博物博士' },
    acad_trv_6: { icon: '👑', name: '全知圖書館傳說大賢者', tier: 't6', pts: 220, title: '👑 全知圖書館大賢者' },
    acad_hr_1: { icon: '🔧', name: '水電修繕學徒', tier: 't1', pts: 8, title: '🔧 居家水電學徒' },
    acad_hr_2: { icon: '⚡', name: '全能修繕達人', tier: 't2', pts: 20, title: '⚡ 居家修繕達人' },
    acad_hr_3: { icon: '🧰', name: '甲種水電與全屋修繕顧問', tier: 't3', pts: 40, title: '🧰 全屋修繕首席技師' },
    acad_hr_4: { icon: '🔌', name: '驗電防漏安全總工程師', tier: 't4', pts: 65, title: '🔌 驗電安全主任技師' },
    acad_hr_5: { icon: '💎', name: '台灣居家修繕百科宗師', tier: 't5', pts: 120, title: '💎 全屋修繕技術總監' },
    acad_hr_6: { icon: '👑', name: '匠人殿堂傳說國寶技師', tier: 't6', pts: 220, title: '👑 傳說國寶級總技師' },
    acad_re_1: { icon: '🏘️', name: '房產看屋入門', tier: 't1', pts: 8, title: '🏘️ 房產看屋學員' },
    acad_re_2: { icon: '📑', name: '產權契約達人', tier: 't2', pts: 20, title: '📑 產權排雷法商' },
    acad_re_3: { icon: '🏛️', name: '購屋稅貸大師', tier: 't3', pts: 40, title: '🏛️ 不動產智囊團' },
    acad_re_4: { icon: '🏠', name: '驗屋避雷與謄本精算師', tier: 't4', pts: 65, title: '🏠 驗屋排雷首席顧問' },
    acad_re_5: { icon: '💎', name: '不動產法規稅務博學家', tier: 't5', pts: 120, title: '💎 不動產法稅首席專家' },
    acad_re_6: { icon: '👑', name: '安居置產傳說總顧問', tier: 't6', pts: 220, title: '👑 不動產傳說總顧問' },
    acad_fit_1: { icon: '💪', name: '鐵館初登場', tier: 't1', pts: 8, title: '💪 健身房新秀' },
    acad_fit_2: { icon: '🏋️', name: '肌力解剖達人', tier: 't2', pts: 20, title: '🏋️ 鋼鐵肌力王' },
    acad_fit_3: { icon: '🏆', name: '運動科學首席教練', tier: 't3', pts: 40, title: '🏆 運動科學總教練' },
    acad_fit_4: { icon: '🔥', name: '1RM 與營養熱量精算師', tier: 't4', pts: 65, title: '🔥 體能週期化教練' },
    acad_fit_5: { icon: '💎', name: '生物力學與肌肥大專家', tier: 't5', pts: 120, title: '💎 運動生物力學博士' },
    acad_fit_6: { icon: '👑', name: '奧林匹亞傳說體能宗師', tier: 't6', pts: 220, title: '👑 傳說級運動科學宗師' },
    acad_py_1: { icon: '🐍', name: 'Python 初探', tier: 't1', pts: 8, title: '🐍 Python 見習工程師' },
    acad_py_2: { icon: '🤖', name: 'Python 自動化大師', tier: 't2', pts: 20, title: '🤖 Python 自動化架構師' },
    acad_py_3: { icon: '🚀', name: '首席測試與全端架構師', tier: 't3', pts: 40, title: '🚀 首席測試架構師' },
    acad_py_4: { icon: '💻', name: '四翼語言跨界工程師', tier: 't4', pts: 65, title: '💻 四語言全端工程師' },
    acad_py_5: { icon: '💎', name: '系統底層與高併發專家', tier: 't5', pts: 120, title: '💎 核心系統首席工程師' },
    acad_py_6: { icon: '👑', name: '圖靈殿堂傳說軟體宗師', tier: 't6', pts: 220, title: '👑 圖靈殿堂傳說架構師' },
    acad_iot_1: { icon: '🏡', name: '智慧家庭初探', tier: 't1', pts: 8, title: '🏡 智慧家庭設計師' },
    acad_iot_2: { icon: '📡', name: 'Matter 物聯網達人', tier: 't2', pts: 20, title: '📡 全屋自動化架構師' },
    acad_iot_3: { icon: '🌐', name: 'Matter 跨生態系宗師', tier: 't3', pts: 40, title: '🌐 智慧家庭首席架構師' },
    acad_iot_4: { icon: '🔧', name: 'Thread 網狀網路調校師', tier: 't4', pts: 65, title: '🔧 物聯網協定調校師' },
    acad_iot_5: { icon: '💎', name: '全屋感測與邊緣運算專家', tier: 't5', pts: 120, title: '💎 智慧建築首席設計師' },
    acad_iot_6: { icon: '👑', name: '萬物互聯傳說總工程師', tier: 't6', pts: 220, title: '👑 萬物互聯傳說宗師' },
    acad_ai_1: { icon: '🤖', name: 'Agent 工程初探', tier: 't1', pts: 8, title: '🤖 Prompt 見習工程師' },
    acad_ai_2: { icon: '🧠', name: 'Context 工程達人', tier: 't2', pts: 20, title: '🧠 Context 工程師' },
    acad_ai_3: { icon: '🐝', name: '自主代理架構宗師', tier: 't3', pts: 40, title: '🐝 多代理系統首席架構師' },
    acad_ai_4: { icon: '🛠️', name: 'MCP 與工具編排實戰家', tier: 't4', pts: 65, title: '🛠️ Agent 工具鏈設計師' },
    acad_ai_5: { icon: '💎', name: '長文本與評估防線專家', tier: 't5', pts: 120, title: '💎 AI 系統評估首席專家' },
    acad_ai_6: { icon: '👑', name: '智慧代理傳說總架構師', tier: 't6', pts: 220, title: '👑 傳說級 AI 總架構師' },
    acad_cc_1: { icon: '🎛️', name: 'CLI 雙雄初體驗', tier: 't1', pts: 8, title: '🎛️ 終端代理見習生' },
    acad_cc_2: { icon: '⌨️', name: 'Herdr 雙 AI 指揮手', tier: 't2', pts: 20, title: '⌨️ 雙 AI 協作工程師' },
    acad_cc_3: { icon: '🐝', name: '跨模型互審獵蟲師', tier: 't3', pts: 40, title: '🐝 跨家族互審架構師' },
    acad_cc_4: { icon: '🧱', name: 'Worktree 平行編排專家', tier: 't4', pts: 65, title: '🧱 多代理編排指揮官' },
    acad_cc_5: { icon: '💎', name: 'Claude×Codex 全棧專家', tier: 't5', pts: 120, title: '💎 終端代理首席工程師' },
    acad_cc_6: { icon: '👑', name: '雙雄軍團傳說總指揮', tier: 't6', pts: 220, title: '👑 雙 AI 軍團傳說統帥' },
    acad_gm_1: { icon: '✨', name: '星海終端初探', tier: 't1', pts: 8, title: '✨ Gemini 開發見習生' },
    acad_gm_2: { icon: '🧪', name: 'google-genai 實戰手', tier: 't2', pts: 20, title: '🧪 Gemini 生態工程師' },
    acad_gm_3: { icon: '🛡️', name: 'BeforeTool 護欄設計師', tier: 't3', pts: 40, title: '🛡️ Gemini CLI 護欄架構師' },
    acad_gm_4: { icon: '☁️', name: 'Vertex 企業上線專家', tier: 't4', pts: 65, title: '☁️ Vertex AI 上線專家' },
    acad_gm_5: { icon: '🌐', name: '三家族聯軍總策劃', tier: 't5', pts: 120, title: '🌐 三家族聯軍首席工程師' },
    acad_gm_6: { icon: '👑', name: '星海生態傳說大架構師', tier: 't6', pts: 220, title: '👑 星海多模態傳說統帥' },
    acad_tft_1: { icon: '🎮', name: '稜鏡巡演初登台', tier: 't1', pts: 8, title: '🎮 戰棋見習棋手' },
    acad_tft_2: { icon: '💰', name: '利息達人', tier: 't2', pts: 20, title: '💰 戰棋運營學徒' },
    acad_tft_3: { icon: '🎲', name: '三星追牌好手', tier: 't3', pts: 40, title: '🎲 三星追牌好手' },
    acad_tft_4: { icon: '⏫', name: '速八節奏大師', tier: 't4', pts: 65, title: '⏫ 速八節奏大師' },
    acad_tft_5: { icon: '💎', name: '稜鏡任務研究家', tier: 't5', pts: 120, title: '💎 稜鏡任務研究家' },
    acad_tft_6: { icon: '👑', name: '傳說級戰棋宗師', tier: 't6', pts: 220, title: '👑 傳說級戰棋宗師' },
    acad_cld_1: { icon: '☁️', name: '雙雲見習報到', tier: 't1', pts: 8, title: '☁️ 雙雲見習工程師' },
    acad_cld_2: { icon: '🔐', name: '零信任網管達人', tier: 't2', pts: 20, title: '🔐 雙雲維運工程師' },
    acad_cld_3: { icon: '🏛️', name: '雙雲首席架構師', tier: 't3', pts: 40, title: '🏛️ AWS/GCP 雲端架構師' },
    acad_cld_4: { icon: '🐳', name: 'Linux 容器與 K8s 艦長', tier: 't4', pts: 65, title: '🐳 雲原生容器艦長' },
    acad_cld_5: { icon: '💎', name: 'SRE 高可用災難復原專家', tier: 't5', pts: 120, title: '💎 首席 SRE 可靠度工程師' },
    acad_cld_6: { icon: '👑', name: '雲端原生傳說總指揮官', tier: 't6', pts: 220, title: '👑 雲端原生傳說總指揮' },
    acad_xq_1: { icon: '🐘', name: '楚河漢界初登場', tier: 't1', pts: 8, title: '🐘 象棋見習棋士' },
    acad_xq_2: { icon: '♟️', name: '當頭炮開局', tier: 't2', pts: 20, title: '♟️ 當頭炮棋友' },
    acad_xq_3: { icon: '🏆', name: '運籌帷幄', tier: 't3', pts: 40, title: '🏆 楚河漢界棋王' },
    acad_xq_4: { icon: '📜', name: '古譜殘局破陣高手', tier: 't4', pts: 65, title: '📜 橘中秘殘局高手' },
    acad_xq_5: { icon: '💎', name: '車馬炮聯攻研究家', tier: 't5', pts: 120, title: '💎 車馬炮聯攻研究家' },
    acad_xq_6: { icon: '👑', name: '楚河漢界傳說棋痴', tier: 't6', pts: 220, title: '👑 楚河漢界傳說棋痴' },
    acad_wq_1: { icon: '⚫', name: '十九路初登場', tier: 't1', pts: 8, title: '⚫ 圍棋見習棋士' },
    acad_wq_2: { icon: '🎋', name: '金角銀邊草肚皮', tier: 't2', pts: 20, title: '🎋 星小目手談棋友' },
    acad_wq_3: { icon: '🏆', name: '兩眼活棋妙手', tier: 't3', pts: 40, title: '🏆 十九路死活快手' },
    acad_wq_4: { icon: '📐', name: '定石與手筋達人', tier: 't4', pts: 65, title: '📐 定石手筋戰術師' },
    acad_wq_5: { icon: '💎', name: '幽玄手談研究家', tier: 't5', pts: 120, title: '💎 十九路手談研究家' },
    acad_wq_6: { icon: '🌌', name: '爛柯十九路傳說棋痴', tier: 't6', pts: 220, title: '🌌 爛柯十九路傳說棋痴' },
    acad_ch_1: { icon: '♟️', name: '六十四格初登場', tier: 't1', pts: 8, title: '♟️ 西洋棋見習棋士' },
    acad_ch_2: { icon: '⚔️', name: '騎士捉雙', tier: 't2', pts: 20, title: '⚔️ 西洋棋戰術手' },
    acad_ch_3: { icon: '👑', name: '逆轉達人', tier: 't3', pts: 40, title: '👑 六十四格逆轉達人' },
    acad_ch_4: { icon: '🏰', name: '開局定式與棄子專家', tier: 't4', pts: 65, title: '🏰 皇家開局戰術師' },
    acad_ch_5: { icon: '💎', name: '六十四格戰術研究家', tier: 't5', pts: 120, title: '💎 六十四格戰術研究家' },
    acad_ch_6: { icon: '🌌', name: '六十四格傳說世界棋王', tier: 't6', pts: 220, title: '🌌 六十四格傳說棋王' },
    acad_bg_1: { icon: '🎲', name: '三棋同堂初登場', tier: 't1', pts: 8, title: '🎲 經典棋藝見習生' },
    acad_bg_2: { icon: '🍉', name: '連珠跳躍與圍捕', tier: 't2', pts: 22, title: '🍉 圓盤星陣棋友' },
    acad_bg_3: { icon: '🌟', name: '四三連跳破陣手', tier: 't3', pts: 42, title: '🌟 搭橋連跳快手' },
    acad_bg_4: { icon: '⚫', name: '三棋戰術通才', tier: 't4', pts: 65, title: '⚫ 五子連珠戰術家' },
    acad_bg_5: { icon: '💎', name: '棋壇三絕研究家', tier: 't5', pts: 120, title: '💎 經典三棋研究家' },
    acad_bg_6: { icon: '👑', name: '國民棋藝傳說棋痴', tier: 't6', pts: 220, title: '👑 經典棋藝傳說大玩家' },
    acad_cry_1: { icon: '🪙', name: '創世區塊', tier: 't1', pts: 8, title: '🪙 鏈上新鮮人' },
    acad_cry_2: { icon: '⛓️', name: '鏈上學徒', tier: 't2', pts: 20, title: '⛓️ 區塊鏈學徒' },
    acad_cry_3: { icon: '🛡️', name: '私鑰守護者', tier: 't3', pts: 40, title: '🛡️ 私鑰守護者' },
    acad_cry_4: { icon: '🔐', name: '共識機制與錢包資安師', tier: 't4', pts: 65, title: '🔐 鏈上資安審計師' },
    acad_cry_5: { icon: '💎', name: '密碼學與分散帳本專家', tier: 't5', pts: 120, title: '💎 分散式帳本首席學者' },
    acad_cry_6: { icon: '👑', name: '中本聰殿堂傳說架構師', tier: 't6', pts: 220, title: '👑 鏈上生態傳說宗師' },
    acad_fut_1: { icon: '🛢️', name: '合約入門', tier: 't1', pts: 8, title: '🛢️ 原物料學徒' },
    acad_fut_2: { icon: '🛡️', name: '期現避險', tier: 't2', pts: 25, title: '🛡️ 避險策略家' },
    acad_fut_3: { icon: '🏆', name: '期貨大師', tier: 't3', pts: 45, title: '🏆 期貨風控大師' },
    acad_fut_4: { icon: '⚖️', name: '保證金風控與轉倉達人', tier: 't4', pts: 65, title: '⚖️ 跨期價差精算師' },
    acad_fut_5: { icon: '💎', name: '全球大宗商品宏觀專家', tier: 't5', pts: 120, title: '💎 原物料宏觀風控長' },
    acad_fut_6: { icon: '👑', name: '芝加哥殿堂傳說風控總監', tier: 't6', pts: 220, title: '👑 全球期貨傳說風控長' },
    acad_ser_1: { icon: '📺', name: '追劇新手報到', tier: 't1', pts: 8, title: '📺 追劇見習生' },
    acad_ser_2: { icon: '🍿', name: '分季導讀達人', tier: 't2', pts: 20, title: '🍿 無雷選片達人' },
    acad_ser_3: { icon: '🏆', name: '完食護照收藏家', tier: 't3', pts: 40, title: '🏆 追劇護照收藏家' },
    acad_ser_4: { icon: '🎬', name: '三幕劇與敘事結構達人', tier: 't4', pts: 65, title: '🎬 影集敘事解構師' },
    acad_ser_5: { icon: '💎', name: '七大平台跨年代選片專家', tier: 't5', pts: 120, title: '💎 國際影集策展總監' },
    acad_ser_6: { icon: '👑', name: '艾美獎殿堂傳說劇評宗師', tier: 't6', pts: 220, title: '👑 串流影史傳說總評審' },
    acad_ani_1: { icon: '✧', name: '二次元初心者報到', tier: 't1', pts: 8, title: '✧ 追番見習生' },
    acad_ani_2: { icon: '🗓️', name: '當季新番追番達人', tier: 't2', pts: 20, title: '🗓️ 新番情報探員' },
    acad_ani_3: { icon: '🎨', name: '作畫神回鑑賞家', tier: 't3', pts: 40, title: '🎨 作畫分鏡鑑賞家' },
    acad_ani_4: { icon: '🎙️', name: '動畫社與聲優活字典', tier: 't4', pts: 65, title: '🎙️ 二次元文化研究員' },
    acad_ani_5: { icon: '💎', name: '跨世代動漫編年史專家', tier: 't5', pts: 120, title: '💎 動漫殿堂首席策展師' },
    acad_ani_6: { icon: '👑', name: '二次元殿堂傳說大監督', tier: 't6', pts: 220, title: '👑 二次元傳說名譽監督' },
    acad_pop_1: { icon: '♫', name: '流行樂迷入場報到', tier: 't1', pts: 8, title: '♫ 流行音樂見習生' },
    acad_pop_2: { icon: '💿', name: '傳奇專輯導聆達人', tier: 't2', pts: 20, title: '💿 黑膠選輯達人' },
    acad_pop_3: { icon: '🎹', name: '流行和弦與律動玩家', tier: 't3', pts: 40, title: '🎹 編曲節奏實驗師' },
    acad_pop_4: { icon: '🏟️', name: '場館視野與音樂祭老鳥', tier: 't4', pts: 65, title: '🏟️ 巡演參戰指揮官' },
    acad_pop_5: { icon: '💎', name: '跨語系流行樂史專家', tier: 't5', pts: 120, title: '💎 國際流行樂評總監' },
    acad_pop_6: { icon: '👑', name: '葛萊美殿堂傳說製作人', tier: 't6', pts: 220, title: '👑 流行音樂傳說製作人' },
    acad_pkr_1: { icon: '♠️', name: '賽局理論入門', tier: 't1', pts: 8, title: '♠️ 賽局策略研修生' },
    acad_pkr_2: { icon: '👑', name: 'GTO 決策大師', tier: 't2', pts: 20, title: '👑 GTO 決策大師' },
    acad_pkr_3: { icon: '🃏', name: 'GTO 混合策略傳奇', tier: 't3', pts: 40, title: '🃏 高額桌 GTO 傳奇' },
    acad_pkr_4: { icon: '🧮', name: '底池權益與範圍精算師', tier: 't4', pts: 65, title: '🧮 賽局均衡精算師' },
    acad_pkr_5: { icon: '💎', name: '納許均衡不剝削博學家', tier: 't5', pts: 120, title: '💎 納許賽局理論博士' },
    acad_pkr_6: { icon: '🌌', name: '賽局聖殿傳說策略宗師', tier: 't6', pts: 220, title: '🌌 賽局理論傳說大宗師' },
    acad_nba_1: { icon: '🏀', name: 'NBA 數據球探', tier: 't1', pts: 8, title: '🏀 NBA 數據球探' },
    acad_nba_2: { icon: '🔥', name: '籃球數據分析師', tier: 't2', pts: 20, title: '🔥 籃壇數據精算師' },
    acad_nba_3: { icon: '🏀', name: 'NBA 冠軍球隊數據總管', tier: 't3', pts: 40, title: '🏀 冠軍球隊數據總管' },
    acad_nba_4: { icon: '📊', name: '百回合攻防效率解碼師', tier: 't4', pts: 65, title: '📊 NBA 進階數據主任' },
    acad_nba_5: { icon: '💎', name: '北美職籃量化模型專家', tier: 't5', pts: 120, title: '💎 職籃量化科學專家' },
    acad_nba_6: { icon: '👑', name: '籃球名人堂傳說總經理', tier: 't6', pts: 220, title: '👑 籃壇名人堂傳說總管' },
    acad_twb_1: { icon: '⛹️', name: '台籃球探報到', tier: 't1', pts: 8, title: '⛹️ 台籃觀察員' },
    acad_twb_2: { icon: '🏀', name: '台籃數據分析師', tier: 't2', pts: 20, title: '🏀 台籃數據精算師' },
    acad_twb_3: { icon: '🏆', name: '台灣職籃戰術總管', tier: 't3', pts: 40, title: '🏆 台灣職籃冠軍總管' },
    acad_twb_4: { icon: '📋', name: '雙聯盟洋將本土配置師', tier: 't4', pts: 65, title: '📋 台籃雙聯盟首席球探' },
    acad_twb_5: { icon: '💎', name: '台灣籃壇走勢回測專家', tier: 't5', pts: 120, title: '💎 台籃數據模型總監' },
    acad_twb_6: { icon: '👑', name: '台灣職籃傳說總決策長', tier: 't6', pts: 220, title: '👑 台籃傳說首席總管' },
    acad_epl_1: { icon: '⚽', name: '英超戰術觀察員', tier: 't1', pts: 8, title: '⚽ 英超觀察員' },
    acad_epl_2: { icon: '🦁', name: '英超戰術分析師', tier: 't2', pts: 20, title: '🦁 英超戰術大師' },
    acad_epl_3: { icon: '⚽', name: '英超豪門戰術總教練', tier: 't3', pts: 40, title: '⚽ 英超戰術分析總監' },
    acad_epl_4: { icon: '🛡️', name: '預期進球與逼搶結構師', tier: 't4', pts: 65, title: '🛡️ 英倫足球數據主任' },
    acad_epl_5: { icon: '💎', name: '英格蘭頂級聯賽精算家', tier: 't5', pts: 120, title: '💎 歐洲足壇量化專家' },
    acad_epl_6: { icon: '👑', name: '溫布利殿堂傳說戰術宗師', tier: 't6', pts: 220, title: '👑 英超傳說榮譽領隊' },
    acad_f1_1: { icon: '🏎️', name: 'F1 維修區工程師', tier: 't1', pts: 8, title: '🏎️ 賽道策略師' },
    acad_f1_2: { icon: '🏁', name: '桿位策略總監', tier: 't2', pts: 20, title: '🏁 桿位策略總監' },
    acad_f1_3: { icon: '🏎️', name: 'F1 圍場首席策略長', tier: 't3', pts: 40, title: '🏎️ 圍場首席賽事策略長' },
    acad_f1_4: { icon: '⏱️', name: '排位圈速與空氣力學師', tier: 't4', pts: 65, title: '⏱️ 賽道遙測首席工程師' },
    acad_f1_5: { icon: '💎', name: '大獎賽全賽季模擬專家', tier: 't5', pts: 120, title: '💎 世界冠軍車隊策略長' },
    acad_f1_6: { icon: '👑', name: '銀石殿堂傳說車隊領隊', tier: 't6', pts: 220, title: '👑 圍場傳說榮譽總領隊' },
    acad_tama_1: { icon: '🥚', name: '塔麻可吉博物館初訪', tier: 't1', pts: 8, title: '🥚 電子雞見習飼育員' },
    acad_tama_2: { icon: '🐣', name: '電子雞育成達人', tier: 't2', pts: 20, title: '🐣 電子雞育成達人' },
    acad_tama_3: { icon: '👑', name: '塔麻可吉名譽館長', tier: 't3', pts: 40, title: '👑 塔麻可吉名譽館長' },
    acad_tama_4: { icon: '🕰️', name: '掌上像素年代考古家', tier: 't4', pts: 65, title: '🕰️ 平成電子寵考古家' },
    acad_tama_5: { icon: '💎', name: '全世代機型圖鑑博學者', tier: 't5', pts: 120, title: '💎 掌機文化首席研究員' },
    acad_tama_6: { icon: '🌌', name: '像素次元傳說創世館長', tier: 't6', pts: 220, title: '🌌 塔麻可吉傳說總館長' },
    acad_cin_1: { icon: '🎬', name: '影癡首映入場', tier: 't1', pts: 8, title: '🎬 校園影評新秀' },
    acad_cin_2: { icon: '🍿', name: '跨年代選片達人', tier: 't2', pts: 20, title: '🍿 世界影展策展人' },
    acad_cin_3: { icon: '🏆', name: '金棕櫚影史宗師', tier: 't3', pts: 40, title: '🏆 金棕櫚首席影評人' },
    acad_cin_4: { icon: '🎞️', name: '蒙太奇與鏡頭美學家', tier: 't4', pts: 65, title: '🎞️ 電影美學研究員' },
    acad_cin_5: { icon: '💎', name: '跨世紀世界影史博學者', tier: 't5', pts: 120, title: '💎 世界影展終身評審' },
    acad_cin_6: { icon: '👑', name: '坎城殿堂傳說電影大師', tier: 't6', pts: 220, title: '👑 影史殿堂傳說大宗師' },
    acad_cin_watchlist5: { icon: '📋', name: '私人片單策展師（5 部）', tier: 't2', pts: 18, title: '📋 週末片單策展師' },
    acad_cin_watched10: { icon: '🎟️', name: '十部閱片影迷護照（10 部）', tier: 't3', pts: 30, title: '🎟️ 黃金貴賓廳常客' },
    acad_cin_critic: { icon: '🖋️', name: '金馬影評專欄作家', tier: 't3', pts: 30, title: '🖋️ 金馬特約影評人' },
    acad_cin_quiz: { icon: '🎥', name: '場面調度美學優等生', tier: 't3', pts: 35, title: '🎥 鏡頭語言解碼師' },
    acad_cin_world6: { icon: '🌍', name: '六大影壇環球評審', tier: 't4', pts: 55, title: '🌍 世界六大影壇評審長' },
    acad_cin_watched30: { icon: '📽️', name: '三十片級傳奇影癡（30 部）', tier: 't5', pts: 90, title: '📽️ 傳奇膠卷收藏家' },
    acad_trv_sub: { icon: '📮', name: '冷知識專欄作家', tier: 't3', pts: 35, title: '📮 冷知識專欄作家' },
    acad_deep20: { icon: '🎓', name: '單科精修筆記王', tier: 't4', pts: 55, title: '🎓 首席模範生' },
    acad_acts50: { icon: '📚', name: '百煉成鋼大學霸', tier: 't5', pts: 100, title: '📚 百煉成鋼大學霸' },
    acad_acts100: { icon: '🔥', name: '千錘百鍊實作王（100 次）', tier: 't5', pts: 130, title: '🔥 千錘百鍊實作王' },
    acad_acts250: { icon: '⚡', name: '學海無涯實作宗師（250 次）', tier: 't6', pts: 210, title: '⚡ 學海無涯實作宗師' },
    acad_acts500: { icon: '🌟', name: '萬卷實作神話學霸（500 次）', tier: 't7', pts: 360, title: '🌟 萬卷實作神話大學霸' },
    time_3m: { icon: '🌱', name: '初來乍到（3 分鐘）', tier: 't1', pts: 8, title: '🌱 初心學員' },
    time_5m: { icon: '⏱️', name: '專注五分鐘（5 分鐘）', tier: 't1', pts: 10, title: '⏱️ 五分鐘專注達人' },
    time_10m: { icon: '⏳', name: '專注一刻（10 分鐘）', tier: 't2', pts: 15, title: '⏳ 專注學習者' },
    time_30m: { icon: '🕯️', name: '半小時學霸（30 分鐘）', tier: 't3', pts: 30, title: '🕯️ 半小時學霸' },
    time_60m: { icon: '🔥', name: '一小時苦讀（60 分鐘）', tier: 't4', pts: 55, title: '🔥 黃金苦讀生' },
    time_120m: { icon: '📚', name: '兩小時沉浸（2 小時）', tier: 't4', pts: 75, title: '📚 兩小時沉浸學者' },
    time_180m: { icon: '🏛️', name: '學園常駐生（3 小時）', tier: 't5', pts: 110, title: '🏛️ 學園榮譽院士' },
    time_360m: { icon: '🌟', name: '六小時博學者（6 小時）', tier: 't6', pts: 200, title: '🌟 終身榮譽講座教授' },
    time_600m: { icon: '🌌', name: '十小時神話大學士（10 小時）', tier: 't7', pts: 320, title: '🌌 開心學園十小時傳奇大學士' },
    time_acad10m: { icon: '🔬', name: '單科深造（同院 10 分鐘）', tier: 't2', pts: 18, title: '🔬 專科研究員' },
    time_acad30m: { icon: '🪑', name: '把學院板凳坐穿（同院 30 分鐘）', tier: 't4', pts: 50, title: '🪑 院長室特聘助教' },
    streak_3d: { icon: '📅', name: '三日連學', tier: 't3', pts: 35, title: '📅 持之以恆獎' },
    streak_7d: { icon: '🏅', name: '七日全勤榮譽生', tier: 't5', pts: 100, title: '🏅 七日全勤模範生' },
    streak_14d: { icon: '🔥', name: '雙週連學毅力王', tier: 't5', pts: 130, title: '🔥 雙週不輟學習家' },
    streak_30d: { icon: '👑', name: '三十日終身學習傳奇', tier: 't6', pts: 220, title: '👑 月度全勤榮譽學長' },
    fountain_wish: { icon: '⛲', name: '許願池初心者', tier: 't1', pts: 8, title: '⛲ 許願池守護者' },
    wacky_wish3: { icon: '💌', name: '學園許願池榮譽委員', tier: 't3', pts: 30, title: '💌 校園建言榮譽委員' },
    night_owl: { icon: '🦉', name: '深夜暗光鳥', tier: 't3', pts: 25, title: '🦉 深夜暗光鳥' },
    wacky_midnight_movie: { icon: '🌙', name: '午夜場包場影癡', tier: 't3', pts: 25, title: '🌙 午夜場包場VIP' },
    wacky_night_snack: { icon: '🍜', name: '深夜食堂越看越餓', tier: 't2', pts: 18, title: '🍜 宵夜意志力大師' },
    early_bird: { icon: '🌅', name: '晨光早鳥王', tier: 't3', pts: 25, title: '🌅 晨光早鳥王' },
    wacky_lunch: { icon: '🍱', name: '便當配K線', tier: 't1', pts: 10, title: '🍱 午休也在捲' },
    sec_tea_time: { icon: '☕', name: '三點一刻下午茶', tier: 't1', pts: 10, title: '☕ 午後偷閒讀書人' },
    sec_weekend_vibe: { icon: '🛋️', name: '週末不放假偷偷捲', tier: 't2', pts: 18, title: '🛋️ 週末自習室學霸' },
    sec_lucky_min: { icon: '🍀', name: '對稱時刻的幸運星', tier: 't2', pts: 20, title: '🍀 雙數時刻幸運星' },
    sec_one_acad_1h: { icon: '🧘', name: '閉關一小時破壁宗師', tier: 't6', pts: 220, title: '🧘 破壁閉關大宗師' },
    ht_omni_6: { icon: '📰', name: '七域全覽特派員', tier: 't4', pts: 50, title: '📰 七域全覽特派員' },
    ht_source_hunter: { icon: '🔍', name: '多方查證考據派', tier: 't4', pts: 65, title: '🔍 多方脈絡查證家' },
    sec_ht_breaking: { icon: '⚡', name: '頭版出刊搶先讀', tier: 't5', pts: 120, title: '⚡ 油墨未乾搶先讀' },
    ht_ampm_7: { icon: '🌗', name: '晨昏雙報守望者（7 日雙報）', tier: 't5', pts: 125, title: '🌗 晨昏雙報總主筆' },
    ht_editions_30: { icon: '📡', name: '時代脈搏總編輯（30 期早晚報）', tier: 't6', pts: 230, title: '👑 時代脈搏總編輯' },
    ht_chronicle_100: { icon: '🌌', name: '百期編年史觀測官（100 期 · 500 則）', tier: 't7', pts: 400, title: '🌌 天下大勢編年史官' },
    sup_ht_zeitgeist: { icon: '⚜️', name: '萬象洞見至高守望者（200 期 · 1,200 則 · 20 小時）', tier: 't8', pts: 700, title: '⚜️ 洞悉萬象至高守望者' },
  };
  var TOOL_ACH_MAP = {
    english: ['acad_en_1', 'acad_en_2', 'acad_en_3', 'acad_en_4', 'acad_en_5', 'acad_en_6'],
    japanese: ['acad_jp_1', 'acad_jp_2', 'acad_jp_3', 'acad_jp_4', 'acad_jp_5', 'acad_jp_6'],
    korean: ['acad_kr_1', 'acad_kr_2', 'acad_kr_3', 'acad_kr_4', 'acad_kr_5', 'acad_kr_6'],
    finance: ['acad_fin_1', 'acad_fin_2', 'acad_fin_3', 'acad_fin_4', 'acad_fin_5', 'acad_fin_6'],
    stock: ['acad_stk_1', 'acad_stk_2', 'acad_stk_3', 'acad_stk_4', 'acad_stk_5', 'acad_stk_6'],
    'us-stock': ['acad_uss_1', 'acad_uss_2', 'acad_uss_3', 'acad_uss_4', 'acad_uss_5', 'acad_uss_6'],
    'addiction-cm': ['acad_cm_1', 'acad_cm_2', 'acad_cm_3', 'acad_cm_4', 'acad_cm_5', 'acad_cm_6'],
    'health-care': ['acad_hc_1', 'acad_hc_2', 'acad_hc_3', 'acad_hc_4', 'acad_hc_5', 'acad_hc_6'],
    music: ['acad_mus_1', 'acad_mus_2', 'acad_mus_3', 'acad_mus_4', 'acad_mus_5', 'acad_mus_6'],
    cooking: ['acad_cook_1', 'acad_cook_2', 'acad_cook_3', 'acad_cook_4', 'acad_cook_5', 'acad_cook_6'],
    trivia: ['acad_trv_1', 'acad_trv_2', 'acad_trv_3', 'acad_trv_4', 'acad_trv_5', 'acad_trv_6'],
    'home-repair': ['acad_hr_1', 'acad_hr_2', 'acad_hr_3', 'acad_hr_4', 'acad_hr_5', 'acad_hr_6'],
    'real-estate': ['acad_re_1', 'acad_re_2', 'acad_re_3', 'acad_re_4', 'acad_re_5', 'acad_re_6'],
    fitness: ['acad_fit_1', 'acad_fit_2', 'acad_fit_3', 'acad_fit_4', 'acad_fit_5', 'acad_fit_6'],
    coding: ['acad_py_1', 'acad_py_2', 'acad_py_3', 'acad_py_4', 'acad_py_5', 'acad_py_6'],
    'smart-iot': ['acad_iot_1', 'acad_iot_2', 'acad_iot_3', 'acad_iot_4', 'acad_iot_5', 'acad_iot_6'],
    'ai-agent': ['acad_ai_1', 'acad_ai_2', 'acad_ai_3', 'acad_ai_4', 'acad_ai_5', 'acad_ai_6'],
    'claude-codex': ['acad_cc_1', 'acad_cc_2', 'acad_cc_3', 'acad_cc_4', 'acad_cc_5', 'acad_cc_6'],
    'gemini-dev': ['acad_gm_1', 'acad_gm_2', 'acad_gm_3', 'acad_gm_4', 'acad_gm_5', 'acad_gm_6'],
    tft: ['acad_tft_1', 'acad_tft_2', 'acad_tft_3', 'acad_tft_4', 'acad_tft_5', 'acad_tft_6'],
    'cloud-devops': ['acad_cld_1', 'acad_cld_2', 'acad_cld_3', 'acad_cld_4', 'acad_cld_5', 'acad_cld_6'],
    xiangqi: ['acad_xq_1', 'acad_xq_2', 'acad_xq_3', 'acad_xq_4', 'acad_xq_5', 'acad_xq_6'],
    weiqi: ['acad_wq_1', 'acad_wq_2', 'acad_wq_3', 'acad_wq_4', 'acad_wq_5', 'acad_wq_6'],
    chess: ['acad_ch_1', 'acad_ch_2', 'acad_ch_3', 'acad_ch_4', 'acad_ch_5', 'acad_ch_6'],
    'board-games': ['acad_bg_1', 'acad_bg_2', 'acad_bg_3', 'acad_bg_4', 'acad_bg_5', 'acad_bg_6'],
    crypto: ['acad_cry_1', 'acad_cry_2', 'acad_cry_3', 'acad_cry_4', 'acad_cry_5', 'acad_cry_6'],
    futures: ['acad_fut_1', 'acad_fut_2', 'acad_fut_3', 'acad_fut_4', 'acad_fut_5', 'acad_fut_6'],
    series: ['acad_ser_1', 'acad_ser_2', 'acad_ser_3', 'acad_ser_4', 'acad_ser_5', 'acad_ser_6'],
    anime: ['acad_ani_1', 'acad_ani_2', 'acad_ani_3', 'acad_ani_4', 'acad_ani_5', 'acad_ani_6'],
    'pop-music': ['acad_pop_1', 'acad_pop_2', 'acad_pop_3', 'acad_pop_4', 'acad_pop_5', 'acad_pop_6'],
    poker: ['acad_pkr_1', 'acad_pkr_2', 'acad_pkr_3', 'acad_pkr_4', 'acad_pkr_5', 'acad_pkr_6'],
    nba: ['acad_nba_1', 'acad_nba_2', 'acad_nba_3', 'acad_nba_4', 'acad_nba_5', 'acad_nba_6'],
    twbasket: ['acad_twb_1', 'acad_twb_2', 'acad_twb_3', 'acad_twb_4', 'acad_twb_5', 'acad_twb_6'],
    epl: ['acad_epl_1', 'acad_epl_2', 'acad_epl_3', 'acad_epl_4', 'acad_epl_5', 'acad_epl_6'],
    f1: ['acad_f1_1', 'acad_f1_2', 'acad_f1_3', 'acad_f1_4', 'acad_f1_5', 'acad_f1_6'],
    tamagotchi: ['acad_tama_1', 'acad_tama_2', 'acad_tama_3', 'acad_tama_4', 'acad_tama_5', 'acad_tama_6'],
    cinema: ['acad_cin_1', 'acad_cin_2', 'acad_cin_3', 'acad_cin_4', 'acad_cin_5', 'acad_cin_6'],
  };

  function setCookieBoth(name, val) {
    if (window.location && window.location.protocol === 'file:') return;
    try {
      document.cookie = name + '=' + val + '; path=/; max-age=31536000; SameSite=Lax';
      var hParts = String(window.location.hostname || '').split('.');
      if (hParts.length >= 4 && /^[ab][0-9a-f]{20,}$/i.test(hParts[0])) {
        document.cookie = name + '=' + val + '; domain=.' + hParts.slice(1).join('.') + '; path=/; max-age=31536000; SameSite=Lax';
      }
    } catch (e) { /* ignore */ }
  }

  function readCookieJson(name) {
    if (window.location && window.location.protocol === 'file:') return null;
    try {
      var parts = (document.cookie || '').split(';');
      for (var i = 0; i < parts.length; i++) {
        var kv = parts[i].trim();
        if (kv.indexOf(name + '=') === 0) {
          var obj = JSON.parse(decodeURIComponent(kv.slice(name.length + 1)));
          return obj && typeof obj === 'object' ? obj : null;
        }
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  function readStuCookie() { return readCookieJson(STU_COOKIE); }
  function writeStuCookie(obj) {
    try { setCookieBoth(STU_COOKIE, encodeURIComponent(JSON.stringify(obj))); } catch (e) { /* ignore */ }
  }

  function todayStr() {
    var d = new Date();
    return '' + (d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate());
  }

  function isPlainObj(v) { return !!(v && typeof v === 'object' && !Array.isArray(v)); }

  var ALL_FB_KEYS = [
    'okayell.campus.feedback.v1', 'okayell.campus.fbqueue.v1',
    'es.feedback.v1', 'ja.feedback.v1', 'ko.feedback.v1', 'fin.feedback.v1',
    'acm.feedback.v1', 'hc.feedback.v1', 'trv.feedback.v1', 'gto.feedback.v1',
    'nba.feedback.v1', 'epl.feedback.v1', 'f1.feedback.v1', 'twb.feedback.v1',
    'twstock.feedback.v1', 'us.feedback.v1'
  ];

  function scanSavedFeedbackCount() {
    var total = 0;
    for (var i = 0; i < ALL_FB_KEYS.length; i++) {
      try {
        var raw = window.localStorage.getItem(ALL_FB_KEYS[i]);
        if (!raw) continue;
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) total += parsed.length;
        else if (parsed && typeof parsed === 'object' && Array.isArray(parsed.items)) total += parsed.items.length;
      } catch (e) { /* ignore */ }
    }
    return total;
  }

  function mergeDailyRecord(a, b, tDay) {
    var da = isPlainObj(a) && (a.date === tDay || a.day === tDay) ? a : null;
    var db = isPlainObj(b) && (b.date === tDay || b.day === tDay) ? b : null;
    if (!da && !db) {
      return {
        date: tDay, day: tDay, checkin: 0, visit: 0, acts: 0, visitedIds: {},
        study: 0, studySec: 0, sport: 0, eco: 0,
        claimed: {}, bonusClaimed: false, fullClaimed: false, allClearClaimed: false
      };
    }
    var srcA = da || {}, srcB = db || {};
    var claimed = Object.assign({}, isPlainObj(srcA.claimed) ? srcA.claimed : {}, isPlainObj(srcB.claimed) ? srcB.claimed : {});
    var visitedIds = Object.assign({}, isPlainObj(srcA.visitedIds) ? srcA.visitedIds : {}, isPlainObj(srcB.visitedIds) ? srcB.visitedIds : {});
    var studyVal = Math.max(+srcA.study || 0, +srcA.studySec || 0, +srcB.study || 0, +srcB.studySec || 0);
    var bonus = !!(srcA.bonusClaimed || srcA.fullClaimed || srcB.bonusClaimed || srcB.fullClaimed);
    var allClear = !!(srcA.allClearClaimed || srcB.allClearClaimed);
    return Object.assign({}, srcA, srcB, {
      date: tDay,
      day: tDay,
      checkin: Math.max(+srcA.checkin || 0, +srcB.checkin || 0),
      visit: Math.max(+srcA.visit || 0, +srcB.visit || 0, Object.keys(visitedIds).length),
      acts: Math.max(+srcA.acts || 0, +srcB.acts || 0),
      visitedIds: visitedIds,
      study: studyVal,
      studySec: studyVal,
      sport: Math.max(+srcA.sport || 0, +srcB.sport || 0),
      eco: Math.max(+srcA.eco || 0, +srcB.eco || 0),
      claimed: claimed,
      bonusClaimed: bonus,
      fullClaimed: bonus,
      allClearClaimed: allClear,
    });
  }

  function loadFunState() {
    var ls = {}, ck = readCookieJson(FUN_COOKIE) || {};
    try { ls = JSON.parse(window.localStorage.getItem(FUN_KEY) || '{}') || {}; } catch (e) { ls = {}; }
    var badges = Object.assign({}, isPlainObj(ls.ach) ? ls.ach : {}, isPlainObj(ls.badges) ? ls.badges : {});
    if (Array.isArray(ck.ach)) {
      ck.ach.forEach(function (id) { if (id && !badges[id]) badges[id] = Date.now(); });
    }
    var academyActs = Object.assign({}, isPlainObj(ck.aact) ? ck.aact : {});
    if (isPlainObj(ls.academyActs)) {
      Object.keys(ls.academyActs).forEach(function (k) {
        academyActs[k] = Math.max(+academyActs[k] || 0, +ls.academyActs[k] || 0);
      });
    }
    var academySec = Object.assign({}, isPlainObj(ck.asec) ? ck.asec : {});
    if (isPlainObj(ls.academySec)) {
      Object.keys(ls.academySec).forEach(function (k) {
        academySec[k] = Math.max(+academySec[k] || 0, +ls.academySec[k] || 0);
      });
    }
    var days = Object.assign({}, isPlainObj(ls.studyDays) ? ls.studyDays : {});
    if (Array.isArray(ck.days)) {
      ck.days.forEach(function (d) { if (d) days[d] = 1; });
    }
    var tDay = todayStr();
    days[tDay] = 1;
    var daily = mergeDailyRecord(ck.dl, ls.daily, tDay);
    return {
      raw: ls,
      badges: badges,
      academyActs: academyActs,
      academySec: academySec,
      days: days,
      studySec: Math.max(+ls.studySec || 0, +ck.sec || 0),
      dailyPts: Math.max(+ls.dailyPts || 0, +ck.dpts || 0),
      dailyFullDays: Math.max(+ls.dailyFullDays || 0, +ck.dfull || 0),
      dailyAllClearDays: +ls.dailyAllClearDays || 0,
      feedbackCount: Math.max(+ls.feedbackCount || 0, +ck.fbc || 0, scanSavedFeedbackCount()),
      fountainCoins: +ls.fountainCoins || 0,
      triviaSubmitted: !!(ls.triviaSubmitted || badges.acad_trv_sub),
      daily: daily,
    };
  }

  function saveFunState(st) {
    var tDay = todayStr();
    try {
      var latest = {};
      try { latest = JSON.parse(window.localStorage.getItem(FUN_KEY) || '{}') || {}; } catch (e0) { latest = {}; }
      var mergedAch = Object.assign({}, isPlainObj(latest.ach) ? latest.ach : {}, st.badges || {});
      var mergedActs = Object.assign({}, isPlainObj(latest.academyActs) ? latest.academyActs : {});
      Object.keys(st.academyActs || {}).forEach(function (k) {
        mergedActs[k] = Math.max(+mergedActs[k] || 0, +st.academyActs[k] || 0);
      });
      var mergedSec = Object.assign({}, isPlainObj(latest.academySec) ? latest.academySec : {});
      Object.keys(st.academySec || {}).forEach(function (k) {
        mergedSec[k] = Math.max(+mergedSec[k] || 0, +st.academySec[k] || 0);
      });
      var mergedDays = Object.assign({}, isPlainObj(latest.studyDays) ? latest.studyDays : {}, st.days || {});
      var mergedDaily = mergeDailyRecord(latest.daily, st.daily, tDay);
      st.badges = mergedAch;
      st.academyActs = mergedActs;
      st.academySec = mergedSec;
      st.days = mergedDays;
      st.daily = mergedDaily;
      st.studySec = Math.max(+latest.studySec || 0, +st.studySec || 0);
      st.dailyPts = Math.max(+latest.dailyPts || 0, +st.dailyPts || 0);
      st.dailyFullDays = Math.max(+latest.dailyFullDays || 0, +st.dailyFullDays || 0);
      st.dailyAllClearDays = Math.max(+latest.dailyAllClearDays || 0, +st.dailyAllClearDays || 0);
      st.feedbackCount = Math.max(+latest.feedbackCount || 0, +st.feedbackCount || 0);

      var merged = Object.assign({}, st.raw || {}, latest, {
        ach: mergedAch,
        academyActs: mergedActs,
        academySec: mergedSec,
        studyDays: mergedDays,
        studySec: st.studySec,
        dailyPts: st.dailyPts,
        dailyFullDays: st.dailyFullDays,
        dailyAllClearDays: st.dailyAllClearDays,
        feedbackCount: st.feedbackCount,
        triviaSubmitted: !!(latest.triviaSubmitted || st.triviaSubmitted),
        daily: mergedDaily,
      });
      window.localStorage.setItem(FUN_KEY, JSON.stringify(merged));
    } catch (e) { /* ignore */ }
    try {
      var prevCk = readCookieJson(FUN_COOKIE) || {};
      var dayKeys = Object.keys(st.days || {}).sort().slice(-30);
      var min = Object.assign({}, prevCk, {
        ach: Object.keys(st.badges || {}),
        sec: +st.studySec || 0,
        asec: st.academySec || {},
        aact: st.academyActs || {},
        days: dayKeys,
        dpts: +st.dailyPts || 0,
        dfull: +st.dailyFullDays || 0,
        fbc: +st.feedbackCount || 0,
        dl: st.daily || null,
      });
      var enc = encodeURIComponent(JSON.stringify(min));
      if (enc.length > 3500) {
        delete min.pkmn;
        delete min.cars;
        enc = encodeURIComponent(JSON.stringify(min));
      }
      if (enc.length > 3700) {
        min.ach = (min.ach || []).slice(-80);
        delete min.asec;
        delete min.aact;
        enc = encodeURIComponent(JSON.stringify(min));
      }
      if (enc.length <= 3900) {
        setCookieBoth(FUN_COOKIE, enc);
      }
    } catch (e) { /* ignore */ }
  }

  var NAV_TIER_LABELS = {
    t1: 'Lv.1 入門', t2: 'Lv.2 銅牌', t3: 'Lv.3 銀牌', t4: 'Lv.4 金牌',
    t5: 'Lv.5 鑽石', t6: 'Lv.6 傳說', t7: 'Lv.7 神話', t8: 'Lv.8 至高無上'
  };

  function showAchToast(a) {
    if (!a || !document.body) return;
    var el = document.getElementById('campusAchToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'campusAchToast';
      document.body.appendChild(el);
    }
    el.className = 'campus-ach-toast' + (a.tier ? ' tier-' + a.tier : '');
    var tierLabel = a.tier && NAV_TIER_LABELS[a.tier] ? '【' + NAV_TIER_LABELS[a.tier] + '】' : '';
    el.innerHTML = '<span class="cat-ic">' + fbEsc(a.icon) + '</span>' +
      '<div class="cat-body"><b>🏅 解鎖學園成就' + fbEsc(tierLabel) + '：' + fbEsc(a.name) + '（+' + a.pts + ' 點）</b>' +
      (a.title ? '<span>👑 獲得榮譽稱號「' + fbEsc(a.title) + '」— 可回校園學生證穿戴！</span>' : '') + '</div>';
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('show'); }, 4500);
  }

  function unlockInAcademy(st, achId) {
    var a = ACAD_ACH[achId];
    if (!a || st.badges[achId]) return false;
    st.badges[achId] = Date.now();
    saveFunState(st);
    showAchToast(a);
    return true;
  }

  var NAV_DAILY_SPECS = [
    { id: 'checkin', goal: 1, pts: 5, icon: '📅', name: '每日校園簽到' },
    { id: 'visit', goal: 1, pts: 5, icon: '📚', name: '每日初探學院' },
    { id: 'eco', goal: 1, pts: 5, icon: '🌿', name: '每日校園散步互動' },
    { id: 'sport', goal: 1, pts: 5, icon: '🎣', name: '每日池畔垂釣紓壓' },
    { id: 'study', goal: 300, pts: 10, icon: '⏱️', name: '每日專注學習 5 分鐘' },
    { id: 'acts10', goal: 10, pts: 10, icon: '✍️', name: '每日課堂練習 10 次' },
    { id: 'visit3', goal: 3, pts: 12, icon: '🧭', name: '每日跨領域三院巡禮' },
    { id: 'study15', goal: 900, pts: 13, icon: '📖', name: '每日沉浸進修 15 分鐘' },
    { id: 'acts30', goal: 30, pts: 20, icon: '🧠', name: '每日實戰特訓 30 次' },
    { id: 'study30', goal: 1800, pts: 22, icon: '🔥', name: '每日黃金半小時學霸' },
    { id: 'visit5', goal: 5, pts: 23, icon: '🌐', name: '每日博學五院通才' },
    { id: 'study45', goal: 2700, pts: 30, icon: '👑', name: '每日大師苦讀 45 分鐘' }
  ];

  function evaluateDailyInAcademy(st) {
    if (!st) return;
    var tDay = todayStr();
    st.daily = mergeDailyRecord(null, st.daily, tDay);
    var d = st.daily;
    d.claimed = isPlainObj(d.claimed) ? d.claimed : {};
    d.visitedIds = isPlainObj(d.visitedIds) ? d.visitedIds : {};
    var sSec = Math.max(+d.study || 0, +d.studySec || 0);
    d.study = sSec;
    d.studySec = sSec;
    var vCnt = Math.max(+d.visit || 0, Object.keys(d.visitedIds).length);
    d.visit = vCnt;
    var aCnt = Math.max(+d.acts || 0, 0);

    var changed = false;
    var toastItem = null;
    NAV_DAILY_SPECS.forEach(function (sp) {
      var val = 0;
      if (sp.id === 'study' || sp.id === 'study15' || sp.id === 'study30' || sp.id === 'study45') val = sSec;
      else if (sp.id === 'visit' || sp.id === 'visit3' || sp.id === 'visit5') val = vCnt;
      else if (sp.id === 'acts10' || sp.id === 'acts30') val = aCnt;
      else val = +d[sp.id] || 0;
      if (val >= sp.goal && !d.claimed[sp.id]) {
        d.claimed[sp.id] = Date.now();
        st.dailyPts = (+st.dailyPts || 0) + sp.pts;
        changed = true;
        if (sp.id !== 'visit') {
          toastItem = { icon: sp.icon, name: '每日任務達成：' + sp.name, pts: sp.pts, title: '' };
        }
      }
    });
    var doneCnt = NAV_DAILY_SPECS.filter(function (sp) { return !!d.claimed[sp.id]; }).length;
    if (doneCnt >= 5 && !d.bonusClaimed) {
      d.bonusClaimed = true;
      d.fullClaimed = true;
      st.dailyPts = (+st.dailyPts || 0) + 10;
      st.dailyFullDays = (+st.dailyFullDays || 0) + 1;
      changed = true;
      toastItem = { icon: '🎁', name: '今日達成 5 項每日任務達標獎！', pts: 10, title: '' };
    }
    if (doneCnt >= NAV_DAILY_SPECS.length && !d.allClearClaimed) {
      d.allClearClaimed = true;
      st.dailyPts = (+st.dailyPts || 0) + 20;
      st.dailyAllClearDays = (+st.dailyAllClearDays || 0) + 1;
      changed = true;
      toastItem = { icon: '🏆', name: '今日 12 項每日任務全制霸大賞！', pts: 20, title: '' };
    }
    if (changed) {
      saveFunState(st);
      if (toastItem) showAchToast(toastItem);
    }
  }

  function inferCinRegion(id, entry) {
    if (entry && entry.region) return String(entry.region);
    var s = String(id || '');
    if (s.indexOf('west-') === 0) return 'western';
    if (s.indexOf('tw-') === 0) return 'taiwan';
    if (s.indexOf('jp-') === 0) return 'japan';
    if (s.indexOf('kr-') === 0) return 'korea';
    if (s.indexOf('in-') === 0) return 'india';
    if (s.indexOf('th-') === 0) return 'thailand';
    return '';
  }

  function checkCinemaSpecificProgress(st) {
    try {
      var wl = JSON.parse(window.localStorage.getItem('cin.watchlist.v1') || '{}') || {};
      var wd = JSON.parse(window.localStorage.getItem('cin.watched.v1') || '{}') || {};
      var qz = JSON.parse(window.localStorage.getItem('cin.guide.quiz.v1') || '{}') || {};
      var wlKeys = Object.keys(wl);
      var wdKeys = Object.keys(wd);
      if (wlKeys.length >= 5) unlockInAcademy(st, 'acad_cin_watchlist5');
      if (wdKeys.length >= 10) unlockInAcademy(st, 'acad_cin_watched10');
      if (wdKeys.length >= 30) unlockInAcademy(st, 'acad_cin_watched30');
      var hasNote = wdKeys.some(function (k) {
        return wd[k] && String(wd[k].note || '').trim().length >= 2;
      });
      if (hasNote) unlockInAcademy(st, 'acad_cin_critic');
      if (qz['0'] && qz['1'] && qz['2']) unlockInAcademy(st, 'acad_cin_quiz');
      var regs = {};
      wlKeys.forEach(function (k) { var r = inferCinRegion(k, wl[k]); if (r) regs[r] = 1; });
      wdKeys.forEach(function (k) { var r = inferCinRegion(k, wd[k]); if (r) regs[r] = 1; });
      if (regs.western && regs.taiwan && regs.japan && regs.korea && regs.india && regs.thailand) {
        unlockInAcademy(st, 'acad_cin_world6');
      }
    } catch (e) { /* ignore */ }
  }

  function checkHotTopicsSpecificProgress(st) {
    try {
      var raw = window.localStorage.getItem('ht.progress.v1');
      if (!raw) return;
      var p = JSON.parse(raw);
      if (!isPlainObj(p)) return;
      var htSec = Math.max(0, +(st && st.academySec && st.academySec['hot-topics'] || 0));
      var topicKeys = isPlainObj(p.topicKeys) ? p.topicKeys : {};
      var topicsCount = Math.max(+p.topicsCount || 0, Object.keys(topicKeys).length);
      var watchCnt = isPlainObj(p.watchIds) ? Object.keys(p.watchIds).length : 0;
      var clickedUrls = isPlainObj(p.clickedUrls) ? p.clickedUrls : {};
      var sourcesClicked = Math.max(+p.sourcesClicked || 0, Object.keys(clickedUrls).length);
      var activeDaysCnt = isPlainObj(p.activeDays) ? Object.keys(p.activeDays).length : 0;

      var edDoneMap = {};
      if (isPlainObj(p.editionsDone)) {
        Object.keys(p.editionsDone).forEach(function (k) {
          if (p.editionsDone[k]) edDoneMap[k] = 1;
        });
      }
      if (isPlainObj(p.edTopicCounts)) {
        Object.keys(p.edTopicCounts).forEach(function (k) {
          if ((+p.edTopicCounts[k] || 0) >= 5) edDoneMap[k] = 1;
        });
      }
      var edDoneCnt = Object.keys(edDoneMap).length;

      var htCats = ['tech', 'gaming', 'taiwan', 'finance', 'entertainment', 'sports', 'life'];
      var omniEdDone = !!p.omni7EdDone;
      if (!omniEdDone && isPlainObj(p.edCats)) {
        Object.keys(p.edCats).forEach(function (ed) {
          var cm = p.edCats[ed];
          if (isPlainObj(cm) && htCats.every(function (c) { return (+cm[c] || 0) >= 2; })) {
            omniEdDone = true;
          }
        });
      }

      var breakingDone = !!p.breakingTop3Done;
      if (!breakingDone && isPlainObj(p.breakingTop3ByEd)) {
        Object.keys(p.breakingTop3ByEd).forEach(function (ed) {
          var bm = p.breakingTop3ByEd[ed];
          if (isPlainObj(bm) && bm['1'] && bm['2'] && bm['3']) breakingDone = true;
        });
      }

      var ampmDates = {};
      Object.keys(edDoneMap).forEach(function (k) {
        if (k.length > 3 && k.slice(-3) === '-AM') {
          var d = k.slice(0, -3);
          if (edDoneMap[d + '-PM']) ampmDates[d] = 1;
        }
      });
      var ampmDatesCnt = Object.keys(ampmDates).length;

      if (omniEdDone) unlockInAcademy(st, 'ht_omni_6');
      if (topicsCount >= 35 && watchCnt >= 9 && sourcesClicked >= 10) unlockInAcademy(st, 'ht_source_hunter');
      if (breakingDone) unlockInAcademy(st, 'sec_ht_breaking');
      if (ampmDatesCnt >= 7) unlockInAcademy(st, 'ht_ampm_7');
      if (edDoneCnt >= 30 && topicsCount >= 180 && htSec >= 5400) unlockInAcademy(st, 'ht_editions_30');
      if (edDoneCnt >= 100 && topicsCount >= 500 && sourcesClicked >= 50 && htSec >= 18000) unlockInAcademy(st, 'ht_chronicle_100');
      if (edDoneCnt >= 200 && topicsCount >= 1200 && activeDaysCnt >= 90 && htSec >= 72000) unlockInAcademy(st, 'sup_ht_zeitgeist');
    } catch (e) { /* ignore */ }
  }

  function checkAcademyProgress(st, toolId) {
    evaluateDailyInAcademy(st);
    var stages = TOOL_ACH_MAP[toolId];
    var acts = +(st.academyActs[toolId] || 0);
    var aSec = +(st.academySec[toolId] || 0);
    if (stages) {
      if (stages[0] && (acts >= 1 || aSec >= 5)) unlockInAcademy(st, stages[0]);
      if (stages[1] && (acts >= 5 || aSec >= 900)) unlockInAcademy(st, stages[1]);
      if (stages[2] && (acts >= 15 || aSec >= 1800)) unlockInAcademy(st, stages[2]);
      if (stages[3] && (acts >= 35 || aSec >= 3600)) unlockInAcademy(st, stages[3]);
      if (stages[4] && (acts >= 60 && aSec >= 5400)) unlockInAcademy(st, stages[4]);
      if (stages[5] && (acts >= 120 && aSec >= 7200)) unlockInAcademy(st, stages[5]);
    }
    if (acts >= 100 && aSec >= 3600) unlockInAcademy(st, 'sec_one_acad_1h');
    if (acts >= 20 || aSec >= 1200) unlockInAcademy(st, 'acad_deep20');
    var totalActs = Object.keys(st.academyActs || {}).reduce(function (s, k) { return s + (+st.academyActs[k] || 0); }, 0);
    if (totalActs >= 50) unlockInAcademy(st, 'acad_acts50');
    if (totalActs >= 100) unlockInAcademy(st, 'acad_acts100');
    if (totalActs >= 250) unlockInAcademy(st, 'acad_acts250');
    if (totalActs >= 500) unlockInAcademy(st, 'acad_acts500');
    if (aSec >= 600) unlockInAcademy(st, 'time_acad10m');
    if (aSec >= 1800) unlockInAcademy(st, 'time_acad30m');
    if (st.studySec >= 180) unlockInAcademy(st, 'time_3m');
    if (st.studySec >= 300) unlockInAcademy(st, 'time_5m');
    if (st.studySec >= 600) unlockInAcademy(st, 'time_10m');
    if (st.studySec >= 1800) unlockInAcademy(st, 'time_30m');
    if (st.studySec >= 3600) unlockInAcademy(st, 'time_60m');
    if (st.studySec >= 7200) unlockInAcademy(st, 'time_120m');
    if (st.studySec >= 10800) unlockInAcademy(st, 'time_180m');
    if (st.studySec >= 21600) unlockInAcademy(st, 'time_360m');
    if (st.studySec >= 36000) unlockInAcademy(st, 'time_600m');
    if (st.triviaSubmitted) unlockInAcademy(st, 'acad_trv_sub');
    var wishSum = (+st.feedbackCount || 0) + (+st.fountainCoins || 0);
    if (wishSum >= 1) unlockInAcademy(st, 'fountain_wish');
    if (wishSum >= 3) unlockInAcademy(st, 'wacky_wish3');
    var now = new Date(), hr = now.getHours(), mn = now.getMinutes(), dow = now.getDay();
    if (toolId === 'cinema') {
      checkCinemaSpecificProgress(st);
      if (hr >= 22 || hr < 4) unlockInAcademy(st, 'wacky_midnight_movie');
    }
    if (toolId === 'hot-topics') {
      checkHotTopicsSpecificProgress(st);
    }
    if (toolId === 'cooking' && (hr >= 21 || hr < 2)) unlockInAcademy(st, 'wacky_night_snack');
    if (hr >= 0 && hr < 5) unlockInAcademy(st, 'night_owl');
    if (hr >= 5 && hr < 8) unlockInAcademy(st, 'early_bird');
    if ((hr === 11 && mn >= 30) || hr === 12 || (hr === 13 && mn <= 30)) unlockInAcademy(st, 'wacky_lunch');
    if (hr === 15 || (hr === 16 && mn <= 30)) unlockInAcademy(st, 'sec_tea_time');
    if (dow === 0 || dow === 6) unlockInAcademy(st, 'sec_weekend_vibe');
    if (mn === 0 || mn === 11 || mn === 22 || mn === 33 || mn === 44 || mn === 55) unlockInAcademy(st, 'sec_lucky_min');
    var dayCnt = Object.keys(st.days || {}).length;
    if (dayCnt >= 3) unlockInAcademy(st, 'streak_3d');
    if (dayCnt >= 7) unlockInAcademy(st, 'streak_7d');
    if (dayCnt >= 14) unlockInAcademy(st, 'streak_14d');
    if (dayCnt >= 30) unlockInAcademy(st, 'streak_30d');
  }

  function recordFeedbackInAcademy() {
    try {
      var st = loadFunState();
      st.feedbackCount = Math.max(+st.feedbackCount || 0, scanSavedFeedbackCount()) + 1;
      if (st.daily) st.daily.eco = (+st.daily.eco || 0) + 1;
      saveFunState(st);
      unlockInAcademy(st, 'fountain_wish');
      if ((+st.feedbackCount || 0) + (+st.fountainCoins || 0) >= 3) {
        unlockInAcademy(st, 'wacky_wish3');
      }
      evaluateDailyInAcademy(st);
    } catch (e) { /* ignore */ }
  }

  function localOrigin(loc, port) {
    var p = parseInt(port, 10);
    var host = loc.hostname || '';
    var dot = host.indexOf('.');
    if (dot > 0) {
      var label = host.slice(0, dot);
      var pHex = ('0000' + p.toString(16)).slice(-4).toLowerCase();
      if (label.length === 31 && /^a[0-9a-f]{30}$/i.test(label)) {
        return loc.protocol + '//' + (label.slice(0, 9) + pHex + label.slice(13)).toLowerCase() + host.slice(dot);
      }
      if (label.length === 55 && /^b[0-9a-f]{54}$/i.test(label)) {
        return loc.protocol + '//' + (label.slice(0, 33) + pHex + label.slice(37)).toLowerCase() + host.slice(dot);
      }
    }
    return loc.protocol + '//' + host + ':' + p;
  }

  function isCloudtopHost(loc) {
    if (!loc || (loc.protocol !== 'http:' && loc.protocol !== 'https:')) return false;
    var host = String(loc.hostname || '');
    if (/(^|\.)(github\.io|pages\.dev)$/i.test(host)) return false;
    if (loc.port) return true;
    if (/^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)$/i.test(host)) return true;
    var label = host.split('.')[0] || '';
    if ((label.length === 31 && /^a[0-9a-f]{30}$/i.test(label)) ||
        (label.length === 55 && /^b[0-9a-f]{54}$/i.test(label))) return true;
    return false;
  }

  function isCustomPublicDomain(loc) {
    if (!loc || (loc.protocol !== 'http:' && loc.protocol !== 'https:')) return false;
    if (isCloudtopHost(loc)) return false;
    return !/(^|\.)(github\.io|pages\.dev)$/i.test(String(loc.hostname || ''));
  }

  function campusBase() {
    var loc = window.location;
    if (loc.protocol === 'http:' || loc.protocol === 'https:') {
      if (!isCloudtopHost(loc)) return loc.origin + '/';
      return localOrigin(loc, LOCAL_CAMPUS_PORT) + '/';
    }
    return PUBLIC_CAMPUS;
  }

  function campusUrl(toolId) {
    var base = campusBase();
    return toolId ? base + '?from=' + encodeURIComponent(toolId) : base;
  }

  function toolUrl(targetId, hash) {
    var t = TOOL_MAP[targetId];
    var h = String(hash || '').trim();
    if (h && h.charAt(0) !== '#') h = '#' + (h.charAt(0) === '/' ? '' : '/') + h;
    if (!t) return campusUrl(targetId);
    var loc = window.location;
    if (t.proxyPath && isCustomPublicDomain(loc)) {
      return loc.origin + '/' + t.proxyPath + (h || '#/home');
    }
    if (t.externalUrl) return t.externalUrl + (h || '#/home');
    if (loc.protocol === 'http:' || loc.protocol === 'https:') {
      if (!isCloudtopHost(loc)) return loc.origin + '/' + t.path + h;
      // mount：已併入開心學園 server → :8919/<path>/；其餘學院仍是各自的 port
      if (t.mount) return localOrigin(loc, LOCAL_CAMPUS_PORT) + '/' + t.path + h;
      return localOrigin(loc, t.port) + '/' + h;
    }
    return PUBLIC_CAMPUS + t.path + h;
  }

  var _navBc = null;
  var _navEs = null;
  var _navEsRetryT = 0;
  var _navEsBackoff = 2000;
  var _navMqttClients = [];
  var _lastActMs = (function () {
    if (typeof document !== 'undefined' && document.hidden) {
      try {
        var ls = JSON.parse(window.localStorage.getItem(STU_KEY) || '{}') || {};
        if (+ls.activeTs > 1700000000) return Math.min(Date.now(), +ls.activeTs * 1000);
      } catch (e) { /* ignore */ }
      return Date.now() - 120000;
    }
    return Date.now();
  })();
  var _anyOtherTabActive = false;
  var _lastMqttSendMs = 0;
  var _lastNtfySendMs = 0;
  var _lastApiSendMs = 0;
  var _lastPongSentMs = 0;
  var _clockOffsetSec = 0;
  var _internalNav = false;
  var _leftSent = false;
  var _idleOfflineSent = false;
  var _presenceLoopBound = false;
  var _navPeers = {};
  var _navPeersSubscribed = false;
  var _navPeerListeners = [];
  var _navInviteReplyListeners = [];
  var _navInviteCooldowns = {};
  var _navSeenInvites = {};
  var _navSeenInviteOrder = [];
  var _navLastRollCallMs = 0;
  var _navInvitePollT = 0;
  var _navActiveToolId = '';

  /* ------------------------------------------------------------ 輕量級原生 MQTT 3.1.1 over WebSocket 編解碼 */
  var _utf8Enc = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
  var _utf8Dec = typeof TextDecoder !== 'undefined' ? new TextDecoder() : null;
  function mqttUtf8Encode(str) {
    var s = String(str || '');
    if (_utf8Enc) return _utf8Enc.encode(s);
    var out = [], i = 0;
    for (; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return new Uint8Array(out);
  }
  function mqttUtf8Decode(u8) {
    if (_utf8Dec) return _utf8Dec.decode(u8);
    try { return decodeURIComponent(escape(String.fromCharCode.apply(null, u8))); } catch (e) { return ''; }
  }
  function mqttVarLen(len) {
    var out = [];
    do {
      var d = len % 128;
      len = Math.floor(len / 128);
      if (len > 0) d |= 0x80;
      out.push(d);
    } while (len > 0);
    return out;
  }
  function mqttConnectPkt(clientId) {
    var cid = mqttUtf8Encode(clientId);
    var remLen = 10 + 2 + cid.length;
    var rl = mqttVarLen(remLen);
    var pkt = new Uint8Array(1 + rl.length + remLen);
    var p = 0;
    pkt[p++] = 0x10;
    for (var i = 0; i < rl.length; i++) pkt[p++] = rl[i];
    pkt[p++] = 0x00; pkt[p++] = 0x04;
    pkt[p++] = 77; pkt[p++] = 81; pkt[p++] = 84; pkt[p++] = 84;
    pkt[p++] = 0x04;
    pkt[p++] = 0x02;
    pkt[p++] = 0x00; pkt[p++] = 45;
    pkt[p++] = (cid.length >> 8) & 0xff;
    pkt[p++] = cid.length & 0xff;
    pkt.set(cid, p);
    return pkt;
  }
  function mqttSubscribePkt(pktId, topics) {
    var parts = [], remLen = 2;
    for (var i = 0; i < topics.length; i++) {
      var tb = mqttUtf8Encode(topics[i]);
      parts.push(tb);
      remLen += 2 + tb.length + 1;
    }
    var rl = mqttVarLen(remLen);
    var pkt = new Uint8Array(1 + rl.length + remLen);
    var p = 0;
    pkt[p++] = 0x82;
    for (var j = 0; j < rl.length; j++) pkt[p++] = rl[j];
    pkt[p++] = (pktId >> 8) & 0xff;
    pkt[p++] = pktId & 0xff;
    for (var k = 0; k < parts.length; k++) {
      var t = parts[k];
      pkt[p++] = (t.length >> 8) & 0xff;
      pkt[p++] = t.length & 0xff;
      pkt.set(t, p);
      p += t.length;
      pkt[p++] = 0x00;
    }
    return pkt;
  }
  function mqttPublishPkt(topic, payloadStr, retain) {
    var tb = mqttUtf8Encode(topic);
    var pb = mqttUtf8Encode(payloadStr);
    var remLen = 2 + tb.length + pb.length;
    var rl = mqttVarLen(remLen);
    var pkt = new Uint8Array(1 + rl.length + remLen);
    var p = 0;
    pkt[p++] = 0x30 | (retain ? 0x01 : 0x00);
    for (var i = 0; i < rl.length; i++) pkt[p++] = rl[i];
    pkt[p++] = (tb.length >> 8) & 0xff;
    pkt[p++] = tb.length & 0xff;
    pkt.set(tb, p);
    p += tb.length;
    pkt.set(pb, p);
    return pkt;
  }
  function mqttPingReqPkt() {
    return new Uint8Array([0xc0, 0x00]);
  }
  function isAnyNavMqttConnected() {
    for (var i = 0; i < _navMqttClients.length; i++) {
      var c = _navMqttClients[i];
      if (c && c.ready && c.ws && c.ws.readyState === 1) return true;
    }
    return false;
  }
  function isNavIdleExpired() {
    if (_anyOtherTabActive) return false;
    var idleSec = Math.max(0, Math.floor((Date.now() - _lastActMs) / 1000));
    return idleSec >= MAX_AWAY_SEC;
  }
  function navMqttPublish(topic, payloadStr, retain) {
    var sent = 0;
    var pkt = null;
    for (var i = 0; i < _navMqttClients.length; i++) {
      var c = _navMqttClients[i];
      if (c && c.ready && c.ws && c.ws.readyState === 1) {
        try {
          if (!pkt) pkt = mqttPublishPkt(topic, payloadStr, retain);
          c.ws.send(pkt);
          sent++;
        } catch (e) { /* ignore */ }
      }
    }
    return sent;
  }

  function navNowSec() {
    return Math.floor(Date.now() / 1000) + _clockOffsetSec;
  }

  function syncNavClock(srvSec) {
    if (srvSec > 2e10) srvSec = Math.floor(srvSec / 1000);
    if (srvSec > 1700000000) {
      _clockOffsetSec = Math.floor(srvSec) - Math.floor(Date.now() / 1000);
    }
  }

  function isNavBot() {
    if (typeof navigator !== 'undefined' && (navigator.webdriver || /HeadlessChrome|PhantomJS|Playwright|Puppeteer|SlimerJS/i.test(navigator.userAgent || ''))) return true;
    if (window.location && window.location.protocol === 'file:') return true;
    return false;
  }

  function markInternalNav() {
    _internalNav = true;
    try { window.localStorage.setItem(NAV_TS_KEY, String(Date.now())); } catch (e) { /* ignore */ }
  }

  function isInternalHref(href) {
    if (!href) return false;
    try {
      var u = new URL(href, window.location.href);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
      if (u.hostname === window.location.hostname) return true;
      if (/(^|\.)(okayell\.github\.io|happycampushub\.com)$/i.test(u.hostname)) return true;
    } catch (e) { /* ignore */ }
    return false;
  }

  function touchTabLease(locId) {
    var otherAlive = 0;
    var otherActive = false;
    try {
      var now = Date.now();
      var map = JSON.parse(window.localStorage.getItem(TABS_KEY) || '{}') || {};
      var next = {};
      Object.keys(map).forEach(function (k) {
        var it = map[k];
        if (!it || now - (+it.ts || 0) > TAB_LEASE_MS) return;
        next[k] = it;
        if (k !== TAB_ID) {
          otherAlive += 1;
          var oAct = +it.actMs || 0;
          if (oAct > _lastActMs && oAct <= now + 5000) _lastActMs = Math.min(now, oAct);
          if (it.vis && now - oAct < 90000) otherActive = true;
        }
      });
      next[TAB_ID] = { ts: now, loc: locId || '', vis: !document.hidden, actMs: _lastActMs };
      window.localStorage.setItem(TABS_KEY, JSON.stringify(next));
    } catch (e) { /* ignore */ }
    _anyOtherTabActive = otherActive;
    return otherAlive;
  }

  function removeTabLease() {
    var otherAlive = 0;
    try {
      var now = Date.now();
      var map = JSON.parse(window.localStorage.getItem(TABS_KEY) || '{}') || {};
      var next = {};
      Object.keys(map).forEach(function (k) {
        if (k === TAB_ID) return;
        var it = map[k];
        if (!it || now - (+it.ts || 0) > TAB_LEASE_MS) return;
        next[k] = it;
        otherAlive += 1;
      });
      window.localStorage.setItem(TABS_KEY, JSON.stringify(next));
    } catch (e) { /* ignore */ }
    return otherAlive;
  }

  function recordVisit(toolId) {
    if (!toolId) return;
    try {
      var raw = window.localStorage.getItem(VISITS_KEY);
      var visits = raw ? JSON.parse(raw) : {};
      if (!visits || typeof visits !== 'object' || Array.isArray(visits)) visits = {};
      visits[toolId] = Date.now();
      window.localStorage.setItem(VISITS_KEY, JSON.stringify(visits));
    } catch (e) { /* 無痕模式或空間不足：略過 */ }
    sendPresenceHeartbeat(toolId, { forceRemote: true, event: 'join' });
  }

  function sendBeaconSafe(url, bodyStr, jsonHeaders) {
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(url, bodyStr)) return;
    } catch (e) { /* fallback to fetch keepalive */ }
    try {
      var opts = { method: 'POST', body: bodyStr, keepalive: true };
      if (jsonHeaders) opts.headers = { 'Content-Type': 'application/json' };
      fetch(url, opts).catch(function () {});
    } catch (e) { /* ignore */ }
  }

  function sendPresenceHeartbeat(toolId, opts) {
    opts = opts || {};
    if (!toolId || !TOOL_MAP[toolId]) return;
    if (isNavBot()) return;
    try {
      var t = TOOL_MAP[toolId];
      var lsStu = JSON.parse(window.localStorage.getItem(STU_KEY) || '{}') || {};
      var ckStu = readStuCookie() || {};
      var stu = (lsStu && lsStu.confirmed && lsStu.name) ? lsStu : (ckStu && ckStu.confirmed && ckStu.name) ? ckStu : lsStu;
      if (!stu.uid) {
        stu.uid = (ckStu && ckStu.uid) || ('stu_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7));
      }
      if (!stu.stuNo) {
        stu.stuNo = (ckStu && ckStu.stuNo) || String(1000 + Math.floor(Math.random() * 9000));
      }
      stu.renameCount = Math.max(+lsStu.renameCount || 0, +ckStu.renameCount || 0);
      stu.carId = stu.carId || (ckStu && ckStu.carId) || 'campus-bike';
      stu.carIdx = 0;
      stu.carColor = stu.carColor || '#10b981';
      stu.carName = stu.carName || '🚲 輕快校園單車';
      var carsArr = Array.isArray(lsStu.cars) && lsStu.cars.length ? lsStu.cars
        : Array.isArray(ckStu.cars) && ckStu.cars.length ? ckStu.cars
        : ['campus-bike', stu.carId || 'campus-bike'];
      stu.cars = carsArr.slice(0, 60);
      stu.buildingId = toolId;
      stu.buildingName = t.name;
      stu.buildingIcon = t.icon;
      stu.inAcademy = true;
      stu.activity = '正在「' + t.name + '」進修中';
      try {
        var funSt = loadFunState();
        var mergedBadges = {};
        (Array.isArray(stu.badges) ? stu.badges : []).forEach(function (b) { if (b) mergedBadges[b] = 1; });
        (Array.isArray(ckStu.badges) ? ckStu.badges : []).forEach(function (b) { if (b) mergedBadges[b] = 1; });
        Object.keys(funSt.badges || {}).forEach(function (b) { if (b) mergedBadges[b] = 1; });
        stu.badges = Object.keys(mergedBadges).slice(0, 1000);
      } catch (e) { /* ignore */ }
      var minBadgeScore = 0;
      (stu.badges || []).forEach(function (bid) {
        if (bid === 'acad_welcome') minBadgeScore += 15;
        else if (ACAD_ACH[bid]) minBadgeScore += (+ACAD_ACH[bid].pts || 0);
      });
      stu.score = Math.max(+stu.score || 0, +lsStu.score || 0, +ckStu.score || 0, minBadgeScore);

      var isLeave = !!opts.leave;
      var idleSec = Math.max(0, Math.floor((Date.now() - _lastActMs) / 1000));
      var actSec = Math.max(0, navNowSec() - idleSec);
      var prevActSec = Math.max(+lsStu.activeTs || 0, +ckStu.activeTs || 0);
      if (prevActSec > actSec && prevActSec <= navNowSec()) {
        actSec = prevActSec;
        idleSec = Math.max(0, navNowSec() - actSec);
      }
      if (!isLeave && !_anyOtherTabActive && idleSec >= MAX_AWAY_SEC) {
        if (!_idleOfflineSent) {
          _idleOfflineSent = true;
          sendPresenceHeartbeat(toolId, { leave: true });
        }
        return;
      }
      if (!isLeave) _idleOfflineSent = false;
      var curState = isLeave ? 'offline' : (((!document.hidden && idleSec < 90) || _anyOtherTabActive) ? 'active' : 'away');
      stu.state = curState;
      stu.ts = navNowSec();
      stu.activeTs = actSec;
      if (!isLeave) {
        var persisted = Object.assign({}, stu);
        delete persisted.action;
        delete persisted.event;
        window.localStorage.setItem(STU_KEY, JSON.stringify(persisted));
        writeStuCookie(persisted);
      }
      var isConfirmed = !!(stu.confirmed === true && stu.name);
      var dispName = isConfirmed ? String(stu.name).trim() : ('訪客 #' + String(stu.stuNo || stu.uid).slice(-4).toUpperCase());
      if (TEST_UID_RE.test(String(stu.uid)) || (isConfirmed && TEST_NAMES[dispName])) return;
      if (!isConfirmed) return; // 🪪 未在校園地圖取名的訪客不對外廣播（取名後才會出現在在線名單與排行榜）

      var wireMsg = Object.assign({}, stu, {
        name: dispName,
        avatar: stu.avatar || '🧑‍🎓',
        title: stu.title || (isConfirmed ? '🌱 開心學園新生' : '🌱 校園訪客'),
        confirmed: isConfirmed,
        guest: !isConfirmed,
        activeTs: actSec,
        idleSec: idleSec,
      });
      if (isLeave) {
        wireMsg.action = 'leave';
        wireMsg.event = 'leave';
      } else if (opts.event) {
        wireMsg.event = opts.event;
      }

      if (_navBc) {
        try { _navBc.postMessage(wireMsg); } catch (e) { /* ignore */ }
      } else if (window.BroadcastChannel) {
        try {
          var tmpBc = new BroadcastChannel(BC_NAME);
          tmpBc.postMessage(wireMsg);
          tmpBc.close();
        } catch (e) { /* ignore */ }
      }

      var loc = window.location;
      if (loc.protocol !== 'http:' && loc.protocol !== 'https:') return;
      var isCloudtop = isCloudtopHost(loc);
      var bodyStr = JSON.stringify(wireMsg);
      var nowMs = Date.now();

      if (isLeave) {
        var leaveMqttSent = navMqttPublish(MQTT_LIVE_TOPIC, bodyStr, false);
        navMqttPublish(MQTT_PEER_PREFIX + stu.uid, bodyStr, true);
        if (isCloudtop) sendBeaconSafe(campusBase() + 'api/presence', bodyStr, true);
        if (leaveMqttSent === 0) sendBeaconSafe('https://ntfy.sh/' + NTFY_TOPIC, bodyStr, false);
        return;
      }

      var mqttGap = document.hidden ? 35000 : 18000;
      var mqttSent = 0;
      if (opts.forceRemote || nowMs - _lastMqttSendMs >= mqttGap) {
        mqttSent = navMqttPublish(MQTT_LIVE_TOPIC, bodyStr, false);
        navMqttPublish(MQTT_PEER_PREFIX + stu.uid, bodyStr, true);
        if (mqttSent > 0) _lastMqttSendMs = nowMs;
      }

      var apiGap = document.hidden ? 45000 : 14000;
      if (isCloudtop && (opts.forceRemote || nowMs - _lastApiSendMs >= apiGap)) {
        _lastApiSendMs = nowMs;
        fetch(campusBase() + 'api/presence', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: bodyStr,
          keepalive: true
        }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
          if (j && (j.now_sec || j.now)) syncNavClock(j.now_sec || j.now);
        }).catch(function () {});
      }

      // 僅在 MQTT WebSocket 尚未連線時才啟用 ntfy.sh 備援，避免觸發 ntfy.sh 250 則/日 IP 限制 (HTTP 429)
      if (!isAnyNavMqttConnected() && mqttSent === 0 && (opts.forceRemote || nowMs - _lastNtfySendMs >= 180000)) {
        _lastNtfySendMs = nowMs;
        fetch('https://ntfy.sh/' + NTFY_TOPIC, { method: 'POST', body: bodyStr, keepalive: true }).catch(function () {});
      }
    } catch (e) { /* ignore */ }
  }

  function connectSingleAcademyMqtt(url, idx, toolId) {
    if (!window.WebSocket || isNavBot()) return;
    var existing = _navMqttClients[idx];
    if (existing && existing.ws && (existing.ws.readyState === 0 || existing.ws.readyState === 1)) return;
    if (existing && existing.pingT) { clearInterval(existing.pingT); existing.pingT = 0; }
    if (existing && existing.retryT) { clearTimeout(existing.retryT); existing.retryT = 0; }

    var entry = existing || { url: url, ws: null, ready: false, backoff: 1500, pingT: 0, retryT: 0, pktId: 1, lastRxMs: 0 };
    entry.ready = false;
    entry.lastRxMs = Date.now();
    _navMqttClients[idx] = entry;

    var ws;
    try {
      ws = new WebSocket(url, 'mqtt');
      ws.binaryType = 'arraybuffer';
    } catch (e) {
      return;
    }
    entry.ws = ws;
    var rxBuf = new Uint8Array(0);

    ws.onopen = function () {
      if (entry.ws !== ws) return;
      var cid = 'hc_ac_' + TAB_ID.replace(/[^a-zA-Z0-9]/g, '').slice(-10) + '_' + idx + '_' + (Date.now() % 10000);
      try { ws.send(mqttConnectPkt(cid)); } catch (e) { /* ignore */ }
    };

    ws.onmessage = function (ev) {
      if (entry.ws !== ws || !ev || !ev.data) return;
      entry.lastRxMs = Date.now();
      var chunk = new Uint8Array(ev.data);
      var merged = new Uint8Array(rxBuf.length + chunk.length);
      merged.set(rxBuf, 0);
      merged.set(chunk, rxBuf.length);
      rxBuf = merged;

      while (rxBuf.length >= 2) {
        var byte0 = rxBuf[0];
        var pktType = byte0 >> 4;
        var flags = byte0 & 0x0f;
        var mult = 1, remLen = 0, pos = 1, b;
        do {
          if (pos >= rxBuf.length) return;
          b = rxBuf[pos++];
          remLen += (b & 0x7f) * mult;
          mult *= 128;
        } while ((b & 0x80) !== 0 && pos < 5);

        var totalLen = pos + remLen;
        if (rxBuf.length < totalLen) return;

        var body = rxBuf.subarray(pos, totalLen);
        rxBuf = rxBuf.subarray(totalLen);

        if (pktType === 2) { // CONNACK
          entry.ready = true;
          entry.backoff = 1500;
          try {
            var subs = [MQTT_CTL_TOPIC];
            var invUid = ensureNavUid();
            if (invUid) {
              subs.push(MQTT_INVITE_PREFIX + invUid);
              entry.invUid = invUid;
            }
            if (_navPeersSubscribed) {
              subs.push(MQTT_ONLINE_SNAP_TOPIC, MQTT_LIVE_TOPIC, MQTT_PEER_WILD);
              entry.peersSub = true;
            }
            ws.send(mqttSubscribePkt(entry.pktId++, subs));
          } catch (e) { /* ignore */ }
          if (entry.pingT) clearInterval(entry.pingT);
          entry.pingT = setInterval(function () {
            if (entry.ws === ws && ws.readyState === 1 && entry.ready) {
              if (Date.now() - (entry.lastRxMs || 0) > 55000) {
                try { ws.close(); } catch (e2) { /* ignore */ }
                return;
              }
              try { ws.send(mqttPingReqPkt()); } catch (e) { /* ignore */ }
            }
          }, 25000);
          // 連上後立即廣播一次目前在該學院的狀態（閒置逾時則不主動復活）
          touchTabLease(toolId);
          if (!_leftSent && !_idleOfflineSent && !isNavIdleExpired()) {
            sendPresenceHeartbeat(toolId, { forceRemote: true, event: 'join' });
          }
          if (_navPeersSubscribed) {
            setTimeout(function () { requestNavRollCall(false); }, 350);
          }
        } else if (pktType === 9) { // SUBACK：訂閱生效後立即點名
          if (_navPeersSubscribed) requestNavRollCall(false);
        } else if (pktType === 3 && body.length >= 2) { // PUBLISH
          var tLen = (body[0] << 8) | body[1];
          var pStart = 2 + tLen;
          var qos = (flags >> 1) & 0x03;
          if (qos > 0) pStart += 2;
          if (pStart <= body.length) {
            var topicStr = mqttUtf8Decode(body.subarray(2, 2 + tLen));
            var payloadStr = mqttUtf8Decode(body.subarray(pStart));
            var isRet = (flags & 0x01) === 1;
            if (topicStr === MQTT_CTL_TOPIC && payloadStr) {
              try {
                var d = JSON.parse(payloadStr);
                if (d && (d.event === 'ping' || d.action === 'ping')) {
                  var myUid = '';
                  try { myUid = (JSON.parse(window.localStorage.getItem(STU_KEY) || '{}') || {}).uid || ''; } catch (e2) { /* ignore */ }
                  if (!(myUid && d.uid === myUid)) {
                    touchTabLease(toolId);
                    if (!_idleOfflineSent && !isNavIdleExpired() && Date.now() - _lastPongSentMs >= 3500) {
                      _lastPongSentMs = Date.now();
                      setTimeout(function () {
                        if (!_leftSent && !_idleOfflineSent && !isNavIdleExpired()) sendPresenceHeartbeat(toolId, { forceRemote: true, event: 'pong' });
                      }, 20 + Math.floor(Math.random() * 120));
                    }
                  }
                }
              } catch (e) { /* ignore */ }
            } else if (topicStr && topicStr.indexOf(MQTT_INVITE_PREFIX) === 0 && payloadStr) {
              try { handleNavInviteMessage(JSON.parse(payloadStr)); } catch (e) { /* ignore */ }
            } else if (_navPeersSubscribed && payloadStr && topicStr === MQTT_ONLINE_SNAP_TOPIC) {
              try {
                var snap = JSON.parse(payloadStr);
                if (snap && Array.isArray(snap.peers)) {
                  snap.peers.forEach(function (sp) { ingestNavPeer(sp, { retained: true, live: false }); });
                }
              } catch (e) { /* ignore */ }
            } else if (_navPeersSubscribed && payloadStr && (topicStr === MQTT_LIVE_TOPIC || (topicStr && topicStr.indexOf(MQTT_PEER_PREFIX) === 0))) {
              try { ingestNavPeer(JSON.parse(payloadStr), { retained: isRet, live: !isRet }); } catch (e) { /* ignore */ }
            }
          }
        }
      }
    };

    var onDisconnect = function () {
      if (entry.ws !== ws) return;
      entry.ready = false;
      entry.ws = null;
      if (entry.pingT) { clearInterval(entry.pingT); entry.pingT = 0; }
      if (entry.retryT) clearTimeout(entry.retryT);
      var wait = entry.backoff + Math.floor(Math.random() * 600);
      entry.backoff = Math.min(18000, Math.round(entry.backoff * 1.7));
      entry.retryT = setTimeout(function () {
        entry.retryT = 0;
        connectSingleAcademyMqtt(url, idx, toolId);
      }, wait);
    };
    ws.onerror = onDisconnect;
    ws.onclose = onDisconnect;
  }

  function connectAcademyMqtt(toolId) {
    if (!window.WebSocket || isNavBot()) return;
    MQTT_BROKERS.forEach(function (url, idx) {
      connectSingleAcademyMqtt(url, idx, toolId);
    });
  }

  function connectAcademyRollCall(toolId, forceNtfy) {
    connectAcademyMqtt(toolId);
    if (!window.EventSource || isNavBot()) return;
    if (!forceNtfy) {
      // 僅在雙 MQTT Broker 3.5 秒內都無法連線時才啟用 ntfy.sh SSE 備援，節省無謂長連線
      setTimeout(function () {
        if (!isAnyNavMqttConnected() && !_navEs) connectAcademyRollCall(toolId, true);
      }, 3500);
      return;
    }
    if (isAnyNavMqttConnected()) return;
    if (_navEs) {
      try { _navEs.close(); } catch (e) { /* ignore */ }
      _navEs = null;
    }
    try {
      var es = new EventSource('https://ntfy.sh/' + NTFY_TOPIC + '/sse');
      _navEs = es;
      es.onopen = function () { _navEsBackoff = 2000; };
      es.onmessage = function (ev) {
        try {
          var m = JSON.parse(ev.data);
          if (m && m.time) syncNavClock(+m.time);
          if (!m || m.event !== 'message' || !m.message) return;
          var d = JSON.parse(m.message);
          if (d && (d.event === 'ping' || d.action === 'ping')) {
            touchTabLease(toolId);
            if (!_idleOfflineSent && !isNavIdleExpired() && Date.now() - _lastPongSentMs >= 3500) {
              _lastPongSentMs = Date.now();
              setTimeout(function () {
                if (!_leftSent && !_idleOfflineSent && !isNavIdleExpired()) sendPresenceHeartbeat(toolId, { forceRemote: true, event: 'pong' });
              }, 100 + Math.floor(Math.random() * 350));
            }
          }
        } catch (e) { /* ignore */ }
      };
      es.onerror = function () {
        try { es.close(); } catch (e) { /* ignore */ }
        if (_navEs === es) _navEs = null;
        if (_navEsRetryT) clearTimeout(_navEsRetryT);
        var wait = _navEsBackoff + Math.floor(Math.random() * 800);
        _navEsBackoff = Math.min(20000, Math.floor(_navEsBackoff * 1.8));
        _navEsRetryT = setTimeout(function () {
          _navEsRetryT = 0;
          connectAcademyRollCall(toolId);
        }, wait);
      };
    } catch (e) { /* ignore */ }
  }

  function startAcademyPresenceLoop(toolId) {
    if (!toolId || !TOOL_MAP[toolId] || _presenceLoopBound || isNavBot()) return;
    _presenceLoopBound = true;
    touchTabLease(toolId);

    window.addEventListener('keydown', function (e) {
      if (!e) return;
      if (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && (e.key === 'r' || e.key === 'R'))) {
        markInternalNav();
      }
    }, true);

    if (window.BroadcastChannel) {
      try {
        _navBc = new BroadcastChannel(BC_NAME);
        _navBc.onmessage = function (ev) {
          var d = ev && ev.data;
          if (!d) return;
          if (d._ch === 'game_invite' && d.payload) {
            handleNavInviteMessage(d.payload);
            return;
          }
          if (d.event === 'tab_closed' && d.tabId !== TAB_ID && !document.hidden) {
            sendPresenceHeartbeat(toolId, { forceRemote: true, event: 'join' });
          } else if (d.event === 'ping' && !_idleOfflineSent && !isNavIdleExpired() && Date.now() - _lastPongSentMs >= 3000) {
            _lastPongSentMs = Date.now();
            sendPresenceHeartbeat(toolId, { forceRemote: true, event: 'pong' });
          } else if (_navPeersSubscribed && d.uid && d.confirmed) {
            ingestNavPeer(d, { live: true });
          }
        };
      } catch (e) { _navBc = null; }
    }

    var onUserAct = function () {
      var wasAway = (Date.now() - _lastActMs) >= 90000 || _idleOfflineSent;
      _lastActMs = Date.now();
      _leftSent = false;
      _idleOfflineSent = false;
      if (wasAway && !document.hidden) {
        sendPresenceHeartbeat(toolId, { forceRemote: true, event: 'active' });
      }
    };
    ['pointerdown', 'keydown', 'touchstart', 'touchmove', 'wheel'].forEach(function (evName) {
      window.addEventListener(evName, onUserAct, { passive: true });
    });

    setInterval(function () {
      touchTabLease(toolId);
      sendPresenceHeartbeat(toolId, { forceRemote: false });
    }, 10000);

    document.addEventListener('visibilitychange', function () {
      touchTabLease(toolId);
      if (!document.hidden) {
        _leftSent = false;
        _idleOfflineSent = false;
        _lastActMs = Date.now();
        connectAcademyMqtt(toolId);
        if (!_navEs && !isAnyNavMqttConnected()) connectAcademyRollCall(toolId, false);
        sendPresenceHeartbeat(toolId, { forceRemote: true, event: 'active' });
      } else if (!_idleOfflineSent && !isNavIdleExpired()) {
        sendPresenceHeartbeat(toolId, { forceRemote: true, event: 'away' });
      }
    });
    window.addEventListener('online', function () {
      _leftSent = false;
      connectAcademyRollCall(toolId);
      if (!isNavIdleExpired()) sendPresenceHeartbeat(toolId, { forceRemote: true, event: 'join' });
    });
    window.addEventListener('pageshow', function () {
      _leftSent = false;
      _idleOfflineSent = false;
      _internalNav = false;
      _lastActMs = Date.now();
      touchTabLease(toolId);
      connectAcademyRollCall(toolId);
      sendPresenceHeartbeat(toolId, { forceRemote: true, event: 'join' });
    });

    function onUnload() {
      if (_leftSent) return;
      _leftSent = true;
      var otherTabs = removeTabLease();
      var recentNavTs = 0;
      try { recentNavTs = +window.localStorage.getItem(NAV_TS_KEY) || 0; } catch (e) { /* ignore */ }
      var isInternal = _internalNav || (Date.now() - recentNavTs < 5000);
      if (otherTabs > 0) {
        if (_navBc) {
          try { _navBc.postMessage({ event: 'tab_closed', tabId: TAB_ID }); } catch (e) { /* ignore */ }
        }
        return;
      }
      if (!isInternal) {
        sendPresenceHeartbeat(toolId, { leave: true });
      }
    }
    window.addEventListener('pagehide', onUnload);
    window.addEventListener('beforeunload', onUnload);

    connectAcademyRollCall(toolId);
    _navActiveToolId = toolId;
    startNavInvitePoll();
  }

  var CSS = [
    '.campus-home{display:inline-flex;align-items:center;gap:5px;flex:none;box-sizing:border-box;height:30px;',
    'padding:0 11px 0 9px;margin:0 6px 0 0;border-radius:999px;border:1px solid #c7d2fe;background:#eef2ff;',
    'color:#3730a3;font:600 13px/1 -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans TC","PingFang TC",',
    '"Microsoft JhengHei",sans-serif;letter-spacing:0;text-decoration:none!important;white-space:nowrap;',
    'cursor:pointer;vertical-align:middle;transition:background .15s,box-shadow .15s,transform .15s}',
    '.campus-home:hover{background:#e0e7ff;box-shadow:0 2px 8px rgba(55,48,163,.18);transform:translateY(-1px)}',
    '.campus-home:focus-visible{outline:2px solid #6366f1;outline-offset:2px}',
    '.campus-home .ch-ic{font-size:15px;line-height:1}',
    '.campus-crest-host{background:none!important;border:0!important;padding:0!important;box-shadow:none!important;width:34px!important;height:34px!important;display:inline-flex!important;align-items:center;justify-content:center;flex:none;vertical-align:middle}',
    '.campus-crest-host svg,.campus-brand-crest svg{width:34px;height:34px;display:block;border-radius:9px;box-shadow:0 2px 6px rgba(15,23,42,.18)}',
    '.campus-brand-crest{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;flex:none;vertical-align:middle}',
    '.campus-brand-crest svg{width:32px;height:32px}',
    '.campus-home.campus-sibling{background:#fffbeb;border-color:#fcd34d;color:#92400e;margin-right:10px}',
    '.campus-home.campus-sibling:hover{background:#fef3c7;box-shadow:0 2px 8px rgba(180,83,9,.16)}',
    '.campus-home[data-campus-theme="dark"]{background:rgba(255,255,255,.10);border-color:rgba(255,255,255,.30);color:#f8fafc}',
    '.campus-home[data-campus-theme="dark"]:hover{background:rgba(255,255,255,.18)}',
    '.campus-home.floating{position:fixed;left:12px;top:12px;z-index:2147483000;margin:0;',
    'box-shadow:0 4px 14px rgba(15,23,42,.18)}',
    '.campus-acad-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;padding:8px 12px;margin:8px 0 12px;',
    'border-radius:12px;background:linear-gradient(90deg,#fffbeb,#fef3c7);border:1px solid #fcd34d;font-size:13px;color:#78350f}',
    '.campus-acad-bar b{font-weight:800;color:#92400e;display:inline-flex;align-items:center;gap:4px}',
    '.campus-acad-pill{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 10px;border-radius:999px;',
    'background:#fff;border:1px solid #f59e0b;color:#92400e;font-size:12.5px;font-weight:700;text-decoration:none!important;',
    'white-space:nowrap;transition:background .15s,transform .15s}',
    '.campus-acad-pill:hover{background:#fef3c7;transform:translateY(-1px)}',
    '.cfb-box{margin-top:8px;padding:12px 14px;border-radius:12px;background:#fffbeb;border:1.5px solid #fcd34d;color:#78350f;font-size:13px;line-height:1.55;text-align:left}',
    '.cfb-hd{font-weight:700;color:#92400e;margin-bottom:3px}.cfb-hd code{background:#fef3c7;border:1px solid #fde68a;border-radius:5px;padding:1px 5px;font-size:12px}',
    '.cfb-sub{font-size:12px;color:#92400e;opacity:.92;margin-bottom:9px}',
    '.cfb-btns{display:flex;flex-wrap:wrap;gap:7px}',
    '.cfb-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:34px;padding:5px 11px;border-radius:9px;',
    'border:1px solid #f59e0b;background:#fff;color:#92400e!important;font:700 12.5px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans TC",sans-serif;',
    'text-decoration:none!important;cursor:pointer;transition:background .15s,transform .12s}',
    '.cfb-btn:hover{background:#fef3c7;transform:translateY(-1px)}',
    '.cfb-btn.primary{background:#059669;border-color:#059669;color:#fff!important}',
    '.cfb-btn.primary:hover{background:#047857;border-color:#047857}',
    '.campus-ach-toast{position:fixed;right:18px;bottom:18px;z-index:2147483600;display:flex;align-items:center;gap:10px;',
    'max-width:min(380px,calc(100vw - 24px));box-sizing:border-box;padding:12px 16px;border-radius:14px;background:linear-gradient(135deg,#0f172a,#1e293b);',
    'border:1.5px solid #fbbf24;color:#f8fafc;box-shadow:0 10px 28px rgba(15,23,42,.35);',
    'font:600 13px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans TC",sans-serif;',
    'opacity:0;transform:translateY(16px);pointer-events:none;transition:opacity .25s,transform .25s}',
    '.campus-ach-toast.show{opacity:1;transform:translateY(0)}',
    '.campus-ach-toast.tier-t7{border-color:#a78bfa;background:linear-gradient(135deg,#1e1638,#2e1065);box-shadow:0 12px 32px rgba(139,92,246,.35)}',
    '.campus-ach-toast.tier-t8{border-color:#f59e0b;background:linear-gradient(135deg,#131126,#271d06);box-shadow:0 12px 34px rgba(245,158,11,.38)}',
    '.campus-ach-toast.tier-t8 .cat-body b{color:#fde68a}',
    '.campus-ach-toast .cat-ic{font-size:26px;line-height:1}',
    '.campus-ach-toast .cat-body{display:flex;flex-direction:column;gap:2px}',
    '.campus-ach-toast .cat-body b{color:#fde68a;font-size:13.5px}',
    '.campus-ach-toast .cat-body span{color:#cbd5e1;font-size:12px}',
    '.campus-name-gate-backdrop{position:fixed;inset:0;z-index:2147483640;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(15,23,42,.72);backdrop-filter:blur(6px)}',
    '.campus-name-gate-card{width:100%;max-width:440px;border-radius:20px;background:#ffffff;border:2px solid #fbbf24;box-shadow:0 22px 50px rgba(15,23,42,.42);padding:22px 22px 20px;color:#0f172a;font:500 14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans TC",sans-serif;box-sizing:border-box}',
    '.campus-name-gate-hd{display:flex;align-items:center;gap:10px;margin-bottom:8px}',
    '.campus-name-gate-hd .cng-ic{font-size:28px;line-height:1}',
    '.campus-name-gate-hd h3{margin:0;font-size:18px;font-weight:800;color:#0f172a}',
    '.campus-name-gate-sub{margin:0 0 14px;font-size:13px;color:#475569;line-height:1.55}',
    '.campus-name-gate-lbl{display:block;font-size:12.5px;font-weight:700;color:#334155;margin:10px 0 6px}',
    '.campus-name-gate-avs{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-bottom:12px}',
    '.campus-name-gate-av{height:38px;border-radius:10px;border:1.5px solid #e2e8f0;background:#f8fafc;font-size:20px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .14s}',
    '.campus-name-gate-av:hover{background:#fef3c7;border-color:#fcd34d}',
    '.campus-name-gate-av.on{background:#fef3c7;border-color:#f59e0b;box-shadow:0 0 0 2px rgba(245,158,11,.25);transform:scale(1.05)}',
    '.campus-name-gate-inp{width:100%;box-sizing:border-box;height:42px;padding:0 13px;border-radius:11px;border:1.5px solid #cbd5e1;background:#fff;color:#0f172a;font-size:15px;font-weight:700;outline:none;transition:border-color .15s,box-shadow .15s}',
    '.campus-name-gate-inp:focus{border-color:#059669;box-shadow:0 0 0 3px rgba(5,150,105,.18)}',
    '.campus-name-gate-err{min-height:18px;margin:6px 0 8px;font-size:12.5px;font-weight:700;color:#dc2626}',
    '.campus-name-gate-btn{width:100%;height:44px;border-radius:12px;border:0;background:linear-gradient(135deg,#059669,#047857);color:#fff;font-size:15px;font-weight:800;cursor:pointer;box-shadow:0 6px 16px rgba(5,150,105,.28);transition:transform .12s,filter .15s}',
    '.campus-name-gate-btn:hover{filter:brightness(1.05);transform:translateY(-1px)}',
    '.campus-name-gate-skip{width:100%;height:38px;margin-top:8px;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc;color:#475569;font-size:13.5px;font-weight:700;cursor:pointer;transition:background .14s}',
    '.campus-name-gate-skip:hover{background:#f1f5f9;color:#0f172a}',
    '.campus-name-gate-x{margin-left:auto;width:30px;height:30px;border-radius:999px;border:1px solid #e2e8f0;background:#f8fafc;color:#475569;font-size:15px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex:none}',
    '.campus-name-gate-x:hover{background:#e2e8f0;color:#0f172a}',
    '.campus-guest-pill{display:inline-flex;align-items:center;gap:4px;height:30px;padding:0 10px;margin:0 6px 0 0;border-radius:999px;border:1px solid #fcd34d;background:#fffbeb;color:#92400e;font:700 12px/1 -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans TC",sans-serif;cursor:pointer;white-space:nowrap;vertical-align:middle;transition:all .15s}',
    '.campus-guest-pill:hover{background:#fef3c7;transform:translateY(-1px);box-shadow:0 2px 8px rgba(180,83,9,.16)}',
    '.campus-guest-pill[data-campus-theme="dark"]{background:rgba(251,191,36,.16);border-color:rgba(251,191,36,.45);color:#fef3c7}',
    '.campus-line-share{display:inline-flex;align-items:center;gap:5px;flex:none;box-sizing:border-box;height:30px;padding:0 10px;margin:0 6px 0 0;border-radius:999px;border:1px solid #05b34c;background:#06c755;color:#ffffff!important;font:700 12.5px/1 -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;text-decoration:none!important;white-space:nowrap;cursor:pointer;vertical-align:middle;transition:transform .14s,box-shadow .15s,filter .15s}',
    '.campus-line-share:hover{filter:brightness(1.04);box-shadow:0 3px 10px rgba(6,199,85,.28);transform:translateY(-1px)}',
    '.campus-line-share .cls-ic{display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px}',
    '@media (max-width:640px){.campus-home{padding:0 8px;margin-right:5px}.campus-home:not(.campus-sibling) .ch-txt{display:none}.campus-line-share{padding:0 8px;margin-right:4px}.campus-line-share .cls-txt{display:none}.campus-guest-pill{padding:0 8px;margin-right:4px}.campus-guest-pill .cgp-txt{display:none}.cfb-btns{display:grid;grid-template-columns:1fr 1fr}.cfb-btn.primary{grid-column:1/-1}}',
    'html[data-campus-season="xmas"] .campus-home:not(.floating){position:relative}',
    'html[data-campus-season="xmas"] .campus-home{background:linear-gradient(135deg,#fef2f2,#fffbeb);border-color:#fca5a5;color:#991b1b}',
    'html[data-campus-season="xmas"] .campus-home:hover{background:#fee2e2;border-color:#f87171;box-shadow:0 2px 8px rgba(185,28,28,.18)}',
    'html[data-campus-season="xmas"] .campus-home[data-campus-theme="dark"]{background:rgba(220,38,38,.18);border-color:rgba(251,191,36,.52);color:#fef3c7}',
    'html[data-campus-season="xmas"] .campus-home[data-campus-theme="dark"]:hover{background:rgba(220,38,38,.28);border-color:rgba(251,191,36,.72)}',
    '.campus-home .ch-xmas-hat{position:absolute;top:-6px;left:3px;width:14px;height:12px;pointer-events:none;transform:rotate(-12deg);display:block;line-height:0}',
    '.campus-home .ch-xmas-hat svg{display:block;width:100%;height:100%}',
    '.campus-xmas-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147482890}',
    '.campus-xmas-santa{position:fixed;top:0;left:0;width:176px;height:66px;pointer-events:none;z-index:2147482895;opacity:.88;will-change:transform}',
    '.campus-xmas-santa svg{display:block;width:100%;height:100%;overflow:visible}',
    '@media (max-width:640px){.campus-xmas-santa{width:136px;height:52px}}',
    '.cn-inv-box{margin-top:12px;padding-top:11px;border-top:1px dashed rgba(148,163,184,.42);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif}',
    '.cn-inv-hd{display:flex;align-items:center;gap:6px;margin-bottom:7px;font-size:12.5px;font-weight:700;line-height:1.3}',
    '.cn-inv-title{display:inline-flex;align-items:center;gap:4px}',
    '.cn-inv-cnt{font-size:11px;font-weight:700;padding:2px 7px;border-radius:999px;background:rgba(16,185,129,.14);color:#047857;border:1px solid rgba(16,185,129,.3)}',
    '.cn-inv-ref{margin-left:auto;border:1px solid rgba(148,163,184,.45);background:transparent;color:inherit;border-radius:7px;padding:3px 8px;font:600 11.5px/1.2 inherit;cursor:pointer;opacity:.85;transition:opacity .15s,background .15s}',
    '.cn-inv-ref:hover{opacity:1;background:rgba(148,163,184,.14)}',
    '.cn-inv-row{display:flex;gap:6px;align-items:stretch}',
    '.cn-inv-sel{flex:1 1 auto;min-width:0;height:36px;padding:0 8px;border-radius:9px;border:1px solid rgba(148,163,184,.5);background:#fff;color:#0f172a;font:600 13px/1.2 inherit;cursor:pointer}',
    '.cn-inv-sel:disabled{opacity:.65;cursor:not-allowed}',
    '.cn-inv-send{flex:none;height:36px;padding:0 13px;border-radius:9px;border:0;background:var(--accent,#b91c1c);color:#fff;font:700 13px/1 inherit;cursor:pointer;white-space:nowrap;transition:opacity .15s,transform .12s}',
    '.cn-inv-send:hover:not(:disabled){opacity:.92;transform:translateY(-1px)}',
    '.cn-inv-send:disabled{opacity:.48;cursor:not-allowed;transform:none}',
    '.cn-inv-msg{margin-top:6px;font-size:12px;line-height:1.45;opacity:.86;min-height:16px}',
    '.cn-inv-msg.is-ok{color:#047857;opacity:1;font-weight:600}',
    '.cn-inv-msg.is-warn{color:#b45309;opacity:1;font-weight:600}',
    '.cn-inv-stack{position:fixed;top:64px;right:14px;z-index:2147483000;display:flex;flex-direction:column;gap:10px;width:min(340px,calc(100vw - 24px));pointer-events:none;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif}',
    '.cn-inv-toast{pointer-events:auto;background:#ffffff;color:#0f172a;border:1px solid #cbd5e1;border-left:4px solid #dc2626;border-radius:14px;padding:12px 13px;box-shadow:0 14px 32px rgba(15,23,42,.22)}',
    '.cn-inv-t-hd{display:flex;align-items:center;gap:6px;margin-bottom:6px;font-size:12.5px;font-weight:800;color:#991b1b}',
    '.cn-inv-t-ttl{margin-left:auto;font-size:11px;font-weight:700;color:#64748b;font-variant-numeric:tabular-nums}',
    '.cn-inv-t-x{border:0;background:transparent;color:#64748b;font-size:15px;line-height:1;padding:2px 4px;cursor:pointer;border-radius:6px}',
    '.cn-inv-t-x:hover{background:#f1f5f9;color:#0f172a}',
    '.cn-inv-t-body{font-size:13.5px;line-height:1.45;color:#1e293b;margin-bottom:4px}',
    '.cn-inv-t-meta{font-size:12px;color:#64748b;margin-bottom:10px}',
    '.cn-inv-t-acts{display:flex;gap:8px}',
    '.cn-inv-t-go{flex:1;height:34px;border:0;border-radius:9px;background:#dc2626;color:#fff;font:700 13px/1 inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:4px}',
    '.cn-inv-t-go:hover{background:#b91c1c}',
    '.cn-inv-t-no{flex:0 0 auto;height:34px;padding:0 14px;border:1px solid #cbd5e1;border-radius:9px;background:#f8fafc;color:#475569;font:700 13px/1 inherit;cursor:pointer}',
    '.cn-inv-t-no:hover{background:#e2e8f0;color:#0f172a}',
    '@media (max-width:640px){.cn-inv-stack{top:56px;right:10px;width:calc(100vw - 20px)}}',
    '.campus-due-pill{display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 9px;margin-right:6px;border-radius:999px;border:1px solid #fdba74;background:#fff7ed;color:#c2410c;font:800 12px/1 -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans TC","PingFang TC",sans-serif;text-decoration:none;white-space:nowrap;cursor:pointer;transition:transform .12s,background .15s}',
    '.campus-due-pill:hover{background:#ffedd5;transform:translateY(-1px)}',
    '.campus-due-pill[data-campus-theme="dark"]{background:rgba(251,146,60,.18);border-color:rgba(251,146,60,.52);color:#fed7aa}',
    '.campus-due-pill[hidden]{display:none!important}',
    '.cn-ret-bar{position:fixed;left:50%;bottom:calc(12px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147482960;display:flex;align-items:center;gap:10px;max-width:min(680px,calc(100vw - 20px));padding:10px 12px 10px 14px;border-radius:14px;background:rgba(15,23,42,.95);color:#f8fafc;border:1px solid rgba(45,212,191,.42);box-shadow:0 14px 36px rgba(15,23,42,.34);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans TC","PingFang TC",sans-serif;font-size:13px;line-height:1.45;backdrop-filter:blur(10px)}',
    '.cn-ret-bar.is-iab{border-color:rgba(251,191,36,.52);background:rgba(30,41,59,.96)}',
    '.cn-ret-txt{flex:1 1 auto;min-width:0}',
    '.cn-ret-txt b{color:#fde68a;font-weight:800}',
    '.cn-ret-acts{display:flex;align-items:center;gap:6px;flex:none}',
    '.cn-ret-btn{height:32px;padding:0 12px;border-radius:999px;border:0;background:#14b8a6;color:#042f2e;font:800 12.5px/1 inherit;cursor:pointer;white-space:nowrap;text-decoration:none;display:inline-flex;align-items:center;gap:4px}',
    '.cn-ret-btn:hover{background:#2dd4bf}',
    '.cn-ret-bar.is-iab .cn-ret-btn{background:#fbbf24;color:#451a03}',
    '.cn-ret-x{width:28px;height:28px;border-radius:999px;border:1px solid rgba(148,163,184,.35);background:transparent;color:#cbd5e1;font-size:14px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex:none}',
    '.cn-ret-x:hover{background:rgba(148,163,184,.2);color:#fff}',
    '@media (max-width:640px){.campus-due-pill{padding:0 7px;font-size:11.5px;margin-right:4px}.cn-ret-bar{flex-wrap:wrap;padding:10px 12px;gap:8px;font-size:12.5px}.cn-ret-acts{width:100%;justify-content:flex-end}}',
    '@media print{.campus-home,.campus-acad-bar,.campus-due-pill,.cn-ret-bar,.cfb-box,.campus-ach-toast,.campus-name-gate-backdrop,.campus-xmas-snow,.campus-xmas-santa,.ch-xmas-hat,.cn-inv-stack,.cn-inv-box{display:none!important}}',
  ].join('');

  var DEFAULT_FB_EMAIL = 'okayell@hotmail.com';
  var GH_ISSUES_URL = 'https://github.com/okayell/okayell.github.io/issues/new';

  function fbEsc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fbCopyText(text) {
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return Promise.resolve(ok);
      } catch (e) { return Promise.resolve(false); }
    }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
    }
    return fallback();
  }

  // ---------- 意見回饋：靜態網頁（GitHub Pages／file://）按下送出就直接寄出，不讓使用者挑管道 ----------
  // 1) ntfy.sh 中轉頻道（免帳號、CORS 開放）：Cloudtop 校園後端每分鐘收件、存檔並寄信給站長；
  //    站長也可以用 ntfy App 訂閱同一個頻道，收到即時推播。
  // 2) ntfy 連不上時改走 FormSubmit（站長點過一次 FormSubmit 啟用信後即可直接寄信）。
  // 3) 兩條都失敗（例如離線）→ 存進本機佇列，恢復連線或下次開啟開心學園任一頁面時自動補寄。
  var FB_NTFY_TOPIC = 'okayell_campus_fb_0f3731b06b';
  var FB_QUEUE_KEY = 'okayell.campus.fbqueue.v1';
  var FB_MARK = '#開心學園意見回饋';

  function fbHashStr(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    return Math.abs(h);
  }

  function detectDeviceInfo() {
    var ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? String(navigator.userAgent) : '';
    var touch = (typeof navigator !== 'undefined' && navigator.maxTouchPoints) ? +navigator.maxTouchPoints : 0;
    var os = '未知系統';
    var m;
    if (/iPhone/i.test(ua)) {
      m = ua.match(/OS (\d+[._]\d+)/);
      os = 'iPhone' + (m ? ' (iOS ' + m[1].replace('_', '.') + ')' : '');
    } else if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && touch > 1)) {
      m = ua.match(/OS (\d+[._]\d+)/);
      os = 'iPad' + (m ? ' (iPadOS ' + m[1].replace('_', '.') + ')' : '');
    } else if (/Android/i.test(ua)) {
      m = ua.match(/Android (\d+(?:\.\d+)?)/i);
      os = 'Android' + (m ? ' ' + m[1] : '') + (/Mobile/i.test(ua) ? ' 手機' : ' 平板');
    } else if (/Windows NT/i.test(ua)) {
      os = 'Windows 桌機/筆電';
    } else if (/Macintosh|Mac OS X/i.test(ua)) {
      os = 'Mac 桌機/筆電';
    } else if (/CrOS/i.test(ua)) {
      os = 'Chromebook';
    } else if (/Linux/i.test(ua)) {
      os = 'Linux 桌機';
    }
    var br = '';
    if (/Line\//i.test(ua)) br = 'LINE 內建瀏覽器';
    else if (/Instagram/i.test(ua)) br = 'IG 內建瀏覽器';
    else if (/FBAN|FBAV/i.test(ua)) br = 'FB 內建瀏覽器';
    else if (/EdgA?\//i.test(ua)) br = 'Edge';
    else if (/CriOS\//i.test(ua) || (/Chrome\//i.test(ua) && !/Edg/i.test(ua))) br = 'Chrome';
    else if (/FxiOS\//i.test(ua) || /Firefox\//i.test(ua)) br = 'Firefox';
    else if (/Safari\//i.test(ua)) br = 'Safari';
    var vp = (typeof window !== 'undefined' && window.innerWidth && window.innerHeight)
      ? (window.innerWidth + '×' + window.innerHeight)
      : '';
    return [os, br, vp].filter(Boolean).join(' · ');
  }

  function formatAvatarLabel(av) {
    if (!av) return '';
    var s = String(av);
    if (s.indexOf('pkmn:') === 0) return '🌿';
    if (s === 'vip:hc_elder' || s === 'vip:up_carl') return '🎓';
    if (s.indexOf('vip:') === 0) return '👑';
    return s;
  }

  function getReporterInfo() {
    var lsRaw = {}, ckRaw = readStuCookie() || {};
    try { lsRaw = JSON.parse(window.localStorage.getItem(STU_KEY) || '{}') || {}; } catch (e) { lsRaw = {}; }
    var raw = Object.assign({}, ckRaw, lsRaw);
    var uid = String(raw.uid || ckRaw.uid || '').trim();
    var createdNew = false;
    if (!uid) {
      uid = 'stu_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
      createdNew = true;
    }
    var stuNo = String(raw.stuNo || ckRaw.stuNo || '').trim() || ('HC-' + (1000 + (fbHashStr(uid) % 9000)));
    if (createdNew || (!lsRaw.uid && !ckRaw.uid)) {
      var seed = Object.assign({}, lsRaw, { uid: uid, stuNo: stuNo, confirmed: !!raw.confirmed });
      try { window.localStorage.setItem(STU_KEY, JSON.stringify(seed)); } catch (e2) { /* ignore */ }
      if (!ckRaw.uid) writeStuCookie({ uid: uid, stuNo: stuNo, confirmed: !!raw.confirmed, name: raw.name || '' });
    }
    var rawName = String(raw.name || ckRaw.name || '').trim().slice(0, 20);
    var confirmed = !!((raw.confirmed === true || ckRaw.confirmed === true) && rawName && !TEST_NAMES[rawName]);
    var name = confirmed ? rawName : '';
    var av = formatAvatarLabel(raw.avatar || ckRaw.avatar || '');
    var title = String(raw.title || ckRaw.title || '').trim().slice(0, 32);
    var device = detectDeviceInfo();
    var shortTag = name ? (name + ' · ' + stuNo) : ('未命名 · ' + stuNo);
    var summary = name
      ? ((av ? av + ' ' : '') + name + '（學號 ' + stuNo + (title ? ' · 稱號：' + title : '') + ' · UID: ' + uid + '）')
      : ('未命名學員（學號 ' + stuNo + ' · UID: ' + uid + '）');
    return {
      confirmed: confirmed,
      name: name,
      avatar: av,
      stuNo: stuNo,
      uid: uid,
      title: title,
      device: device,
      shortTag: shortTag,
      summary: summary
    };
  }

  function wrapFeedbackFetch() {
    if (!window.fetch || window.fetch._campusFbWrapped) return;
    var origFetch = window.fetch;
    var wrapped = function (input, init) {
      try {
        var urlStr = typeof input === 'string' ? input : (input && input.url ? String(input.url) : '');
        var method = (init && init.method ? String(init.method) : (input && input.method ? String(input.method) : 'GET')).toUpperCase();
        if (method === 'POST' && /(^|\/)api\/feedback(\?|$)/i.test(urlStr) && init && typeof init.body === 'string') {
          recordFeedbackInAcademy();
          var parsed = JSON.parse(init.body);
          if (parsed && typeof parsed === 'object' && !parsed.reporter) {
            var rep = getReporterInfo();
            parsed.reporter = rep.summary;
            parsed.stu_name = rep.name;
            parsed.stu_no = rep.stuNo;
            parsed.stu_uid = rep.uid;
            parsed.stu_title = rep.title;
            parsed.device = rep.device;
            if (!parsed.page && window.location) {
              parsed.page = window.location.protocol === 'file:' ? '離線單一檔' : String(window.location.href).slice(0, 300);
            }
            init = Object.assign({}, init, { body: JSON.stringify(parsed) });
          }
        }
      } catch (e) { /* ignore non-JSON body */ }
      return origFetch.call(this, input, init);
    };
    wrapped._campusFbWrapped = true;
    window.fetch = wrapped;
  }

  /** Accepts sendStaticFeedback(opts) and the legacy sendStaticFeedback('工具名', payload) form. */
  function normalizeFeedback(opts, extra) {
    var o = {};
    var src = typeof opts === 'string' ? (extra || {}) : (opts || {});
    for (var k in src) if (Object.prototype.hasOwnProperty.call(src, k)) o[k] = src[k];
    var tool = typeof opts === 'string' ? opts : (o.toolTitle || o.toolName || o.tool);
    tool = String(tool || '開心學園');
    if (TOOL_MAP[tool] && TOOL_MAP[tool].name) tool = TOOL_MAP[tool].name;
    o.tool = tool;
    o.kindLabel = String(o.kindLabel || o.kind_label || o.categoryLabel || o.category || o.kind || '💬 意見回饋');
    o.title = String(o.title || o.subject || o.name || '').trim();
    o.description = String(o.description || o.message || o.content || o.desc || o.body || '').trim();
    return o;
  }

  function deliveryLinks(opts, extra) {
    var o = normalizeFeedback(opts, extra);
    var rep = o._rep || getReporterInfo();
    var email = o.email || DEFAULT_FB_EMAIL;
    var subject = '[' + o.tool + ' 意見回饋] ' + o.kindLabel + ' — ' + o.title + '（' + rep.shortTag + '）';
    var body = '工具名稱：' + o.tool + '\n回饋類型：' + o.kindLabel + '\n回饋學員：' + rep.summary + '\n使用裝置：' + rep.device + '\n標題：' + o.title + '\n\n內容描述：\n' + o.description + '\n';
    var copyPayload = '收件信箱：' + email + '\n主旨：' + subject + '\n\n' + body;
    return {
      email: email,
      subject: subject,
      body: body,
      copyPayload: copyPayload,
      mailto: 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body),
      gmail: 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(email) + '&su=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body),
      outlook: 'https://outlook.live.com/mail/0/deeplink/compose?to=' + encodeURIComponent(email) + '&subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body),
      github: (o.repoIssues || GH_ISSUES_URL) + '?title=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
    };
  }

  function twNowText() {
    return new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 19).replace('T', ' ');
  }

  function fetchWithTimeout(url, init, ms) {
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) { /* ignore */ } }, ms) : 0;
    if (ctrl) init.signal = ctrl.signal;
    return fetch(url, init).then(function (r) { clearTimeout(timer); return r; },
      function (err) { clearTimeout(timer); throw err; });
  }

  function utf8Len(s) {
    return typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(String(s)).length : String(s).length * 3;
  }

  /** ntfy.sh keeps messages ≤ 4096 bytes inline; clip long descriptions instead of turning them into attachments. */
  function utf8Clip(text, maxBytes) {
    var s = String(text || '');
    if (typeof TextEncoder === 'undefined') return s.length > maxBytes / 3 ? s.slice(0, Math.floor(maxBytes / 3)) + '…（內容過長已截斷）' : s;
    var enc = new TextEncoder();
    if (enc.encode(s).length <= maxBytes) return s;
    var lo = 0, hi = s.length;
    while (lo < hi) {
      var mid = (lo + hi + 1) >> 1;
      if (enc.encode(s.slice(0, mid)).length <= maxBytes - 48) lo = mid; else hi = mid - 1;
    }
    return s.slice(0, lo) + '…（內容過長已截斷）';
  }

  function fbViaNtfy(item) {
    var url = 'https://ntfy.sh/' + FB_NTFY_TOPIC + '?title=' + encodeURIComponent(String(item.subject).slice(0, 180)) + '&tags=speech_balloon';
    // text/plain body + query params = CORS "simple request" (no preflight); ntfy.sh answers with ACAO *.
    return fetchWithTimeout(url, { method: 'POST', body: item.message }, 8000)
      .then(function (r) { return !!(r && r.ok); }, function () { return false; });
  }

  function fbViaFormSubmit(item) {
    return fetchWithTimeout('https://formsubmit.co/ajax/' + item.email, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: item.subject,
        _template: 'table',
        _captcha: 'false',
        '工具名稱': item.tool,
        '回饋類型': item.kindLabel,
        '回饋學員': item.reporter || '未命名學員',
        '使用裝置': item.device || '',
        '標題': item.title,
        '內容描述': item.description,
        '送出時間': item.createdAt,
        '來源頁面': item.page
      })
    }, 10000).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        return !!(r.ok && (d.success === true || String(d.success).toLowerCase() === 'true'));
      });
    }, function () { return false; });
  }

  /** Resolves to the channel that accepted the item ('relay' | 'ntfy' | 'formsubmit'), or '' if none did. */
  function fbDeliver(item) {
    var relay = window.CAMPUS_FEEDBACK_RELAY || '';
    var first = relay
      ? fetchWithTimeout(relay, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(item) }, 8000)
        .then(function (r) { return !!(r && r.ok); }, function () { return false; })
      : Promise.resolve(false);
    return first.then(function (ok0) {
      if (ok0) return 'relay';
      return fbViaNtfy(item).then(function (ok) {
        if (ok) return 'ntfy';
        return fbViaFormSubmit(item).then(function (ok2) { return ok2 ? 'formsubmit' : ''; });
      });
    });
  }

  function fbQueueLoad() {
    try {
      var q = JSON.parse(localStorage.getItem(FB_QUEUE_KEY) || '[]');
      return Array.isArray(q) ? q : [];
    } catch (e) { return []; }
  }

  function fbQueueSave(q) {
    try {
      if (q.length) localStorage.setItem(FB_QUEUE_KEY, JSON.stringify(q.slice(-30)));
      else localStorage.removeItem(FB_QUEUE_KEY);
    } catch (e) { /* storage full or disabled */ }
  }

  var fbFlushing = null;
  /** Re-sends feedback queued while offline; runs on every page load and on the `online` event. */
  function flushFeedbackQueue() {
    if (fbFlushing) return fbFlushing;
    var q = fbQueueLoad();
    if (!q.length || (typeof navigator !== 'undefined' && navigator.onLine === false)) return Promise.resolve(0);
    var done = {}, sent = 0;
    fbFlushing = q.reduce(function (p, item) {
      return p.then(function () {
        return fbDeliver(item).then(function (ch) { if (ch) { done[item.qid] = 1; sent++; } });
      });
    }, Promise.resolve()).then(function () {
      fbQueueSave(fbQueueLoad().filter(function (x) { return !done[x.qid]; }));
      fbFlushing = null;
      return sent;
    }, function () { fbFlushing = null; return sent; });
    return fbFlushing;
  }

  var fbHandled = {};  // feedback content key → time handed to sendStaticFeedback (fallback de-duplication)
  function fbKey(o) { return [o.tool, o.kindLabel, o.title, o.description].join('\u0001'); }

  function sendStaticFeedback(opts, extra) {
    recordFeedbackInAcademy();
    var o = normalizeFeedback(opts, extra);
    var rep = getReporterInfo();
    o._rep = rep;
    fbHandled[fbKey(o)] = Date.now();
    var links = deliveryLinks(o);
    var loc = window.location;
    var item = {
      qid: 'fb' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      email: links.email,
      subject: links.subject,
      tool: o.tool,
      kindLabel: o.kindLabel,
      reporter: rep.summary,
      stuName: rep.name,
      stuNo: rep.stuNo,
      stuUid: rep.uid,
      stuTitle: rep.title,
      device: rep.device,
      title: o.title,
      description: o.description,
      createdAt: o.createdAt || twNowText(),
      page: loc.protocol === 'file:' ? '離線單一檔' : String(loc.origin + loc.pathname).slice(0, 300)
    };
    // Header + trailer always survive; only the description is clipped to keep the whole message ≤ 3,800 bytes.
    var head = '工具名稱：' + o.tool + '\n回饋類型：' + o.kindLabel + '\n回饋學員：' + rep.summary + '\n使用裝置：' + rep.device + '\n標題：' + o.title + '\n\n內容描述：\n';
    var tail = '\n送出時間：' + item.createdAt + '\n來源頁面：' + item.page +
      '\n學員UID：' + rep.uid + '\n學員學號：' + rep.stuNo +
      (rep.name ? '\n學員暱稱：' + rep.name : '') + '\n' + FB_MARK;
    item.message = head + utf8Clip(o.description, 3800 - utf8Len(head + tail)) + tail;
    return fbDeliver(item).then(function (ch) {
      if (ch) {
        flushFeedbackQueue();
        return { sent: true, channel: ch, links: links };
      }
      var q = fbQueueLoad();
      q.push(item);
      fbQueueSave(q);
      return { sent: false, queued: true, channel: 'queued', links: links };
    });
  }

  /**
   * Shown whenever a page's own sending failed (static send queued, or the local server could not mail):
   * no channel picker. If this exact feedback has not gone through sendStaticFeedback in the last 10 minutes,
   * deliver it now in the background, so 「會自動寄給站長」 is always true.
   */
  function fallbackHtml(opts) {
    if (opts && (opts.title || opts.description || opts.message || opts.content)) {
      var t = fbHandled[fbKey(normalizeFeedback(opts))];
      if (!t || Date.now() - t > 600000) sendStaticFeedback(opts);
    }
    return '<div class="cfb-box cfb-queued">' +
      '<div class="cfb-hd">✅ <b>已收到你的回饋！</b></div>' +
      '<div class="cfb-sub">系統會自動轉寄給站長；若目前網路不穩，會在恢復連線或下次開啟開心學園時自動補寄，不需要任何操作。</div>' +
      '</div>';
  }


  function injectCss() {
    if (document.getElementById('campusNavCss')) return;
    var st = document.createElement('style');
    st.id = 'campusNavCss';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- 12 月聖誕節慶輕點綴（全校 36 間學院共用；1/1 00:00 自動卸除零殘留） ---------- */
  var SEASONAL_KEY = 'okayell.campus.seasonal.v1';
  var navSnow = { canvas: null, ctx: null, flakes: [], raf: 0, lastTs: 0, w: 0, h: 0, dpr: 1, running: false, resizeBound: false };
  var navSeasonalActive = false;
  var navMidnightTimer = 0;

  function readNavXmasOverride() {
    try {
      var qs = (window.location && window.location.search) || '';
      var m = qs.match(/(?:^|[?&])xmas=([^&]*)/i);
      if (!m) return null;
      var v = decodeURIComponent(m[1] || '').toLowerCase();
      if (v === '1' || v === 'true' || v === 'on') return true;
      if (v === '0' || v === 'false' || v === 'off') return false;
    } catch (e) { /* ignore */ }
    return null;
  }

  function isNavXmasEnabled() {
    var ov = readNavXmasOverride();
    if (ov === true) return true;
    if (ov === false) return false;
    if (new Date().getMonth() !== 11) return false;
    try {
      var raw = window.localStorage ? localStorage.getItem(SEASONAL_KEY) : null;
      if (raw) {
        var o = JSON.parse(raw);
        if (o && o.xmas === false) return false;
      }
    } catch (e) { /* ignore */ }
    return true;
  }

  function navReducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { return false; }
  }

  function navHatHtml() {
    return '<span class="ch-xmas-hat" aria-hidden="true"><svg width="14" height="12" viewBox="0 0 24 20" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M4 15 C6 5, 14 2, 20 8 C17 9, 14 11, 13 15 Z" fill="#DC2626" stroke="#7F1D1D" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<rect x="2.5" y="13.5" width="13.5" height="4.2" rx="2.1" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.1"/>' +
      '<circle cx="20.2" cy="8.4" r="2.6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1"/>' +
      '</svg></span>';
  }

  function syncNavHomeHats(active) {
    var btns = document.querySelectorAll('.campus-home');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      var hat = b.querySelector('.ch-xmas-hat');
      if (active) {
        if (!hat) b.insertAdjacentHTML('afterbegin', navHatHtml());
      } else if (hat && hat.parentNode) {
        hat.parentNode.removeChild(hat);
      }
    }
  }

  var navSanta = { timer: 0, raf: 0, el: null, flying: false };

  function navHasSantaQuery() {
    try {
      var qs = (window.location && window.location.search) || '';
      return /(?:^|[?&])santa=1(?:&|$)/i.test(qs);
    } catch (e) { return false; }
  }

  function navReindeerSvg(tx, ty, isRudolph) {
    var nose = isRudolph
      ? '<circle cx="46.5" cy="14.5" r="5.6" fill="#EF4444" fill-opacity="0.28"/><circle cx="46.5" cy="14.5" r="2.6" fill="#EF4444" stroke="#991B1B" stroke-width="0.6"/>'
      : '<circle cx="46.2" cy="14.6" r="1.8" fill="#451A03"/>';
    return '<g transform="translate(' + tx + ',' + ty + ')">' +
      '<path d="M12,26 L4,36 M17,27 L11,39 M31,26 L38,35 M35,24 L44,30" stroke="#78350F" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M9,21 Q4,18 6,15 Q10,16 11,20 Z" fill="#FFFBEB" stroke="#92400E" stroke-width="0.7"/>' +
      '<ellipse cx="23" cy="23" rx="14" ry="7.2" transform="rotate(-6 23 23)" fill="#B45309" stroke="#451A03" stroke-width="1.15"/>' +
      '<path d="M25,16.5 L29,29.5" stroke="#DC2626" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="29.8" cy="24.2" r="2" fill="#FACC15" stroke="#92400E" stroke-width="0.6"/>' +
      '<path d="M31,20 Q36,13 39,11 L44,13 Q45,16 40,18 L35,23 Z" fill="#B45309" stroke="#451A03" stroke-width="1.1"/>' +
      '<ellipse cx="41.5" cy="14.2" rx="5.5" ry="3.7" transform="rotate(8 41.5 14.2)" fill="#C2641A" stroke="#451A03" stroke-width="1"/>' +
      '<path d="M38.5,10.5 L37.5,2.5 M38,6.5 L34.5,4.2 M40.2,10.8 L42.5,3.8 M41.5,7.2 L44.8,5.6" fill="none" stroke="#78350F" stroke-width="1.4" stroke-linecap="round"/>' +
      '<circle cx="41.2" cy="13.2" r="1" fill="#1E293B"/>' + nose + '</g>';
  }

  function navSantaSvg() {
    return '<svg viewBox="0 0 260 96" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M4,62 Q24,57 46,56" stroke="#FDE047" stroke-opacity="0.55" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 5"/>' +
      '<path d="M16,49 L17.3,52 L20.5,52.2 L18,54.2 L18.8,57.2 L16,55.5 L13.2,57.2 L14,54.2 L11.5,52.2 L14.7,52 Z" fill="#FACC15" fill-opacity="0.9"/>' +
      '<circle cx="28" cy="63" r="1.8" fill="#FDE047" fill-opacity="0.85"/>' +
      '<path d="M51,54 C46,44 50,30 61,28 C71,26 79,34 80,48 L78,56 Z" fill="#D97706" stroke="#78350F" stroke-width="1.2"/>' +
      '<rect x="65" y="34" width="13" height="12" rx="2" fill="#16A34A" stroke="#14532D" stroke-width="1"/>' +
      '<path d="M71.5,34 V46 M65,40 H78" stroke="#FDE047" stroke-width="1.5"/>' +
      '<rect x="52" y="40" width="12" height="11" rx="2" fill="#2563EB" stroke="#1E3A8A" stroke-width="1"/>' +
      '<path d="M58,40 V51 M52,45.5 H64" stroke="#FFFFFF" stroke-width="1.4"/>' +
      '<path d="M87,42 Q81,34 83,27" stroke="#DC2626" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="83" cy="26" r="2.9" fill="#16A34A" stroke="#14532D" stroke-width="0.9"/>' +
      '<path d="M84,54 C84,41 90,36 98,36 C106,36 111,42 111,54 Z" fill="#DC2626" stroke="#7F1D1D" stroke-width="1.2"/>' +
      '<path d="M87,48 H109" stroke="#1E293B" stroke-width="3"/><rect x="97" y="45.8" width="5" height="4.4" rx="0.9" fill="#FACC15"/>' +
      '<circle cx="98" cy="30" r="7.2" fill="#FDE6C4" stroke="#92400E" stroke-width="1"/>' +
      '<path d="M91,31 C91,41 97,45 103,41 C106,39 107,34 105,31 C102,34 95,34 91,31 Z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="0.9"/>' +
      '<circle cx="101" cy="28.6" r="1.1" fill="#1E293B"/>' +
      '<path d="M91,26 C92,16 102,15 105,24 Z" fill="#DC2626" stroke="#7F1D1D" stroke-width="1.1"/>' +
      '<path d="M92,22 C87,18 82,19 81,23" stroke="#DC2626" stroke-width="3.2" stroke-linecap="round"/>' +
      '<circle cx="80.5" cy="23.2" r="2.6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="0.8"/>' +
      '<rect x="90" y="23.4" width="15.5" height="3.6" rx="1.8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="0.8"/>' +
      '<path d="M104,42 L114,43" stroke="#DC2626" stroke-width="4.4" stroke-linecap="round"/>' +
      '<path d="M62,67 V75 M106,67 V75" stroke="#B45309" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M44,75 H124 Q137,75 139,62 Q139,57 134,58" fill="none" stroke="#F59E0B" stroke-width="3.1" stroke-linecap="round"/>' +
      '<path d="M47,50 C45,65 55,70 72,70 H116 C126,70 132,62 129,49 C123,46 116,49 110,54 H66 C56,54 53,46 47,50 Z" fill="#DC2626" stroke="#7F1D1D" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path d="M51,52 C56,56 62,56 70,56 H110 C116,56 122,52 127,51" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M56,63 Q84,67 118,62" fill="none" stroke="#FDE047" stroke-width="1.7" stroke-linecap="round" stroke-dasharray="6 3"/>' +
      '<path d="M115,43 Q142,49 175,44 Q202,41 232,37" fill="none" stroke="#F59E0B" stroke-width="1.4" stroke-linecap="round"/>' +
      navReindeerSvg(144, 24, false) + navReindeerSvg(202, 18, true) + '</svg>';
  }

  function stopNavSanta() {
    if (navSanta.raf) { cancelAnimationFrame(navSanta.raf); navSanta.raf = 0; }
    navSanta.flying = false;
    if (navSanta.el && navSanta.el.parentNode) navSanta.el.parentNode.removeChild(navSanta.el);
    navSanta.el = null;
  }

  function clearNavSantaTimer() {
    if (navSanta.timer) { clearTimeout(navSanta.timer); navSanta.timer = 0; }
  }

  function scheduleNavSanta(delayMs) {
    clearNavSantaTimer();
    if (!navSeasonalActive || navReducedMotion()) return;
    var ms = typeof delayMs === 'number' ? delayMs : (150000 + Math.random() * 180000);
    navSanta.timer = setTimeout(function () {
      navSanta.timer = 0;
      if (!navSeasonalActive || navReducedMotion()) return;
      if (document.hidden) { scheduleNavSanta(30000); return; }
      flyNavSanta();
    }, ms);
  }

  function flyNavSanta(opts) {
    opts = opts || {};
    if (!navSeasonalActive || !document.body) return false;
    if (!opts.force && navReducedMotion()) return false;
    stopNavSanta();
    var vw = Math.max(320, window.innerWidth || 1280);
    var vh = Math.max(320, window.innerHeight || 720);
    var w = vw <= 640 ? 136 : 176;
    var dir = typeof opts.dir === 'number' ? (opts.dir >= 0 ? 1 : -1) : (Math.random() < 0.5 ? 1 : -1);
    var baseY = Math.round(vh * (0.12 + Math.random() * 0.14));
    var waveAmp = vw <= 640 ? 10 : 14;
    var dur = opts.durationMs || (11500 + Math.random() * 2500);
    var el = document.createElement('div');
    el.id = 'campusNavSantaFlyby';
    el.className = 'campus-xmas-santa';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = navSantaSvg();
    document.body.appendChild(el);
    navSanta.el = el;
    navSanta.flying = true;
    var startX = dir > 0 ? (-w - 24) : (vw + 24);
    var endX = dir > 0 ? (vw + 24) : (-w - 24);
    function renderAt(p) {
      var x = startX + (endX - startX) * p;
      var ang = p * Math.PI * 2.2;
      var y = baseY + Math.sin(ang) * waveAmp;
      var slope = Math.cos(ang) * waveAmp * 2.2 * Math.PI / Math.max(1, Math.abs(endX - startX));
      var tilt = Math.max(-6, Math.min(6, Math.atan(slope) * 180 / Math.PI));
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scaleX(' + dir + ') rotate(' + (tilt * dir).toFixed(2) + 'deg)';
    }
    if (typeof opts.atProgress === 'number') {
      renderAt(Math.max(0, Math.min(1, opts.atProgress)));
      return true;
    }
    var t0 = 0;
    function step(ts) {
      if (!navSanta.flying || !navSanta.el) return;
      if (!t0) t0 = ts;
      var p = (ts - t0) / dur;
      if (p >= 1) { stopNavSanta(); scheduleNavSanta(); return; }
      renderAt(p);
      navSanta.raf = requestAnimationFrame(step);
    }
    renderAt(0);
    navSanta.raf = requestAnimationFrame(step);
    return true;
  }

  function sizeNavSnow() {
    if (!navSnow.canvas) return;
    var w = Math.max(1, window.innerWidth || 1024);
    var h = Math.max(1, window.innerHeight || 720);
    var dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    navSnow.w = w;
    navSnow.h = h;
    navSnow.dpr = dpr;
    navSnow.canvas.width = Math.round(w * dpr);
    navSnow.canvas.height = Math.round(h * dpr);
    var target = w <= 640 ? 12 : 22;
    while (navSnow.flakes.length < target) {
      var r = 1.0 + Math.random() * 1.4;
      navSnow.flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: r,
        vy: 11 + r * 7 + Math.random() * 6,
        vx: -3 + Math.random() * 6,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.22 + Math.random() * 0.22
      });
    }
    if (navSnow.flakes.length > target) navSnow.flakes.length = target;
  }

  function navSnowFrame(ts) {
    navSnow.raf = 0;
    if (!navSnow.running || !navSnow.canvas || !navSnow.ctx || document.hidden) {
      navSnow.lastTs = 0;
      return;
    }
    if (!navSnow.lastTs) navSnow.lastTs = ts;
    var rawDt = ts - navSnow.lastTs;
    if (rawDt < 40) {
      navSnow.raf = requestAnimationFrame(navSnowFrame);
      return;
    }
    var dt = Math.min(rawDt, 100) / 1000;
    navSnow.lastTs = ts;
    var ctx = navSnow.ctx, w = navSnow.w, h = navSnow.h, dpr = navSnow.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < navSnow.flakes.length; i++) {
      var f = navSnow.flakes[i];
      f.phase += dt * 1.1;
      f.x += (f.vx + Math.sin(f.phase) * 9) * dt;
      f.y += f.vy * dt;
      if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
      if (f.x < -8) f.x = w + 6;
      else if (f.x > w + 8) f.x = -6;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,' + f.alpha.toFixed(2) + ')';
      ctx.fill();
      ctx.strokeStyle = 'rgba(148,163,184,' + (f.alpha * 0.55).toFixed(2) + ')';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }
    navSnow.raf = requestAnimationFrame(navSnowFrame);
  }

  function mountNavSnow(active) {
    if (!active || navReducedMotion() || !document.body) {
      navSnow.running = false;
      if (navSnow.raf) { cancelAnimationFrame(navSnow.raf); navSnow.raf = 0; }
      if (navSnow.canvas && navSnow.canvas.parentNode) navSnow.canvas.parentNode.removeChild(navSnow.canvas);
      navSnow.canvas = null;
      navSnow.ctx = null;
      navSnow.flakes = [];
      return;
    }
    if (!navSnow.canvas || !document.contains(navSnow.canvas)) {
      var c = document.createElement('canvas');
      c.id = 'campusNavSnowCanvas';
      c.className = 'campus-xmas-snow';
      c.setAttribute('aria-hidden', 'true');
      document.body.appendChild(c);
      navSnow.canvas = c;
      navSnow.ctx = c.getContext('2d');
      navSnow.flakes = [];
    }
    navSnow.running = true;
    sizeNavSnow();
    if (!navSnow.resizeBound) {
      navSnow.resizeBound = true;
      window.addEventListener('resize', function () { if (navSnow.running) sizeNavSnow(); }, { passive: true });
    }
    if (!navSnow.raf && !document.hidden) {
      navSnow.lastTs = 0;
      navSnow.raf = requestAnimationFrame(navSnowFrame);
    }
  }

  function syncNavSeasonal() {
    var active = isNavXmasEnabled();
    navSeasonalActive = active;
    var root = document.documentElement;
    if (root) {
      if (active) root.setAttribute('data-campus-season', 'xmas');
      else root.removeAttribute('data-campus-season');
    }
    syncNavHomeHats(active);
    mountNavSnow(active);
    if (active) {
      if (!navSanta.flying && !navSanta.timer) scheduleNavSanta(navHasSantaQuery() ? 1200 : (35000 + Math.random() * 30000));
    } else {
      clearNavSantaTimer();
      stopNavSanta();
    }
    return active;
  }

  function scheduleNavMidnight() {
    if (navMidnightTimer) clearTimeout(navMidnightTimer);
    var now = new Date();
    var nextMid = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1, 0);
    var delay = Math.max(10000, Math.min(nextMid.getTime() - now.getTime(), 6 * 3600 * 1000));
    navMidnightTimer = setTimeout(function () {
      syncNavSeasonal();
      scheduleNavMidnight();
    }, delay);
  }

  function initNavSeasonal() {
    syncNavSeasonal();
    scheduleNavMidnight();
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (navSnow.raf) { cancelAnimationFrame(navSnow.raf); navSnow.raf = 0; }
        stopNavSanta();
      } else {
        syncNavSeasonal();
      }
    });
    window.addEventListener('focus', syncNavSeasonal);
    window.addEventListener('storage', function (e) {
      if (e && e.key === SEASONAL_KEY) syncNavSeasonal();
    });
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        var onMq = function () {
          if (navSeasonalActive) mountNavSnow(true);
          if (navReducedMotion()) { clearNavSantaTimer(); stopNavSanta(); }
          else if (navSeasonalActive && !navSanta.timer && !navSanta.flying) scheduleNavSanta();
        };
        if (mq.addEventListener) mq.addEventListener('change', onMq);
        else if (mq.addListener) mq.addListener(onMq);
      } catch (e) { /* ignore */ }
    }
  }

  function decorate(a, toolId) {
    a.href = campusUrl(toolId);
    a.classList.add('campus-home');
    a.removeAttribute('target');
    a.setAttribute('title', '回到開心學園 · 校園地圖');
    a.setAttribute('aria-label', '回到開心學園校園地圖');
    a.innerHTML = (isNavXmasEnabled() ? navHatHtml() : '') + '<span class="ch-ic" aria-hidden="true">🏫</span><span class="ch-txt">校園</span>';
  }

  function wireGoLinks(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var links = scope.querySelectorAll('[data-campus-go]');
    for (var i = 0; i < links.length; i++) {
      var el = links[i];
      var tid = el.getAttribute('data-campus-go');
      var h = el.getAttribute('data-campus-hash') || '';
      if (tid) {
        el.href = toolUrl(tid, h);
        el.removeAttribute('target');
      }
    }
  }

  function initAcademyAchievements(toolId) {
    if (!toolId || !TOOL_MAP[toolId]) return;
    var st = loadFunState();
    st.academyActs[toolId] = (st.academyActs[toolId] || 0) + 1;
    if (st.daily) {
      st.daily.visitedIds = isPlainObj(st.daily.visitedIds) ? st.daily.visitedIds : {};
      st.daily.visitedIds[toolId] = 1;
      st.daily.visit = Math.max(+st.daily.visit || 0, Object.keys(st.daily.visitedIds).length);
      st.daily.acts = (+st.daily.acts || 0) + 1;
    }
    saveFunState(st);
    setTimeout(function () { checkAcademyProgress(st, toolId); }, 600);

    // 輕量學習使用量統計（僅於正式公開站點運作，免載入任何外部 SDK；資料庫端 RLS 嚴格限制僅站長可查閱）
    var TELEM_URL = 'https://iquqalutsrdguuzafupk.supabase.co/rest/v1/rpc/record_academy_usage';
    var CONV_URL = 'https://iquqalutsrdguuzafupk.supabase.co/rest/v1/rpc/record_campus_event';
    var TELEM_KEY = 'sb_publishable_Az6mJt8DTdjxkZOOckdkTw_lFs-Cj59';
    var TELEM_AUTH_LS = 'sb-iquqalutsrdguuzafupk-auth-token';
    var TELEM_ACTOR_LS = 'okayell.campus.telem_actor.v1';
    var telemHost = String((window.location && window.location.hostname) || '').toLowerCase();
    var telemEnabled = !!(
      window.location &&
      window.location.protocol === 'https:' &&
      telemHost &&
      telemHost !== 'localhost' &&
      telemHost !== '127.0.0.1' &&
      !/\.googlers\.com$/i.test(telemHost) &&
      !isNavBot() &&
      !TELEM_BOT_UA_RE.test((typeof navigator !== 'undefined' && navigator.userAgent) || '') &&
      typeof fetch === 'function'
    );
    navInitAdPixels(telemEnabled);
    if (_navUtmDebugOn) setTimeout(function () { navRenderUtmDebug(toolId); }, 200);
    var tVisits = 1, tSec = 0, tActs = 0;
    var cumSec = 0, cumActs = 0, deepEngageSent = false;
    var utmRpcLegacy = false, convRpcMissing = false;
    try { if (window.sessionStorage.getItem('okayell.campus.ev_de_' + toolId) === '1') deepEngageSent = true; } catch (e0) { /* ignore */ }
    var fallbackActorId = '';
    // 真人訊號閘門：偵測到第一個使用者親自觸發的輸入事件前不上報（多數爬蟲載入頁面後不會有任何輸入）。
    // 不監聽 scroll：程式自動捲動也會觸發受信任的 scroll 事件。
    var humanSeen = false, firstFlushDue = false;
    var HUMAN_EVTS = ['pointerdown', 'touchstart', 'keydown', 'wheel', 'mousemove'];
    function onHumanSignal(e) {
      if (humanSeen || (e && e.isTrusted === false)) return;
      humanSeen = true;
      HUMAN_EVTS.forEach(function (n) { document.removeEventListener(n, onHumanSignal, true); });
      if (firstFlushDue) setTimeout(flushTelemetry, 0);
    }
    function isJwtFresh(token, expiresAtSec) {
      if (!token || typeof token !== 'string') return false;
      var nowMs = Date.now();
      if (typeof expiresAtSec === 'number' && expiresAtSec > 0) {
        return (expiresAtSec * 1000) > (nowMs + 30000);
      }
      try {
        var parts = token.split('.');
        if (parts.length !== 3) return false;
        var b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        while (b64.length % 4) b64 += '=';
        var claims = JSON.parse(window.atob(b64));
        if (claims && typeof claims.exp === 'number') {
          return (claims.exp * 1000) > (nowMs + 30000);
        }
      } catch (e) { return false; }
      return true;
    }
    function readSbJwt() {
      try {
        var raw = window.localStorage.getItem(TELEM_AUTH_LS);
        if (!raw) return '';
        var parsed = JSON.parse(raw);
        var tok = (parsed && typeof parsed.access_token === 'string') ? parsed.access_token : '';
        if (!isJwtFresh(tok, parsed && parsed.expires_at)) return '';
        return tok;
      } catch (e) { return ''; }
    }
    function readSbEmail() {
      try {
        var raw = window.localStorage.getItem(TELEM_AUTH_LS);
        if (!raw) return '';
        var parsed = JSON.parse(raw);
        var em = (parsed && parsed.user && typeof parsed.user.email === 'string') ? parsed.user.email.trim().toLowerCase() : '';
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) ? em : '';
      } catch (e) { return ''; }
    }
    function isNavNlSubscribed() {
      try {
        var cur = JSON.parse(window.localStorage.getItem('okayell.campus.newsletter.v1') || 'null');
        return !!(cur && cur.subscribed);
      } catch (e) { return false; }
    }
    function sendAcademyOneClickNl(email, acadId) {
      var clean = String(email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return Promise.resolve(false);
      var info = resolveNavActor();
      var stu = info.stu || {};
      var topics = ['lang_trivia', 'stock_finance', 'cinema_series'];
      if (acadId === 'stock' || acadId === 'us-stock' || acadId === 'finance' || acadId === 'crypto' || acadId === 'futures') topics = ['stock_finance'];
      else if (acadId === 'cinema' || acadId === 'series' || acadId === 'anime' || acadId === 'pop-music') topics = ['cinema_series'];
      else if (acadId === 'ai-agent' || acadId === 'claude-codex' || acadId === 'gemini-dev' || acadId === 'coding' || acadId === 'cloud-ops') topics = ['ai_tech'];
      else if (acadId === 'english' || acadId === 'japanese' || acadId === 'korean' || acadId === 'trivia') topics = ['lang_trivia'];
      else topics = ['home_life'];
      var payload = {
        action: 'subscribe',
        email: clean,
        topics: topics,
        majors: acadId ? [acadId] : [],
        name: (stu.confirmed && stu.name) ? String(stu.name).slice(0, 24) : '',
        uid: String(info.actorId || '').slice(0, 48),
        ts: Date.now()
      };
      try {
        window.localStorage.setItem('okayell.campus.newsletter.v1', JSON.stringify({
          email: clean, topics: topics, majors: payload.majors, subscribed: true, at: Date.now()
        }));
      } catch (e0) { /* ignore */ }
      trackNavConversion('newsletter_sub', { academyId: acadId, surface: 'academy_bar_oneclick', forceHuman: true });
      var reqNtfy = fetch('https://ntfy.sh/okayell_happy_campus_nl_v1', {
        method: 'POST',
        body: JSON.stringify(payload)
      }).then(function (r) { return r.ok; }).catch(function () { return false; });
      var reqSb = fetch(TELEM_URL.replace(/\/rest\/v1\/rpc\/.*$/, '/rest/v1/rpc/upsert_campus_newsletter'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': TELEM_KEY,
          'Authorization': 'Bearer ' + (readSbJwt() || TELEM_KEY)
        },
        body: JSON.stringify({
          p_email: clean,
          p_action: 'subscribe',
          p_topics: topics,
          p_majors: payload.majors,
          p_name: payload.name,
          p_uid: payload.uid
        })
      }).then(function (r) { return r.ok; }).catch(function () { return false; });
      return Promise.all([reqNtfy, reqSb]).then(function (res) { return !!(res[0] || res[1]); });
    }
    function getStableAnonActorId() {
      if (fallbackActorId) return fallbackActorId;
      try {
        var saved = String(window.localStorage.getItem(TELEM_ACTOR_LS) || '').trim();
        if (saved && saved.length >= 8) {
          fallbackActorId = saved;
          return fallbackActorId;
        }
      } catch (e0) { /* ignore */ }
      fallbackActorId = 'stu_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
      try { window.localStorage.setItem(TELEM_ACTOR_LS, fallbackActorId); } catch (e1) { /* ignore */ }
      return fallbackActorId;
    }
    function postTelemetry(url, payload, jwt, legacyPayload) {
      var headers = {
        'Content-Type': 'application/json',
        'apikey': TELEM_KEY,
        'Authorization': 'Bearer ' + (jwt || TELEM_KEY)
      };
      return fetch(url, {
        method: 'POST',
        headers: headers,
        body: payload,
        keepalive: true
      }).then(function (r) {
        if (r && r.status === 404) {
          if (legacyPayload) {
            utmRpcLegacy = true;
            return fetch(url, {
              method: 'POST',
              headers: headers,
              body: legacyPayload,
              keepalive: true
            }).catch(function () {});
          }
          if (url === CONV_URL) convRpcMissing = true;
          return;
        }
        // 若本地 JWT 剛好失效或過期被拒（401），立即改用匿名金鑰重送，確保不掉單
        if (r && r.status === 401 && jwt) {
          return fetch(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'apikey': TELEM_KEY,
              'Authorization': 'Bearer ' + TELEM_KEY
            },
            body: payload,
            keepalive: true
          }).catch(function () {});
        }
      }).catch(function () {});
    }
    function resolveNavActor() {
      var lsStu = {};
      try { lsStu = JSON.parse(window.localStorage.getItem(STU_KEY) || '{}') || {}; } catch (e0) { lsStu = {}; }
      var ckStu = readStuCookie() || {};
      var stu = (lsStu && lsStu.uid) ? lsStu : (ckStu && ckStu.uid) ? ckStu : lsStu;
      var actorId = String(stu.uid || '').trim() || getStableAnonActorId();
      return { stu: stu, actorId: actorId };
    }
    function trackNavConversion(eventName, opts) {
      opts = opts || {};
      var ev = String(eventName || '').trim().toLowerCase();
      if (ev !== 'deep_engage' && ev !== 'sign_up' && ev !== 'sponsor_click' && ev !== 'newsletter_sub') return;
      var acadId = String(opts.academyId || toolId || '').slice(0, 40);
      var surface = String(opts.surface || '').slice(0, 40);
      var info = resolveNavActor();
      var u = navGetUtm();
      var devKind = (/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (window.innerWidth && window.innerWidth <= 820)) ? 'mobile' : 'desktop';
      navFirePixels(ev, { academyId: acadId, surface: surface });
      var canSend = !!(telemEnabled && (humanSeen || opts.forceHuman) && !convRpcMissing && !TEST_UID_RE.test(info.actorId));
      _navDebugEvents.push({ name: ev, academyId: acadId, surface: surface, utm: u, ts: Date.now(), status: canSend ? 'sent' : 'local' });
      if (_navDebugEvents.length > 20) _navDebugEvents.shift();
      if (_navUtmDebugOn) navRenderUtmDebug(toolId);
      if (!canSend) return;
      var jwt = readSbJwt();
      var payload = JSON.stringify({
        p_actor_id: info.actorId,
        p_event_name: ev,
        p_academy_id: acadId,
        p_surface: surface,
        p_utm_source: u.utm_source || '',
        p_utm_medium: u.utm_medium || '',
        p_utm_campaign: u.utm_campaign || '',
        p_utm_content: u.utm_content || '',
        p_landing_path: u.landing || String((window.location && window.location.pathname) || '/').slice(0, 120),
        p_device_kind: devKind
      });
      postTelemetry(CONV_URL, payload, jwt, null);
    }
    _navTrackConvFn = trackNavConversion;
    var RET_DISMISS_LS = 'okayell.campus.ret_dismiss.v1';
    var IAB_DISMISS_LS = 'okayell.campus.iab_dismiss.v1';
    var retBarShown = false;
    function detectInAppBrowser() {
      try {
        var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
        return /FBAN|FBAV|FB_IAB|Line\/|Instagram|Threads|MicroMessenger/i.test(ua);
      } catch (e) { return false; }
    }
    function readDismissTs(k) {
      try { return +(window.localStorage.getItem(k) || 0) || 0; } catch (e) { return 0; }
    }
    function writeDismissTs(k) {
      try { window.localStorage.setItem(k, String(Date.now())); } catch (e) { /* ignore */ }
    }
    function showRetentionBarInternal(mode, forceShow) {
      if (!document.body) return false;
      if (!forceShow) {
        var sp = (window.location && window.location.search) || '';
        if (/[?&](shot|nomodal|bot)=1\b/i.test(sp)) return false;
        if (retBarShown || document.getElementById('cnRetBar')) return false;
      }
      var old = document.getElementById('cnRetBar');
      if (old) old.remove();
      var info = TOOL_MAP[toolId] || { name: '開心學園', icon: '🏫' };
      var isIab = mode === 'iab';
      var isNl = mode === 'newsletter';
      if (!forceShow) {
        if (isIab && Date.now() - readDismissTs(IAB_DISMISS_LS) < 7 * 86400 * 1000) return false;
        if (!isIab && Date.now() - readDismissTs(RET_DISMISS_LS) < 24 * 3600 * 1000) return false;
        if (mode === 'login' && readSbJwt()) return false;
        if (isNl && (isNavNlSubscribed() || !readSbEmail())) return false;
      }
      retBarShown = true;
      var bar = document.createElement('div');
      bar.id = 'cnRetBar';
      bar.className = 'cn-ret-bar' + (isIab ? ' is-iab' : '');
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-label', isIab ? '外開瀏覽器提醒' : (isNl ? '開啟站外學習提醒' : '保存學習進度提醒'));
      if (isIab) {
        var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
        var isAndroid = /Android/i.test(ua);
        var curU = currentShareUrl(toolId);
        var chromeHref = 'intent://' + curU.replace(/^https?:\/\//i, '') + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(curU) + ';end';
        bar.innerHTML =
          '<div class="cn-ret-txt">📱 你正在 App 內建瀏覽器開啟，紀錄容易遺失！' +
            (isAndroid ? '切到 <b>Chrome</b> 就能永久保存並加到手機桌面。' : '點右上角<b>「⋯ → 以 Safari 開啟」</b>就能永久保存並加到主畫面。') +
          '</div>' +
          '<div class="cn-ret-acts">' +
            (isAndroid ? '<a class="cn-ret-btn" data-cnret="chrome" href="' + fbEsc(chromeHref) + '">🌐 用 Chrome 開啟</a>' : '') +
            '<button type="button" class="cn-ret-btn" data-cnret="copy">📋 複製網址</button>' +
            '<button type="button" class="cn-ret-x" data-cnret="close" aria-label="關閉">✕</button>' +
          '</div>';
      } else if (isNl) {
        var sbEm = readSbEmail();
        bar.innerHTML =
          '<div class="cn-ret-txt">📬 順手開啟<b>「' + fbEsc(info.name) + '」每週精選與明日複習提醒</b>？直接寄到 ' + fbEsc(sbEm || '你的登入信箱') + '，隨時可退訂。</div>' +
          '<div class="cn-ret-acts">' +
            '<button type="button" class="cn-ret-btn" data-cnret="nl-sub">✉️ 1 鍵開啟</button>' +
            '<button type="button" class="cn-ret-x" data-cnret="close" aria-label="關閉">✕</button>' +
          '</div>';
      } else {
        var actShow = Math.max(cumActs, 1);
        var loginHref = campusBase() + '?login=1&from=' + encodeURIComponent(toolId);
        var nlHref = campusBase() + '?newsletter=1&from=' + encodeURIComponent(toolId);
        bar.innerHTML =
          '<div class="cn-ret-txt">🔥 你剛在<b>「' + fbEsc(info.name) + '」</b>完成 ' + actShow + ' 次練習！1 鍵登入保存進度＋領 <b>+15 點</b>，明天直接從這裡續讀。</div>' +
          '<div class="cn-ret-acts">' +
            '<a class="cn-ret-btn" data-cnret="login" href="' + fbEsc(loginHref) + '">☁️ 1 鍵保存進度</a>' +
            (!isNavNlSubscribed() ? '<a class="cn-ret-btn" data-cnret="nl-go" href="' + fbEsc(nlHref) + '" style="background:rgba(255,255,255,.16);color:#f8fafc">📬 週報</a>' : '') +
            '<button type="button" class="cn-ret-x" data-cnret="close" aria-label="關閉">✕</button>' +
          '</div>';
      }
      bar.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest ? ev.target.closest('[data-cnret]') : null;
        if (!b) return;
        var a = b.getAttribute('data-cnret');
        if (a === 'close') {
          writeDismissTs(isIab ? IAB_DISMISS_LS : RET_DISMISS_LS);
          bar.remove();
        } else if (a === 'copy') {
          var u = currentShareUrl(toolId);
          fbCopyText(u).then(function (ok) {
            showNavToast(ok ? '已複製網址！貼到 Chrome / Safari 開啟即可保存進度並加入桌面' : u, '已複製網址', '📋');
          });
          trackNavConversion('retention_cta', { academyId: toolId, surface: 'iab_copy' });
        } else if (a === 'login' || a === 'nl-go') {
          markInternalNav();
          trackNavConversion('retention_cta', { academyId: toolId, surface: a === 'login' ? 'academy_bar_login' : 'academy_bar_nl' });
        } else if (a === 'nl-sub') {
          var em = readSbEmail();
          b.disabled = true;
          b.textContent = '開通中…';
          sendAcademyOneClickNl(em, toolId).then(function () {
            bar.remove();
            showNavToast('已開通「' + info.name + '」每週精選電子報與明日複習提醒（' + em + '）！', '站外提醒已開通', '📬');
          });
        }
      });
      document.body.appendChild(bar);
      return true;
    }
    _navShowRetBarFn = function (mode) { return showRetentionBarInternal(mode || 'login', true); };
    function maybeTriggerNavDeepEngage() {
      if (!humanSeen) return;
      if (!deepEngageSent && cumSec >= 60 && cumActs >= 3) {
        deepEngageSent = true;
        try { window.sessionStorage.setItem('okayell.campus.ev_de_' + toolId, '1'); } catch (e0) { /* ignore */ }
        trackNavConversion('deep_engage', { academyId: toolId, surface: 'auto_60s_3acts' });
      }
      if (!retBarShown) {
        if (detectInAppBrowser() && (cumActs >= 2 || cumSec >= 20)) {
          showRetentionBarInternal('iab', false);
        } else if (!readSbJwt() && (cumActs >= 5 || cumSec >= 90)) {
          showRetentionBarInternal('login', false);
        } else if (readSbJwt() && readSbEmail() && !isNavNlSubscribed() && (cumActs >= 4 || cumSec >= 60)) {
          showRetentionBarInternal('newsletter', false);
        }
      }
    }
    function countAcadAchs(funSt) {
      var badges = (funSt && funSt.badges) || {};
      var ids = Object.keys(badges);
      if (!ids.length) return 0;
      var list = TOOL_ACH_MAP[toolId];
      var pref = (TOOL_MAP[toolId] && TOOL_MAP[toolId].achPrefix) || '';
      if (!pref && Array.isArray(list) && list.length) {
        var m = /^([a-z]+_[a-z0-9]+_)\d+$/.exec(list[0]);
        if (m) pref = m[1];
      }
      var cnt = 0;
      for (var i = 0; i < ids.length; i++) {
        var id = ids[i];
        if (!badges[id]) continue;
        if (ACAD_ACH[id] && ACAD_ACH[id].tool === toolId) cnt++;
        else if (Array.isArray(list) && list.indexOf(id) >= 0) cnt++;
        else if (pref && id.indexOf(pref) === 0) cnt++;
        else if (toolId === 'hot-topics' && /^(?:ht_|sec_ht_|sup_ht_)/.test(id)) cnt++;
      }
      return cnt;
    }
    function flushTelemetry() {
      if (!telemEnabled || !humanSeen || (!tVisits && !tSec && !tActs)) return;
      var sendV = tVisits, sendS = tSec, sendA = tActs;
      tVisits = 0; tSec = 0; tActs = 0;
      try {
        var info = resolveNavActor();
        var stu = info.stu;
        var actorId = info.actorId;
        if (TEST_UID_RE.test(actorId)) return;
        var sName = (stu.confirmed === true && stu.name) ? String(stu.name).trim().slice(0, 24) : '';
        if (sName && TEST_NAMES[sName]) return;
        var sNo = String(stu.stuNo || '').trim().slice(0, 24);
        var devKind = (/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (window.innerWidth && window.innerWidth <= 820)) ? 'mobile' : 'desktop';
        var curFun = loadFunState();
        var jwt = readSbJwt();
        var baseObj = {
          p_actor_id: actorId,
          p_academy_id: toolId,
          p_student_name: sName,
          p_stu_no: sNo,
          p_add_visits: sendV,
          p_add_sec: sendS,
          p_add_acts: sendA,
          p_ach_count: countAcadAchs(curFun),
          p_device_kind: devKind
        };
        var legacyPayload = JSON.stringify(baseObj);
        if (utmRpcLegacy) {
          postTelemetry(TELEM_URL, legacyPayload, jwt, null);
        } else {
          var u = navGetUtm();
          var fullPayload = JSON.stringify(Object.assign({}, baseObj, {
            p_utm_source: u.utm_source || '',
            p_utm_medium: u.utm_medium || '',
            p_utm_campaign: u.utm_campaign || '',
            p_utm_content: u.utm_content || ''
          }));
          postTelemetry(TELEM_URL, fullPayload, jwt, legacyPayload);
        }
      } catch (e) { /* 靜默忽略網路或無痕錯誤 */ }
    }
    if (telemEnabled) {
      HUMAN_EVTS.forEach(function (n) { document.addEventListener(n, onHumanSignal, { capture: true, passive: true }); });
      setTimeout(function () { firstFlushDue = true; flushTelemetry(); }, 8000);
      setInterval(function () { if (!document.hidden) flushTelemetry(); }, 60000);
    }

    // 每 5 秒累計該學院與全校學習時數（含今日學習任務秒數與跨午夜自動重置）
    setInterval(function () {
      if (document.hidden) return;
      tSec += 5;
      cumSec += 5;
      maybeTriggerNavDeepEngage();
      var cur = loadFunState();
      cur.studySec = (cur.studySec || 0) + 5;
      cur.academySec[toolId] = (cur.academySec[toolId] || 0) + 5;
      if (cur.daily) {
        cur.daily.visitedIds = isPlainObj(cur.daily.visitedIds) ? cur.daily.visitedIds : {};
        cur.daily.visitedIds[toolId] = 1;
        cur.daily.visit = Math.max(+cur.daily.visit || 0, Object.keys(cur.daily.visitedIds).length);
        var nextDailySec = Math.max(+cur.daily.study || 0, +cur.daily.studySec || 0) + 5;
        cur.daily.studySec = nextDailySec;
        cur.daily.study = nextDailySec;
      }
      saveFunState(cur);
      checkAcademyProgress(cur, toolId);
    }, 5000);

    // 在學院內每次互動點擊（練習題、播放音訊、切換篩選、送出表單）累積實作次數
    // 點擊當下只記數，300ms 後（或離開頁面前）合併寫入一次，避免每次點擊都同步解析／寫回 localStorage 與 cookie
    var pendingActs = 0, pendingTrivia = false, actTimer = 0;
    function flushActs() {
      clearTimeout(actTimer);
      actTimer = 0;
      if (!pendingActs && !pendingTrivia) return;
      tActs += pendingActs;
      cumActs += pendingActs;
      maybeTriggerNavDeepEngage();
      var cur = loadFunState();
      cur.academyActs[toolId] = (cur.academyActs[toolId] || 0) + pendingActs;
      if (cur.daily) cur.daily.acts = (+cur.daily.acts || 0) + pendingActs;
      if (pendingTrivia) cur.triviaSubmitted = true;
      pendingActs = 0;
      pendingTrivia = false;
      saveFunState(cur);
      checkAcademyProgress(cur, toolId);
    }
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest
        ? e.target.closest('button, .btn, [role="button"], .quiz-opt, .opt-btn, .card, .tab, [data-act]')
        : null;
      if (!t || t.classList.contains('campus-home')) return;
      pendingActs++;
      if (toolId === 'trivia' && (t.id === 'subSubmitBtn' || /投稿/.test(t.textContent || ''))) {
        var form = t.closest ? t.closest('form') : null;
        if (form || t.type === 'submit') pendingTrivia = true;
      }
      if (!actTimer) actTimer = setTimeout(flushActs, 300);
    }, true);
    window.addEventListener('pagehide', function () { flushActs(); flushTelemetry(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) { flushActs(); flushTelemetry(); } });
  }


  function ensureAcademyIcon(toolId) {
    var cr = toolId && ACADEMY_CRESTS[toolId];
    if (!cr) return;
    try {
      var head = document.head || document.getElementsByTagName('head')[0];
      if (head && !head.querySelector('link[rel="icon"]')) {
        var lk = document.createElement('link');
        lk.rel = 'icon';
        lk.type = 'image/svg+xml';
        lk.href = cr.url;
        head.appendChild(lk);
      }
    } catch (e) { /* ignore */ }
    try {
      var hdr = document.querySelector('header, .topbar, .top-hdr, .site-header, .app-header, .top-header');
      if (!hdr) return;
      var logoEl = hdr.querySelector('.brand-logo, .brand-icon');
      if (logoEl && !logoEl.getAttribute('data-campus-crest')) {
        logoEl.setAttribute('data-campus-crest', toolId);
        logoEl.classList.add('campus-crest-host');
        logoEl.innerHTML = cr.svg;
        return;
      }
      var brandLink = hdr.querySelector('a.brand');
      if (brandLink && !brandLink.querySelector('.campus-brand-crest, .brand-logo, .brand-icon')) {
        var txt = (brandLink.textContent || '').replace(/^[\s\uD800-\uDBFF\uDC00-\uDFFF\u2600-\u27BF\uFE0F]+/, '').trim();
        brandLink.innerHTML = '<span class="campus-brand-crest" aria-hidden="true">' + cr.svg + '</span><span>' + fbEsc(txt || TOOL_MAP[toolId].name) + '</span>';
      }
    } catch (e) { /* ignore */ }
  }

  var LINE_SHARE_TOOLS = {
    'real-estate': { tag: '買房看屋前先查這篇！預售履保、中古驗屋、房貸試算一次看懂', hash: '' },
    'cooking': { tag: '今晚煮什麼？107 道家常與世界食譜＋廚藝基本功免費查', hash: '' },
    'health-care': { tag: '居家必存醫療保健室：急救 SOP、常備藥與就醫紅旗分流指南', hash: '' },
    'cinema': { tag: '週末看什麼電影？每週院線現正上映＋跨年代影史精選片單', hash: '' },
    'series': { tag: '劇荒救星！七大串流平台每週熱播＋無雷分季避雷雷達', hash: '' }
  };

  function currentShareUrl(toolId, customUrl) {
    if (customUrl) return String(customUrl);
    try {
      var loc = window.location;
      if (loc && (loc.protocol === 'http:' || loc.protocol === 'https:') && !isLocalHost(loc)) {
        return loc.href;
      }
    } catch (e) { /* ignore */ }
    var info = TOOL_MAP[toolId];
    var h = (window.location && window.location.hash) || '';
    if (info && info.path) return PUBLIC_CAMPUS + info.path + h;
    return PUBLIC_CAMPUS + h;
  }

  function showNavToast(msg, title, icon) {
    if (!document.body) return;
    var el = document.querySelector('.campus-ach-toast.nav-share-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'campus-ach-toast nav-share-toast';
      document.body.appendChild(el);
    }
    el.innerHTML = '<span class="cat-ic">' + fbEsc(icon || '💚') + '</span><span class="cat-body"><b>' + fbEsc(title || '分享提示') + '</b><span>' + fbEsc(msg) + '</span></span>';
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('show'); }, 2800);
  }

  function shareToLinePublic(opts) {
    opts = opts || {};
    var tid = opts.toolId || window.CAMPUS_TOOL_ID || '';
    var info = TOOL_MAP[tid] || { name: '開心學園', icon: '🏫' };
    var meta = LINE_SHARE_TOOLS[tid] || {};
    var url = currentShareUrl(tid, opts.url);
    var title = opts.title || (document.title || ('開心學園 · ' + info.name));
    var text = opts.text || ((info.icon || '🏫') + ' ' + info.name + '｜' + (meta.tag || '免費互動學習與生活工具'));
    var full = text + '\n' + url;
    var lineHref = 'https://social-plugins.line.me/lineit/share?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(text);
    var isMob = typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
    try {
      var w;
      if (isMob) {
        w = window.open(lineHref, '_blank');
      } else {
        var pw = 520, ph = 660;
        var sx = typeof window.screenX === 'number' ? window.screenX : (window.screenLeft || 0);
        var sy = typeof window.screenY === 'number' ? window.screenY : (window.screenTop || 0);
        var ow = window.outerWidth || (screen && screen.availWidth) || 1280;
        var oh = window.outerHeight || (screen && screen.availHeight) || 800;
        var left = Math.max(0, Math.round(sx + (ow - pw) / 2));
        var top = Math.max(0, Math.round(sy + (oh - ph) / 2));
        w = window.open(
          lineHref,
          'happyCampusLineShare',
          'width=' + pw + ',height=' + ph + ',left=' + left + ',top=' + top + ',resizable=yes,scrollbars=yes'
        );
      }
      if (w) {
        try { w.opener = null; w.focus(); } catch (e0) { /* ignore */ }
        showNavToast(isMob
          ? '已開啟 LINE 分享，請挑選好友或群組傳送！'
          : '已開啟 LINE 分享視窗！點下方「Chat」即可挑選好友或群組傳送');
        return Promise.resolve({ ok: true, channel: 'line' });
      }
    } catch (e) { /* ignore */ }
    return fbCopyText(full).then(function (ok) {
      showNavToast(ok ? '已複製分享文案與連結，貼到 LINE 就能傳給親友！' : url);
      return { ok: ok, channel: 'copy' };
    });
  }

  function sharePublic(opts) {
    opts = opts || {};
    var tid = opts.toolId || window.CAMPUS_TOOL_ID || '';
    var info = TOOL_MAP[tid] || { name: '開心學園', icon: '🏫' };
    var meta = LINE_SHARE_TOOLS[tid] || {};
    var url = currentShareUrl(tid, opts.url);
    var title = opts.title || (document.title || ('開心學園 · ' + info.name));
    var text = opts.text || ((info.icon || '🏫') + ' ' + info.name + '｜' + (meta.tag || '免費互動學習與生活工具'));
    if (opts.preferLine) return shareToLinePublic({ toolId: tid, url: url, title: title, text: text });
    if (typeof navigator !== 'undefined' && navigator.share) {
      return navigator.share({ title: title, text: text, url: url }).then(function () {
        return { ok: true, channel: 'native' };
      }).catch(function (err) {
        if (err && err.name === 'AbortError') return { ok: false, channel: 'abort' };
        return shareToLinePublic({ toolId: tid, url: url, title: title, text: text });
      });
    }
    return shareToLinePublic({ toolId: tid, url: url, title: title, text: text });
  }

  function injectAcademyLineShare(toolId) {
    if (!toolId || !LINE_SHARE_TOOLS[toolId] || !document.body) return;
    if (document.querySelector('.campus-line-share')) return;
    var homeBtn = document.querySelector('[data-campus-home]');
    if (!homeBtn || !homeBtn.parentNode) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'campus-line-share';
    btn.setAttribute('data-campus-line-share', toolId);
    btn.title = '用 LINE 分享給親友（或複製分享連結）';
    btn.setAttribute('aria-label', '用 LINE 分享本頁給親友');
    btn.innerHTML =
      '<span class="cls-ic" aria-hidden="true">' +
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3C6.5 3 2 6.6 2 11c0 3.9 3.5 7.2 8.2 7.9.3.1.8.2.9.5.1.3.1.7 0 1l-.3 1.5c-.1.4-.3 1.4 1.2.8 1.5-.6 8.1-4.8 11-8.2C24 13.4 22 12.2 22 11c0-4.4-4.5-8-10-8z"/></svg>' +
      '</span><span class="cls-txt">LINE 分享</span>';
    btn.addEventListener('click', function () {
      shareToLinePublic({ toolId: toolId });
    });
    if (homeBtn.nextSibling) homeBtn.parentNode.insertBefore(btn, homeBtn.nextSibling);
    else homeBtn.parentNode.appendChild(btn);
  }

  function isDirectRoomInviteUrl() {
    try {
      var qs = (window.location && window.location.search) || '';
      var h = (window.location && window.location.hash) || '';
      if (/(^|[?&])(room|invite|match|join|table|game|code)=/i.test(qs)) return true;
      if (/(?:[?&/](room|invite|match|join|table)=|#\/?(online|room|duel|match|table|join)\b)/i.test(h)) return true;
    } catch (e) { /* ignore */ }
    return false;
  }

  function isStudentClaimed() {
    var lsStu = {}, ckStu = readStuCookie() || {}, legacyStu = {};
    try { lsStu = JSON.parse(window.localStorage.getItem(STU_KEY) || '{}') || {}; } catch (e) { lsStu = {}; }
    try { legacyStu = JSON.parse(window.localStorage.getItem('campus_student_v1') || '{}') || {}; } catch (e2) { legacyStu = {}; }
    var candName = String((lsStu.confirmed && lsStu.name) || (ckStu.confirmed && ckStu.name) || legacyStu.name || '').trim();
    if (candName && !TEST_NAMES[candName] && !/^訪客\s*#/i.test(candName) && (lsStu.confirmed || ckStu.confirmed || legacyStu.name)) {
      if (!lsStu.confirmed || !lsStu.name) {
        var synced = Object.assign({}, ckStu, lsStu, {
          uid: lsStu.uid || ckStu.uid || legacyStu.id || ('stu_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7)),
          stuNo: lsStu.stuNo || ckStu.stuNo || String(1000 + Math.floor(Math.random() * 9000)),
          name: candName.slice(0, 16),
          avatar: lsStu.avatar || ckStu.avatar || legacyStu.avatar || '🧑‍🎓',
          title: lsStu.title || ckStu.title || '🌱 開心學園新生',
          confirmed: true,
          guest: false,
        });
        try { window.localStorage.setItem(STU_KEY, JSON.stringify(synced)); } catch (e3) { /* ignore */ }
        writeStuCookie(synced);
      }
      return true;
    }
    return false;
  }

  function openAcademyNameModal(toolId) {
    if (!toolId || !TOOL_MAP[toolId] || !document.body) return;
    if (document.getElementById('campusAcademyNameGate')) return;
    var lsStu = {}, ckStu = readStuCookie() || {};
    try { lsStu = JSON.parse(window.localStorage.getItem(STU_KEY) || '{}') || {}; } catch (e) { lsStu = {}; }
    var tInfo = TOOL_MAP[toolId] || { name: '開心學園', icon: '🏫' };
    var totalAcad = Object.keys(TOOL_MAP).length;
    var avList = ['🧑‍🎓', '🦊', '🐱', '🐶', '🐼', '🐰', '🦉', '🐧', '🦄', '🐉', '🍀', '🧋'];
    var pickedAv = (lsStu && lsStu.avatar) || (ckStu && ckStu.avatar) || '🧑‍🎓';
    if (avList.indexOf(pickedAv) < 0) pickedAv = '🧑‍🎓';

    var wrap = document.createElement('div');
    wrap.id = 'campusAcademyNameGate';
    wrap.className = 'campus-name-gate-backdrop';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.innerHTML =
      '<div class="campus-name-gate-card">' +
        '<div class="campus-name-gate-hd"><span class="cng-ic">' + fbEsc(tInfo.icon || '🏫') + '</span>' +
          '<h3>認領學員名牌</h3>' +
          '<button type="button" class="campus-name-gate-x" id="cngCloseBtn" aria-label="先逛逛">✕</button></div>' +
        '<p class="campus-name-gate-sub">現在就可以先體驗「' + fbEsc(tInfo.name) + '」！設定專屬暱稱與頭像後，你的學習紀錄、成就點數與座駕會在全校 ' + totalAcad + ' 間學院與校園地圖自動同步（取名後享有 1 次免費改名機會）。紀錄只存在這台裝置；想永久保存並領 +15 點，請<a href="' + fbEsc(campusUrl(toolId) + '&welcome=1') + '">回校園地圖登入帳號</a>。</p>' +
        '<label class="campus-name-gate-lbl">1. 選擇你的學員頭像</label>' +
        '<div class="campus-name-gate-avs">' +
          avList.map(function (av) {
            return '<button type="button" class="campus-name-gate-av' + (av === pickedAv ? ' on' : '') + '" data-cng-av="' + fbEsc(av) + '">' + fbEsc(av) + '</button>';
          }).join('') +
        '</div>' +
        '<label class="campus-name-gate-lbl" for="cngNameInput">2. 輸入你的學員暱稱（2～16 字）</label>' +
        '<input id="cngNameInput" class="campus-name-gate-inp" type="text" maxlength="16" placeholder="例如：小傑夫、Livia、阿哲…" autocomplete="off">' +
        '<div id="cngErrMsg" class="campus-name-gate-err"></div>' +
        '<button type="button" id="cngSubmitBtn" class="campus-name-gate-btn">🎓 完成認領並同步全校進度</button>' +
        '<button type="button" id="cngSkipBtn" class="campus-name-gate-skip">🌱 先當訪客逛逛，等會再取名</button>' +
      '</div>';
    document.body.appendChild(wrap);

    var inp = wrap.querySelector('#cngNameInput');
    var errEl = wrap.querySelector('#cngErrMsg');
    var subBtn = wrap.querySelector('#cngSubmitBtn');
    var skipBtn = wrap.querySelector('#cngSkipBtn');
    var closeBtn = wrap.querySelector('#cngCloseBtn');

    function closeGate() {
      document.removeEventListener('keydown', onEsc);
      wrap.remove();
    }
    function onEsc(ev) {
      if (ev.key === 'Escape') closeGate();
    }
    document.addEventListener('keydown', onEsc);

    wrap.addEventListener('click', function (e) {
      if (e.target === wrap) { closeGate(); return; }
      var avBtn = e.target && e.target.closest ? e.target.closest('[data-cng-av]') : null;
      if (!avBtn) return;
      pickedAv = avBtn.getAttribute('data-cng-av') || '🧑‍🎓';
      var all = wrap.querySelectorAll('[data-cng-av]');
      for (var i = 0; i < all.length; i++) {
        all[i].classList.toggle('on', all[i] === avBtn);
      }
    });

    function submitGate() {
      var val = String((inp && inp.value) || '').trim();
      if (val.length < 2) {
        if (errEl) errEl.textContent = '⚠️ 請輸入至少 2 個字的學員暱稱喔！';
        if (inp) inp.focus();
        return;
      }
      if (TEST_NAMES[val] || /^訪客\s*#?/i.test(val)) {
        if (errEl) errEl.textContent = '⚠️ 請使用專屬暱稱，不要使用「訪客」或預設測試名稱喔！';
        if (inp) inp.focus();
        return;
      }
      var curLs = {}, curCk = readStuCookie() || {};
      try { curLs = JSON.parse(window.localStorage.getItem(STU_KEY) || '{}') || {}; } catch (e) { curLs = {}; }
      var uid = curLs.uid || curCk.uid || ('stu_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7));
      var stuNo = curLs.stuNo || curCk.stuNo || String(1000 + Math.floor(Math.random() * 9000));
      var saved = Object.assign({}, curCk, curLs, {
        uid: uid,
        stuNo: stuNo,
        name: val.slice(0, 16),
        avatar: pickedAv,
        title: curLs.title || curCk.title || '🌱 開心學園新生',
        carId: curLs.carId || curCk.carId || 'campus-bike',
        confirmed: true,
        guest: false,
        renameCount: 0,
      });
      try { window.localStorage.setItem(STU_KEY, JSON.stringify(saved)); } catch (e2) { /* ignore */ }
      writeStuCookie(saved);
      var gp = document.querySelector('.campus-guest-pill');
      if (gp) gp.remove();
      closeGate();
      ensureNavInviteSubscribed();
      sendPresenceHeartbeat(toolId, { forceRemote: true, event: 'join' });
    }

    if (subBtn) subBtn.addEventListener('click', submitGate);
    if (skipBtn) skipBtn.addEventListener('click', closeGate);
    if (closeBtn) closeBtn.addEventListener('click', closeGate);
    if (inp) {
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) {
          e.preventDefault();
          submitGate();
        }
      });
      setTimeout(function () { try { inp.focus(); } catch (e) { /* ignore */ } }, 80);
    }
  }

  function ensureAcademyNameGate(toolId) {
    if (!toolId || !TOOL_MAP[toolId] || !document.body) return;
    var qs = (window.location && window.location.search) || '';
    var forceGate = /(^|[?&])welcome=1(&|$)/.test(qs);
    // 對弈房間／好友邀請連結一律免閘門直接入座，無任何阻礙
    if (!forceGate && isDirectRoomInviteUrl()) return;
    if (!forceGate && (isNavBot() || /(^|[?&])(shot|nomodal|bot)=1(&|$)/.test(qs))) return;
    if (isStudentClaimed()) return;
    // 軟訪客制：不強制彈窗擋路！僅在 ?welcome=1 顯式要求時開啟；平日於校園按鈕旁掛輕量「🌱 認領名牌」膠囊
    if (forceGate) {
      openAcademyNameModal(toolId);
      return;
    }
    if (document.querySelector('.campus-guest-pill')) return;
    var homeBtn = document.querySelector('[data-campus-home]');
    if (!homeBtn || !homeBtn.parentNode) return;
    var pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'campus-guest-pill';
    if (homeBtn.getAttribute('data-campus-theme') === 'dark') pill.setAttribute('data-campus-theme', 'dark');
    pill.title = '目前為訪客試玩模式：點此認領學員名牌；回校園地圖登入帳號可永久保存紀錄並領 +15 點';
    pill.innerHTML = '<span>🪪</span><span class="cgp-txt">認領名牌</span>';
    pill.addEventListener('click', function () { openAcademyNameModal(toolId); });
    if (homeBtn.nextSibling) homeBtn.parentNode.insertBefore(pill, homeBtn.nextSibling);
    else homeBtn.parentNode.appendChild(pill);
  }

  function init() {
    injectCss();
    var toolId = window.CAMPUS_TOOL_ID || '';
    var nodes = document.querySelectorAll('[data-campus-home]');
    if (nodes.length) {
      for (var i = 0; i < nodes.length; i++) {
        var id = nodes[i].getAttribute('data-campus-home') || toolId;
        if (!toolId) toolId = id;
        decorate(nodes[i], id);
      }
    } else if (document.body) {
      var a = document.createElement('a');
      a.className = 'campus-home floating';
      document.body.appendChild(a);
      decorate(a, toolId);
    }
    wireGoLinks(document);
    if (window.MutationObserver && document.body) {
      // 只處理新插入的節點（SPA 每次重繪不再整份文件 querySelectorAll）；點擊時仍會再補一次 href
      var mo = new MutationObserver(function (recs) {
        for (var r = 0; r < recs.length; r++) {
          var added = recs[r].addedNodes;
          for (var k = 0; k < added.length; k++) {
            var n = added[k];
            if (n.nodeType !== 1) continue;
            if (n.hasAttribute('data-campus-go')) wireGoLinks(n.parentNode);
            else if (n.firstElementChild) wireGoLinks(n);
          }
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
    document.addEventListener('click', function (e) {
      var cp = e.target && e.target.closest ? e.target.closest('[data-campus-fb-copy]') : null;
      if (cp) {
        e.preventDefault();
        var txt = cp.getAttribute('data-campus-fb-copy') || '';
        var em = cp.getAttribute('data-campus-fb-email') || DEFAULT_FB_EMAIL;
        fbCopyText(txt).then(function (ok) {
          var orig = cp.getAttribute('data-orig-label') || cp.textContent;
          cp.setAttribute('data-orig-label', orig);
          cp.textContent = ok ? ('✅ 已複製！可貼到信箱寄至 ' + em) : ('信箱：' + em);
          setTimeout(function () { cp.textContent = orig; }, 3800);
        });
        return;
      }
      var anyLink = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (anyLink && !e.metaKey && !e.ctrlKey && !e.shiftKey && anyLink.getAttribute('target') !== '_blank') {
        if (anyLink.classList.contains('campus-home') || anyLink.hasAttribute('data-campus-go') || isInternalHref(anyLink.getAttribute('href'))) {
          markInternalNav();
        }
      }
      var a = e.target && e.target.closest ? e.target.closest('[data-campus-go]') : null;
      if (!a) return;
      var tid = a.getAttribute('data-campus-go');
      var h = a.getAttribute('data-campus-hash') || '';
      if (tid) {
        markInternalNav();
        recordVisit(tid);
        a.href = toolUrl(tid, h);
      }
    }, true);
    ensureAcademyIcon(toolId);
    initNavSeasonal();
    injectAcademyLineShare(toolId);
    ensureAcademyNameGate(toolId);
    injectLangDuePill(toolId);
    wrapFeedbackFetch();
    recordVisit(toolId);
    startAcademyPresenceLoop(toolId);
    initAcademyAchievements(toolId);
    setTimeout(flushFeedbackQueue, 3000);
    window.addEventListener('online', function () { flushFeedbackQueue(); });
  }

  function checkProgressPublic(tid) {
    var target = tid || window.CAMPUS_TOOL_ID || '';
    if (!target) {
      var n = document.querySelector && document.querySelector('[data-campus-home]');
      if (n) target = n.getAttribute('data-campus-home') || '';
    }
    if (!target || !TOOL_MAP[target]) return;
    var st = loadFunState();
    checkAcademyProgress(st, target);
  }

  function recordActPublic(tid) {
    var target = tid || window.CAMPUS_TOOL_ID || '';
    if (!target) {
      var n = document.querySelector && document.querySelector('[data-campus-home]');
      if (n) target = n.getAttribute('data-campus-home') || '';
    }
    if (!target || !TOOL_MAP[target]) return;
    var st = loadFunState();
    st.academyActs[target] = (+st.academyActs[target] || 0) + 1;
    if (st.daily) st.daily.acts = (+st.daily.acts || 0) + 1;
    saveFunState(st);
    checkAcademyProgress(st, target);
  }

  function openFeedbackPublic(tool, payload) {
    if (typeof payload === 'string') {
      return sendStaticFeedback(tool, { title: '意見回饋', description: payload });
    }
    return sendStaticFeedback(tool, payload || {});
  }

  function unlockAchPublic(achId) {
    if (!achId || !ACAD_ACH[achId]) return false;
    var st = loadFunState();
    return unlockInAcademy(st, achId);
  }

  /* ------------------------------------------------------------ 線上學員名單與跨院對戰邀請 */
  function safeAvatarText(av) {
    var s = String(av || '').trim();
    if (!s || /^pkmn:/i.test(s)) return '🐾';
    if (s === 'vip:hc_elder' || s === 'vip:up_carl') return '🎓';
    if (/^vip:/i.test(s)) return '👑';
    return s.slice(0, 6);
  }

  function readNavStudentRaw() {
    var lsStu = {}, ckStu = readStuCookie() || {}, legacyStu = {};
    try { lsStu = JSON.parse(window.localStorage.getItem(STU_KEY) || '{}') || {}; } catch (e) { lsStu = {}; }
    try { legacyStu = JSON.parse(window.localStorage.getItem('campus_student_v1') || '{}') || {}; } catch (e2) { legacyStu = {}; }
    return { ls: lsStu, ck: ckStu, legacy: legacyStu };
  }

  function getStudentName() {
    var raw = readNavStudentRaw();
    var cand = String(
      (raw.ls.confirmed && raw.ls.name) ||
      (raw.ck.confirmed && raw.ck.name) ||
      raw.legacy.name || ''
    ).trim();
    if (!cand || TEST_NAMES[cand] || /^訪客\s*#/i.test(cand)) return '';
    return cand.slice(0, 16);
  }

  function ensureNavUid() {
    var raw = readNavStudentRaw();
    var uid = String((raw.ls && raw.ls.uid) || (raw.ck && raw.ck.uid) || (raw.legacy && raw.legacy.id) || '').trim();
    if (/^[A-Za-z0-9_-]{4,40}$/.test(uid)) return uid;
    uid = 'stu_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
    try {
      var next = Object.assign({}, raw.ls, { uid: uid });
      window.localStorage.setItem(STU_KEY, JSON.stringify(next));
    } catch (e) { /* ignore */ }
    return uid;
  }

  function ensureNavInviteSubscribed() {
    var uid = ensureNavUid();
    if (!uid) return;
    for (var i = 0; i < _navMqttClients.length; i++) {
      var c = _navMqttClients[i];
      if (!c || !c.ready || !c.ws || c.ws.readyState !== 1) continue;
      if (c.invUid === uid) continue;
      try {
        c.ws.send(mqttSubscribePkt(c.pktId++, [MQTT_INVITE_PREFIX + uid]));
        c.invUid = uid;
      } catch (e) { /* ignore */ }
    }
  }

  function isNavPeerOnline(p) {
    if (!p || !p.uid || !p.confirmed || !p.name) return false;
    if (p.state === 'offline' || p.action === 'leave' || p.event === 'leave') return false;
    var now = navNowSec();
    var ts = +p.ts || 0;
    var ttl = p.state === 'away' ? AWAY_TTL_SEC : ONLINE_TTL_SEC;
    if (!ts || now - ts > ttl) return false;
    var actTs = +p.activeTs || ts;
    if (now - actTs >= MAX_AWAY_SEC) return false;
    return true;
  }

  function notifyNavPeerListeners() {
    _navPeerListeners.slice().forEach(function (fn) {
      try { fn(); } catch (e) { /* ignore */ }
    });
  }

  function ingestNavPeer(u, opts) {
    opts = opts || {};
    if (!u || typeof u !== 'object') return false;
    var uid = String(u.uid || '').trim();
    if (!/^[A-Za-z0-9_-]{4,40}$/.test(uid) || TEST_UID_RE.test(uid)) return false;
    var name = String(u.name || '').trim().slice(0, 16);
    if (!u.confirmed || !name || TEST_NAMES[name] || /^訪客\s*#/i.test(name)) return false;
    var now = navNowSec();
    var isLeave = (u.action === 'leave' || u.event === 'leave' || u.state === 'offline');
    var prev = _navPeers[uid];
    var ts = +u.ts || now;
    if (ts > 2e10) ts = Math.floor(ts / 1000);
    if (opts.live) ts = Math.max(ts, now);
    if (prev && !opts.live && ts < (+prev.ts || 0)) return false;
    if (isLeave) {
      if (prev) {
        prev.state = 'offline';
        prev.ts = 0;
        notifyNavPeerListeners();
      }
      return true;
    }
    var idleSec = (u.idleSec !== undefined && u.idleSec !== null && isFinite(+u.idleSec))
      ? Math.max(0, Math.min(86400, Math.floor(+u.idleSec)))
      : null;
    var actTs = idleSec !== null ? Math.max(0, ts - idleSec) : (+u.activeTs || ts);
    if (actTs > 2e10) actTs = Math.floor(actTs / 1000);
    var bId = String(u.buildingId || '').trim();
    var bName = String(u.buildingName || '').trim();
    if (!bName && bId && TOOL_MAP[bId]) bName = TOOL_MAP[bId].name;
    if (!bName) bName = '校園地圖';
    _navPeers[uid] = {
      uid: uid,
      name: name,
      avatar: safeAvatarText(u.avatar),
      confirmed: true,
      buildingId: bId,
      buildingName: bName,
      state: u.state === 'away' ? 'away' : 'active',
      ts: ts,
      activeTs: actTs,
    };
    notifyNavPeerListeners();
    return true;
  }

  function getOnlinePeers(currentGameId) {
    var myUid = ensureNavUid();
    var myName = getStudentName().toLowerCase();
    var byName = {};
    Object.keys(_navPeers).forEach(function (uid) {
      var p = _navPeers[uid];
      if (!isNavPeerOnline(p)) return;
      if (p.uid === myUid) return;
      var nk = p.name.toLowerCase();
      if (myName && nk === myName) return;
      var cur = byName[nk];
      if (!cur || p.ts > cur.ts) byName[nk] = p;
    });
    var list = Object.keys(byName).map(function (k) { return byName[k]; });
    list.sort(function (a, b) {
      var aw = (a.state === 'away' ? 1 : 0) - (b.state === 'away' ? 1 : 0);
      if (aw) return aw;
      if (currentGameId) {
        var sa = (a.buildingId === currentGameId ? 0 : 1) - (b.buildingId === currentGameId ? 0 : 1);
        if (sa) return sa;
      }
      return (b.activeTs || b.ts || 0) - (a.activeTs || a.ts || 0) || a.name.localeCompare(b.name);
    });
    return list;
  }

  function fetchCloudtopPeers() {
    if (isNavBot() || !isCloudtopHost(window.location)) return;
    try {
      fetch(campusBase() + 'api/presence', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!j) return;
          if (j.now_sec || j.now) syncNavClock(j.now_sec || j.now);
          var arr = Array.isArray(j.peers) ? j.peers : (j.peers && typeof j.peers === 'object' ? Object.keys(j.peers).map(function (k) { return j.peers[k]; }) : []);
          arr.forEach(function (p) { ingestNavPeer(p, { live: false }); });
        })
        .catch(function () {});
    } catch (e) { /* ignore */ }
  }

  function requestNavRollCall(manual) {
    var nowMs = Date.now();
    var gap = manual ? 3000 : 12000;
    if (nowMs - _navLastRollCallMs < gap) return;
    var pingObj = { event: 'ping', uid: ensureNavUid(), ts: navNowSec() };
    var sent = navMqttPublish(MQTT_CTL_TOPIC, JSON.stringify(pingObj), false);
    if (sent > 0) _navLastRollCallMs = nowMs;
    if (_navBc) {
      try { _navBc.postMessage(pingObj); } catch (e) { /* ignore */ }
    }
    fetchCloudtopPeers();
  }

  function subscribeNavPeers() {
    _navPeersSubscribed = true;
    // 先從本機短期快取秒還原仍在線名單（若有）
    try {
      var rawCache = JSON.parse(window.localStorage.getItem(LIVE_CACHE_KEY) || 'null');
      if (rawCache && Array.isArray(rawCache.peers)) {
        rawCache.peers.forEach(function (cp) { ingestNavPeer(cp, { retained: true, live: false }); });
      }
    } catch (e) { /* ignore */ }
    var uid = ensureNavUid();
    for (var i = 0; i < _navMqttClients.length; i++) {
      var c = _navMqttClients[i];
      if (!c || !c.ready || !c.ws || c.ws.readyState !== 1) continue;
      var topics = [];
      if (!c.peersSub) {
        topics.push(MQTT_ONLINE_SNAP_TOPIC, MQTT_LIVE_TOPIC, MQTT_PEER_WILD);
        c.peersSub = true;
      }
      if (uid && c.invUid !== uid) {
        topics.push(MQTT_INVITE_PREFIX + uid);
        c.invUid = uid;
      }
      if (topics.length) {
        try { c.ws.send(mqttSubscribePkt(c.pktId++, topics)); } catch (e) { /* ignore */ }
      }
    }
    requestNavRollCall(false);
  }

  function publishInvitePacket(toUid, payload) {
    var topic = MQTT_INVITE_PREFIX + toUid;
    var raw = JSON.stringify(payload);
    if (window.__CAMPUS_INVITE_TEST__ && typeof window.__CAMPUS_INVITE_TX__ === 'function') {
      try { window.__CAMPUS_INVITE_TX__(topic, payload); } catch (e) { /* ignore */ }
      return;
    }
    navMqttPublish(topic, raw, false);
    if (_navBc) {
      try { _navBc.postMessage({ _ch: 'game_invite', payload: payload }); } catch (e) { /* ignore */ }
    }
    if (!isNavBot() && isCloudtopHost(window.location)) {
      try {
        fetch(campusBase() + 'api/game_invite', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ to: toUid, from: payload.fromUid, msg: payload }),
          keepalive: true,
        }).catch(function () {});
      } catch (e) { /* ignore */ }
    }
  }

  function pollCloudtopInvites() {
    if (isNavBot() || document.hidden || !isCloudtopHost(window.location)) return;
    var uid = ensureNavUid();
    if (!uid) return;
    try {
      fetch(campusBase() + 'api/game_invite?uid=' + encodeURIComponent(uid), { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!j || !Array.isArray(j.invites)) return;
          j.invites.forEach(function (m) { handleNavInviteMessage(m); });
        })
        .catch(function () {});
    } catch (e) { /* ignore */ }
  }

  function startNavInvitePoll() {
    if (_navInvitePollT || isNavBot() || !isCloudtopHost(window.location)) return;
    _navInvitePollT = setInterval(pollCloudtopInvites, 4000);
    setTimeout(pollCloudtopInvites, 900);
  }

  function markInviteSeen(id) {
    if (!id || _navSeenInvites[id]) return false;
    _navSeenInvites[id] = 1;
    _navSeenInviteOrder.push(id);
    if (_navSeenInviteOrder.length > 120) {
      var old = _navSeenInviteOrder.shift();
      delete _navSeenInvites[old];
    }
    return true;
  }

  function sendGameInvite(opts) {
    opts = opts || {};
    var toUid = String(opts.toUid || '').trim();
    var gameId = String(opts.gameId || '').trim();
    var rid = String(opts.rid || '').trim().toUpperCase();
    var gInfo = INVITE_GAMES[gameId];
    if (!/^[A-Za-z0-9_-]{4,40}$/.test(toUid)) return { ok: false, reason: 'bad_target' };
    if (!gInfo) return { ok: false, reason: 'bad_game' };
    if (!/^[A-Z0-9_-]{4,12}$/.test(rid)) return { ok: false, reason: 'bad_room' };
    var myUid = ensureNavUid();
    if (toUid === myUid) return { ok: false, reason: 'self' };
    var nowMs = Date.now();
    var cdUntil = _navInviteCooldowns[toUid] || 0;
    if (cdUntil > nowMs) {
      return { ok: false, reason: 'cooldown', waitSec: Math.ceil((cdUntil - nowMs) / 1000) };
    }
    _navInviteCooldowns[toUid] = nowMs + INVITE_COOLDOWN_MS;
    var raw = readNavStudentRaw();
    var fromName = getStudentName() || String(opts.fromName || '').trim().slice(0, 16) || '棋友';
    var fromAvatar = safeAvatarText((raw.ls && raw.ls.avatar) || (raw.ck && raw.ck.avatar) || '🧑‍🎓');
    var hash = String(opts.hash || ('#/online/' + rid)).trim();
    if (hash.charAt(0) !== '#') hash = '#/online/' + rid;
    var msg = {
      v: 1,
      k: 'invite',
      id: 'inv_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      fromUid: myUid,
      fromName: fromName,
      fromAvatar: fromAvatar,
      toUid: toUid,
      gameId: gameId,
      gameName: String(opts.gameName || gInfo.name).trim().slice(0, 20),
      gameIcon: String(opts.gameIcon || gInfo.icon).trim().slice(0, 6),
      rid: rid,
      meta: String(opts.meta || '').trim().slice(0, 40),
      hash: hash.slice(0, 60),
      ts: navNowSec(),
    };
    publishInvitePacket(toUid, msg);
    return { ok: true, id: msg.id, msg: msg };
  }

  function sendGameInviteDecline(inv) {
    if (!inv || !inv.fromUid || !inv.id) return;
    var myUid = ensureNavUid();
    var myName = getStudentName() || '棋友';
    var reply = {
      v: 1,
      k: 'decline',
      id: 'dec_' + inv.id,
      refId: inv.id,
      fromUid: myUid,
      fromName: myName,
      toUid: inv.fromUid,
      gameId: inv.gameId,
      rid: inv.rid,
      ts: navNowSec(),
    };
    publishInvitePacket(inv.fromUid, reply);
  }

  function showIncomingInviteToast(msg) {
    if (!document.body) return;
    var stack = document.getElementById('campusInviteStack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'campusInviteStack';
      stack.className = 'cn-inv-stack';
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    var card = document.createElement('div');
    card.className = 'cn-inv-toast';
    card.setAttribute('role', 'dialog');
    card.setAttribute('data-invite-id', msg.id);
    var remain = Math.max(5, Math.min(INVITE_EXPIRE_SEC, INVITE_EXPIRE_SEC - Math.max(0, navNowSec() - (+msg.ts || navNowSec()))));
    var gInfo = INVITE_GAMES[msg.gameId] || { name: '棋藝', icon: '♟️' };
    var metaLine = '房號 ' + msg.rid + (msg.meta ? '・' + msg.meta : '');
    card.innerHTML =
      '<div class="cn-inv-t-hd">' +
        '<span>' + fbEsc(msg.gameIcon || gInfo.icon) + ' 對戰邀請</span>' +
        '<span class="cn-inv-t-ttl">' + remain + 's</span>' +
        '<button type="button" class="cn-inv-t-x" aria-label="關閉">✕</button>' +
      '</div>' +
      '<div class="cn-inv-t-body">' + fbEsc(safeAvatarText(msg.fromAvatar)) + ' <strong>' + fbEsc(msg.fromName) + '</strong> 邀請你一起下 <strong>' + fbEsc(msg.gameName || gInfo.name) + '</strong></div>' +
      '<div class="cn-inv-t-meta">' + fbEsc(metaLine) + '</div>' +
      '<div class="cn-inv-t-acts">' +
        '<button type="button" class="cn-inv-t-go">⚔️ 立即入座</button>' +
        '<button type="button" class="cn-inv-t-no">婉拒</button>' +
      '</div>';

    var closed = false;
    var timer = 0;
    function dismiss() {
      if (closed) return;
      closed = true;
      if (timer) { clearInterval(timer); timer = 0; }
      if (card.parentNode) card.parentNode.removeChild(card);
    }

    var ttlEl = card.querySelector('.cn-inv-t-ttl');
    timer = setInterval(function () {
      remain -= 1;
      if (remain <= 0) { dismiss(); return; }
      if (ttlEl) ttlEl.textContent = remain + 's';
    }, 1000);

    var goBtn = card.querySelector('.cn-inv-t-go');
    var noBtn = card.querySelector('.cn-inv-t-no');
    var xBtn = card.querySelector('.cn-inv-t-x');
    if (goBtn) {
      goBtn.addEventListener('click', function () {
        dismiss();
        markInternalNav();
        var safeHash = (msg.hash && /^#\/online\/[A-Za-z0-9_/-]{4,24}(\?g=[a-z0-9_-]{2,20})?$/.test(msg.hash)) ? msg.hash : ('#/online/' + msg.rid);
        var dest = toolUrl(msg.gameId, safeHash);
        if (window.__CAMPUS_INVITE_TEST__ && typeof window.__CAMPUS_INVITE_NAV__ === 'function') {
          window.__CAMPUS_INVITE_NAV__(dest, msg);
          return;
        }
        window.location.href = dest;
      });
    }
    if (noBtn) {
      noBtn.addEventListener('click', function () {
        sendGameInviteDecline(msg);
        dismiss();
        showNavToast('已婉拒「' + msg.fromName + '」的對戰邀請', '對戰邀請', '⚔️');
      });
    }
    if (xBtn) xBtn.addEventListener('click', dismiss);

    // 最多同時顯示 3 張邀請卡，避免堆滿畫面
    while (stack.children.length >= 3) stack.removeChild(stack.firstChild);
    stack.appendChild(card);
  }

  function handleNavInviteMessage(msg) {
    if (!msg || typeof msg !== 'object' || msg.v !== 1) return false;
    var myUid = ensureNavUid();
    if (!msg.toUid || msg.toUid !== myUid) return false;
    if (!msg.fromUid || msg.fromUid === myUid) return false;
    if (!msg.id || !markInviteSeen(msg.id)) return false;
    if (!INVITE_GAMES[msg.gameId] || !/^[A-Z0-9_-]{4,12}$/.test(String(msg.rid || ''))) return false;
    var ts = +msg.ts || 0;
    if (ts && Math.abs(navNowSec() - ts) > INVITE_EXPIRE_SEC + 15) return false;

    if (msg.k === 'decline') {
      _navInviteReplyListeners.slice().forEach(function (fn) {
        try { fn(msg); } catch (e) { /* ignore */ }
      });
      return true;
    }
    if (msg.k === 'invite') {
      var curHash = String((window.location && window.location.hash) || '');
      if (curHash.toUpperCase().indexOf(String(msg.rid).toUpperCase()) >= 0) return false;
      showIncomingInviteToast(msg);
      return true;
    }
    return false;
  }

  function mountRoomInvite(containerEl, opts) {
    if (!containerEl || !opts || !INVITE_GAMES[opts.gameId] || !opts.rid) return function () {};
    subscribeNavPeers();
    var gameId = opts.gameId;
    var rid = String(opts.rid).toUpperCase();
    var destroyed = false;
    var pendingSync = false;
    var userPicked = false;
    var statusText = '';
    var statusCls = '';

    containerEl.innerHTML =
      '<div class="cn-inv-box">' +
        '<div class="cn-inv-hd">' +
          '<span class="cn-inv-title">⚔️ 邀請線上學員</span>' +
          '<span class="cn-inv-cnt">0 人在線</span>' +
          '<button type="button" class="cn-inv-ref" title="重新整理在線名單">↻ 更新</button>' +
        '</div>' +
        '<div class="cn-inv-row">' +
          '<select class="cn-inv-sel" aria-label="選擇要邀請的線上學員" disabled><option value="">讀取在線名單中…</option></select>' +
          '<button type="button" class="cn-inv-send" disabled>邀請</button>' +
        '</div>' +
        '<div class="cn-inv-msg"></div>' +
      '</div>';

    var cntEl = containerEl.querySelector('.cn-inv-cnt');
    var refBtn = containerEl.querySelector('.cn-inv-ref');
    var selEl = containerEl.querySelector('.cn-inv-sel');
    var sendBtn = containerEl.querySelector('.cn-inv-send');
    var msgEl = containerEl.querySelector('.cn-inv-msg');

    function setMsg(text, cls) {
      statusText = text || '';
      statusCls = cls || '';
      if (!msgEl) return;
      msgEl.textContent = statusText;
      msgEl.className = 'cn-inv-msg' + (statusCls ? ' ' + statusCls : '');
    }

    function renderSelect() {
      if (destroyed || !selEl) return;
      if (document.activeElement === selEl) {
        pendingSync = true;
        return;
      }
      pendingSync = false;
      var peers = getOnlinePeers(gameId);
      if (cntEl) cntEl.textContent = peers.length + ' 人在線';
      var prevVal = selEl.value;
      if (!peers.length) {
        selEl.innerHTML = '<option value="">目前沒有其他在線學員</option>';
        selEl.disabled = true;
        if (sendBtn) sendBtn.disabled = true;
        if (!statusText) setMsg('僅顯示已在校園取名的在線學員，也可直接複製上方連結邀請朋友。', '');
        return;
      }
      var hasPrev = false;
      selEl.innerHTML = peers.map(function (p) {
        if (p.uid === prevVal) hasPrev = true;
        var dot = p.state === 'away' ? '🟡' : '🟢';
        var suffix = p.state === 'away' ? '（閒置）' : '';
        var label = dot + ' ' + p.name + ' · ' + p.buildingName + suffix;
        return '<option value="' + fbEsc(p.uid) + '">' + fbEsc(label) + '</option>';
      }).join('');
      selEl.disabled = false;
      selEl.value = (userPicked && hasPrev) ? prevVal : peers[0].uid;
      if (!hasPrev) userPicked = false;
      if (sendBtn) sendBtn.disabled = !selEl.value;
      if (!statusCls && statusText.indexOf('僅顯示已在校園取名') === 0) setMsg('', '');
    }

    selEl.addEventListener('change', function () {
      userPicked = true;
    });
    selEl.addEventListener('blur', function () {
      if (pendingSync) renderSelect();
    });

    refBtn.addEventListener('click', function () {
      requestNavRollCall(true);
      renderSelect();
      setMsg('已重新整理在線名單', '');
    });

    sendBtn.addEventListener('click', function () {
      var toUid = selEl.value;
      if (!toUid) return;
      var peer = _navPeers[toUid];
      var peerName = (peer && peer.name) || '對方';
      var hostName = typeof opts.getHostName === 'function' ? opts.getHostName() : (opts.fromName || '');
      var res = sendGameInvite({
        toUid: toUid,
        gameId: gameId,
        gameName: opts.gameName,
        gameIcon: opts.gameIcon,
        rid: rid,
        meta: opts.meta || '',
        hash: opts.hash || ('#/online/' + rid),
        fromName: hostName,
      });
      if (!res.ok) {
        if (res.reason === 'cooldown') {
          setMsg('請稍候 ' + res.waitSec + ' 秒後再邀請「' + peerName + '」', 'is-warn');
        } else {
          setMsg('無法送出邀請，請稍後再試', 'is-warn');
        }
        return;
      }
      setMsg('✅ 已送出邀請給「' + peerName + '」，等待對方回應…', 'is-ok');
      if (typeof opts.onToast === 'function') opts.onToast('已送出對戰邀請給 ' + peerName);
    });

    function onReply(reply) {
      if (destroyed || !reply || reply.k !== 'decline') return;
      if (String(reply.rid || '').toUpperCase() !== rid || reply.gameId !== gameId) return;
      var who = reply.fromName || '對方';
      setMsg('💬 「' + who + '」目前不方便，已婉拒邀請', 'is-warn');
      if (typeof opts.onToast === 'function') opts.onToast(who + ' 婉拒了對戰邀請');
    }

    _navPeerListeners.push(renderSelect);
    _navInviteReplyListeners.push(onReply);
    var pruneT = setInterval(renderSelect, 15000);
    renderSelect();

    return function unmount() {
      if (destroyed) return;
      destroyed = true;
      clearInterval(pruneT);
      var pi = _navPeerListeners.indexOf(renderSelect);
      if (pi >= 0) _navPeerListeners.splice(pi, 1);
      var ri = _navInviteReplyListeners.indexOf(onReply);
      if (ri >= 0) _navInviteReplyListeners.splice(ri, 1);
      containerEl.innerHTML = '';
    };
  }

  wrapFeedbackFetch();
  window.CampusNav = {
    base: campusBase,
    url: campusUrl,
    toolUrl: toolUrl,
    wire: wireGoLinks,
    init: init,
    recordAct: recordActPublic,
    bumpAct: recordActPublic,
    checkProgress: checkProgressPublic,
    unlockAch: unlockAchPublic,
    markInternalNav: markInternalNav,
    visitsKey: VISITS_KEY,
    getReporterInfo: getReporterInfo,
    detectDeviceInfo: detectDeviceInfo,
    deliveryLinks: deliveryLinks,
    sendStaticFeedback: sendStaticFeedback,
    openFeedback: openFeedbackPublic,
    recordFeedback: recordFeedbackInAcademy,
    flushFeedbackQueue: flushFeedbackQueue,
    fallbackHtml: fallbackHtml,
    isChristmas: isNavXmasEnabled,
    syncSeasonal: syncNavSeasonal,
    flySanta: flyNavSanta,
    share: sharePublic,
    shareToLine: shareToLinePublic,
    openNameModal: openAcademyNameModal,
    isClaimed: isStudentClaimed,
    getStudentName: getStudentName,
    getOnlinePeers: getOnlinePeers,
    subscribePeers: subscribeNavPeers,
    sendGameInvite: sendGameInvite,
    mountRoomInvite: mountRoomInvite,
    _inviteTestApi: function () {
      if (!window.__CAMPUS_INVITE_TEST__) return null;
      return {
        ingestPeer: ingestNavPeer,
        handleMessage: handleNavInviteMessage,
        clearPeers: function () { _navPeers = {}; _navInviteCooldowns = {}; _navSeenInvites = {}; _navSeenInviteOrder = []; notifyNavPeerListeners(); },
        getUid: ensureNavUid,
        getPeers: getOnlinePeers,
      };
    },
    getAttribution: navGetUtm,
    getLangDueCount: getLangDueCount,
    showRetentionBar: function (mode) { return _navShowRetBarFn ? _navShowRetBarFn(mode) : false; },
    trackConversion: function (ev, opts) { return _navTrackConvFn ? _navTrackConvFn(ev, opts) : null; }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
