/* 개편 ② 첫 화면 = 전망으로 보기(2026-11-01, 시안 4c). front1101.py가 붙인다. 화면 앱이 세계 정세 화면을 그리면(clisa:overview) 그 자리에 그린다 */
(function(){
  "use strict";
  var EN = document.documentElement.lang === "en", P = EN ? "/en" : "", FD = null, EL = null;
  var T = EN ? {
    vt: ["By Forecast", "By Population", "By Pathway"], hm: "Heat Map", hmT: "Geopolitical Heat Map", rp: "Chain Reactions", rpT: "Current events and their ripple effects", h: "What could happen, and whose lives would it change—and how?",
    sub: "For each forecast with a resolution date, the cards show which scenario the event would make more or less likely, and how the safety and incomes of people in South Korea, the United States, Japan and Europe would change if that scenario came about.",
    nl: "Latest briefings · Select one to see forecasts on that issue",
    ver: "Track record", verGo: "Forecasts and Track Record →",
    verT: function(n, h, m){ var w = function(k){ return k < 10 ? ["no","one","two","three","four","five","six","seven","eight","nine"][k] : String(k); };
      return n === 1 ? "One forecast has resolved so far, and it was " + (h ? "right." : m ? "wrong." : "neither right nor wrong.") : "Of " + w(n) + " resolved forecasts, " + w(h) + (h === 1 ? " was" : " were") + " right" + (m ? " and " + w(m) + " wrong" : "") + "."; },
    verL: function(s, p, st){ return " Latest result: “" + s + "” (forecast: " + p + " percent) resolved " + (st === "yes" ? "yes" : "no") + ". "; },
    brier: function(b){ return " Brier score to date: " + b + " (0 is perfect; forecasting 50 percent every time scores 0.25)."; },
    list: "What could happen",
    tabs: ["Effects on People", "Testing Strategic Choices", "Other Forecasts"],
    flt0: "Sorted by resolution date, soonest first.",
    fltP: "The forecast you selected is at the top; the rest are sorted by resolution date.",
    fltC: function(c){ return "Showing only forecasts on " + c + ". "; }, all: "Show all",
    more: function(n){ return "Show " + n + " more"; },
    etc: "Other issues", due: function(d){ return "Resolves by " + d; }, left: function(n){ return n === 1 ? "1 day left" : n + " days left"; }, today: "Resolves today", late: "Result pending",
    upN: function(n,b,c,lo,hi){ return "If this happens, the probability of the scenario “"+n+"” rises from "+b+"% to "+c+"%"; }, dnN: function(n,b,c,lo,hi){ return "If this happens, the probability of the scenario “"+n+"” falls from "+b+"% to "+c+"%"; }, rng: function(n,b,c,lo,hi){ return "Judgment estimate, range "+lo+"–"+hi+"%"; }, alsoN: function(n,b,c,lo,hi){ return "also: “"+n+"” "+b+"% → "+c+"%"; }, detLab: "Current probability → probability if this happens (judgment estimate)", whyL: "Reasoning",
    ifR: "If this happens,", same: function(n){ return " the “" + n + "” scenario comes about"; }, up: function(n){ return " the “" + n + "” scenario becomes more likely"; },
    dn: function(n){ return " the “" + n + "” scenario becomes less likely"; }, also: " · also: ", away: " (less likely)",
    strat: "The assessment this forecast tests", none: "This forecast falls outside the five issues covered in Strategy and Scenarios, so its effects on people have not been calculated yet.",
    noneC: "This forecast is not yet linked to a scenario in the issue analysis, so its effects on people have not been calculated.",
    pplL: function(n){ return "If the \u201c" + n + "\u201d scenario comes about"; }, pplD: function(n){ return "Losses under the \u201c" + n + "\u201d scenario, which this event makes less likely"; }, note: function(n){ return " · values for " + n; },
    chance: "Chance", na: "Not calculated", sim: "About the same", balt: " (Baltic states only)",
    GS: {KOR: "South Korea", USA: "United States", DEU: "Germany", GBR: "United Kingdom", FRA: "France", ITA: "Italy", JPN: "Japan", NEU: "Nordic and Baltic", SEU: "Spain, Portugal and Greece", WCEU: "Rest of Europe"},
    CN: {"개인": "Personal safety", "공동체": "Community", "정치": "Politics", "경제": "Economy"},
    hist: function(H, d){ return "Probability " + H + " · resolves " + d; }, scLab: function(c){ return "Scenarios and probabilities: " + c; },
    rel: {same: "same event as this forecast", "+": "more likely if this happens", "-": "less likely if this happens"},
    fcGo: "Forecast details →", caseGo: function(c){ return "Full analysis: " + c + " →"; },
    mk: function(s){ return s + " · populations affected"; },
    ents: "Play and Read", game: "Game", feat: "Feature", g62: "The Cuban Missile Crisis", g14: "The July Crisis",
    snd: ["Turn sound on", "Turn sound off"],
    foot: "Clisa Geopolitics analyses are written with the help of AI (Anthropic’s Claude) and reviewed by the site’s operator before publication. The changes shown for each population are not results of the forecast event itself; they are human security estimates for the linked scenario if it comes about. Conflict deaths are shown as the number of people killed per year, scaled to each population’s size. For the sudden-upheaval scenario on the Korean Peninsula, the cards use its most likely branch, a localized clash. For the Russia-NATO standoff, the Nordic and Baltic cell uses figures for the three Baltic states.",
    mon: ["January","February","March","April","May","June","July","August","September","October","November","December"]
  } : {
    vt: ["전망으로 보기", "국민별로 보기", "나비효과 지도로 보기"], hm: "시황판으로 보기", hmT: "지정학 시황판", rp: "통합 신경망 보기", rpT: "통합 신경망", h: "어떤 일이 일어날 수 있으며, 그 일이 누구의 삶을 어떻게 바꾸는가?",
    sub: "결과 확인 날짜가 정해진 전망마다, 그 일이 발생하면 가능성이 커지거나 줄어드는 전개와, 그 전개가 현실이 될 때 한국, 미국, 일본과 유럽 국민의 안전과 소득에 생기는 변화를 함께 보여 드립니다.",
    nl: "최근 정세 브리핑 · 누르면 그 사안의 전망만 봅니다",
    ver: "검증", verGo: "전망과 검증 →",
    verT: function(n, h, m){ return "결과가 나온 전망 " + n + "개 가운데 적중 " + h + "개" + (m ? ", 빗나감 " + m + "개" : "") + "."; },
    verL: function(s, p){ return " 가장 최근 결과는 " + s + "(점수에 쓰인 확률 " + p + "%)로, "; },
    brier: function(b){ return " 기간 평균 브라이어 점수 " + b + "."; },
    list: "일어날 수 있는 일",
    tabs: ["국민 생활과 연결된 전망", "정책 판단을 검증하는 전망", "그 밖의 전망"],
    flt0: "검증 날짜가 가까운 순서입니다.",
    fltP: "고른 전망을 맨 위로 올렸습니다. 나머지는 검증 날짜가 가까운 순서입니다.",
    fltC: function(c){ return c + " 사안의 전망만 보고 있습니다. "; }, all: "모두 보기",
    more: function(n){ return n + "건 더 보기"; },
    etc: "기타 사안", due: function(d){ return "검증 " + d; }, left: function(n){ return n + "일 남음"; }, today: "오늘 검증", late: "결과 확인 중",
    upN: function(n,b,c,lo,hi){ return "이 일이 발생하면 <b>‘"+n+"’</b> 전개의 가능성이 "+b+"%에서 "+c+"%로 커집니다"; }, dnN: function(n,b,c,lo,hi){ return "이 일이 발생하면 <b>‘"+n+"’</b> 전개의 가능성이 "+b+"%에서 "+c+"%로 줄어듭니다"; }, rng: function(n,b,c,lo,hi){ return "판단값 "+lo+"~"+hi+"%"; }, alsoN: function(n,b,c,lo,hi){ return "그 밖에 ‘"+n+"’ "+b+"% → "+c+"%"; }, detLab: "현재 확률 → 이 일이 발생할 때의 확률(판단값)", whyL: "판단 근거",
    ifR: "이 일이 발생하면", same: function(n){ return "이 일은 <b>‘" + n + "’</b> 전개에 해당합니다"; }, up: function(n){ return " <b>‘" + n + "’</b> 전개의 가능성이 커집니다"; },
    dn: function(n){ return " <b>‘" + n + "’</b> 전개의 가능성이 줄어듭니다"; }, also: " · 그 밖에 ", away: "(가능성 줄어듦)",
    strat: "이 전망으로 검증하는 판단", none: "5개 사안 분석에 포함되지 않은 전망이어서, 국민 생활에 대한 영향은 아직 계산하지 않았습니다.",
    noneC: "사안 분석의 전개 시나리오와 아직 연결하지 않은 전망이어서, 국민 생활에 대한 영향은 계산하지 않았습니다.",
    pplL: function(n){ return "‘" + n + "’ 전개가 현실이 되면"; }, pplD: function(n){ return "‘" + n + "’ 전개가 현실이 되면 생길 손실 · 이 일이 발생하면 그 가능성이 줄어듭니다"; }, note: function(n){ return " · " + n + " 값"; },
    chance: "가능성", na: "계산 없음", sim: "현재와 비슷함", balt: " (발트 3국)",
    GS: {KOR: "한국", USA: "미국", DEU: "독일", GBR: "영국", FRA: "프랑스", ITA: "이탈리아", JPN: "일본", NEU: "북유럽·발트", SEU: "스페인·포르투갈·그리스", WCEU: "서·중·동유럽"},
    CN: {"개인": "개인 안전", "공동체": "공동체", "정치": "정치", "경제": "경제"},
    hist: function(H, d){ return "확률 " + H + " · 검증 " + d; }, scLab: function(c){ return c + " 사안의 전개와 확률"; },
    rel: {same: "이 전망과 같은 사건", "+": "가능성 커짐", "-": "가능성 줄어듦"},
    fcGo: "전망 자세히 보기 →", caseGo: function(c){ return c + " 사안 분석 전문 보기 →"; },
    mk: function(s){ return s + " · 영향을 받는 국민"; },
    ents: "직접 겪어 보기", game: "게임", feat: "특집", g62: "쿠바 미사일 위기", g14: "1914년 7월 위기",
    snd: ["소리 켜기", "소리 끄기"],
    foot: "클리사 지오폴리틱스의 분석은 AI(Anthropic의 Claude)의 도움을 받아 작성하고 운영자가 검토해 공개합니다. 카드의 국민별 변화는 전망된 일 자체의 결과가 아니라, 연결된 전개가 현실이 될 때의 인간 안보 추정치입니다. 분쟁 사망은 각 국민의 인구에 맞춰 한 해 사람 수로 적었습니다. 한반도 급변 전개는 하위 전개 가운데 가장 가능성이 높은 국지 충돌 값을, 러시아-NATO 사안의 북유럽·발트 칸은 발트 3국 값을 씁니다."
  };
  var COL = {same: "#1F4FD8", "+": "#D63A1F", "-": "#0E8A6C", strat: "#7A3FB8", none: "#6B7580"};
  var ISOS = {KOR: ["KOR"], USA: ["USA"], NEU: ["DNK","FIN","ISL","NOR","SWE","EST","LVA","LTU"], BALT: ["EST","LVA","LTU"], DEU: ["DEU"], GBR: ["GBR"], FRA: ["FRA"], ITA: ["ITA"], JPN: ["JPN"], SEU: ["ESP","PRT","GRC"], WCEU: ["POL"]};
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var h = function(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }); };
  var todayIso = function(){ return new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10); };
  var days = function(d){ return Math.round((Date.parse(d + "T00:00:00Z") - Date.parse(todayIso() + "T00:00:00Z")) / 864e5); };
  var md = function(d){ return EN ? T.mon[+d.slice(5, 7) - 1] + " " + (+d.slice(8)) : (+d.slice(5, 7)) + "월 " + (+d.slice(8)) + "일"; };
  var ymd = function(d){ return EN ? md(d) + ", " + d.slice(0, 4) : d.slice(0, 4) + "년 " + md(d); };
  var L = function(o, k){ return EN ? (o[k + "e"] != null ? o[k + "e"] : o[k]) : o[k]; };
  /* 소리(기본은 끔. 켜면 전망을 고를 때 짧은 소리가 난다) */
  var AC = null, SND = false; try { SND = localStorage.getItem("ep.snd") === "on"; } catch (e) {}
  function thunk(){} /* 누름 소리는 /hdr.js의 clisaSfx가 모든 단추에서 낸다(2026-11-03). 이 자리는 두 번 울리지 않게 비워 둔다 */
  /* 전망 → 이어진 전개(같은 사건이 먼저, 그다음 신호) */
  var prim = function(f){ return f.links.filter(function(l){ return l.rel === "same"; })[0] || f.links.filter(function(l){ return l.rel === "+"; })[0] || f.links[0]; };
  var scOf = function(f){ var l = f.case && prim(f); return l ? FD.cases[f.case].sc[l.sc] : null; };
  var colOf = function(f){ return f.kind === "none" ? "var(--muted)" : "var(--accent)"; };  /* 2026-11-02 대통령님 결정(가안): 색으로 커짐·줄어듦을 나타내지 않는다(적색·녹색이 좋고 나쁨으로 읽힘) */
  var hitG = function(f){ var S = scOf(f); return S ? FD.groups.filter(function(g){ var I = S.imp[g.k]; return I && I.vals.length; }) : []; };
  var TABS = [["ppl", function(f){ return f.kind === "same" || f.kind === "sig"; }], ["strat", function(f){ return f.kind === "strat"; }], ["none", function(f){ return f.kind === "none"; }]];
  var ALL = [], TAB = "ppl", CF = null, SEL = null, N = 1e9, marked = false;  /* 2026-11-06 결재: 전망을 처음부터 모두 보인다(더 보기 단추 없음) */
  function caseName(f){ return f.case ? L(FD.cases[f.case], "t") : (f.ct ? L(f, "ct") : T.etc); }
  function then(f){
    if (f.kind === "strat") return '<div class="f2-concl"><b>' + T.strat + "</b> · " + h(L(f, "concl")) + "</div>";
    if (f.kind === "none") return '<p class="f2-then f2-z">' + (f.case ? T.noneC : T.none) + "</p>";
    var C = FD.cases[f.case], l = prim(f), S = C.sc[l.sc], n = h(L(S, "n"));
    var ic = l.rel === "+" ? "↑" : l.rel === "-" ? "↓" : "=";
    if (f.cd && l.rel !== "same") {  /* 2026-11-02 결재: 조건부 확률(판단값) */
      var g = f.rg[l.sc] || [f.cd[l.sc], f.cd[l.sc]];
      var v2 = (l.rel === "+" ? T.upN : T.dnN)(n, S.p, f.cd[l.sc]);
      var mo = f.links.filter(function(x){ return x !== l; }).map(function(x){ return T.alsoN(h(L(C.sc[x.sc], "n")), C.sc[x.sc].p, f.cd[x.sc]); });
      return '<p class="f2-then"><span class="f2-ic" aria-hidden="true">' + ic + "</span><span>" + v2 + (EN ? "." : "") + ' <span class="f2-rg">' + h(T.rng(0, 0, 0, g[0], g[1])) + "</span>" + (mo.length ? '<span class="f2-more">' + mo.join(" · ") + "</span>" : "") + "</span></p>";
    }
    var v = l.rel === "same" ? T.same(n) : l.rel === "+" ? T.up(n) : T.dn(n);
    var more = f.links.filter(function(x){ return x !== l; }).map(function(x){ return L(C.sc[x.sc], "n") + (x.rel === "-" ? T.away : ""); });
    return '<p class="f2-then"><span class="f2-ic" aria-hidden="true">' + ic + "</span><span>" + (l.rel === "same" && !EN ? "" : '<span class="ar">' + T.ifR + "</span> ") + v + (more.length ? '<span class="f2-more">' + h(T.also + more.join(", ")) + "</span>" : "") + (EN ? "." : "") + "</span></p>";
  }
  function val(v){
    var r = EN ? String(v.rawe).replace(/(^|[\s(])-(?=\d)/g, "$1−") : String(v.raw).replace(/(^|[\s(])-(?=\d)/g, "$1−");
    return v.c === "정치" ? h(T.CN[v.c]) + (EN ? ": " : " ") + h(r) : h(r);
  }
  function ppl(f){
    var S = scOf(f); if (!S) return "";
    var l = prim(f), C = FD.cases[f.case], ch = [], same = [], na = [];
    FD.groups.forEach(function(g){
      var I = S.imp[g.k], nm = T.GS[g.k] + (I && I.gk !== g.k ? T.balt : "");
      if (!I || I.na) { na.push(nm); return; }
      if (!I.vals.length) { same.push(nm); return; }
      var m = Math.min.apply(null, I.vals.map(function(v){ return v.d == null ? 0 : v.d; }));
      var t = I.vals.map(val).join(" · "), cl = l.rel === "-" ? "" : m <= -20 ? "hit2" : m > 0 ? "good" : m <= -0.1 ? "hit" : "";
      var ex = ch.filter(function(x){ return x.t === t; })[0];  /* 같은 변화는 한 줄로 묶는다(예: 유럽 3개 지역 소득 −0.3%) */
      if (ex) ex.n.push(nm); else ch.push({n: [nm], t: t, cl: cl});
    });
    ch = ch.map(function(x){ return '<li class="' + x.cl + '"><b>' + h(x.n.join(" · ")) + "</b><span>" + x.t + "</span></li>"; });
    if (same.length) ch.push('<li class="z"><b>' + h(same.join(" · ")) + "</b><span>" + T.sim + "</span></li>");
    if (na.length) ch.push('<li class="z"><b>' + h(na.join(" · ")) + "</b><span>" + T.na + "</span></li>");
    return '<div class="f2-imp' + (l.rel === "-" ? " avoid" : "") + '"><p class="f2-ml">' + h((l.rel === "-" ? T.pplD : T.pplL)(L(S, "n"))) + (S.note ? h(T.note(L(S, "note"))) : "") + "</p><ul>" + ch.join("") + "</ul>" +
      (/기준/.test(C.split) ? '<p class="f2-split">' + h(L(C, "split")) + "</p>" : "") + "</div>";
  }
  function det(f){
    var C = f.case ? FD.cases[f.case] : null, lk = {};
    f.links.forEach(function(l){ lk[l.sc] = l.rel; });
    var H = f.h.length ? f.h.map(function(x){ return x[1] + "%"; }).join(" → ") : f.p + "%";
    var o = '<div class="f2-det"><p class="f2-q">' + h(L(f, "q")) + '</p><p class="f2-hist">' + h(T.hist(H, ymd(f.due))) + "</p>";
    if (C) o += '<p class="f2-lab">' + h(T.scLab(L(C, "t"))) + '</p><div class="f2-bar">' + C.order.map(function(id){ var s = C.sc[id]; return '<div class="' + (lk[id] ? "on" : "") + '" style="flex:' + Math.max(s.p, 1) + '">' + (s.p >= 6 ? s.p + "%" : "") + "</div>"; }).join("") +
      '</div>' + (f.cd ? '<p class="f2-lab f2-sub">' + h(T.detLab) + "</p>" : "") + '<ul class="f2-scl">' + C.order.map(function(id){ var s = C.sc[id], r = lk[id]; return '<li class="' + (r ? "on" : "") + '">' + h(L(s, "n")) + " " + s.p + "%" + (f.cd ? " → " + f.cd[id] + "%" : "") + (r ? " · " + T.rel[r] : "") + "</li>"; }).join("") + "</ul>" +
      (f.cd ? '<p class="f2-why"><b>' + h(T.whyL) + "</b> · " + h(L(f, "why")) + "</p>" : "");
    o += '<p class="f2-go"><a href="' + P + "/forecast/" + h(f.id) + '/">' + T.fcGo + "</a>" + (C ? '<a href="' + P + "/case/" + h(f.case) + '/">' + h(T.caseGo(L(C, "t"))) + "</a>" : "") + "</p></div>";
    return o;
  }
  function card(f){
    var n = days(f.due), on = f === SEL;
    return '<article class="f2-ev' + (on ? " on" : "") + '" style="--c:' + colOf(f) + '" data-f2="' + h(f.id) + '" tabindex="0" role="button" aria-expanded="' + on + '">' +
      '<p class="f2-meta"><b>' + h(caseName(f)) + "</b> · " + h(T.due(ymd(f.due))) + " · " + (n > 0 ? T.left(n) : n === 0 ? T.today : T.late) + "</p>" +
      '<div class="f2-eh"><h4>' + h(L(f, "s")) + '</h4><span class="f2-pp"><small>' + T.chance + "</small>" + f.p + "%</span></div>" + then(f) + ppl(f) + (on ? det(f) : "") + "</article>";
  }
  function list(){ var t = TABS.filter(function(x){ return x[0] === TAB; })[0]; var R = ALL.filter(t[1]).filter(function(f){ return !CF || f.case === CF; });
    if (SEL && R.indexOf(SEL) >= 0) R = [SEL].concat(R.filter(function(f){ return f !== SEL; })); return R; }
  function verHtml(){
    var A = null, R; try { A = window.CLISA; R = A.data().forecasts.filter(function(f){ return f.status === "yes" || f.status === "no"; }); } catch (e) { return ""; }
    if (!R.length || !A.fcRes) return "";
    var X = R.map(function(f){ return [f, A.fcRes(f)]; }), hit = X.filter(function(x){ return x[1].r === "hit"; }).length, miss = X.filter(function(x){ return x[1].r === "miss"; }).length;
    var B = X.map(function(x){ return x[1].b; }).filter(function(b){ return b != null; }), b = B.length ? (B.reduce(function(a, c){ return a + c; }, 0) / B.length).toFixed(2) : null;
    var last = X.slice().sort(function(a, c){ return String(c[0].resolved || c[0].due).localeCompare(String(a[0].resolved || a[0].due)); })[0];
    var oc = String(last[0].outcome || ""), om = /^.*?[.\u3002](?=\s|$)/.exec(oc); if (om) oc = om[0];
    return '<a class="f2-ver" href="' + P + '/forecast/"><span class="f2-vn">' + hit + "<small>/" + R.length + '</small></span><span class="f2-vx"><b>' + T.ver + "</b> · " + h(T.verT(R.length, hit, miss)) +
      h(T.verL(last[0].s || last[0].q, last[1].pz, last[0].status)) + h(oc) + (b ? h(T.brier(b)) : "") + '</span><span class="f2-vg">' + T.verGo + "</span></a>";
  }
  function entsHtml(){
    var E = [[T.game + " · 1962", T.g62, P + "/play/1962/"], [T.game + " · 1914", T.g14, P + "/play/1914/"]].concat(FD.feats.map(function(x){ return [T.feat + " · " + md(x.d), L(x, "t"), P + "/feature/" + x.id + "/"]; }));
    return '<section class="sec f2-ents"><h3>' + T.ents + "</h3>" + E.map(function(e){ return '<a href="' + h(e[2]) + '"><span>' + h(e[0]) + "</span>" + h(e[1]) + "</a>"; }).join("") + "</section>";
  }
  /* 2026-11-03 대통령님 승인: 첫 화면(/, /heatmap/)은 시황판으로 보기, 전망으로 보기는 /outlook/ */
  function VIEW(){ var p = location.pathname.replace(/^\/en(?=\/)/, ""); return /^\/outlook\/?$/.test(p) ? "fc" : /^\/heatmap\/?$/.test(p) ? "hm" : (p === "/" && TD()) ? "td" : "rp"; }  /* 2026-11-06 대통령님 결재: 첫 화면(/, /ripple/) = 나비효과로 보기, /heatmap/ = 시황판, /outlook/ = 전망 */
  function vtNav(on){ var td = TD(); return '<nav class="f2-vt" aria-label="' + (EN ? "View" : "보기 방식") + '">' + (td ? '<a' + (on === "td" ? ' class="on" aria-current="page"' : "") + ' href="' + P + '/" data-f2v="td">' + TT.v + "</a>" : "") + '<a' + (on === "rp" ? ' class="on" aria-current="page"' : "") + ' href="' + P + (td ? "/ripple/" : "/") + '" data-f2v="rp">' + T.rp +
      '</a><a' + (on === "hm" ? ' class="on" aria-current="page"' : "") + ' href="' + P + '/heatmap/" data-f2v="hm">' + T.hm +
      '</a><a' + (on === "fc" ? ' class="on" aria-current="page"' : "") + ' href="' + P + '/outlook/" data-f2v="fc">' + T.vt[0] + "</a></nav>"; }  /* 2026-11-06 결재: 나비효과 지도로 보기는 단추 줄에서 빼고 메뉴 탭으로. 2026-11-08 대통령님: '국민별로 보기'도 뺌(메뉴의 산업과 국민 탭과 겹침, 단추 줄 가로 줄이기) */
  /* ── 2026-11-10 대통령님 결재(CEO결정 1110b): 데스크톱 첫 화면 = '오늘' 보기. 브리핑 · 바뀐 전망 · 오늘의 소식이 국민의 생활에 이르는 길. 통합 신경망은 /ripple/ ── */
  function TD(){ try { return matchMedia("(min-width:901px)").matches; } catch (_) { return false; } }
  var TT = EN ? { v: "Today", h: "Today in world affairs", br: "Today's briefing", n: function(n){ return n + (n === 1 ? " story" : " stories"); }, more: function(n){ return n + " more in the full briefing →"; }, brAll: "Read the full briefing →",
      nofc: "Related forecasts unchanged", ch: "Forecasts that moved", open: function(n){ return n + " open"; }, chAll: "All forecasts and track record →", mvMore: function(n){ return "Show " + n + " more ▾"; }, mvLess: "Show less ▴", soon: "Resolving soon", by: function(d){ return "by " + d; }, p0: function(p){ return "was " + p + "%, now"; }, res: "Recently resolved", rY: "Happened", rN: "Did not happen", hm: {hit: "Right call", miss: "Wrong call", half: "No verdict"}, pz: "scored at",
      path: function(g){ return "What the past week's news means for " + g.replace(/^People /, "people "); }, pathFor: "Show for", s1: "News", s2: "Forecast", s3: "Through", weak: "This is now less likely.", strong: "This is now more likely.", ifY: "What follows if it happens", ifN: "What follows if it doesn't", sumL: "In short", rev: "Forecast review", ft: "Feature", ftOld: function(n){ return "Show " + n + " earlier " + (n === 1 ? "feature" : "features") + " ▾"; }, ftLess: "Show less ▴", sum: function(g, bu, f, down){ return "“" + f + "” is now " + (down ? "less" : "more") + " likely, and so is " + (bu ? "a heavier" : "a lighter") + " burden on " + g.replace(/^People /, "people ") + "."; }, ind: function(c){ return (c === "kr" ? "South Korean" : "U.S.") + " industries also affected"; }, indAll: "All industry effects →",
      none: function(g){ return "No news from the past 7 days has moved a forecast that affects " + g.replace(/^People /, "people ") + "."; }, nx: function(n){ return n + " more " + (n === 1 ? "path" : "paths") + " · Show next →"; }, go: "See this path in Chain Reactions →", goAll: "Open Chain Reactions →", cs: "Analysis by issue", fail: "Couldn't load today's data. Try again in a moment." }
    : { v: "오늘 보기", h: "오늘의 세계 정세", br: "오늘의 정세 브리핑", n: function(n){ return n + "건"; }, more: function(n){ return "그 밖에 " + n + "건 · 브리핑 전체 보기 →"; }, brAll: "브리핑 전체 보기 →",
      nofc: "관련 전망의 확률 변동 없음", ch: "바뀐 전망", open: function(n){ return "진행 중 " + n + "개"; }, chAll: "전망 전체와 검증 결과 보기 →", mvMore: function(n){ return "바뀐 전망 " + n + "개 더 보기 ▾"; }, mvLess: "접기 ▴", soon: "곧 결과가 나오는 전망", by: function(d){ return d + "까지"; }, p0: function(p){ return "처음 " + p + "% → 현재"; }, res: "최근 결과가 나온 전망", rY: "실현됨", rN: "실현되지 않음", hm: {hit: "예측 적중", miss: "예측 빗나감", half: "예측 중립"}, pz: "당시 확률",
      path: function(g){ return "최근 소식이 " + g + "의 생활에 이르는 경로"; }, pathFor: "누구의 생활로 볼지", s1: "소식", s2: "전망", s3: "거쳐 가는 변수", weak: "이 전망이 실현될 가능성이 낮아졌습니다.", strong: "이 전망이 실현될 가능성이 높아졌습니다.", ifY: "이 전망이 실현되면 이어지는 영향", ifN: "이 전망이 실현되지 않으면 이어지는 영향", sumL: "정리하면", rev: "전망 점검", ft: "특집", ftOld: function(n){ return "지난 특집 " + n + "편 보기 ▾"; }, ftLess: "접기 ▴", sum: function(g, bu, f, down){ return "‘" + f + "’의 가능성이 " + (down ? "낮아진" : "높아진") + " 만큼, " + g + "의 생활 부담이 " + (bu ? "커질" : "줄어들") + " 가능성도 " + (down ? "낮아졌습니다." : "높아졌습니다."); }, ind: function(c){ return "함께 영향을 받는 " + (c === "kr" ? "한국" : "미국") + " 산업"; }, indAll: "산업별 영향 전체 보기 →",
      none: function(g){ return "최근 7일 동안의 소식 가운데 확률이 움직인 전망을 거쳐 " + g + "의 생활로 이어지는 경로는 없습니다."; }, nx: function(n){ return "이 밖에 경로 " + n + "개 · 다음 경로 보기 →"; }, go: "통합 신경망에서 이 경로 보기 →", goAll: "통합 신경망 열기 →", cs: "사안별 분석", fail: "오늘의 자료를 불러오지 못했습니다. 잠시 뒤 다시 열어 주십시오." };
  var TDC = EN ? [["Korean Peninsula","korea"],["Taiwan Strait","taiwan"],["Russia-Ukraine","ukraine"],["Iran and Hormuz","iran"],["Russia-NATO","poland"],["All issues",""]] : [["한반도","korea"],["대만해협","taiwan"],["러-우 전쟁","ukraine"],["이란·호르무즈","iran"],["러시아-나토","poland"],["사안 전체",""]];
  var TDGN = EN ? {KOR: "South Korea", USA: "U.S.", DEU: "Germany", GBR: "U.K.", FRA: "France", ITA: "Italy", JPN: "Japan", NEU: "Nordic-Baltic", SEU: "Iberia & Greece", WCEU: "Rest of Europe", PARTY: "Conflict countries"} : {KOR: "한국", USA: "미국", DEU: "독일", GBR: "영국", FRA: "프랑스", ITA: "이탈리아", JPN: "일본", NEU: "북유럽·발트", SEU: "스페인·포르투갈·그리스", WCEU: "서·중·동유럽", PARTY: "당사국"};
  /* 첫 고리가 변수를 뒤 문장들이 전제한 방향과 반대로 움직이는 고리(작업자 판단, 2026-11-11). 전체 124개 고리의 방향 표는 검증부채 */
  var TDOPP = {A03: 1, B23: 1, S05: 1, R07: 1, R11: 1, R16: 1, C16: 1};
  function tdNeg(dir, l0){ var n = (dir === "-" || dir === "\u2212"); return (l0 && TDOPP[l0.id]) ? !n : n; }
  function tdS1(t){ var m = /^.*?(다\.|[a-z\)]\.)(?=\s|$)/.exec(t); return m ? m[0] : t; }
  var TDD = null, TDG = null, TDI = 0;
  function tdG(){ if (TDG) return TDG; var g = null; try { g = localStorage.getItem("ep.grp"); } catch (_) {} return TDG = (g && /^(KOR|USA|DEU|GBR|FRA|ITA|JPN|NEU|SEU|WCEU|PARTY)$/.test(g)) ? g : (EN ? "USA" : "KOR"); }
  function tdDate(d){ var p = d.split("-"); return EN ? new Intl.DateTimeFormat("en-US", {month: "short", day: "numeric", timeZone: "UTC"}).format(new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]))).replace(/^(Jan|Feb|Aug|Sep|Oct|Nov|Dec) /, function(m, a){ return (a === "Sep" ? "Sept" : a) + ". "; }) : (+p[1]) + "월 " + (+p[2]) + "일"; }
  function tdV(a, b){ var up = b > a; return '<span class="td-v ' + (up ? "u" : "d") + '"><i>' + a + "→</i>" + b + "%" + (up ? "▲" : "▼") + "</span>"; }
  /* 확률이 바뀐 전망 목록(2026-11-14 운영자 안): 위 줄 '바뀌기 전→바뀐 뒤%', 아래 줄 화살표와 바뀐 폭 */
  function tdV2(a, b){ var up = b > a; return '<span class="td-v td-v2 ' + (up ? "u" : "d") + '"><span><i>' + a + "→</i>" + b + "%</span><small>" + (up ? "▲" : "▼") + Math.abs(b - a) + "</small></span>"; }
  /* 소식 → 확률이 움직인 전망 → (fcmap의 칸) → 변수 … → 국민 집단. 가장 짧은 길 하나. 문장은 연쇄 고리에 결재된 문장을 그대로 쓴다 */
  /* 2026-11-18 대통령님 결재(경로 전면 개편): 출발점 = 최근 7일 브리핑 꼭지의 전망 + 꼭지에 붙지 않은 전망 점검의 확률 변화.
     '당사국'은 당사국 9개 집단 가운데 이어지는 집단을 찾는다. 고르는 순서: 그 집단에만 이어지는 고리(전개에서 바로 잇는 고리가 먼저, 변수는 이어지는 집단이 적을수록 먼저) → 브리핑 소식이 전망 점검보다 먼저 → 확률 변화 폭 → 날짜 → 확신도 → 짧은 길 */
  function tdPath(g){ var D = TDD, OUT = {}, FM = {}, CHG = {}, GD = {}; D.C.links.forEach(function(l){ if (l.conf !== "낮음") (OUT[l.f] = OUT[l.f] || []).push(l); if (l.t.indexOf("grp:") === 0) (GD[l.f] = GD[l.f] || {})[l.t] = 1; }); D.M.forEach(function(m){ FM[m.id] = m; });
    var GP = D.C.gp || {}, isGoal = function(t){ return t.indexOf("grp:") === 0 && (t === "grp:" + g || (g === "PARTY" && GP[t.slice(4)])); };
    var C7 = {}; if (D.ch7) D.ch7.forEach(function(c){ (C7[c.id] = C7[c.id] || []).push(c); }); else D.ch.forEach(function(c){ CHG[c.id] = c; });
    var pick = function(s, d){ if (!D.ch7) return CHG[s.id]; return (C7[s.id] || []).filter(function(c){ return c.date >= d && (c.to > c.from) === (s.e === "up"); }).sort(function(x, y){ return x.date < y.date ? -1 : 1; })[0]; }; var I0 = (D.DL.issues || []), d0 = I0[0] ? Date.parse(I0[0].date) : 0, iss = I0.filter(function(x){ return d0 - Date.parse(x.date) <= 6 * 864e5; }), W = function(tr){ return tr.reduce(function(a, l){ return Math.min(a, l.conf === "높음" ? 2 : 1); }, 2); };
    var SP = function(l){ return D.C.M[l.f] ? -Object.keys(GD[l.f] || {}).length : 1; }, found = [], keys = {}, used = [];
    var walkFc = function(fc, c, d, it){ var m = FM[fc.id]; [m].filter(function(x){ return x && x.node && x.rel !== "none"; }).forEach(function(st){
        (function walk(n, tr, seen){ if (tr.length > 3) return; (OUT[n] || []).forEach(function(l){ if (seen[l.t]) return; var t2 = tr.concat([l]);
          if (isGoal(l.t)) { var k = fc.id + "|" + t2.map(function(x){ return x.t; }).join(">"); if (!keys[k]) { keys[k] = 1; found.push({d: d, it: it, c: c, dir: (m.dir || "+"), links: t2, w: W(t2), sp: SP(l), g: l.t.slice(4)}); } }
          else if (D.C.M[l.t]) { var s2 = {}; for (var q in seen) s2[q] = 1; s2[l.t] = 1; walk(l.t, t2, s2); } }); })(st.node, [], (function(){ var o = {}; o[st.node] = 1; return o; })()); }); };
    for (var a = 0; a < iss.length; a++) { var its = iss[a].items || []; for (var b = 0; b < its.length; b++) { (its[b].fc || []).filter(function(s){ return (s.e === "up" || s.e === "down") && FM[s.id] && pick(s, iss[a].date); }).forEach(function(fc){ var c = pick(fc, iss[a].date); used.push(c); walkFc(fc, c, iss[a].date, its[b]); }); } }
    if (D.ch7) D.ch7.forEach(function(c){ if (used.indexOf(c) < 0 && FM[c.id] && !(C7[c.id] || []).some(function(x){ return x.date > c.date; })) walkFc({id: c.id}, c, c.date, null); });
    var seenG = {}; return found.sort(function(x, y){ return y.sp - x.sp || (y.it ? 1 : 0) - (x.it ? 1 : 0) || Math.abs(y.c.to - y.c.from) - Math.abs(x.c.to - x.c.from) || (x.d < y.d ? 1 : x.d > y.d ? -1 : 0) || y.w - x.w || x.links.length - y.links.length; })
      .filter(function(p){ var k = p.c.id + "|" + p.g; if (seenG[k]) return false; seenG[k] = 1; return true; }).slice(0, 6); }
  /* 같은 전망에서 그 나라 산업으로 이어지는 고리(한국·미국만 자료가 있음). 산업마다 가장 짧은 것 하나, 최대 4개 */
  function tdInd(g, p){ var cc = g === "KOR" ? "kr" : g === "USA" ? "us" : null; if (!cc || !p) return []; var D = TDD, OUT = {}, m = null; D.M.forEach(function(x){ if (x.id === p.c.id) m = x; }); if (!m) return [];
    D.C.links.forEach(function(l){ if (l.conf !== "낮음") (OUT[l.f] = OUT[l.f] || []).push(l); }); var pre = "ind:" + cc + ":", got = {}, out = [], q = [], seen = {};
    [m].forEach(function(st){ if (st && st.node && st.rel !== "none" && !seen[st.node]) { seen[st.node] = 1; q.push([st.node, 0, null]); } });
    while (q.length) { var cur = q.shift(); (OUT[cur[0]] || []).forEach(function(l){ if (l.t.indexOf(pre) === 0) { if (!got[l.t]) { got[l.t] = 1; out.push({cc: cc, n: D.C.ind[l.t.slice(4)] || l.t, l: l, d: cur[1], f0: cur[2] || l}); } } else if (D.C.M[l.t] && !seen[l.t] && cur[1] < 3) { seen[l.t] = 1; q.push([l.t, cur[1] + 1, cur[2] || l]); } }); }
    return out; }
  function tdPathHtml(){ var D = TDD, g = tdG(), PS = tdPath(g), p = PS[TDI % (PS.length || 1)], gn = D.C.grp[p ? p.g : g], x = '<h3>' + h(TT.path(gn)) + '</h3><div class="td-gs" role="group" aria-label="' + h(TT.pathFor) + '">' +
      Object.keys(D.C.grp).filter(function(k){ return !(D.C.gp || {})[k]; }).map(function(k){ return '<button type="button" data-tdg="' + k + '"' + (k === g ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + ' title="' + h(D.C.grp[k]) + '">' + h(TDGN[k] || D.C.grp[k]) + "</button>"; }).join("") + "</div>";
    if (!p) return x + '<p class="td-none">' + h(TT.none(gn)) + '</p><a class="td-go" href="' + P + "/ripple/?g=" + g + '" data-f2v="rp">' + TT.goAll + "</a>";
    var down = p.c.to < p.c.from, neg = tdNeg(p.dir, p.links[0]), bu = p.links.reduce(function(a, l){ return l.d === "-" ? !a : a; }, p.dir !== "-" && p.dir !== "\u2212");
    x += '<div class="td-st"><div><small>' + (p.it ? TT.s1 : TT.rev) + " · " + tdDate(p.d) + "</small>" + (p.it ? "<b>" + h(p.it.h) + "</b>" : "") + "</div><div><small>" + TT.s2 + '</small><b><a href="' + P + "/forecast/" + p.c.id + '/">' + h(p.c.s) + "</a> " + tdV(p.c.from, p.c.to) + "</b><p>" + (down ? TT.weak : TT.strong) + '</p></div><div class="td-if">' + (neg ? TT.ifN : TT.ifY) + "</div>";
    p.links.forEach(function(l, i){ var last = i === p.links.length - 1; x += "<div><small>" + (last ? h(gn) : TT.s3) + "</small>" + (last ? '<p class="td-lp">' + h(l.mech) + "</p>" : '<b title="' + h(l.mech) + '">' + h(D.C.M[l.t] || "") + "</b>") + "</div>"; });
    /* 2026-11-14 운영자: 위에서 아래로 이어지는 흐름을 알기 쉽게(흐름 점·화살표) + 끝에 '정리하면' 한 줄(확률 변화 방향 × 실현될 때/안 될 때) */
    x += '<div class="td-sum"><small>' + TT.sumL + "</small><p>" + h(TT.sum(gn, bu, p.c.s, down)) + "</p></div>" + '<i class="td-flow" aria-hidden="true"></i>';
    var IN = tdInd(g, p).filter(function(i){ return tdNeg(p.dir, i.f0) === neg; }).slice(0, 3); if (IN.length) x += '<div class="td-ind"><small>' + h(TT.ind(IN[0].cc)) + "</small>" + IN.map(function(i){ return "<p><b>" + h(i.n) + "</b>" + h(tdS1(i.l.mech)) + "</p>"; }).join("") + '<a href="' + P + '/industry/">' + TT.indAll + "</a></div>";
    if (PS.length > 1) x += '</div><button type="button" class="td-nx" data-tdnx="1">' + h(TT.nx(PS.length - 1)) + "</button><div>";
    return x + '</div><a class="td-go" href="' + P + "/ripple/?g=" + g + '" data-f2v="rp">' + TT.go + "</a>"; }
  /* 2026-11-19 대통령님 결재: 정세 브리핑 칸 아래 최신 특집 한 줄 + 지난 특집 펼치기 */
  function tdFt(F){ if (!F || !F.length) return ""; var a = function(f, c){ return '<a class="td-ft' + (c ? " " + c : "") + '" href="' + P + "/feature/" + f.id + '/"><small>' + TT.ft + " · " + tdDate(f.date) + "</small><b>" + h(f.t) + "\u00a0→</b></a>"; };
    var cut = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10), N = F.length > 1 && F[1].date >= cut ? 2 : 1;  /* ft2_1205: 최근 30일 안의 특집은 최대 2편 */
    return '<div class="td-fts">' + F.slice(0, N).map(function(f){ return a(f); }).join("") + (F.length > N ? '<div class="td-fto" hidden>' + F.slice(N).map(function(f){ return a(f, "td-fx"); }).join("") + '</div><button type="button" class="td-ftm" data-tdft="' + (F.length - N) + '" aria-expanded="false">' + h(TT.ftOld(F.length - N)) + "</button>" : "") + "</div>"; }
  function tdRes(){ var C = window.CLISA, DD = C && C.data && C.data(), x = ((TDD && TDD.DL.issues) || [])[0]; if (!DD || !DD.forecasts || !C.fcRes || !x) return "";  /* fix1121: 최근 30일 안에 결과가 나온 전망 */
    var t = new Date(x.date + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() - 30); var cut = t.toISOString().slice(0, 10);
    var R = DD.forecasts.filter(function(f){ return (f.status === "yes" || f.status === "no") && f.resolved && f.resolved >= cut; }).sort(function(a, b){ return b.resolved.localeCompare(a.resolved); }).slice(0, 3); if (!R.length) return "";
    return '<h3 class="td-h2">' + TT.res + "</h3>" + R.map(function(f){ var r = C.fcRes(f) || {}; return '<a class="td-sn" href="' + P + "/forecast/" + f.id + '/"><b>' + h(f.s) + "</b><span><i>" + h((f.status === "yes" ? TT.rY : TT.rN) + (TT.hm[r.r] ? " · " + TT.hm[r.r] : "") + (r.pz != null ? " · " + TT.pz : "")) + "</i>" + (r.pz != null ? r.pz + "%" : "") + "</span></a>"; }).join(""); }
  function tdRender(){ var el = document.getElementById("td2"); if (!el || !TDD) return; var D = TDD, x = (D.DL.issues || [])[0] || {items: []}, it = x.items || [], F = {};
    D.S.forecasts.forEach(function(f){ F[f.id] = f; }); var CHG = {}; D.ch.forEach(function(c){ CHG[c.id] = c; });
    var nmore = Math.max(0, it.length - 3) + (x.more || []).length, bu = P + "/brief/" + x.date + "/";
    var A = '<section class="td-c td-br"><h3>' + TT.br + "<em>" + (x.date ? tdDate(x.date) + " · " + TT.n(it.length + (x.more || []).length) : "") + '</em></h3><ol>' + it.slice(0, 3).map(function(i){
        var m = (i.fc || []).filter(function(s){ return CHG[s.id] && CHG[s.id].date === x.date; }).slice(0, 2).map(function(s){ var c = CHG[s.id]; return h(c.s) + " " + tdV(c.from, c.to); }).join(" · ");
        return '<li><a href="' + bu + '"><b>' + h(i.h) + "</b><span>" + m + "</span></a></li>"; }).join("") + '</ol><a class="td-more" href="' + bu + '">' + (nmore ? TT.more(nmore) : TT.brAll) + "</a>" + tdFt(D.F) + "</section>";
    var open = D.S.forecasts.filter(function(f){ return f.status === "open"; }), soon = open.slice().sort(function(a, b){ return a.due.localeCompare(b.due) || b.p - a.p; }).filter(function(f){ return !CHG[f.id] || D.ch.indexOf(CHG[f.id]) > 3; }).slice(0, 3);
    var B = '<section class="td-c td-fc"><h3>' + TT.ch + "<em>" + TT.open(open.length) + "</em></h3>" + D.ch.map(function(c, ci){ var up = c.to > c.from;  /* 2026-11-14 운영자: 4개만 보이고 나머지는 '더 보기'로 모두 */
        return '<a' + (ci >= 4 ? ' class="td-x"' : "") + ' href="' + P + "/forecast/" + c.id + '/"><b>' + h(c.s) + "</b>" + tdV2(c.from, c.to) + '<span class="td-bar"><u style="width:' + c.to + '%"></u><s style="left:' + c.from + '%"></s><s class="' + (up ? "u" : "d") + '" style="left:' + c.to + '%"></s></span></a>'; }).join("") +
      (D.ch.length > 4 ? '<button type="button" class="td-mv" data-tdmv="' + (D.ch.length - 4) + '" aria-expanded="false">' + h(TT.mvMore(D.ch.length - 4)) + "</button>" : "") +
      '<h3 class="td-h2">' + TT.soon + "</h3>" + soon.map(function(f){ return '<a class="td-sn" href="' + P + "/forecast/" + f.id + '/"><b>' + h(f.s) + "</b><span><i>" + h(TT.by(tdDate(f.due))) + (f.p0 != null && f.p0 !== f.p ? " · " + h(TT.p0(f.p0)) : "") + "</i>" + f.p + "%</span></a>"; }).join("") + tdRes() + '<a class="td-more" href="' + P + '/forecast/">' + TT.chAll + "</a></section>";
    el.innerHTML = '<div class="td-g">' + A + B + '<section class="td-c td-pa" id="tdpa">' + tdPathHtml() + '</section></div><nav class="td-cs" aria-label="' + TT.cs + '"><b>' + TT.cs + "</b>" + TDC.map(function(c){ return '<a href="' + P + "/case/" + (c[1] ? c[1] + "/" : "") + '">' + c[0] + "</a>"; }).join("") + "</nav>"; }
  document.addEventListener("click", function(ev){ var fb = ev.target.closest && ev.target.closest("button[data-tdft]"); if (fb) { var bx = fb.parentNode.querySelector(".td-fto"), op2 = bx.hidden; bx.hidden = !op2; fb.setAttribute("aria-expanded", op2 ? "true" : "false"); fb.textContent = op2 ? TT.ftLess : TT.ftOld(+fb.getAttribute("data-tdft")); return; } });
  document.addEventListener("click", function(ev){ var mv = ev.target.closest && ev.target.closest("button[data-tdmv]"); if (mv) { var sc = mv.closest(".td-fc"), op = !sc.classList.contains("mv-open"); sc.classList.toggle("mv-open", op); mv.setAttribute("aria-expanded", op ? "true" : "false"); mv.textContent = op ? TT.mvLess : TT.mvMore(+mv.getAttribute("data-tdmv")); return; } });
  document.addEventListener("click", function(ev){ var b = ev.target.closest && ev.target.closest("button[data-tdg]"); var nx = ev.target.closest && ev.target.closest("button[data-tdnx]"); if (nx) { TDI++; var pn = document.getElementById("tdpa"); if (pn) pn.innerHTML = tdPathHtml(); return; } if (!b) return; TDI = 0; TDG = b.getAttribute("data-tdg"); try { localStorage.setItem("ep.grp", TDG); } catch (_) {} var pa = document.getElementById("tdpa"); if (pa) pa.innerHTML = tdPathHtml(); });
  /* 2026-12-06 대통령님 결재: 오늘 보기 머리 아래 6가지 약속 띠(국민의 삶 화면의 '약속으로 보기'로 감) */
  function p6Strip(){ var N = EN ? ["Safety", "The value of money", "Jobs", "Trustworthy information", "Citizenship", "Diplomacy"] : ["안전", "돈의 가치", "일자리", "믿을 수 있는 정보", "신분", "외교"];
    return '<a class="td-p6" href="' + P + '/life/"><b>' + (EN ? "The six promises your life depends on" : "내 삶을 지키는 6가지 약속") + "</b>" + N.map(function(n){ return "<span>" + n + "</span>"; }).join("") + '<i aria-hidden="true">›</i></a>'; }
  function drawToday(el){ EL = el; document.documentElement.classList.add("hm-on", "td-on"); var ft = el.querySelector(":scope > .site-foot");
    el.innerHTML = '<div class="f2 td2"><div class="td-hd"><h2>' + TT.h + "</h2>" + vtNav("td") + '</div>' + p6Strip() + '<div id="td2"><p class="td-ld"></p></div></div>'; if (ft) el.appendChild(ft);
    if (TDD) { tdRender(); return; } var J = function(u){ return fetch(P + u, {cache: "no-cache"}).then(function(r){ return r.json(); }); };
    Promise.all([J("/data/daily.json"), J("/data/shell.json"), J("/data/chains.json"), J("/data/fcmap.json"), J("/data/feat.json").catch(function(){ return null; })]).then(function(r){ var S = r[1], F = {}, seen = {}; S.forecasts.forEach(function(f){ F[f.id] = f; });
      var ch = (S.fcr || []).filter(function(c){ if (seen[c.id] || !F[c.id] || F[c.id].status !== "open" || c.from === c.to) return false; seen[c.id] = 1; return true; });
      var ch7 = S.fcr7 ? S.fcr7.filter(function(c){ return F[c.id] && F[c.id].status === "open" && c.from !== c.to; }) : null;
      TDD = {DL: r[0], S: S, C: r[2], M: r[3], ch: ch, ch7: ch7, F: r[4]}; tdRender(); }).catch(function(){ var e = document.getElementById("td2"); if (e) e.innerHTML = '<p class="td-none">' + TT.fail + "</p>"; }); }
  function hmSize(){ var f = document.getElementById("hm2f"); if (!f || !f.offsetHeight) return; var r = f.getBoundingClientRect(), z = r.height / f.offsetHeight || 1, pn = document.getElementById("panel");
    var want = HMH || (innerWidth < 700 ? 600 : Math.max(480, (pn ? pn.getBoundingClientRect().bottom : innerHeight) - r.top - 2)); f.style.height = (HMH ? HMH : want / z) + "px"; }  /* v4.79f: 시황판이 알려 준 높이(판 1.6:1)를 씀 */
  var HMH = 0; addEventListener("message", function(e){ if (e.data && e.data.hmH && e.origin === location.origin) { HMH = e.data.hmH; hmSize(); } });
  /* 2026-11-09: 판이 바뀌면 신경망·시황판 화면도 새로 받게(휴대전화 브라우저가 옛 판을 보이던 것). 화면 판 표시와 이 스크립트의 판 번호를 주소에 붙인다 */
  function BV(){ try { var a = (document.querySelector('meta[name="clisa-build"]') || {}).content || "", m = (document.querySelector('script[src*="/front2.js?v="]') || {}).src || "", b = (m.match(/v=([0-9a-f]+)/) || [])[1] || ""; return (a || b) ? "&v=" + a + b : ""; } catch (_) { return ""; } }
  var RPH = 0; function rpSize(){ var f = document.getElementById("rp2f"); if (!f) return; f.style.height = (RPH || 900) + "px"; }
  addEventListener("message", function(e){ if (e.data && e.data.rpH && e.origin === location.origin) { RPH = e.data.rpH; rpSize(); } });
  /* 2026-11-07 대통령님: 통합 신경망의 전체 화면 단추를 제목 줄의 보기 단추 4개 바로 왼쪽에 둔다. 보기 단추 줄이 판 위에 얹혀 있으면(넓은 화면) 그 폭을 판에 알린다 */
  function vtW(){ var f = document.getElementById("rp2f"), n = f && f.parentNode.querySelector(":scope > .f2-vt"); if (!f || !n || !f.contentWindow) return; var w = getComputedStyle(n).position === "absolute" ? Math.max(0, n.offsetWidth + 14 + 10 - 22) : 0; try { f.contentWindow.postMessage({vtW: w}, location.origin); } catch (_) {} }
  addEventListener("message", function(e){ if (e.data && e.data.rpH && e.origin === location.origin) vtW(); }); addEventListener("resize", vtW);
  function drawRipple(el){ EL = el; document.documentElement.classList.remove("td-on"); if (/^\/(ripple\/)?$/.test(location.pathname.replace(/^\/en(?=\/)/, ""))) document.documentElement.classList.add("hm-on"); var ft = el.querySelector(":scope > .site-foot");
    /* 2026-11-07 대통령님 결재: 국문 첫 화면은 지정학 신경망과 나비효과 지도의 통합판. 영문은 영문 통합판이 나올 때까지 옛 신경망.
       칩에서 '한 항목 보기'로 들어오거나(rpfocus) 옛 신경망에서 돌아올 때(rpret)는 옛 신경망을 연다. 옛 나비효과 지도 주소(?fp=…)는 통합판의 그 분쟁 지점으로 넘긴다 */
    var old = false; try { var fo = JSON.parse(sessionStorage.getItem("rpfocus") || "null"), rt = +sessionStorage.getItem("rpret") || 0; old = !!(fo && Date.now() - fo.t < 60000) || (rt && Date.now() - rt < 20000); } catch (_) {}
    var fp = (location.search.match(/[?&]fp=([a-z0-9-]+)/) || [])[1], gq = (location.search.match(/[?&]g=([A-Z]+)/) || [])[1];
    var src = old ? P + "/lab/ripple/?embed=1" : P + "/lab/neuro/?embed=1" + (fp ? "&fp=" + fp : "") + (gq ? "&g=" + gq : "");
    src += BV();  /* 2026-11-09: 판이 바뀌면 신경망 화면도 새로 받게(휴대전화 브라우저가 옛 판을 보이던 것) */  /* 2026-11-07 결재: 영문도 통합판(Chain Reactions) */
    el.innerHTML = '<div class="f2 hm2">' + vtNav("rp") + '<iframe id="rp2f" class="hm2-f rp2-f' + (old ? "" : " nr2-f") + '" src="' + src + '" title="' + T.rpT + '" loading="eager"></iframe></div>';
    if (ft) el.appendChild(ft); rpSize(); }
  function drawHeat(el){
    EL = el; document.documentElement.classList.remove("td-on"); if (/^\/heatmap\/?$/.test(location.pathname.replace(/^\/en(?=\/)/, ""))) document.documentElement.classList.add("hm-on");  /* 다른 쪽(/life/·/links/ 등)에서 뒤에 그려 둘 때는 지구본을 그대로 둔다 */
    var ft = el.querySelector(":scope > .site-foot");
    el.innerHTML = '<div class="f2 hm2">' + vtNav("hm") + '<iframe id="hm2f" class="hm2-f" src="' + P + '/lab/heatmap/?embed=1' + BV() + '" title="' + T.hmT + '" loading="eager"></iframe></div>';
    if (ft) el.appendChild(ft);
    requestAnimationFrame(hmSize); setTimeout(hmSize, 300);
  }
  addEventListener("resize", function(){ clearTimeout(window._hm2r); window._hm2r = setTimeout(hmSize, 120); });
  function draw(el){
    if (VIEW() === "hm") { drawHeat(el); return; }
    if (VIEW() === "rp") { drawRipple(el); return; }
    if (VIEW() === "td") { drawToday(el); return; }
    document.documentElement.classList.remove("hm-on", "td-on"); document.documentElement.classList.add("hm-on");  /* 2026-12-25 결재: 전망으로 보기도 같은 줄의 다른 보기처럼 지구본 없이 */
    EL = el;
    ALL = FD.fcs.filter(function(f){ return !(EN && f.ko); }).sort(function(a, b){ return a.due.localeCompare(b.due) || b.p - a.p; });  /* 2026-11-08 ru1108: 국문만 낸 전망(ko)은 영문 첫 화면에서 뺀다 */
    var ft = el.querySelector(":scope > .site-foot");  /* 화면 앱이 붙인 바닥글은 그대로 둔다 */
    el.innerHTML = '<div class="f2"><section class="f2-who">' + vtNav("fc") +
      "<h2>" + h(T.h) + '</h2><p class="f2-sub">' + h(T.sub) + '</p><p class="f2-nl">' + h(T.nl) + '</p><div class="f2-news" id="f2news"></div></section>' + verHtml() +
      '<section class="sec f2-list"><div class="f2-lh"><h3>' + T.list + '</h3><button type="button" class="f2-snd" id="f2snd" aria-pressed="' + SND + '">' + T.snd[SND ? 1 : 0] + '</button></div><div class="f2-tabs" id="f2tabs" role="tablist"></div><p class="f2-flt" id="f2flt"></p><div id="f2list"></div></section>' +
      entsHtml() + '<p class="note">' + h(T.foot) + "</p></div>";
    if (ft) el.appendChild(ft);
    news(); rows(false);
  }
  function news(){ var w = EL.querySelector("#f2news"); if (!w) return;
    w.innerHTML = FD.news.map(function(n){ return '<button type="button" class="f2-nw' + (CF === n.case ? " on" : "") + '" data-f2c="' + h(n.case) + '"><small>' + h(md(n.d)) + " · " + h(L(FD.cases[n.case], "t")) + "</small>" + h(L(n, "h")) + "</button>"; }).join(""); }
  function rows(animate){
    var before = {}; if (animate && !RM) EL.querySelectorAll(".f2-ev").forEach(function(e){ before[e.dataset.f2] = e.getBoundingClientRect().top; });
    EL.querySelector("#f2tabs").innerHTML = TABS.map(function(t, i){ return '<button type="button" role="tab" aria-selected="' + (t[0] === TAB) + '" class="' + (t[0] === TAB ? "on" : "") + '" data-f2t="' + t[0] + '">' + T.tabs[i] + " <span>" + ALL.filter(t[1]).length + "</span></button>"; }).join("");
    EL.querySelector("#f2flt").innerHTML = CF ? h(T.fltC(L(FD.cases[CF], "t"))) + '<button type="button" data-f2clr="1">' + T.all + "</button>" : SEL ? T.fltP : T.flt0;
    var R = list(), k = Math.max(N, SEL ? 1 : 0);
    EL.querySelector("#f2list").innerHTML = R.slice(0, k).map(card).join("") + (R.length > k ? '<button type="button" class="f2-more" data-f2m="1">' + T.more(R.length - k) + "</button>" : "");
    if (animate && !RM) EL.querySelectorAll(".f2-ev").forEach(function(e){ var b = before[e.dataset.f2], a = e.getBoundingClientRect().top;
      if (b === undefined) { e.animate([{opacity: 0, transform: "translateY(10px)"}, {opacity: 1, transform: "none"}], {duration: 300}); return; }
      if (Math.abs(b - a) > 1) e.animate([{transform: "translateY(" + (b - a) + "px)"}, {transform: "none"}], {duration: 480, easing: "cubic-bezier(.2,.8,.2,1)"}); });
    if (animate && !RM && SEL) { var d = EL.querySelector(".f2-ev.on .f2-det"); if (d) { d.animate([{opacity: 0, transform: "translateY(-4px)"}, {opacity: 1, transform: "none"}], {duration: 320, easing: "ease-out"});
      d.querySelectorAll(".f2-bar div").forEach(function(x, j){ x.animate([{transform: "scaleX(0)"}, {transform: "scaleX(1)"}], {duration: 460, delay: 120 + j * 50, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards"}); }); } }
  }
  function focus(f){
    var A = window.CLISA; if (!A || !A.focus) return; if (f && document.documentElement.classList.contains("hm-on")) return;  /* 지구본이 없는 화면에서는 옮기지 않는다 */
    if (!f) { if (marked) { marked = false; try { A.focus(null); } catch (e) {} } return; }
    var HG = hitG(f), C = f.case ? FD.cases[f.case] : null;
    try {
      if (HG.length && C && C.ll) {
        var I = []; HG.forEach(function(g){ var gk = scOf(f).imp[g.k].gk; (ISOS[gk] || ISOS[g.k]).forEach(function(x){ if (I.indexOf(x) < 0) I.push(x); }); });
        A.focus({c: C.ll, k: 1.1, isos: I, label: T.mk(L(f, "s")), lon: C.ll[0], lat: C.ll[1], place: caseName(f)});  /* 사건이 일어나는 곳을 가운데에 두고, 영향이 가는 국민의 나라를 칠한다 */
      } else A.focus({isos: f.isos, label: L(f, "s")});
      marked = true;
    } catch (e) {}
  }
  function choose(f){
    if (!f) return;
    if (SEL === f) { SEL = null; rows(true); focus(null); return; }
    SEL = f; thunk(); rows(true); focus(f);
    var c = EL.querySelector(".f2-list"); if (c && c.getBoundingClientRect().top < 0) c.scrollIntoView({block: "start", behavior: RM ? "auto" : "smooth"});
  }
  document.addEventListener("click", function(ev){
    if (!EL || !EL.contains(ev.target)) return;
    var t;
    if ((t = ev.target.closest("[data-f2t]"))) { TAB = t.dataset.f2t; CF = null; SEL = null; N = 1e9; rows(true); focus(null); return; }
    if ((t = ev.target.closest("[data-f2c]"))) { var c = t.dataset.f2c; TAB = "ppl"; N = 1e9;
      if (CF === c) { CF = null; SEL = null; news(); rows(true); focus(null); return; }
      CF = c; SEL = null; news(); choose(list()[0]); return; }
    if (ev.target.closest("[data-f2clr]")) { CF = null; SEL = null; news(); rows(true); focus(null); return; }
    if (ev.target.closest("[data-f2m]")) { N += 30; rows(false); return; }
    if ((t = ev.target.closest("#f2snd"))) { var cur = false; try { cur = localStorage.getItem("ep.snd") === "on"; } catch (e) {} SND = !cur; try { localStorage.setItem("ep.snd", SND ? "on" : "off"); } catch (e) {} t.textContent = T.snd[SND ? 1 : 0]; t.setAttribute("aria-pressed", SND); document.dispatchEvent(new CustomEvent("clisa:snd", {detail: SND})); return; }
    if (ev.target.closest("a")) return;
    if ((t = ev.target.closest("[data-f2]"))) { var id = t.dataset.f2; choose(ALL.filter(function(f){ return f.id === id; })[0]); }
  });
  document.addEventListener("keydown", function(ev){ if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches && ev.target.matches(".f2-ev")) { ev.preventDefault(); ev.target.click(); } });
  document.addEventListener("clisa:snd", function(ev){ SND = !!ev.detail; var b = document.getElementById("f2snd"); if (b) { b.textContent = T.snd[SND ? 1 : 0]; b.setAttribute("aria-pressed", SND); } }); /* 머리글 소리 단추와 맞춤(2026-11-03) */
  var loading = false;
  function go(el){ if (!el) return; if (VIEW() === "td") { drawToday(document.getElementById("pane-overview") || el); return; } if (VIEW() === "hm") { drawHeat(document.getElementById("pane-overview") || el); return; } if (VIEW() === "rp") { drawRipple(document.getElementById("pane-overview") || el); return; } if (FD) { draw(el); if (SEL) focus(SEL); return; } if (loading) return; loading = true;
    fetch(P + "/data/front.json", {cache: "no-cache"}).then(function(r){ return r.json(); }).then(function(d){ FD = d; draw(document.getElementById("pane-overview") || el); fresh(); }).catch(function(){ loading = false; }); }
  // E111(2026-11-03 결재): 최근 정세 브리핑 카드는 빌드 때의 front.json이 아니라 매일 바뀌는 daily.json의 최근 3개 호에서 읽는다. 읽지 못하면 front.json 값을 그대로 둔다.
  function fresh(){ fetch(P + "/data/daily.json", {cache: "no-cache"}).then(function(r){ return r.json(); }).then(function(D){ var out = [];
      (D.issues || []).slice(0, 3).forEach(function(x){ (x.items || []).forEach(function(it){ if (it.case && FD.cases[it.case]) out.push({d: x.date, h: it.h, he: it.h, "case": it.case}); }); });
      if (out.length) { FD.news = out.slice(0, 6); if (EL) news(); } }).catch(function(){}); }
  document.addEventListener("clisa:overview", function(ev){ go(ev.detail); });
  function tdFix(){ var po = document.getElementById("pane-overview"); if (po && po.offsetParent !== null && VIEW() === "td" && !document.getElementById("td2")) go(po); }  /* 다른 탭에서 돌아올 때 주소가 바뀌기 전에 그려져 통합 신경망이 남던 것 */
  document.addEventListener("clisa:tab", function(ev){ if (ev.detail === "overview") { setTimeout(tdFix, 60); setTimeout(tdFix, 500); } });
  document.addEventListener("clisa:tab", function(ev){ if (ev.detail !== "overview") { document.documentElement.classList.remove("hm-on", "td-on"); focus(null); } else { var po2 = document.getElementById("pane-overview"); if (po2 && VIEW() === "td") { if (!document.getElementById("td2")) go(po2); document.documentElement.classList.add("hm-on", "td-on"); return; } if (po2 && ((VIEW() === "hm" && !document.getElementById("hm2f")) || (VIEW() === "rp" && !document.getElementById("rp2f")))) { go(po2); if ((VIEW() === "hm" && document.getElementById("hm2f")) || (VIEW() === "rp" && document.getElementById("rp2f"))) document.documentElement.classList.add("hm-on"); return; }  /* 2026-11-07: 다른 탭에서 '세계 정세'로 돌아오면 주소(/)와 다른 보기(시황판)가 남아 지구본과 함께 보이던 것 — 주소에 맞는 보기로 다시 그린다 */
      if ((VIEW() === "hm" && document.getElementById("hm2f")) || (VIEW() === "rp" && document.getElementById("rp2f")) || (VIEW() === "fc" && po2 && po2.querySelector(".f2-list"))) document.documentElement.classList.add("hm-on"); if (SEL && FD) focus(SEL); } });
  /* 시황판 ↔ 전망으로 보기: 같은 화면 안에서 바꾸고 주소만 바꾼다(뒤로 가기 지원) */
  document.addEventListener("click", function(ev){ var a = ev.target.closest && ev.target.closest("a[data-f2v]"); if (!a || ev.metaKey || ev.ctrlKey || ev.shiftKey) return; ev.preventDefault(); ev.stopPropagation();
    if (a.getAttribute("href") !== location.pathname) history.pushState(null, "", a.getAttribute("href")); var po = document.getElementById("pane-overview"); if (po) go(po); }, true);
  addEventListener("popstate", function(){ var p = location.pathname.replace(/^\/en(?=\/)/, ""); if (/^\/(outlook\/?)?$|^\/(heatmap|ripple)\/?$/.test(p)) { var po = document.getElementById("pane-overview"); if (po && po.offsetParent !== null) go(po); } });
  var po = document.getElementById("pane-overview"); if (po && po.children.length && !po.querySelector(".f2")) go(po);
})();
