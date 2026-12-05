/* 오늘의 훈련(2026-12-06 시제품): 정세 브리핑의 사실로 참·거짓 5문제, 확신도까지 보고해 바로 점수를 받는다. 점수식은 현실 게임과 같다(18.75 × (1 − 4 × (p − 결과)²)). */
(function(){
  var IN = /[?&]in=1/.test(location.search), EN = document.documentElement.lang === "en", PX = EN ? "/en" : "", API = "https://api.clisa.ai/game", T0 = Date.now(), app = document.getElementById("app");
  var T = EN ? {
    home: "◂ Clisa Intelligence Bureau", son: "Sound on", soff: "Sound off", tag: "DRILL · ", h: "Daily Drill", sub: function(d){ return "From the " + d + " briefing"; },
    p1: "Five questions, three minutes. Decide whether each statement is true, and say how sure you are.", p2: "Be certain and right, and you gain a lot. Be certain and wrong, and you lose even more.", p3: function(n){ return "You have " + n + " seconds per question. If time runs out, your answer counts as “Not sure.”"; }, late: "Time’s up. This counts as “Not sure.”",
    th: ["", "If right", "If wrong"], tr: [["Certainly", "+19", "−49"], ["Probably", "+14", "−23"], ["Not sure", "0", "0"]], start: "Start the drill",
    q: function(i, n){ return "Question " + i + " of " + n; }, opt: ["Certainly true", "Probably true", "Not sure", "Probably false", "Certainly false"],
    yes: "True", no: "False", pt: function(v){ return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v) + " pts"; }, next: "Next question", last: "See my results",
    res: "Today’s score", hits: function(a, n){ return "<b>" + a + "</b> of " + n + " right"; }, streak: function(n){ return "Streak <b>" + n + "</b>"; }, share: "Share my result", brief: "Read the briefing", copied: "Copied to clipboard",
    live: "LIVE CASE", lead: "This one hasn’t been decided yet. Make your call.", filed: function(p){ return "Filed." + (p != null ? " Clisa’s call is " + p + "%." : ""); }, cs: "Open the case file", p6: "The six promises your life depends on",
    nx: "The next drill opens when a new briefing is published.", foot: "Every question is drawn from Clisa Geopolitics’ published briefings.", fail: "Your call couldn’t be filed. Please try again in a moment.",
    r: ["NUM of your certain calls were wrong. Overconfidence is the costliest mistake an analyst can make.", "You never committed to an answer. “Not sure” is safe, but it scores nothing.", "Five for five, and certain every time.", "Every time you were certain, you were right.", "Careful work. When you know something, don’t be afraid to commit."], r1: "One of your certain calls was wrong. Overconfidence is the costliest mistake an analyst can make.",
    sh: function(d, s, a, n, k, sq){ return "Clisa Daily Drill · " + d + "\n" + sq + "\n" + s + " · " + a + "/" + n + " right · streak: " + k + "\nclisa.ai/en/game/drill"; }
  } : {
    home: "◂ 클리사 정보국", son: "소리 켬", soff: "소리 끔", tag: "훈련 ", h: "오늘의 훈련", sub: function(d){ return d + " 정세 브리핑에서 출제"; },
    p1: "3분, 5문제입니다. 세계에서 실제로 있었던 일인지 가려내고, 얼마나 확신하는지 함께 보고하십시오.", p2: "확신하여 맞히면 득점이 크고, 확신하여 틀리면 실점이 큽니다.", p3: function(n){ return "문제마다 " + n + "초 안에 답해야 합니다. 시간이 지나면 모르겠다로 처리합니다."; }, late: "시간이 지나 모르겠다로 처리했습니다.",
    th: ["", "맞히면", "틀리면"], tr: [["확실히", "+19", "−49"], ["아마", "+14", "−23"], ["모르겠다", "0", "0"]], start: "훈련 시작",
    q: function(i, n){ return "문제 " + i + " / " + n; }, opt: ["확실히 참", "아마 참", "모르겠다", "아마 거짓", "확실히 거짓"],
    yes: "참", no: "거짓", pt: function(v){ return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v) + "점"; }, next: "다음 문제", last: "결과 보기",
    res: "오늘의 성적", hits: function(a, n){ return "적중 <b>" + a + "</b> / " + n; }, streak: function(n){ return "연속 <b>" + n + "</b>회"; }, share: "결과 공유", brief: "브리핑 읽기", copied: "결과를 복사했습니다",
    live: "실전 보고", lead: "아직 결과가 나오지 않은 사건입니다. 가능성을 보고하십시오.", filed: function(p){ return "보고했습니다." + (p != null ? " 클리사의 판단은 " + p + "%입니다." : ""); }, cs: "사건 파일 열기", p6: "내 삶을 지키는 6가지 약속",
    nx: "다음 훈련은 새 정세 브리핑이 나오면 열립니다.", foot: "문제는 클리사 지오폴리틱스가 공개한 정세 브리핑에서만 냅니다.", fail: "보고하지 못했습니다. 잠시 뒤에 다시 시도해 주십시오.",
    r: ["확실하다고 보고한 판단 가운데 NUM건이 틀렸습니다. 과신은 정보 분석에서 가장 비싼 실수입니다.", "한 번도 판단을 걸지 않았습니다. 모르겠다는 보고는 안전하지만 점수가 없습니다.", "5문제를 모두 확신하고 맞혔습니다.", "확신한 판단은 하나도 틀리지 않았습니다.", "신중한 보고였습니다. 확신할 수 있는 판단에는 더 크게 걸어도 됩니다."],
    sh: function(d, s, a, n, k, sq){ return "클리사 정보국 오늘의 훈련 (" + d + ")\n" + sq + "\n" + s + ", " + n + "문제 중 " + a + "개 적중, 연속 " + k + "회\nclisa.ai/game/drill"; }
  };
  /* 2026-12-06 운영자 지시: 배경음악과 소리 단추를 게임과 같게. 게임 안 창에서는 게임이 음악을 이어 틀고, 이 쪽을 따로 열었을 때는 이 쪽이 게임과 같은 곡 순서로 튼다(처음 누를 때부터) */
  var SON = true; try { SON = localStorage.getItem("clisa_game_sound") !== "off"; } catch (e) {}
  var MUS = ["/play/1962/audio/east.mp3", "/play/1962/audio/uneasy.mp3", "/play/1962/audio/un.mp3", "/play/1962/audio/west.mp3", "/game/audio/calculated.mp3", "/game/audio/finalcount.mp3", "/game/audio/finaltick.mp3", "/game/audio/fourmotif.mp3"], CUR = null;
  function sndLabel(){ var b = document.getElementById("snd"); if (b) { b.textContent = SON ? T.son : T.soff; b.setAttribute("aria-pressed", String(SON)); } }
  function playNext(){ var i = 0; try { i = ((+(localStorage.getItem("clisa_game_track") || -1)) + 1) % MUS.length; localStorage.setItem("clisa_game_track", String(i)); } catch (e) {}
    var a = new Audio(MUS[i]); a.volume = .22; CUR = a; a.addEventListener("ended", function(){ if (CUR === a) playNext(); }); var p = a.play(); if (p && p.catch) p.catch(function(){ if (CUR === a) CUR = null; }); }
  function music(){ if (IN) return; if (!SON) { if (CUR) { CUR.pause(); CUR = null; } return; } if (CUR) { if (CUR.paused) CUR.play().catch(function(){}); return; } playNext(); }
  function sndToggle(){ if (IN) { try { parent.postMessage({t: "drl-snd"}, location.origin); } catch (e) {} return; }
    SON = !SON; try { localStorage.setItem("clisa_game_sound", SON ? "on" : "off"); } catch (e) {} sndLabel(); music(); }
  window.addEventListener("message", function(e){ if (e.origin === location.origin && e.data && e.data.t === "drl-snd-state") { SON = !!e.data.on; sndLabel(); } });
  document.addEventListener("pointerdown", function f(){ music(); document.removeEventListener("pointerdown", f); });
  var P = [95, 75, 50, 25, 5], LIM = EN ? 13 : 11, TICK = null, D = null, S = null, SET = null, ST = load(), fcMsg = "", fcBusy = false;
  function h(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]; }); }
  function load(){ try { return JSON.parse(localStorage.getItem("clisa_drill") || "{}") || {}; } catch (e) { return {}; } }
  function save(){ try { localStorage.setItem("clisa_drill", JSON.stringify(ST)); } catch (e) {} }
  function uid(){ var u = null; try { u = localStorage.getItem("clisa_game_uid"); } catch (e) {}
    if (!/^[a-f0-9]{32}$/.test(u || "")) { u = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(16)), function(b){ return b.toString(16).padStart(2, "0"); }).join(""); try { localStorage.setItem("clisa_game_uid", u); } catch (e) {} }
    return u; }
  function md(s){ var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ""); if (!m) return "";
    return EN ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toLocaleDateString("en-US", {month: "long", day: "numeric", timeZone: "UTC"}) : (+m[2]) + "월 " + (+m[3]) + "일"; }
  function smd(s){ var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ""); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toLocaleDateString("en-US", {month: "short", day: "numeric", timeZone: "UTC"}) : ""; }
  function pts(p, a){ return Math.round(18.75 * (1 - 4 * Math.pow(p / 100 - a, 2))); }
  function me(){ ST.sets = ST.sets || {}; var K = SET + (S && S.rev ? "r" + S.rev : ""); return ST.sets[K] = ST.sets[K] || {ans: []}; }
  function log(ev, x){ try { if (localStorage.getItem("clisa_nostat")) return; } catch (e) {}
    try { fetch(API + "/drill", {method: "POST", keepalive: true, headers: {"Content-Type": "text/plain"}, body: JSON.stringify(Object.assign({uid: uid(), set: SET, lang: EN ? "en" : "ko", ev: ev}, x || {}))}).catch(function(){}); } catch (e) {} }
  function stat(){ var a = me().ans, q = S.q, tot = 0, hit = 0, bad = 0, sure = 0, cls = [];
    a.forEach(function(p, i){ var o = q[i].a, v = pts(p, o), ok = (p > 50 && o === 1) || (p < 50 && o === 0); tot += v; if (ok) hit++;
      var strong = p === 95 || p === 5; if (strong) sure++; if (strong && !ok) bad++; cls.push(p === 50 ? "z" : ok ? (strong ? "g2" : "g1") : (strong ? "r2" : "r1")); });
    return {tot: tot, hit: hit, bad: bad, sure: sure, cls: cls, none: a.every(function(p){ return p === 50; })}; }
  function bar(){ return '<div class="dbar"><a href="' + PX + '/game/">' + T.home + '</a><button type="button" class="snd" id="snd" aria-pressed="' + SON + '">' + (SON ? T.son : T.soff) + '</button><span>' + T.tag + h(EN ? smd(SET).toUpperCase() : md(SET)) + "</span></div>"; }
  function show(html){ if (TICK) { clearInterval(TICK); TICK = null; } app.innerHTML = '<div class="dw">' + bar() + html + '<p class="foot">' + T.foot + "</p></div>"; window.scrollTo(0, 0);
    /* 2026-12-06: 현실 게임 안에서 창으로 열렸을 때(?in=1)는 '클리사 정보국'이 창을 닫고, 다른 연결은 게임 화면 자체에서 연다(배경음악이 이어지도록) */
    var sb = document.getElementById("snd"); if (sb) sb.onclick = sndToggle;
    /* 같은 날 운영자 지시: 게임 밖 쪽(정세 브리핑, 6가지 약속 등)은 역사 게임처럼 새 탭으로 열어 배경음악이 끊기지 않게 한다 */
    app.querySelectorAll("a").forEach(function(a, k){ var path = a.pathname || "", inGame = path.indexOf(PX + "/game/") === 0;
      if (!inGame) { a.target = "_blank"; a.rel = "noopener"; return; }
      if (!IN) return;
      if (k === 0 && a.closest(".dbar")) a.onclick = function(e){ e.preventDefault(); try { parent.postMessage({t: "drl-close"}, location.origin); } catch (x) {} }; else a.target = "_top"; }); }
  function intro(){ show('<h1 class="dh">' + T.h + '</h1><p class="ds">' + T.sub(md(S.brief)) + '</p><div class="card"><p>' + T.p1 + '</p><p class="sm">' + T.p2 + '</p><p class="sm">' + T.p3(LIM) + '</p><div class="tbl"><i></i><i>' + T.th[1] + "</i><i>" + T.th[2] + "</i>" +
      T.tr.map(function(r){ return "<b>" + r[0] + '</b><span class="pl">' + r[1] + '</span><span class="mn">' + r[2] + "</span>"; }).join("") + '</div><button type="button" class="go" id="go">' + T.start + "</button></div>");
    document.getElementById("go").onclick = function(){ log("start"); ques(0); }; }
  function ques(i){ var q = S.q[i], m = me(), a = m.ans, done = a[i] != null, left = 0;
    if (!done) { m.t0 = m.t0 || []; if (!m.t0[i]) { m.t0[i] = Date.now(); save(); } left = LIM * 1000 - (Date.now() - m.t0[i]);
      if (left <= 0) { a[i] = 50; m.to = m.to || []; m.to[i] = 1; save(); done = true; } }
    var rv = ""; if (done) { var v = pts(a[i], q.a), ok = (a[i] > 50 && q.a === 1) || (a[i] < 50 && q.a === 0);
      rv = '<div class="rv"><div class="st ' + (a[i] === 50 ? "z" : ok ? "ok" : "no") + '"><span>' + (q.a ? T.yes : T.no) + "</span><span>" + T.pt(v) + "</span></div>" + (m.to && m.to[i] ? '<p class="late">' + T.late + "</p>" : "") + "<p>" + h(EN ? q.wen : q.wko) + '</p></div><button type="button" class="go b" id="nx">' + (i + 1 < S.q.length ? T.next : T.last) + "</button>"; }
    show('<p class="ds" style="margin-top:16px">' + T.h + '</p><div class="card"><div class="qn"><span>' + T.q(i + 1, S.q.length) + "</span>" + (done ? "" : '<span class="tm" id="tm">' + Math.ceil(left / 1000) + "</span>") + "</div>" + (done ? "" : '<div class="tb"><i id="tb" style="width:' + (left / (LIM * 10)).toFixed(1) + '%"></i></div>') + '<p class="qt">' + h(EN ? q.en : q.ko) + '</p><div class="ans">' +
      T.opt.map(function(t, k){ return '<button type="button" data-k="' + k + '"' + (done ? " disabled" : "") + (done && a[i] === P[k] ? ' class="on"' : "") + ">" + t + "<small>" + P[k] + "%</small></button>"; }).join("") + "</div>" + rv + "</div>");
    if (done) document.getElementById("nx").onclick = function(){ if (i + 1 < S.q.length) ques(i + 1); else finish(); };
    else { app.querySelectorAll(".ans button").forEach(function(b){ b.onclick = function(){ me().ans[i] = P[+b.dataset.k]; save(); ques(i); }; });
      TICK = setInterval(function(){ var r = LIM * 1000 - (Date.now() - m.t0[i]), e = document.getElementById("tm"), g = document.getElementById("tb");
        if (r <= 0) { a[i] = 50; m.to = m.to || []; m.to[i] = 1; save(); ques(i); return; }
        if (e) { e.textContent = Math.ceil(r / 1000); e.className = "tm" + (r <= 4000 ? " hot" : ""); } if (g) { g.style.width = (r / (LIM * 10)).toFixed(1) + "%"; g.className = r <= 4000 ? "hot" : ""; } }, 100); } }
  function finish(){ var m = me(); if (!m.at) { m.at = new Date().toISOString(); var k = ST.streak || {n: 0, last: null}; ST.streak = {n: (S.prev && k.last === S.prev ? k.n : 0) + 1, last: SET}; save(); var s = stat(); log("done", {score: s.tot, hits: s.hit}); } result(); }
  function shareText(){ var s = stat(), E = {g2: "🟦", g1: "🟩", z: "⬜", r1: "🟧", r2: "🟥"};
    return T.sh(EN ? smd(SET).replace(/^([A-Z][a-z]{2}) /, function(x, m){ return ({Mar: "March", Apr: "April", May: "May", Jun: "June", Jul: "July", Sep: "Sept."}[m] || m + ".") + " "; }) : md(SET), T.pt(s.tot), s.hit, S.q.length, (ST.streak || {}).n || 1, s.cls.map(function(c){ return E[c]; }).join("")); }
  function toast(t){ var e = document.getElementById("toast"); if (!e) return; e.textContent = t; e.classList.add("on"); setTimeout(function(){ e.classList.remove("on"); }, 1800); }
  function result(){ var s = stat(), m = me(), f = S.fc, rm = s.bad ? (s.bad === 1 && T.r1 ? T.r1 : T.r[0].replace("NUM", s.bad)) : s.none ? T.r[1] : (s.hit === S.q.length && s.sure === S.q.length) ? T.r[2] : s.sure ? T.r[3] : T.r[4];
    var fc = ""; if (f) { fc = '<p class="sec">' + T.live + '</p><div class="card"><p class="sm">' + T.lead + '</p><p class="qt" style="font-size:19px;margin-bottom:6px">' + h(EN ? f.en : f.ko) + "</p>" +
        '<div class="fc5">' + [5, 25, 50, 75, 95].map(function(p){ return '<button type="button" data-fp="' + p + '"' + (m.fc === p ? ' class="on"' : "") + ">" + p + "%</button>"; }).join("") + "</div>" +
        (fcMsg ? '<p class="note">' + h(fcMsg) + "</p>" : "") + '<div class="lnk">' + (f.case ? '<a href="' + PX + "/game/#/c/" + f.id + '">' + T.cs + "</a>" : "") + '<a href="' + PX + '/life/">' + T.p6 + "</a></div></div>"; }
    show('<h1 class="dh">' + T.res + '</h1><p class="ds">' + T.sub(md(S.brief)) + '</p><div class="card"><div class="tot ' + (s.tot >= 0 ? "pl" : "mn") + '">' + T.pt(s.tot) + '</div><div class="sq">' + s.cls.map(function(c){ return '<i class="' + c + '"></i>'; }).join("") + '</div><div class="kv"><span>' + T.hits(s.hit, S.q.length) + "</span><span>" + T.streak((ST.streak || {}).n || 1) + '</span></div><p class="note">' + rm + '</p><div class="row2"><button type="button" class="go" id="sh">' + T.share + '</button><a class="go b" style="text-align:center;text-decoration:none" href="' + PX + "/brief/" + S.brief + '/">' + T.brief + "</a></div></div>" + fc + '<p class="foot" style="margin-top:16px">' + T.nx + "</p>");
    document.getElementById("sh").onclick = function(){ var t = shareText(); log("share");
      var cp = function(){ if (navigator.clipboard) navigator.clipboard.writeText(t).then(function(){ toast(T.copied); }, function(){}); };
      if (navigator.share && /Mobi|Android|iPhone/i.test(navigator.userAgent)) navigator.share({text: t}).catch(function(e){ if (!e || e.name !== "AbortError") cp(); });
      else cp(); };
    app.querySelectorAll("[data-fp]").forEach(function(b){ b.onclick = function(){ if (fcBusy) return; fcBusy = true; var p = +b.dataset.fp, nick = ""; try { nick = localStorage.getItem("clisa_game_nick") || ""; } catch (e) {}
      fetch(API + "/seal", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({qid: f.id, uid: uid(), p: p, nick: nick, t: Date.now() - T0})}).then(function(r){ return r.json().catch(function(){ return {ok: false}; }); }).catch(function(){ return {ok: false}; })
        .then(function(j){ fcBusy = false; if (j && j.ok) { m.fc = p; save(); fcMsg = T.filed(j.item && j.item.cl != null ? j.item.cl : null); log("fc"); } else fcMsg = (!EN && j && j.msg) || T.fail; var y = window.scrollY; result(); window.scrollTo(0, y); }); }; }); }
  fetch("/game/data/drill.json", {cache: "no-cache"}).then(function(r){ return r.json(); }).then(function(j){ D = j; SET = j.cur; S = j.sets[SET]; var a = me().ans;
    if (me().at) result(); else if (a.length) ques(Math.min(a.length, S.q.length - 1)); else intro(); }).catch(function(){ app.innerHTML = '<div class="dw"><p class="foot">' + T.fail + "</p></div>"; });
})();
