/* 2026-12-10 시안: PC 첫 화면 정문(앱 방식). 오늘 보기일 때 맨 위에 질문 하나, 오늘의 브리핑, 사안 목록, 전망 성적을 둔다. 900px 이상에서만. */
(function(){
  var EN = /^\/en\//.test(location.pathname), P = EN ? '/en' : '';
  if (window.__clisaDoor) return; window.__clisaDoor = 1;  /* 2026-12-27: 다른 쪽에서 들어와 '세계 정세'를 눌러도 정문을 보인다(전에는 첫 주소가 /일 때만) */
  var T = EN ? {
    q: 'Which part of the world should we brief you on first?',
    sub: 'Pick an issue and we’ll show you what happened this week and what we expect next.',
    br: 'Today’s briefing', items: function(n){return n + (n === 1 ? ' story' : ' stories')}, all: 'Read the full briefing →',
    iss: 'By issue', x1: 'Stories from the past 7 days', x2: 'Forecasts resolving soonest', x3: 'No new stories in the past 7 days.', wk: function(n){return n ? n + (n === 1 ? ' story' : ' stories') + ' in 7 days' : 'No new stories in 7 days'},
    sc: 'Our track record', scs: function(n){var w = ['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine'][n] || n; return w + (n === 1 ? ' forecast has' : ' forecasts have') + ' been settled. Each shows the first probability we published and the last one before the outcome was known. Whether the call was right is judged by the average probability.'},
    hit: 'Right', miss: 'Wrong', half: 'Neutral',
    err: 'Brier score', avg: 'average', scale: 'Lower is better: 0 is perfect, and saying 50% every time scores 0.25.',
    allf: 'All forecasts and how they’re scored →', more: 'More from today', md: function(d){var m=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];return m[+d.slice(5,7)-1]+' '+(+d.slice(8,10))}
  } : {
    q: '오늘은 무엇부터 보고드릴까요?',
    sub: '사안 하나를 고르시면 이번 주에 무슨 일이 있었고 앞으로 어떻게 될지 보고드립니다.',
    br: '오늘의 정세 브리핑', items: function(n){return n + '건'}, all: '브리핑 전체 보기 →',
    iss: '사안으로 보기', x1: '최근 7일의 소식', x2: '기한이 가까운 전망', x3: '최근 7일의 소식이 없습니다.', wk: function(n){return n ? '7일간 ' + n + '건' : '7일간 소식 없음'},
    sc: '클리사 전망 성적', scs: function(n){return '결과가 나온 전망 ' + n + '건입니다. 처음 밝힌 확률과 결과가 정해지기 전 마지막 확률을 함께 보여 드리고, 맞았는지는 기간 평균 확률로 봅니다.'},
    hit: '맞음', miss: '빗나감', half: '중립',
    err: '오차 점수(브라이어 점수)', avg: '평균', scale: '낮을수록 좋습니다. 0이면 완벽하고, 늘 50%라고 말하면 0.25입니다.',
    allf: '전망과 검증 전체 보기 →', more: '오늘의 정세 더 자세히 보기', md: function(d){return (+d.slice(5,7)) + '월 ' + (+d.slice(8,10)) + '일'}
  };
  var CASEURL = {iran:1, ukraine:1, korea:1, taiwan:1, poland:1};
  function e(s){return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var A = null, DL = null;
  /* v2026-12-17 경량화: 정문에 쓰는 몫만 담은 data/door.json을 받는다(없거나 판이 다르면 예전처럼 app/app.json) */
  var DB = (document.querySelector('meta[name="clisa-build"]') || {}).content || '';
  function appJson(){
    return (DB ? fetch(P + '/data/door.json').then(function(r){ if (!r.ok) throw 0; return r.json(); })
      .then(function(j){ if (!j || j._b !== DB) throw 0; return j; }) : Promise.reject())
      .catch(function(){ return fetch(P + '/app/app.json').then(function(r){ return r.json(); }); });
  }
  /* 자료는 미리 받아 두고(넓은 화면만), 첫 화면이 그려지면 바로 정문을 붙인다 */
  (function go(){
    if (!wide()) { setTimeout(go, 1000); return; }
    Promise.all([appJson(), fetch(P + '/data/daily.json').then(function(r){return r.json()})])
      .then(function(x){A = x[0]; DL = x[1]; tick()}).catch(function(){});
  })();
  function wide(){return matchMedia('(min-width: 900px)').matches}
  function tick(){
    var box = document.querySelector('.f2.td2'), D = window.CLISA && CLISA.data && CLISA.data();
    if (!A || !box || !D || !D.forecasts) { setTimeout(tick, 80); return; }
    put(box, D);
    new MutationObserver(function(){var b = document.querySelector('.f2.td2'); if (!b) return; if (!b.querySelector('#door')) put(b, D); else ft3(b)}).observe(document.getElementById('pane-overview') || document.body, {childList: true, subtree: true});
  }
  function cases(it){var a = []; if (it.case && it.case !== 'None') a.push(it.case);
    (it.fc || []).forEach(function(c){(A.rule.fcases[c.id] || []).forEach(function(x){if (a.indexOf(x) < 0) a.push(x)})});
    if ((it.fp || []).indexOf('chips-fabs') >= 0 && a.indexOf('trade') < 0) a.push('trade'); if (!a.length) a.push('world'); return a}
  function wkL(C){var d = new Date(DL.issues[0].date + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - 7); var fresh = (C.asof || '') >= d.toISOString().slice(0, 10);
    return fresh ? (EN ? 'This week: ' : '이번 주 ') : (EN ? 'As of ' + T.md(C.asof) + ': ' : T.md(C.asof) + ' 판단 · ')}
  /* 특집은 아래쪽에서 최근 3편을 보인다(2026-12-10 대통령님 의견). 화면이 다시 그려져도 다시 적용 */
  function ft3(box){
    var fts = box.querySelector('.td-fts'), fo = fts && fts.querySelector('.td-fto'), f1 = fo && fo.querySelector('a');
    if (f1 && fts.querySelectorAll(':scope > a.td-ft').length < 3) { f1.classList.remove('td-fx'); fts.insertBefore(f1, fo); var bt = fts.querySelector('.td-ftm'), n = fo.querySelectorAll('a').length;
      if (bt) { if (!n) bt.remove(); else { bt.setAttribute('data-tdft', n); bt.textContent = EN ? 'Show ' + n + ' earlier ' + (n === 1 ? 'feature' : 'features') + ' ▾' : '지난 특집 ' + n + '편 보기 ▾'; } } }
  }
  function put(box, D){
    if (!wide() || box.querySelector('#door')) return;
    var I0 = DL.issues[0], d0 = new Date(I0.date + 'T00:00:00Z'); d0.setUTCDate(d0.getUTCDate() - 6); var w7 = d0.toISOString().slice(0, 10);
    var cnt = {}, last = {}, news = {};
    DL.issues.forEach(function(iss){iss.items.forEach(function(it){cases(it).forEach(function(c){if (iss.date >= w7) { cnt[c] = (cnt[c] || 0) + 1; (news[c] = news[c] || []).push([iss.date, it.h]); } if (!last[c]) last[c] = it.h})})});
    var n0 = I0.items.length + ((I0.more || []).length || 0);
    var h = '<div id="door"><div class="dr-l"><h2 class="dr-q">' + e(T.q) + '</h2><p class="dr-sub">' + e(T.sub) + '</p>';
    h += '<a class="dr-br" href="' + P + '/brief/"><div class="dr-bh"><b>' + e(T.br) + '</b><span>' + e(T.md(I0.date)) + ' · ' + e(T.items(n0)) + '</span></div><ol>' +
      I0.items.slice(0, 3).map(function(it){return '<li>' + e(it.h) + '</li>'}).join('') + '</ol><span class="dr-lk">' + e(T.all) + '</span></a>';
    var L = A.apps.slice().sort(function(x, y){return (cnt[y[0]] || 0) - (cnt[x[0]] || 0)});
    h += '<div class="dr-h3">' + e(T.iss) + '</div><div class="dr-list">' + L.map(function(a){
      var C = ((A.boards || {})[a[0]] || {}).cur, line = C && C.ok && C.short ? wkL(C) + C.short : (last[a[0]] ? (EN ? 'Latest: ' : '최근 소식 · ') + last[a[0]] : '');
      var on = CASEURL[a[0]], inner = '<i style="background:' + e(a[3]) + '"></i><span class="t"><b>' + e(a[1]) + '</b><small>' + e(line) + '</small></span><span class="c' + (cnt[a[0]] ? ' on' : '') + '">' + e(T.wk(cnt[a[0]] || 0)) + '</span><span class="ar">›</span>';
      if (on) return '<a class="dr-row" href="' + P + '/case/' + a[0] + '/">' + inner + '</a>';
      /* 2026-12-27: 홈페이지에 사안 쪽이 없는 두 줄(미중 무역과 반도체, 그 밖의 세계)은 앱으로 보내지 않고 그 자리에서 펼친다 */
      var F = D.forecasts.filter(function(f){return f.status === 'open' && (A.rule.fcases[f.id] || []).indexOf(a[0]) >= 0}).sort(function(x, y){return x.due < y.due ? -1 : 1}).slice(0, 5);
      return '<button type="button" class="dr-row dr-x" aria-expanded="false" aria-controls="drx-' + a[0] + '">' + inner + '</button><div class="dr-xp" id="drx-' + a[0] + '" hidden><b>' + e(T.x1) + '</b>' +
        ((news[a[0]] || []).length ? '<ul>' + news[a[0]].map(function(n){return '<li><a href="' + P + '/brief/' + n[0] + '/"><span class="d">' + e(T.md(n[0])) + '</span><span>' + e(n[1]) + '</span></a></li>'}).join('') + '</ul>' : '<p>' + e(T.x3) + '</p>') +
        (F.length ? '<b>' + e(T.x2) + '</b><ul>' + F.map(function(f){return '<li><a href="' + P + '/forecast/' + encodeURIComponent(f.id) + '/"><span class="d">' + f.p + '%</span><span>' + e(f.s || f.q) + '</span></a></li>'}).join('') + '</ul>' : '') + '</div>'}).join('') + '</div></div>';
    var S = D.forecasts.filter(function(f){return f.status === 'yes' || f.status === 'no'}).map(function(f){var r = CLISA.fcRes(f), H = (D.fc_hist || {})[f.id] || f.hist || [];
      var pv = function(x){return x.p != null ? x.p : x[1]}, dv = function(x){return String(x.d || x.date || x[0] || '')}, R0 = f.resolved || f.due, HB = H.filter(function(x){return !R0 || dv(x) < R0}); if (!HB.length) HB = H.slice(0, 1); var p0 = H.length ? pv(H[0]) : f.p, p1 = HB.length ? pv(HB[HB.length - 1]) : f.p; /* 2026-12-13 결재: 결과가 정해지기 전 마지막 확률 */ return {f: f, r: r, p0: p0, p1: p1}}).sort(function(a, b){return String(b.f.resolved || b.f.due).localeCompare(String(a.f.resolved || a.f.due))});
    var B = S.filter(function(x){return x.r.b != null}), avg = B.length ? B.reduce(function(s, x){return s + x.r.b}, 0) / B.length : null;
    h += '<div class="dr-r"><div class="dr-sc"><b class="dr-st">' + e(T.sc) + '</b><p>' + e(T.scs(S.length)) + '</p>' +
      (avg != null ? '<div class="dr-big"><span>' + e(T.err) + '</span><strong>' + avg.toFixed(3) + '</strong></div><p class="dr-scale">' + e(T.scale) + '</p>' : '') +
      '<ul>' + S.map(function(x){return '<li><a href="' + P + '/forecast/' + encodeURIComponent(x.f.id) + '/"><span class="q">' + e(x.f.q) + '</span><span class="v">' + x.p0 + '% → ' + x.p1 + '% · ' + T.avg + ' ' + x.r.pz + '% <em class="' + x.r.r + '">' + e(T[x.r.r] || '') + '</em></span></a></li>'}).join('') + '</ul>' +
      '<a class="dr-lk" href="' + P + '/forecast/">' + e(T.allf) + '</a></div></div></div><div class="dr-more">' + e(T.more) + '</div>';
    var hd = box.querySelector('.td-hd'); if (hd) hd.insertAdjacentHTML('afterend', h); else box.insertAdjacentHTML('afterbegin', h);
    box.querySelectorAll('#door .dr-x').forEach(function(b){b.addEventListener('click', function(){var x = b.nextElementSibling, o = x.hidden; x.hidden = !o; b.setAttribute('aria-expanded', o ? 'true' : 'false')})});
    box.classList.add('door-on');
    ft3(box);
  }
})();
