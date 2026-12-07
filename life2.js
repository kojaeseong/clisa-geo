/* 개편 ③ 국민의 삶 = 국민별로 보기(2026-11-01). life1101.py가 붙인다. 화면 앱의 renderBrief를 감싸, 국민의 삶 화면(/life/)일 때만 새 화면을 그린다 */
(function(){
  var EN = document.documentElement.lang === "en", LF = null, G = "KOR", OPEN = null;
  try { var q = new URLSearchParams(location.search).get("g"); if (q) G = q; else { var v = localStorage.getItem("ep.lifeg"); if (v) G = v; } } catch (e) {}
  var T = EN ? {
    eye: "People's Lives \u00b7 as of ", h: "Whose lives would you like to see?",
    sub: "Choose a population to see how the five conflicts could change its people's lives through 2030, shown as 100 possible futures. The dot counts are Clisa Geopolitics' judgment estimates.",
    off: "Other countries · coming soon", h3: "If you lived to 2030 a hundred times over",
    s1: ": 100 possible futures through 2030, shown as dots for each issue. Select a row to see the reasoning.",
    party: "People in the countries directly involved (both warring sides in the Russia-Ukraine war)",
    LN: {x: "Much worse", w: "Worse", b: "Better", s: "About the same"}, tr: "Daily dot counts", today: "Today", rev: " revision · ",
    small: "Classified as about the same, though changes were measured: ", smallT: " \u2014 Income changes under 2% and score changes of one point or less fall within the margin of error of the judgment estimates and are not used in the classification.",
    worst: "If the worst case plays out \u00b7 ", best: "If the best case plays out \u00b7 ", ch: "% likely", none: "None of the 100 futures leaves this group worse off than today.",
    more: "More on the effects on people's lives \u2192", al: "Alerts: ", nochg: "No change", vdem: "V-Dem physical integrity index ", pt: " pts",
    foot: "Much worse: any one category falls by more than 20 points, or two categories fall by more than 10.",
    CN: {"개인": "Personal safety", "공동체": "Community", "정치": "Political", "경제": "Economic"}, mon: ["January","February","March","April","May","June","July","August","September","October","November","December"]
  } : {
    eye: "국민의 삶 · ", eyeEnd: " 기준", h: "어느 국민의 삶을 보시겠습니까",
    sub: "국민을 고르면 5개 분쟁이 2030년까지 그 국민의 삶을 어떻게 바꿀 수 있는지, 가능한 100가지 미래로 보여 드립니다. 점의 개수는 클리사 지오폴리틱스의 판단값입니다.",
    off: "그 밖의 나라 · 준비 중", h3: "2030년까지 100번을 살게 된다면",
    s1: "에게 2030년까지 올 수 있는 미래 100번을 사안마다 점으로 나타냈습니다. 줄을 누르면 근거가 열립니다.",
    party: "분쟁의 직접 당사국 국민(러-우 전쟁은 교전 양쪽)",
    LN: {x: "크게 악화", w: "악화", b: "개선", s: "현재와 비슷함"}, tr: "일자별 점 개수 추이", today: "오늘", rev: " 판단 변경 · ",
    small: "현재와 비슷함으로 분류했지만 측정된 변화: ", smallT: " — 소득 2% 미만·점수 1점 이하는 판단값의 오차 안이라 분류에 넣지 않습니다.",
    worst: "가장 나쁜 경우가 오면 · ", best: "가장 좋은 경우 · ", ch: "%", chP: "확률 ", none: "이 국민에게는 현재보다 못한 미래가 없습니다.",
    more: "삶에 미치는 영향 자세히 →", al: "경보: ", nochg: "변화 없음", vdem: "V-Dem 신체적 온전성 지수 ", pt: "점",
    foot: "크게 악화: 한 범주라도 20점 넘게 떨어지거나 두 범주가 10점 넘게 떨어지는 경우.",
    CN: {"개인": "개인 안전", "공동체": "공동체", "정치": "정치", "경제": "경제"}
  };
  var GROUPS = EN ? [["KOR","South Koreans"],["USA","Americans"],["DEU","Germans"],["GBR","Britons"],["FRA","French people"],["ITA","Italians"],["JPN","Japanese"],["NEU","Nordic and Baltic Europeans"],["SEU","Southern Europeans (Spain, Portugal, Greece)"],["WCEU","Western, Central, and Eastern Europeans (excl. Germany, U.K., France)"],["PARTY","People in the countries involved"]]
                  : [["KOR","한국"],["USA","미국"],["DEU","독일"],["GBR","영국"],["FRA","프랑스"],["ITA","이탈리아"],["JPN","일본"],["NEU","북유럽·발트"],["SEU","스페인·포르투갈·그리스"],["WCEU","서·중·동유럽(독일·영국·프랑스 제외)"],["PARTY","분쟁 당사국 국민"]];
  var ISOS = {KOR: ["KOR"], USA: ["USA"], NEU: ["DNK","FIN","ISL","NOR","SWE","EST","LVA","LTU"], SEU: ["ESP","PRT","GRC"], WCEU: ["NLD","BEL","LUX","AUT","IRL","POL","CZE","SVK","HUN","SVN","HRV","ROU","BGR"], DEU: ["DEU"], GBR: ["GBR"], FRA: ["FRA"], ITA: ["ITA"], JPN: ["JPN"], PARTY: ["IRN","UKR","RUS","TWN","KOR","POL"]};
  var LC = {x: "#C8102E", w: "#F59E0B", b: "#0EA5A4", s: "var(--same,#D3D8DE)"}, LCS = {x: "#C8102E", w: "#E8890C", b: "#0D9488", s: "#9AA4AE"};
  var h = function(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }); };
  var nm = function(o, a, b){ return EN ? o[b] : o[a]; };
  var AP = ["Jan.","Feb.","March","April","May","June","July","Aug.","Sept.","Oct.","Nov.","Dec."];
  var fmtD = function(iso){ var p = iso.split("-"); return EN ? T.mon[+p[1] - 1] + " " + (+p[2]) : (+p[1]) + "월 " + (+p[2]) + "일"; };
  var todayIso = function(){ var d = new Date(Date.now() + 9 * 36e5); return d.toISOString().slice(0, 10); };
  function serOf(c){  /* 빌드한 날 뒤로는 판단이 바뀌지 않았으므로 오늘까지 마지막 값을 잇는다 */
    var s = c.ser.slice(), d0 = Date.parse(c.start + "T00:00:00Z"), want = Math.round((Date.parse(todayIso() + "T00:00:00Z") - d0) / 864e5) + 1;
    while (s.length < want && s.length) s.push(s[s.length - 1]); return s; }
  function spark(c){
    var ser = serOf(c), W = 300, H = 96, L = 18, R = W - 30, Tp = 18, B = H - 18, n = ser.length;
    var KS = "xwbs".split("").filter(function(k){ return ser.some(function(o){ return o[k]; }); }).filter(function(k){ return !(k === "s" && ser.every(function(o){ return o.s >= 50; }) && "xwb".split("").some(function(q){ return ser.some(function(o){ return o[q]; }); })); });
    var yMax = Math.max.apply(null, [10].concat(ser.reduce(function(a, o){ return a.concat(KS.map(function(k){ return o[k]; })); }, [])));
    var X = function(i){ return L + (R - L) * (n > 1 ? i / (n - 1) : 0); }, Y = function(v){ return B - (B - Tp) * v / yMax; };
    var d0 = new Date(c.start + "T00:00:00Z"), dt = function(i){ var d = new Date(d0); d.setUTCDate(d.getUTCDate() + i); return EN ? AP[d.getUTCMonth()] + " " + d.getUTCDate() : (d.getUTCMonth() + 1) + "." + d.getUTCDate(); };
    var ch = []; for (var i = 1; i < n; i++) if (KS.some(function(k){ return ser[i][k] !== ser[i - 1][k]; })) ch.push(i);
    var g = '<line x1="' + L + '" x2="' + R + '" y1="' + B + '" y2="' + B + '" style="stroke:var(--line)"/>';
    g += KS.map(function(k){ return '<path fill="none" stroke="' + LCS[k] + '" stroke-width="2.2" d="' + ser.map(function(o, i){ return (i ? "L" + X(i).toFixed(1) + "," + Y(ser[i - 1][k]).toFixed(1) + "L" : "M") + X(i).toFixed(1) + "," + Y(o[k]).toFixed(1); }).join("") + '"/>'; }).join("");
    var lastLab = -99, labOn = {}; ch.forEach(function(i){ if (X(i) - lastLab >= 26) { labOn[i] = 1; lastLab = X(i); } });
    ch.forEach(function(i){ KS.forEach(function(k){ if (ser[i][k] === ser[i - 1][k] || !labOn[i]) return;
      g += '<rect x="' + (X(i) - 9).toFixed(1) + '" y="' + Tp + '" width="18" height="' + (B - Tp) + '" fill="transparent"><title>' + dt(i) + T.rev + T.LN[k] + " " + ser[i - 1][k] + "→" + ser[i][k] + (EN ? "" : "번") + "</title></rect>";
      g += '<text x="' + (X(i) - 4).toFixed(1) + '" y="' + (Y(ser[i - 1][k]) - 4).toFixed(1) + '" text-anchor="end" font-size="10.5" font-weight="700" fill="' + LCS[k] + '">' + ser[i - 1][k] + "</text>"; }); });
    var last = ser[n - 1]; KS.slice().sort(function(a, b){ return last[b] - last[a]; }).forEach(function(k, j, arr){ var y = Y(last[k]) + 4; arr.slice(0, j).forEach(function(q){ if (Math.abs(Y(last[q]) + 4 - y) < 11) y += 11; });
      g += '<text x="' + (R + 5) + '" y="' + y.toFixed(1) + '" font-size="11" font-weight="800" fill="' + LCS[k] + '">' + last[k] + "</text>"; });
    var ticks = [0].concat(ch.filter(function(i){ return labOn[i]; }), [n - 1]).filter(function(v, i, a){ return a.indexOf(v) === i; }).filter(function(v, i, a){ return i === 0 || i === a.length - 1 || (X(v) - X(a[i - 1]) >= 30 && X(a[a.length - 1]) - X(v) >= 30); });
    g += ticks.map(function(i){ return '<text x="' + X(i).toFixed(1) + '" y="' + (H - 4) + '" font-size="10" style="fill:var(--muted)" text-anchor="' + (i === 0 ? "start" : i === n - 1 ? "end" : "middle") + '">' + (i === n - 1 ? T.today : dt(i)) + "</text>"; }).join("");
    return '<svg class="l2-sp" viewBox="0 0 ' + W + " " + H + '" width="100%" height="' + H + '" role="img" aria-label="' + h(T.tr) + '">' + g + "</svg>"; }
  function alTag(a){ if (!(a && a.length)) return ""; return ' <span class="l2-al">' + (EN ? h(a.join(" and ")) + (a.length > 1 ? " alerts" : " alert") : h(a.join("\u00b7")) + " 경보") + "</span>"; }
  function rowsT(W){ var R = EN ? W.rows_en : W.rows;
    return "<table>" + R.map(function(r, j){ var raw = r.raw ? String(r.raw).replace(/^V-Dem /, T.vdem) : T.nochg; var k = W.rows[j].c;
      return "<tr><td>" + h(T.CN[k]) + "</td><td>" + h(raw) + '</td><td class="sc">' + (r.now != null ? Math.round(r.now) + "→" + Math.round(r.to != null ? r.to : r.now) + T.pt : "") + "</td></tr>"; }).join("") + "</table>"; }
  function det(c){ var L = c.lists, W = c.worst, B = c.best;
    var lst = "xwbs".split("").filter(function(k){ return L[k].length; }).map(function(k){ return '<p><b style="color:' + (k === "s" ? "var(--ink-2)" : LCS[k]) + '">● ' + T.LN[k] + "</b> " +
      L[k].map(function(x){ return h(nm(x, "n", "ne")) + " " + x.p + "%" + alTag(EN ? x.al_en : x.al); }).join(" · ") + "</p>"; }).join("");
    var sm = c.small.length ? '<p class="l2-sm">' + T.small + c.small.map(function(x){ return h(nm(x, "n", "ne")) + "(" + h(x.m.map(function(m){ return T.CN[m[0]] + " " + (EN ? m[2] : m[1]); }).join(", ")) + ")"; }).join(" · ") + T.smallT + "</p>" : "";
    var lab = function(t, X){ return '<div class="l2-lab">' + t + h(nm(X, "n", "ne")) + " (" + (EN ? X.p + T.ch : T.chP + X.p + "%") + ")</div>"; };
    var wr = W ? lab(T.worst, W) + rowsT(W) + ((EN ? W.al_en : W.al).length ? '<p class="l2-sm"><span class="l2-al">' + T.al + h((EN ? W.al_en.map(function(x){ return String(x).toLowerCase(); }).join(", ") : W.al.join("\u00b7"))) + "</span></p>" : "") : '<p class="l2-sm">' + T.none + "</p>";
    var br = B ? '<div class="l2-best">' + lab(T.best, B) + rowsT(B) + "</div>" : "";
    return '<div class="l2-fd"><div class="l2-fdl">' + lst + sm + '</div><div class="l2-fdr">' + wr + br +
      '<button type="button" class="chip l2-more" data-hs="' + h(c.case) + '" data-hsg="' + h(c.k) + '">' + T.more + "</button></div></div>"; }
  function row(c, key){
    var dots = "", seq = []; "xwbs".split("").forEach(function(k){ for (var i = 0; i < c.now[k]; i++) seq.push(k); }); seq.slice(0, 100).forEach(function(k){ dots += '<i style="background:' + LC[k] + '"></i>'; });
    var o = OPEN === key;
    return '<div class="l2-fr' + (o ? " op" : "") + '" data-key="' + key + '" role="button" tabindex="0" aria-expanded="' + o + '"><div class="l2-nm"><b>' + h(nm(c, "t", "te")) + "</b><small>" + h(nm(c, "gn", "gne")) + '</small></div><div class="l2-dt" aria-hidden="true">' + dots + '</div><div class="l2-ct"><div class="l2-cn">' +
      "xwbs".split("").filter(function(k){ return c.now[k]; }).map(function(k){ return '<span style="color:' + (k === "s" ? "var(--ink-2)" : LCS[k]) + '">' + T.LN[k] + " <b>" + c.now[k] + "</b></span>"; }).join(" · ") +
      '</div><div class="l2-tr"><span>' + T.tr + "</span>" + spark(c) + "</div></div></div>" + (o ? det(c) : ""); }
  /* 요약 한 문장(현행 국민의 삶의 요약 문장을 이어받음, 2026-11-01): 당사국 국민은 나쁜 삶이 가장 많은 국민과 가장 적은 국민, 다른 국민은 사안끼리 */
  function jong(w){ var c = String(w).trim().slice(-1), k = c.charCodeAt(0) - 0xAC00; return (k >= 0 && k < 11172) ? k % 28 : -1; }
  var ro = function(w){ var j = jong(w); return (j <= 0 || j === 8) ? "로" : "으로"; }, eun = function(w){ var j = jong(w); return j <= 0 ? "는" : "은"; }, gwa = function(w){ var j = jong(w); return j <= 0 ? "와" : "과"; };
  function listKo(L){ return L.length > 1 ? L.slice(0, -1).map(function(x, i){ return i === L.length - 2 ? x + gwa(x) : x + ","; }).join(" ") + " " + L[L.length - 1] : L[0]; }
  function listEn(L){ return L.length > 2 ? L.slice(0, -1).join(", ") + " and " + L[L.length - 1] : L.join(" and "); }
  function summary(R){
    R = R.filter(Boolean); if (!R.length) return "";
    var party = G === "PARTY", a = R.map(function(c){ return [party ? nm(c, "gn", "gne") : (EN ? String(c.te).replace(/^The /, "the ") : c.t), c.now.x + c.now.w]; });
    var hi = Math.max.apply(null, a.map(function(x){ return x[1]; })), lo = Math.min.apply(null, a.map(function(x){ return x[1]; }));
    var who = function(v){ return a.filter(function(x){ return x[1] === v; }).map(function(x){ return x[0]; }); };
    var b = function(t, cl){ return '<b class="' + cl + '">' + h(t) + "</b>"; }, t;
    if (EN) {  /* 영문 검토 반영(2026-11-01): has·face, 1~9는 글자로 */
      var W9 = ["zero","one","two","three","four","five","six","seven","eight","nine"], num = function(n){ return n >= 0 && n <= 9 ? W9[n] : String(n); };
      var Lh = listEn(who(hi)), Ll = listEn(who(lo)), gn0 = h(nm(R[0], "gn", "gne"));
      if (!hi) t = party ? "No population here faces a future worse than today through 2030." : "For " + gn0 + ", none of the 100 futures through 2030 is worse than today.";
      else if (party) t = hi === lo ? "Every population here has the same number of futures worse than today: " + b(num(hi), "w") + " of 100 through 2030."
        : "Through 2030, " + b(Lh, "s") + " face the most futures worse than today, at " + b(num(hi), "w") + " of 100; " + b(Ll, "s") + (lo ? " face the fewest, at " + b(num(lo), "w") + "." : " face none.");
      else t = "For " + gn0 + ", " + b(Lh, "s") + " " + (who(hi).length > 1 ? "have" : "has") + " the most futures worse than today, at " + b(num(hi), "w") + " of 100 through 2030" +
        (hi === lo ? "." : "; " + b(Ll, "s") + " " + (who(lo).length > 1 ? "have" : "has") + (lo ? " the fewest, at " + b(num(lo), "w") + "." : " none."));
    } else {
      if (!hi) t = (party ? "당사국 국민" : h(nm(R[0], "gn", "gne"))) + "에게는 2030년까지 100번의 미래 가운데 현재보다 나쁜 삶이 없습니다.";
      else if (party) { var H = listKo(who(hi)), Lw = listKo(who(lo));
        t = hi === lo ? "당사국 국민은 모두 2030년까지 100번의 미래 중 " + b(hi + "번", "w") + "이 현재보다 나쁜 삶입니다."
          : "2030년까지 100번의 미래 가운데 현재보다 나쁜 삶이 가장 많은 국민은 " + b(H, "s") + ro(H) + " " + b(hi + "번", "w") + "이고, " + (lo ? "가장 적은 국민은 " + b(Lw, "s") + ro(Lw) + " " + b(lo + "번", "w") + "입니다." : b(Lw, "s") + eun(Lw) + " 나빠지는 경우가 없습니다."); }
      else { var H2 = listKo(who(hi)), L2 = listKo(who(lo));
        t = h(nm(R[0], "gn", "gne")) + "에게 2030년까지 100번의 미래 가운데 현재보다 나쁜 삶이 가장 많은 사안은 " + b(H2, "s") + ro(H2) + " " + b(hi + "번", "w") + (hi === lo ? "입니다." : "이고, " + (lo ? "가장 적은 사안은 " + b(L2, "s") + ro(L2) + " " + b(lo + "번", "w") + "입니다." : b(L2, "s") + "에서는 나빠지는 경우가 없습니다.")); }
    }
    return '<p class="l2-one">' + t + "</p>"; }
  function html(){
    var R = (G === "PARTY" ? LF.party : LF.view[G]) || [], gn = (GROUPS.find(function(x){ return x[0] === G; }) || [])[1] || "";
    var who = G === "PARTY" ? T.party : (R[0] ? nm(R[0], "gn", "gne") : gn);
    return '<div class="sec l2"><div class="l2-who">' + vtHtml() + '<p class="l2-eye">' + T.eye + fmtD(LF.asof) + (T.eyeEnd || "") + "</p><h2>" + T.h + '</h2><p class="l2-sub">' + T.sub + '</p><div class="l2-chips" role="group">' +
      GROUPS.map(function(g){ return '<button type="button" class="l2-chip' + (g[0] === G ? " on" : "") + '" aria-pressed="' + (g[0] === G) + '" data-l2g="' + g[0] + '">' + h(g[1]) + "</button>"; }).join("") +
      '<span class="l2-chip off" aria-disabled="true">' + T.off + "</span></div></div>" +
      summary(R) + '<section class="l2-fut"><h3>' + T.h3 + '</h3><p class="l2-s">' + h(who) + T.s1 + '</p><div class="l2-lg">' + "xwbs".split("").map(function(k){ return '<span><i style="background:' + LC[k] + '"></i>' + T.LN[k] + "</span>"; }).join("") + "</div>" +
      R.filter(Boolean).map(function(c, i){ return row(c, G + i); }).join("") + '<p class="l2-sm l2-foot">' + T.foot + "</p></section></div>"; }
  function mark(){ try { if (window.CLISA.state().tab !== "brief") return; } catch (e) {} marked = true; try { markSet({label: G === "PARTY" ? T.party : ((LF.view[G] || [])[0] ? nm(LF.view[G][0], "gn", "gne") : ""), isos: ISOS[G] || []}); } catch (e) {} }
  function draw(el){ if (!LF) return;
    el.innerHTML = html(); mark();
    el.querySelectorAll("[data-l2g]").forEach(function(b){ b.onclick = function(){ G = b.dataset.l2g; OPEN = null; try { localStorage.setItem("ep.lifeg", G); } catch (e) {} draw(el); }; });
    el.querySelectorAll(".l2-fr").forEach(function(r){ var tg = function(ev){ if (ev.target.closest("a,button")) return; OPEN = OPEN === r.dataset.key ? null : r.dataset.key; draw(el); var n = el.querySelector('.l2-fr[data-key="' + r.dataset.key + '"]'); if (n && n.scrollIntoView) n.scrollIntoView({block: "nearest"}); };
      r.onclick = tg; r.onkeydown = function(ev){ if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); tg(ev); } }; }); }
  /* 개편 ②(2026-11-01): 첫 화면(전망으로 보기)이 붙어 있을 때만 보기 전환 단추를 둔다(front2.css에 모양이 있다) */
  function vtHtml(){ if (!document.querySelector('script[src*="/front2.js"]')) return ""; var P = EN ? "/en" : "";
    return '<nav class="l2-vt" aria-label="' + (EN ? "View" : "보기 방식") + '"><a href="' + P + '/">' + (EN ? "Chain Reactions" : "통합 신경망 보기") + '</a><a href="' + P + '/heatmap/">' + (EN ? "Heat Map" : "시황판으로 보기") + '</a><a href="' + P + '/outlook/">' + (EN ? "By Forecast" : "전망으로 보기") + "</a></nav>"; }  /* 2026-11-06 결재: 첫 화면 단추 줄과 같은 순서. 2026-11-08 대통령님: '국민별로 보기' 뺌(첫 화면과 같게) */
  var marked = false, S = {get bdate(){ try { return window.CLISA.state().bdate; } catch (e) { return null; } }};
  function markSet(m){ try { window.CLISA.markSet(m); } catch (e) {} }
  document.addEventListener("clisa:life", function(ev){ var el = ev.detail; if (!el || S.bdate) return; if (LF) draw(el); else load(); });  /* 지구본 표시는 국민의 삶 탭이 열려 있을 때만(E91) */
  document.addEventListener("clisa:tab", function(ev){ if (ev.detail !== "brief") { if (marked) { marked = false; markSet(null); } return; }
    setTimeout(function(){ var el = document.getElementById("pane-brief"); if (LF && el && el.querySelector(".l2") && !S.bdate) mark(); }, 0); });
  function load(){ fetch("/data/life.json", {credentials: "same-origin"}).then(function(r){ return r.json(); }).then(function(j){ LF = j; var el = document.getElementById("pane-brief"); if (el && el.querySelector(".lbwrap") && !S.bdate) draw(el); }).catch(function(){}); }
  if (/\/life\/?$/.test(location.pathname)) load();  /* 국민의 삶 화면이 아니면 자료를 미리 받지 않는다 */
})();

/* ── 내 삶을 지키는 6가지 약속(2026-12-06 대통령님 결재) ── 국민의 삶 화면(/life/)의 첫 보기. promise1206post.py가 붙인다.
   자료는 /data/promise.json, 가능성은 전망 자료(/data/eurasia.json)에서 읽고, 판단은 현실 게임 서버(api.clisa.ai/game)에 같은 분석관 번호로 남긴다. */
(function(){
  var EN = document.documentElement.lang === "en", PX = EN ? "/en" : "", API = "https://api.clisa.ai/game", T0 = Date.now();
  var P6 = null, FC = null, ASOF = "", ST = {}, MODE = "p6", OPEN = null, ERR = "", busy = false, started = false, G = null;
  try { if (localStorage.getItem("ep.lifev") === "g") MODE = "g"; } catch (e) {}
  /* 2026-12-06 대통령님 결재: 국민별로 보기와 같은 10개 집단. 고른 집단은 두 보기가 함께 기억한다(ep.lifeg). 처음 집단은 한국어판은 한국, 영문판은 방문자의 시간대로 */
  function tzG(){ var z = ""; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    if (/^Asia\/Seoul/.test(z)) return "KOR"; if (/^Asia\/Tokyo/.test(z)) return "JPN"; if (/^Europe\/(London|Guernsey|Jersey|Isle_of_Man)/.test(z)) return "GBR";
    if (/^Europe\/(Berlin|Busingen)/.test(z)) return "DEU"; if (/^Europe\/Paris/.test(z)) return "FRA"; if (/^Europe\/(Rome|Vatican|San_Marino)/.test(z)) return "ITA";
    if (/^(Europe\/(Stockholm|Oslo|Copenhagen|Helsinki|Tallinn|Riga|Vilnius|Mariehamn)|Atlantic\/(Reykjavik|Faroe))/.test(z)) return "NEU";
    if (/^(Europe\/(Madrid|Lisbon|Athens)|Atlantic\/(Canary|Madeira|Azores)|Africa\/Ceuta)/.test(z)) return "SEU";
    if (/^Europe\/(Amsterdam|Brussels|Luxembourg|Vienna|Dublin|Warsaw|Prague|Bratislava|Budapest|Ljubljana|Zagreb|Bucharest|Sofia)/.test(z)) return "WCEU";
    return EN ? "USA" : "KOR"; }
  function okG(g){ return !!(P6 && P6.groups && P6.groups.some(function(x){ return x.g === g; })); }
  function pickG(){ var q = null, v = null; try { q = new URLSearchParams(location.search).get("g"); } catch (e) {} try { v = localStorage.getItem("ep.lifeg"); } catch (e) {}
    if (okG(q)) return q; if (okG(v)) return v; var t = EN ? tzG() : "KOR"; return okG(t) ? t : "KOR"; }
  var T = EN ? {
    vp: "By promise", vg: "By people", h: "The six promises your life depends on",
    sub: "Everyone counts on someone, usually their own government, to keep six promises: safety, the value of money, jobs, trustworthy information, citizenship and diplomacy. Here is how world events are affecting each one.",
    soon: "Coming soon", grp: "Choose where you live", asof: function(d){ return "As of " + d; },
    s: "Threat", k: "Safeguard", lg: "Percentages show Clisa’s probability for each event", no: "Promise ", dept: "", who: "Who looks after it now",
    paths: function(n){ return n === 1 ? "1 way this reaches Korea" : n + " ways this reaches Korea"; }, field: "Where it plays out: ", add: "Make your call", ok: "File", x: "Close", mine: "Your call", cl: "Clisa", avg: "Analyst average",
    cnt: function(n, m){ return "Shown once more than " + m + " analysts have filed (" + n + " so far)."; }, cs: "Open the case file", ch: "Revise your call",
    note: "These probabilities are Clisa Geopolitics’ own, and they stay on the record whether they prove right or wrong. Make your call and you join the ", note2: " as an analyst, with promotions based on your results.", bureau: "Clisa Intelligence Bureau",
    fail: "Your call couldn’t be saved. Please try again in a moment.", out: "Outcome: ", yes: "Yes", nope: "No", sl: "How likely is it?"
  } : {
    vp: "약속으로 보기", vg: "국민별로 보기", h: "내 삶을 지키는 6가지 약속",
    sub: "누구나 안전, 돈의 가치, 일자리, 정보, 신분, 외교를 누군가에게 맡기고 삽니다. 세계에서 벌어지는 일이 그 가운데 무엇을 흔드는지 약속별로 정리했습니다.",
    soon: "준비 중", grp: "사는 곳 고르기", asof: function(d){ return d + " 기준"; },
    s: "흔드는 사건", k: "지키는 사건", lg: "숫자는 그 사건이 실현될 가능성", no: "약속 ", dept: "담당 클리사 정보국 ", who: "현재 맡고 있는 곳",
    paths: function(n){ return "한국으로 이어진 경로 " + n + "개"; }, field: "현장: ", add: "내 판단 남기기", ok: "남기기", x: "닫기", mine: "내 판단", cl: "클리사", avg: "분석관 평균",
    cnt: function(n, m){ return n + "명 참여. " + m + "명이 넘으면 공개합니다"; }, cs: "사건 파일 열기", ch: "판단 바꾸기",
    note: "가능성은 클리사 지오폴리틱스의 판단이며, 결과가 나오면 맞았는지 틀렸는지를 그대로 남깁니다. 판단을 남기면 ", note2: "의 분석관으로 기록되고, 결과에 따라 직급이 오릅니다.", bureau: "클리사 정보국",
    fail: "판단을 남기지 못했습니다. 잠시 뒤에 다시 시도해 주십시오.", out: "결과: ", yes: "예", nope: "아니오", sl: "실현될 가능성"
  };
  function h(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]; }); }
  function uid(){ var u = null; try { u = localStorage.getItem("clisa_game_uid"); } catch (e) {}
    if (!/^[a-f0-9]{32}$/.test(u || "")) { u = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(16)), function(b){ return b.toString(16).padStart(2, "0"); }).join(""); try { localStorage.setItem("clisa_game_uid", u); } catch (e) {} }
    return u; }
  function fmtD(s){ var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ""); if (!m) return "";
    return EN ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toLocaleDateString("en-US", {month: "long", day: "numeric", year: "numeric", timeZone: "UTC"}) : (+m[1]) + "년 " + (+m[2]) + "월 " + (+m[3]) + "일"; }
  function evHtml(it, e){ var L = EN ? "en" : "ko", f = FC[e.id], tx = (P6.evt && P6.evt[e.id]) || e; if (!f || !tx[L]) return "";
    var open = f.status === "open", tag = '<em>' + (e.d === "s" ? T.s : T.k) + "</em>", s = ST[e.id], mine = s && s.mine, can = open && s && s.state === "open";
    var right = open ? '<b class="p6-pc">' + f.p + "%</b>" : '<b class="p6-pc out">' + T.out + (f.status === "yes" ? T.yes : f.status === "no" ? T.nope : "–") + "</b>";
    var bar = open ? '<span class="p6-bar"><i style="width:' + f.p + '%"></i></span>' : "", act = "";
    if (can && OPEN === e.id) { var v = mine ? mine.p : 50;
      act = '<div class="p6-in"><label><span>' + T.sl + '</span><input type="range" min="1" max="99" step="1" value="' + v + '" data-p6r="' + e.id + '"><b data-p6v>' + v + '%</b></label><div><button type="button" class="p6-ok" data-p6ok="' + e.id + '">' + T.ok + '</button><button type="button" class="p6-x" data-p6x>' + T.x + "</button></div>" + (ERR ? '<p class="p6-err">' + h(ERR) + "</p>" : "") + "</div>"; }
    else if (mine) { var n = s.n || 0, d = s.dist || {}, avg = d.mean != null && n > P6.min ? '<b>' + Math.round(d.mean) + "%</b>" : '<span>' + T.cnt(n, P6.min) + "</span>";
      act = '<div class="p6-cmp"><div><small>' + T.mine + "</small><b>" + mine.p + '%</b></div><div><small>' + T.cl + "</small><b>" + (open ? f.p + "%" : "–") + '</b></div><div class="w"><small>' + T.avg + "</small>" + avg + "</div>" +
        ((P6.game || it.game || []).indexOf(e.id) >= 0 ? '<a href="' + PX + "/game/#/c/" + e.id + '">' + T.cs + "</a>" : "") + (can ? '<button type="button" data-p6o="' + e.id + '">' + T.ch + "</button>" : "") + "</div>"; }
    else if (can) act = '<div class="p6-act"><button type="button" data-p6o="' + e.id + '">' + T.add + "</button></div>";
    return '<li class="t-' + e.d + '">' + tag + '<a class="p6-q" href="' + PX + "/forecast/" + e.id + '/">' + h(tx[L]) + "</a>" + right + bar + act + "</li>"; }
  function vt(){ return '<nav class="p6-vt" aria-label="' + (EN ? "View" : "보기 방식") + '"><button type="button" data-p6m="p6" aria-pressed="' + (MODE === "p6") + '">' + T.vp + '</button><button type="button" data-p6m="g" aria-pressed="' + (MODE === "g") + '">' + T.vg + "</button></nav>"; }
  function html(){ if (MODE !== "p6" || !P6 || !FC) return vt();
    var L = EN ? "en" : "ko", cards = P6.items.map(function(it, i){ var b = G !== "KOR" && it.by && it.by[G], x = it[L], who = b ? b[L].who : x.who, fld = b ? b[L].field : x.field, evs = b ? b.ev : it.ev, soon = b ? b.soon : it.soon, paths = b ? 0 : it.paths;
      var rows = evs.map(function(e){ return evHtml(it, e); }).join("") + (soon || []).map(function(q){ return '<li class="t-p"><em>' + T.soon + '</em><span class="p6-q">' + h(q[L]) + "</span></li>"; }).join("");
      return '<article class="p6-c"><div class="p6-no"><span>' + T.no + (i + 1) + '</span><span class="p6-dp">' + T.dept + h(x.dept) + "</span></div><h3>" + h(x.nm) + '</h3><p class="p6-ds">' + h(x.ds) + '</p><p class="p6-who"><b>' + T.who + "</b>" + h(who) + "</p><ul>" + rows + '</ul><div class="p6-ft">' +
        (paths ? "<span>" + T.paths(paths) + "</span>" : "") + (fld ? "<span>" + T.field + h(fld) + "</span>" : "") + "</div>" + (G === "KOR" && it.more ? '<p class="p6-more"><a href="' + PX + it.more.u + '">' + h(it.more[L]) + "</a></p>" : "") + "</article>"; }).join("");
    var gs = P6.groups || [], cg = gs.filter(function(x){ return x.g === G; })[0], mem = cg && (EN ? cg.men : cg.mko);
    return vt() + '<section class="p6-top"><h2>' + T.h + '</h2><p>' + T.sub + '</p><div class="p6-row p6-gs" role="group" aria-label="' + T.grp + '">' + gs.map(function(x){ return '<button type="button" class="p6-chip' + (x.g === G ? " on" : "") + '" data-p6g="' + x.g + '" aria-pressed="' + (x.g === G) + '">' + h(EN ? x.en : x.ko) + "</button>"; }).join("") +
      "</div>" + (mem ? '<p class="p6-mem"><b>' + h(EN ? cg.en : cg.ko) + "</b> " + h(mem) + "</p>" : "") + '<div class="p6-row"><span>' + T.asof(fmtD(ASOF)) + '</span><span class="p6-lg"><em class="s">' + T.s + '</em><em class="k">' + T.k + "</em><span>" + T.lg + '</span></span></div></section><div class="p6-grid">' + cards + '</div><p class="p6-note">' + T.note + '<a href="' + PX + '/game/">' + T.bureau + "</a>" + T.note2 + "</p>"; }
  function seal(id, p){ if (busy) return; busy = true; ERR = "";
    var nick = ""; try { nick = localStorage.getItem("clisa_game_nick") || ""; } catch (e) {}
    fetch(API + "/seal", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({qid: id, uid: uid(), p: p, nick: nick, t: Date.now() - T0})})
      .then(function(r){ return r.json().catch(function(){ return {ok: false}; }); }).catch(function(){ return {ok: false}; })
      .then(function(j){ busy = false; if (j && j.ok && j.item) { ST[id] = j.item; OPEN = null; } else ERR = (!EN && j && j.msg) || T.fail; mount(true); }); }
  function wire(box){
    box.querySelectorAll("[data-p6m]").forEach(function(b){ b.onclick = function(){ MODE = b.dataset.p6m; try { localStorage.setItem("ep.lifev", MODE); } catch (e) {}
      if (MODE === "p6") { var v = null; try { v = localStorage.getItem("ep.lifeg"); } catch (e) {} if (okG(v)) G = v; }
      mount(true); if (MODE === "p6") start(); else if (G) { var l2b = document.querySelector('#pane-brief .sec.l2 [data-l2g="' + G + '"]'); if (l2b) l2b.click(); } }; });
    box.querySelectorAll("[data-p6g]").forEach(function(b){ b.onclick = function(){ G = b.dataset.p6g; OPEN = null; ERR = ""; try { localStorage.setItem("ep.lifeg", G); } catch (e) {} mount(true); }; });
    box.querySelectorAll("[data-p6o]").forEach(function(b){ b.onclick = function(){ OPEN = b.dataset.p6o; ERR = ""; mount(true); }; });
    box.querySelectorAll("[data-p6x]").forEach(function(b){ b.onclick = function(){ OPEN = null; ERR = ""; mount(true); }; });
    box.querySelectorAll("[data-p6r]").forEach(function(r){ var o = r.parentNode.querySelector("[data-p6v]"); r.oninput = function(){ o.textContent = r.value + "%"; }; });
    box.querySelectorAll("[data-p6ok]").forEach(function(b){ b.onclick = function(){ var r = box.querySelector('[data-p6r="' + b.dataset.p6ok + '"]'); if (r) seal(b.dataset.p6ok, parseInt(r.value, 10)); }; }); }
  function mount(force){ var el = document.getElementById("pane-brief"); if (!el || !/\/life\/?$/.test(location.pathname)) return;
    var l2 = el.querySelector(".sec.l2"); if (!l2) return;
    var box = el.querySelector(".p6"), fresh = !box;
    if (fresh) { box = document.createElement("div"); box.className = "sec p6"; el.insertBefore(box, l2); }
    l2.style.display = MODE === "p6" ? "none" : "";
    if (fresh || force) { box.innerHTML = html(); wire(box); } }
  function start(){ if (started) return; started = true;
    Promise.all([fetch("/data/promise.json").then(function(r){ return r.json(); }), fetch(PX + "/data/eurasia.json").then(function(r){ return r.json(); })]).then(function(a){
      P6 = a[0]; G = pickG(); FC = {}; (a[1].forecasts || []).forEach(function(f){ FC[f.id] = f; }); ASOF = (a[1].meta && a[1].meta.asof) || P6.asof; mount(true);
      return fetch(API + "/state?uid=" + uid() + (EN ? "&lang=en" : "")).then(function(r){ return r.json(); }).then(function(j){ if (j && j.ok) { (j.items || []).forEach(function(x){ ST[x.id] = x; }); mount(true); } });
    }).catch(function(){ started = false; }); }
  function tick(){ var el = document.getElementById("pane-brief"); if (!el || !el.querySelector(".sec.l2")) return; if (!el.querySelector(".p6")) { mount(true); if (MODE === "p6") start(); } }
  try { new MutationObserver(tick).observe(document.documentElement, {childList: true, subtree: true}); } catch (e) {}
  tick();
})();
