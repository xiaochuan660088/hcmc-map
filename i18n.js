/* Language switching for 小川胡志明地图: 简体中文 (default) / 繁體中文 / English.
   Translates rendered text nodes and attributes in place, so the map logic itself is unchanged. */
(function () {
  "use strict";
  var LANGS = ["zh-Hans", "zh-Hant", "en"];
  var KEY = "hcmc-map-lang";
  var HTML_LANG = { "zh-Hans": "zh-CN", "zh-Hant": "zh-Hant", "en": "en" };
  var HAN = /[\u4e00-\u9fff]/;
  var EN = window.HCMC_I18N_EN || {};
  var HANT = window.HCMC_I18N_HANT || { chars: {}, phrases: {}, maxlen: 4 };
  var ATTRS = ["title", "aria-label", "placeholder", "alt"];

  /* ---------- Traditional Chinese (OpenCC cn→tw subset) ---------- */
  function toHant(s) {
    var out = "", i = 0, chars = HANT.chars, ph = HANT.phrases;
    while (i < s.length) {
      var hit = null;
      for (var len = Math.min(HANT.maxlen || 4, s.length - i); len >= 2; len--) {
        var sub = s.substr(i, len);
        if (Object.prototype.hasOwnProperty.call(ph, sub)) { hit = [len, ph[sub]]; break; }
      }
      if (hit) { out += hit[1]; i += hit[0]; }
      else { var c = s.charAt(i); out += Object.prototype.hasOwnProperty.call(chars, c) ? chars[c] : c; i++; }
    }
    return out.replace(/鏈接/g, "連結");
  }

  /* ---------- English ---------- */
  var GROUPS = { "一郡": "District 1", "二郡": "District 2", "四郡": "District 4", "平盛郡": "Binh Thanh", "七郡": "District 7" };
  var ROOMS = { "一房": "1BR", "二房": "2BR", "三房": "3BR", "不限": "Any" };
  var PHASES = {
    "分期": "phased", "首批": "first batch", "Lake、Sea 栋": "Lake & Sea towers", "已交付组团": "delivered clusters",
    "T1–T2 栋": "towers T1–T2", "全盘竣工": "fully completed", "高层首批": "first high-rise batch",
    "HR1、HR2 栋": "towers HR1, HR2", "S1 栋": "tower S1", "1A、1B 期": "phases 1A, 1B", "一期": "phase 1", "含 Premier": "incl. Premier"
  };
  var AWARDS = { "一星": "1 Star", "二星": "2 Stars", "三星": "3 Stars", "必比登": "Bib Gourmand", "入选": "Selected", "已移出指南": "Removed from guide" };
  var DISTRICTS = {
    "第1郡": "District 1", "第2郡": "District 2", "第3郡": "District 3", "第4郡": "District 4", "第5郡": "District 5", "第6郡": "District 6",
    "第7郡": "District 7", "第8郡": "District 8", "第9郡": "District 9", "第10郡": "District 10", "第11郡": "District 11", "第12郡": "District 12",
    "平新郡": "Binh Tan", "新平郡": "Tan Binh", "平盛郡": "Binh Thanh", "旧邑郡": "Go Vap",
    "富润郡": "Phu Nhuan", "新富郡": "Tan Phu", "守德郡": "Thu Duc"
  };
  var NAME_PARTS = {
    "金河": "Golden River", "西贡珍珠": "Saigon Pearl", "国际医院": "International Hospital", "澳大利亚": "Australian", "国际学校": "International School",
    "美国国际": "American International", "美国": "American", "小学部": "Primary", "中学部": "Secondary", "欧洲": "European", "文艺复兴": "Renaissance",
    "南西贡": "Saigon South", "加拿大": "Canadian", "日本人学校": "Japanese School", "台北学校": "Taipei School", "韩国国际学校": "Korean International School",
    "阮氏十": "Nguyen Thi Thap", "法越医院": "Hospital", "心德心脏医院": "Tam Duc Heart Hospital", "南龙": "Nam Long", "中央公园": "Central Park",
    "英国": "British", "高岛屋": "Takashimaya", "安富": "An Phu", "新山一机场": "Tan Son Nhat Airport", "新龙城国际机场": "Long Thanh International Airport"
  };
  var NAME_KEYS = Object.keys(NAME_PARTS).sort(function (a, b) { return b.length - a.length; });
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function en(s) { return has(EN, s) ? EN[s] : s; }
  function num(x) { return Number(String(x).replace(/,/g, "")); }
  function fmtM(m) { return m.toLocaleString("en-US", { maximumFractionDigits: 2 }); }
  // "1,900万" (units of 10,000 VND) → "19M"
  function wanM(x) { return fmtM(num(x) / 100) + "M"; }
  function money(text) {
    return text.replace(/([\d,.]+)万/g, function (_, n) { return wanM(n); });
  }

  var RULES = [
    // counts
    [/^(\d+) 家$/, function (m) { return m[1]; }],
    [/^(\d+) 个房源$/, function (m) { return m[1] + (m[1] === "1" ? " listing" : " listings"); }],
    // budget presets
    [/^(\d+)万(\+?)$/, function (m) { return wanM(m[1]) + " VND" + m[2]; }],
    [/^((?:例如 )?)(\d+)万 = ([\d.,]+) triệu$/, function (m) { return (m[1] ? "e.g. " : "") + wanM(m[2]) + " VND = " + m[3] + " triệu"; }],
    // budget summary / results
    [/^(一房|二房|三房|不限) · (\d+)万 ±(\d+)% · (\d+) 个小区$/, function (m) {
      return ROOMS[m[1]] + " · " + wanM(m[2]) + " VND ±" + m[3] + "% · " + m[4] + (m[4] === "1" ? " complex" : " complexes"); }],
    [/^找到 (\d+) 个小区$/, function (m) { return "Found " + m[1] + (m[1] === "1" ? " complex" : " complexes"); }],
    [/^另有 (\d+) 个小区暂无该户型价格$/, function (m) { return m[1] + " more " + (m[1] === "1" ? "complex has" : "complexes have") + " no price for this layout"; }],
    [/^· (.+) · (.+)$/, function (m) { return " · " + (GROUPS[m[1]] || en(m[1])) + " · " + (ROOMS[m[2]] || m[2]); }],
    // legends
    [/^(一郡|二郡|四郡|平盛郡|七郡) \((\d+)\)$/, function (m) { return GROUPS[m[1]] + " (" + m[2] + ")"; }],
    [/^(.+) \((\d+)\)$/, function (m) { return has(EN, m[1]) ? EN[m[1]] + " (" + m[2] + ")" : null; }],
    [/^(一郡|二郡|四郡|平盛郡|七郡) · (.+)$/, function (m) {
      var rest = m[2].replace("Quận 7（含毗邻芽皮3盘）", "Quận 7 (incl. 3 neighbouring Nha Be projects)");
      return GROUPS[m[1]] + " · " + rest; }],
    // years / building age
    [/^(约 )?([\d–]+) 年(?:（(.+)）)? ·$/, function (m) {
      var ph = m[3] ? " (" + (PHASES[m[3]] || m[3]) + ")" : "";
      return (m[1] ? "c. " : "") + m[2] + ph + " ·"; }],
    [/^楼龄 (约 )?([\d–]+) 年$/, function (m) { return "Age " + (m[1] ? "c. " : "") + m[2] + (m[2] === "1" ? " yr" : " yrs"); }],
    // Michelin history: "2024 一星 · 2025 必比登"
    [/^\d{4} (?:一星|二星|三星|必比登|入选|已移出指南)(?: · \d{4} (?:一星|二星|三星|必比登|入选|已移出指南))*$/, function (m) {
      return m[0].replace(/(一星|二星|三星|必比登|入选|已移出指南)/g, function (a) { return AWARDS[a]; }); }],
    // Michelin per-person budget
    [/^(₫*) 约 ([\d.]+)万(\+?)(?:–([\d.]+)万)?越盾(.*)$/, function (m) {
      return m[1] + " approx. " + wanM(m[2]) + (m[3] || "") + (m[4] ? "–" + wanM(m[4]) : "") + " VND" + m[5]; }],
    // location popup
    [/^(.+)（(.+)）$/, function (m) { return has(DISTRICTS, m[1]) ? DISTRICTS[m[1]] + " (" + m[2] + ")" : null; }],
    // image alt
    [/^(.+) 实景$/, function (m) { return "Photo of " + en(m[1]); }]
  ];

  function toEn(s) {
    if (has(EN, s)) return EN[s];
    for (var i = 0; i < RULES.length; i++) {
      var m = RULES[i][0].exec(s);
      if (m) { var r = RULES[i][1](m); if (r != null) return r; }
    }
    if (!HAN.test(s)) return s;
    var out = s;
    // rent rows
    out = out.replace(/^(一房|二房|三房)：/, function (_, r) { return { "一房": "1 bedroom", "二房": "2 bedrooms", "三房": "3 bedrooms" }[r] + ": "; });
    // distances
    out = out.replace(/（约 ([\d.]+) km）/g, " (approx. $1 km)").replace(/（约 (\d+) 米）/g, " (approx. $1 m)").replace(/（10 米以内）/g, " (within 10 m)");
    out = out.replace(/^约 ([\d.]+) km$/, "approx. $1 km").replace(/^约 (\d+) 米$/, "approx. $1 m").replace(/^10 米以内$/, "within 10 m");
    // addresses
    out = out.replace(/（旧([^）]+)）/g, function (_, d) { return " (old " + (DISTRICTS[d] || d) + ")"; });
    out = out.replace(/（紧邻七郡）/g, " (next to District 7)");
    // names with Chinese fragments
    for (var ni = 0; ni < NAME_KEYS.length; ni++) out = out.split(NAME_KEYS[ni]).join(NAME_PARTS[NAME_KEYS[ni]]);
    // Fragment replacement can glue English words, e.g. "Pearl" + "International".
    out = out.replace(/([A-Za-z])(?=[A-Z][a-z])/g, "$1 ");
    out = out.replace(/ · 高岛屋/g, " · Takashimaya").replace(/ 安富/g, " An Phu").replace(/ 第7郡/g, " District 7").replace(/\(原 Big C\)/g, "(formerly Big C)");
    // prices in 万
    out = money(out);
    out = out.replace(/(\d[\d.,]*M(?:–[\d.,]*M)?) ₫ 起/g, "from $1 ₫").replace(/(tri[eệ]u) 起/g, "from $1");
    // opening hours
    if (/\d:\d\d/.test(out)) {
      var H = [["周一至周五", "Mon–Fri"], ["周六周日", "Sat–Sun"], ["周一至周四", "Mon–Thu"], ["周五至周日", "Fri–Sun"], ["工作日", "Weekdays"],
        ["周末", "Weekends"], ["每天", "Daily"], ["周一、周三", "Mon & Wed"], ["其他日", "Other days"], ["零售", "Retail "], ["餐饮", "Dining "],
        ["商场", "Mall"], ["超市", "supermarket"], ["（三楼 09:00 开门）", " (3rd floor opens 09:00)"], ["（以门店为准）", " (subject to the store)"],
        ["（非24小时营业）", " (not open 24 hours)"], ["；", "; "], ["，", ", "]];
      for (var j = 0; j < H.length; j++) out = out.split(H[j][0]).join(H[j][1]);
      out = out.replace(/; (?=\S)/g, "; ").replace(/, (?=\S)/g, ", ");
    }
    // attribution fragments
    out = out.replace(/地图数据/g, "Map data").replace(/机场数据/g, "Airport data").replace(/配套坐标/g, "Amenity coordinates").replace(/项目轮廓/g, "Project outlines");
    return out;
  }

  function translate(s, lang) {
    if (lang === "zh-Hant") return toHant(s);
    if (lang === "en") return toEn(s);
    return s;
  }

  /* ---------- DOM handling ---------- */
  var lang = "zh-Hans";
  var textState = new WeakMap(); // node -> {orig, applied}
  var attrState = new WeakMap(); // el -> {attr: {orig, applied}}

  function skip(node) {
    var el = node.nodeType === 1 ? node : node.parentNode;
    while (el && el.nodeType === 1) {
      var tag = el.nodeName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") return true;
      if (tag === "TEXTAREA" && node.nodeType !== 1) return true;
      if (el.hasAttribute && el.hasAttribute("data-no-i18n")) return true;
      el = el.parentNode;
    }
    return false;
  }

  function splitWS(v) {
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(v);
    return [m[1], m[2], m[3]];
  }

  function doText(node) {
    if (skip(node)) return;
    var cur = node.nodeValue;
    var st = textState.get(node);
    if (!st) { st = { orig: cur, applied: cur }; textState.set(node, st); }
    else if (cur !== st.applied) { st.orig = cur; }
    var parts = splitWS(st.orig);
    var next = parts[1] ? parts[0] + translate(parts[1], lang) + parts[2] : st.orig;
    if (node.nodeValue !== next) node.nodeValue = next;
    st.applied = next;
  }

  function doAttrs(el) {
    if (skip(el)) return;
    var st = attrState.get(el);
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      if (!el.hasAttribute(a)) continue;
      var cur = el.getAttribute(a);
      if (!st) { st = {}; attrState.set(el, st); }
      var s = st[a];
      if (!s) { s = st[a] = { orig: cur, applied: cur }; }
      else if (cur !== s.applied) { s.orig = cur; }
      var parts = splitWS(s.orig);
      var next = parts[1] ? parts[0] + translate(parts[1], lang) + parts[2] : s.orig;
      if (cur !== next) el.setAttribute(a, next);
      s.applied = next;
    }
  }

  function walk(root) {
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) doAttrs(root);
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    var n;
    while ((n = tw.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
  }

  var TITLE_ORIG = document.title;

  function applyAll() {
    document.documentElement.lang = HTML_LANG[lang];
    document.documentElement.setAttribute("data-lang", lang);
    document.title = translate(TITLE_ORIG, lang);
    walk(document.body);
    var sel = document.getElementById("langSelect");
    if (sel && sel.value !== lang) sel.value = lang;
  }

  var pending = false;
  var observer = new MutationObserver(function (records) {
    for (var i = 0; i < records.length; i++) {
      var r = records[i];
      if (r.type === "childList") { for (var j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]); }
      else if (r.type === "characterData") doText(r.target);
      else if (r.type === "attributes") doAttrs(r.target);
    }
  });

  function setLang(next, save) {
    if (LANGS.indexOf(next) < 0) next = "zh-Hans";
    lang = next;
    if (save !== false) { try { localStorage.setItem(KEY, lang); } catch (e) {} }
    applyAll();
  }

  // native dialogs
  var nativeAlert = window.alert;
  window.alert = function (msg) { return nativeAlert.call(window, typeof msg === "string" ? translate(msg, lang) : msg); };

  function init() {
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    var q = new URLSearchParams(location.search).get("lang");
    var browser = (navigator.language || "").toLowerCase();
    var browserLang = browser.indexOf("zh-hant") === 0 || browser.indexOf("zh-tw") === 0 || browser.indexOf("zh-hk") === 0 || browser.indexOf("zh-mo") === 0
      ? "zh-Hant" : (browser.indexOf("en") === 0 ? "en" : (browser.indexOf("zh") === 0 ? "zh-Hans" : null));
    lang = LANGS.indexOf(q) >= 0 ? q : (LANGS.indexOf(saved) >= 0 ? saved : (browserLang || "zh-Hans"));
    var sel = document.getElementById("langSelect");
    if (sel) {
      sel.value = lang;
      sel.addEventListener("change", function () { setLang(sel.value); });
      var box = sel.closest(".lang-switch");
      if (box) {
        ["click", "mousedown", "touchstart", "dblclick", "pointerdown"].forEach(function (ev) {
          box.addEventListener(ev, function (e) { e.stopPropagation(); });
        });
      }
    }
    applyAll();
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  window.HCMCI18n = { setLang: setLang, getLang: function () { return lang; }, t: function (s) { return translate(s, lang); }, toEn: toEn, toHant: toHant };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
