/* v4.67 탭 개편(2026-11-02 결재): 합친 탭의 현재 표시와 두 갈래 전환 띠. 화면 앱이 탭을 바꾸면(주소가 바뀌면) 따라간다. */
(function () {
  var EN = document.documentElement.lang === "en", P = EN ? "/en" : "";
  var G = [
    ["overview", ["/links/", "/ripple/"]],  /* 2026-11-07: 국문에 이어 영문 메뉴에서도 나비효과 지도를 빼고 세계 정세에 합침 */  /* 2026-11-07: 국문 메뉴에서 나비효과 지도를 빼고 세계 정세에 합침 */
    ["brief", ["/life/", "/industry/"]],  /* 2026-11-16 결재: 산업 탭을 내리고 메뉴는 '국민의 삶' 하나(갈래 줄 없음) */
    ["strat", ["/case/"]], ["forecast", ["/forecast/"]],
    ["brieftab", ["/brief/", "/feature/", "/digest/"], EN ? [["Briefings", "/brief/"], ["Weekly Summary", "/digest/"], ["Features", "/feature/"]] : [["정세 브리핑", "/brief/"], ["주간 정세 요약", "/digest/"], ["특집", "/feature/"]]],
    ["grand", ["/grand/", "/power/", "/leader/"], EN ? [["World Order", "/grand/"], ["Power Structures", "/power/"]] : [["세계 질서", "/grand/"], ["권력 구조", "/power/"]]],
    ["ideas", ["/ideas/"]]
  ];
  function key(a) { return a.getAttribute("data-tab") || a.getAttribute("data-nav"); }
  /* 2026-12-25 결재: '정세 브리핑과 특집'을 '전망과 검증' 앞으로. 보이는 순서는 hdr.css의 order, 여기서는 키보드와 화면 낭독기의 순서를 맞춘다 */
  (function () { var nl = document.querySelector("header.hd .hd-nl"), b = nl && nl.querySelector(':scope > a[data-nav="brieftab"]'), f = nl && nl.querySelector(':scope > a[data-tab="forecast"]'); if (b && f && (f.compareDocumentPosition(b) & 4)) nl.insertBefore(b, f); })();
  function run() {
    var nl = document.querySelector("header.hd .hd-nl"); if (!nl) return;
    var path = location.pathname.replace(/^\/en(?=\/)/, ""), g = null;
    G.forEach(function (x) { if (x[1].some(function (p) { return path.indexOf(p) === 0; })) g = x; });
    if (!g && (path === "/" || path === "")) g = ["overview", ["/"]];
    if (!g) {   /* 그 밖의 쪽(나라·권역 등): 화면 앱이 숨긴 메뉴에 현재 표시를 하면 그것을 품은 탭에 표시한다 */
      var al = nl.querySelector('a.hd-alias[aria-current="page"]'), M = { brief: "brief", industry: "brief", feature: "brieftab", power: "grand" };
      if (al && M[key(al)]) g = [M[key(al)], []];
    }
    var vis = nl.querySelectorAll("a:not(.hd-alias)");
    if (g) vis.forEach(function (a) { var on = key(a) === g[0]; if (on && a.getAttribute("aria-current") !== "page") a.setAttribute("aria-current", "page"); if (!on && a.hasAttribute("aria-current")) a.removeAttribute("aria-current"); });
    var sub = document.getElementById("hd-sub"), nav = document.querySelector("header.hd nav.gnav");
    if (!g || !g[2]) { if (sub) sub.remove(); return; }
    var html = g[2].map(function (it) { var on = path.indexOf(it[1]) === 0; return '<a href="' + P + it[1] + '"' + (on ? ' aria-current="page"' : "") + ">" + it[0] + "</a>"; }).join("");
    if (!sub) { sub = document.createElement("nav"); sub.id = "hd-sub"; sub.className = "hd-sub"; sub.setAttribute("aria-label", EN ? "Section" : "갈래"); nav.insertAdjacentElement("afterend", sub); }
    if (sub.innerHTML !== html) sub.innerHTML = html;
  }
  run();
  var last = location.pathname;
  new MutationObserver(function () { if (location.pathname !== last) { last = location.pathname; } run(); }).observe(document.querySelector("header.hd") || document.body, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
  window.addEventListener("popstate", run); setInterval(function () { if (location.pathname !== last) { last = location.pathname; run(); } }, 400);
})();

/* 2026-11-16 대통령님 결재: 바닥글 줄이기(문구는 그대로). 오류 제보 문장과 메일 주소를 한 줄로, AI 안내와 자문 아님 문장을 한 문단으로,
   개인정보·저작권 문단은 © 줄 끝의 '개인정보·저작권 안내 ▾'를 누르면 펼친다. 바닥글은 화면 스크립트가 나중에 붙이므로 붙을 때마다 고친다 */
(function () {
  var EN = document.documentElement.lang === "en";
  function fix(f) {
    if (f.getAttribute("data-ft2")) return; f.setAttribute("data-ft2", "1");
    var fb = f.querySelector(":scope > .fb"), mr = f.querySelector(":scope > .mailrow");
    if (fb && mr) { var d = document.createElement("div"); d.className = "ft1"; f.insertBefore(d, fb); d.appendChild(fb); d.appendChild(mr); }
    var P = [].slice.call(f.querySelectorAll(":scope > p")), ai = null, dc = null, pv = null, co = null, cp = null;
    P.forEach(function (p) { var t = p.textContent;
      if (/^\s*©/.test(t)) co = p; else if (/Anthropic/.test(t)) ai = p; else if (/자문이 아닙니다|not investment/.test(t)) dc = p;
      else if (/회원 가입|no user accounts/.test(t)) pv = p; else if (/저작권|copyright/i.test(t) && p.querySelector('a[href^="mailto:"]')) cp = p; });
    if (ai && dc) { ai.appendChild(document.createTextNode(" ")); while (dc.firstChild) ai.appendChild(dc.firstChild); dc.remove(); }
    if (co && (pv || cp)) { var dt = document.createElement("details"); dt.className = "ft-more";
      dt.innerHTML = "<summary>" + (EN ? "Privacy and Copyright" : "개인정보·저작권 안내") + "</summary>";
      if (pv) dt.appendChild(pv); if (cp) dt.appendChild(cp);
      co.appendChild(document.createTextNode(" · ")); co.appendChild(dt); }
  }
  function run() { var fs = document.querySelectorAll("footer.site-foot:not([data-ft2])"); for (var i = 0; i < fs.length; i++) fix(fs[i]); }
  run(); setInterval(run, 500);
})();
