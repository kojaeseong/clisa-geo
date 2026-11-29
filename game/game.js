/* 현실 게임 · 클리사 지오폴리틱스 (v1130b) — 화면 하나에 한 가지 일. 서버: api.clisa.ai/game */
(function(){
'use strict';
var API='https://api.clisa.ai/game', SEASON='2026-12', DATA='data/2026-12.json';
var RANKS=[[0,'수습 분석관',0,7],[200,'분석관',1,6],[500,'선임 분석관',2,5],[1000,'수석 분석관',3,4],[1500,'팀장',4,3],[2200,'부국장',5,2],[3000,'정보국장',6,1]];
var app=document.getElementById('app');
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var D=null, ST={}, BOARD=null, LK=null, T0=Date.now(), TYPING=null;

function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var UID=store('clisa_game_uid');
if(!/^[a-f0-9]{32}$/.test(UID||'')){UID=Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(16)),function(b){return b.toString(16).padStart(2,'0')}).join('');store('clisa_game_uid',UID)}
var NICK=store('clisa_game_nick')||'';
var LASTSEEN=store('clisa_game_seen')||'2026-11-25';
var pts=function(p,o){return Math.round(100*(1-4*Math.pow(p/100-o,2)))};
var pct=function(v){return Math.round((v||0)*100)};
function kstToday(){var d=new Date(Date.now()+9*3600e3);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())}
function dday(s){var a=s.split('-').map(Number);return Math.max(0,Math.round((Date.UTC(a[0],a[1]-1,a[2])-kstToday())/864e5))}

/* ── 소리(파일 없이 합성) ── */
var SND={on:store('clisa_game_sound')!=='off',ctx:null,bgm:null};
function ac(){if(!SND.on)return null;try{if(!SND.ctx){var A=window.AudioContext||window.webkitAudioContext;if(!A)return null;SND.ctx=new A()}if(SND.ctx.state==='suspended')SND.ctx.resume();return SND.ctx}catch(e){return null}}
function noise(c,d){var b=c.createBuffer(1,Math.max(1,Math.floor(c.sampleRate*d)),c.sampleRate),x=b.getChannelData(0);for(var i=0;i<x.length;i++)x[i]=Math.random()*2-1;var s=c.createBufferSource();s.buffer=b;return s}
function env(g,t,a,p,d){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d)}
function osc(c,type,f1,f2,t,dur,peak,out){var o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);o.connect(g).connect(out);env(g,t,.005,peak,dur);o.start(t);o.stop(t+dur+.05)}
function sfx(k){var c=ac();if(!c)return;var t=c.currentTime,out=c.destination;
 if(k==='click'){/* 단단한 '탁' */osc(c,'square',220,90,t,.06,.16,out);var n=noise(c,.04),f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.frequency.value=2200;f.Q.value=1.4;n.connect(f).connect(g).connect(out);env(g,t,.001,.35,.04);n.start(t);n.stop(t+.05);return}
 if(k==='key'){var n2=noise(c,.02),f2=c.createBiquadFilter(),g2=c.createGain();f2.type='bandpass';f2.frequency.value=3400;f2.Q.value=1.3;n2.connect(f2).connect(g2).connect(out);env(g2,t,.001,.07,.025);n2.start(t);n2.stop(t+.03);return}
 if(k==='page'){var n3=noise(c,.25),f3=c.createBiquadFilter(),g3=c.createGain();f3.type='bandpass';f3.Q.value=.8;f3.frequency.setValueAtTime(700,t);f3.frequency.exponentialRampToValueAtTime(3500,t+.2);n3.connect(f3).connect(g3).connect(out);env(g3,t,.02,.22,.22);n3.start(t);n3.stop(t+.26);return}
 if(k==='wire'){[0,.12,.24].forEach(function(o,i){osc(c,'square',i===1?880:780,0,t+o,i===1?.09:.045,.06,out)});return}
 if(k==='alarm'){[0,.22,.44].forEach(function(o){osc(c,'square',880,0,t+o,.1,.07,out);osc(c,'square',660,0,t+o+.11,.1,.07,out)});return}
 if(k==='tick'){osc(c,'triangle',1200,0,t,.02,.05,out);return}
 if(k==='stamp'){/* 쾅 — 묵직한 도장 */osc(c,'sine',150,45,t,.3,.95,out);var n4=noise(c,.12),f4=c.createBiquadFilter(),g4=c.createGain();f4.type='lowpass';f4.frequency.value=1100;n4.connect(f4).connect(g4).connect(out);env(g4,t,.001,.5,.11);n4.start(t);n4.stop(t+.13);return}
 if(k==='lock'){osc(c,'square',330,0,t,.05,.08,out);osc(c,'square',247,0,t+.07,.08,.08,out);return}
 if(k==='win'){[523,659,784,1046].forEach(function(f,i){osc(c,'triangle',f,0,t+i*.09,.28,.14,out)});return}
 if(k==='lose'){[392,330,262].forEach(function(f,i){osc(c,'triangle',f,0,t+i*.14,.35,.13,out)});return}
 if(k==='promo'){osc(c,'sine',70,40,t,.9,.8,out);[392,523,659,784].forEach(function(f,i){osc(c,'triangle',f,0,t+.35+i*.12,.5,.13,out)});[523,659,784].forEach(function(f){osc(c,'triangle',f,0,t+.95,1.6,.1,out)});return}
}
/* 배경음: game/audio/bgm.mp3가 있으면 소리를 켰을 때 낮게 반복 재생(대통령님 Suno 곡 예정) */
function bgm(){if(!SND.on){if(SND.bgm)SND.bgm.pause();return}if(!SND.bgm){SND.bgm=new Audio('audio/bgm.mp3');SND.bgm.loop=true;SND.bgm.volume=.22;SND.bgm.onerror=function(){SND.bgm=null}}var p=SND.bgm.play();if(p&&p.catch)p.catch(function(){})}
document.addEventListener('click',function(e){var b=e.target.closest('button');if(b&&!b.disabled&&!b.dataset.silent)sfx('click')},true);

/* ── 글자 찍기 ── */
function typeIn(el,text,cps,done){if(!el)return;if(TYPING){TYPING.finish()}
 if(reduce){el.textContent=text;if(done)done();return}
 var i=0,stop=false;el.textContent='';el.classList.add('cur');
 var job={finish:function(){if(stop)return;stop=true;el.textContent=text;el.classList.remove('cur');TYPING=null;if(done)done()}};TYPING=job;
 (function step(){if(stop)return;if(i>=text.length){job.finish();return}var n=Math.max(1,Math.round(text.length/220));el.textContent=text.slice(0,i+=n);if(i%4<n)sfx('key');setTimeout(step,1000/(cps||45))})();}
app.addEventListener('click',function(e){if(TYPING&&!e.target.closest('button'))TYPING.finish()});

/* ── 서버 ── */
function api(path,body){var q=body?'':(path.indexOf('?')>0?'&':'?')+'uid='+UID+'&season='+SEASON;
 return fetch(API+path+q,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}).then(function(r){return r.json().catch(function(){return{ok:false}}).then(function(j){if(!r.ok&&!j.msg)j.msg='서버와 연결하지 못했습니다. 잠시 뒤에 다시 시도해 주십시오.';return j})}).catch(function(){return{ok:false,msg:'서버와 연결하지 못했습니다. 잠시 뒤에 다시 시도해 주십시오.'}})}
function loadState(){return api('/state').then(function(j){if(j.ok)(j.items||[]).forEach(function(it){ST[it.id]=it});return j})}
function loadBoard(){return api('/board').then(function(j){if(j.ok)BOARD=j;return j})}

/* ── 직급 ── */
function me(){var total=0,win=0,lose=0,done=0,sealed=0;Object.keys(ST).forEach(function(k){var it=ST[k];if(it.mine){sealed++;if(it.mine.pts!=null){done++;total+=it.mine.pts;if(it.mine.pts>it.result.cl_pts)win++;else if(it.mine.pts<it.result.cl_pts)lose++}}});
 var r=RANKS[0],n=RANKS[1];for(var i=0;i<RANKS.length;i++){if(total>=RANKS[i][0]){r=RANKS[i];n=RANKS[i+1]||null}}
 return{total:total,win:win,lose:lose,done:done,sealed:sealed,rank:r,next:n}}
function ins(lv){var g=RANKS[lv]?RANKS[lv][3]:9;return '<span class="ins'+(lv>=5?' top':lv===4?' lead':'')+'">'+g+'급</span>'}
function checkPromo(){var m=me(),prev=+(store('clisa_game_rank')||0);if(m.rank[2]>prev){store('clisa_game_rank',String(m.rank[2]));if(m.done>0)promo(m)}else if(m.rank[2]<prev)store('clisa_game_rank',String(m.rank[2]))}
function promo(m){var ov=document.createElement('div');ov.className='ov';var d=new Date(Date.now()+9*3600e3);
 ov.innerHTML='<div class="order"><div class="k">클리사 정보국 · 인사 발령</div><h3>승진</h3><div class="who">'+esc(NICK||'이름 없는 분석관')+'</div><div>'+ins(m.rank[2])+'</div><div class="new">'+m.rank[3]+'급 '+m.rank[1]+'</div><div class="who" style="font-weight:500">'+d.getUTCFullYear()+'년 '+(d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일부로 임명함</div><div class="seal">클리사<br>정보국</div><button class="go red" type="button">명령 수령</button></div>';
 document.body.appendChild(ov);sfx('promo');ov.querySelector('button').onclick=function(){ov.remove();render()}}

/* ── 공통 ── */
function bar(back){var m=me();return '<div class="bar">'+(back?'<button class="b" type="button" data-go="'+back+'">◀ '+(back==='#/'?'처음':'사건 목록')+'</button>':'<a class="b" href="/" style="text-decoration:none;color:inherit;display:flex;align-items:center">클리사</a>')+
 '<button class="b" type="button" data-snd data-silent="1">'+(SND.on?'소리 켬':'소리 끔')+'</button>'+
 '<button class="id" type="button" data-go="#/id">'+ins(m.rank[2])+'<span class="rk">'+m.rank[1]+'</span><span class="pt">'+m.total+'</span></button></div>'}
function wire(){app.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){location.hash=b.dataset.go}});
 var s=app.querySelector('[data-snd]');if(s)s.onclick=function(){SND.on=!SND.on;store('clisa_game_sound',SND.on?'on':'off');s.textContent=SND.on?'소리 켬':'소리 끔';if(SND.on)sfx('click');bgm()}}
function toast(t){var e=document.getElementById('toast');e.textContent=t;e.classList.add('show');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('show')},2200)}
function show(html,cls){app.innerHTML='<div class="scr '+(cls||'')+'">'+html+'</div>';wire();window.scrollTo(0,0)}
function caseById(id){for(var i=0;i<D.cases.length;i++)if(D.cases[i].id===id)return D.cases[i]}
function readSet(id){try{return JSON.parse(store('clisa_game_read_'+id)||'[]')}catch(e){return[]}}
function markRead(id,k){var r=readSet(id);if(r.indexOf(k)<0){r.push(k);store('clisa_game_read_'+id,JSON.stringify(r))}}
function newCount(c){return c.clues.filter(function(x){return x.d>LASTSEEN}).length}


/* ── 이슈트리(나비효과 지도) 연결: /data/links.json의 판단을 그대로 씀 ── */
var CONF={3:'확신도 높음',2:'확신도 중간',1:'확신도 낮음'};
function fpName(id){if(!LK)return id;for(var i=0;i<LK.fps.length;i++)if(LK.fps[i].id===id)return LK.fps[i].n;return id}
function mapCells(c){if(!LK||!c.tree)return[];var P=LK.L.paths,G=LK.groups;return LK.cells.filter(function(x){return c.tree.fp.indexOf(x.f)>=0&&x.v===1}).map(function(x){return{f:x.f,path:P[x.p],g:G[x.g],gl:LK.L.gl[G[x.g]]||G[x.g],conf:x.c,m:x.m,b:x.b,s:x.s||[]}})}
function crumb(c,active){var t=c.tree;if(!t)return '';var cells=mapCells(c).filter(function(x){return x.g==='KOR'}),paths=[];cells.forEach(function(x){if(paths.indexOf(x.path)<0)paths.push(x.path)});
 var fpn=t.fp.map(fpName).join(' · ');
 return '<div class="crumb"><span>사람들의 삶</span><i>›</i><span>한국 국민</span><i>›</i><span>'+(paths.length?paths.slice(0,3).join(' · '):'영향 경로')+'</span><i>›</i><span>분쟁 지점: '+esc(fpn)+'</span><i>›</i><span>사안: '+esc(t.caseName)+'</span><i>›</i><span class="on">'+esc(c.no)+'</span></div>'}

/* ── 신분증 ── */
function idcard(){var m=me(),need=m.next?m.next[0]-m.total:0,w=m.next?Math.max(2,Math.min(100,(m.total-m.rank[0])/(m.next[0]-m.rank[0])*100)):100;
 return '<div class="idcard"><div class="hd"><span>CLISA INTELLIGENCE · 신분증</span><span>NO. '+UID.slice(0,6).toUpperCase()+'</span></div>'+
 '<div class="bd"><div class="photo"><span class="bigins">'+ins(m.rank[2])+'</span><span style="font:500 10px var(--mono);color:var(--muted);letter-spacing:.1em">CLISA</span></div><div>'+
 '<div class="f">성명</div><div class="v sm">'+esc(NICK||'이름 없는 분석관')+' <button class="nick" type="button" data-nick>바꾸기</button></div>'+
 '<div class="f">직급</div><div class="v">'+m.rank[1]+' <span style="font:500 14px var(--mono);color:var(--gold)">'+m.rank[3]+'급</span></div></div></div>'+
 '<div class="stats"><div><b>'+m.total+'</b><span>누적 점수</span></div><div><b>'+m.sealed+'/'+D.cases.length+'</b><span>예측한 사건</span></div><div><b>'+m.win+'승 '+m.lose+'패</b><span>클리사와의 대결</span></div></div>'+
 '<div class="promo"><div class="row"><span>'+(m.next?'다음 직급 <b style="font:400 18px var(--head);color:var(--ink)">'+m.next[1]+'</b>까지':'최고 직급에 올랐습니다')+'</span>'+(m.next?'<b>'+need+'점</b>':'')+'</div>'+
 '<div class="track"><i data-w="'+w+'"></i></div><div class="ladder">'+RANKS.map(function(r){return '<span class="'+(r[2]===m.rank[2]?'now':r[2]<m.rank[2]?'on':'')+'">'+r[3]+'급 '+r[1]+(r[0]?' · '+r[0]+'점':'')+'</span>'}).join('')+'</div></div></div>'}
function fillTrack(){var i=app.querySelector('.track i');if(i)setTimeout(function(){i.style.width=i.dataset.w+'%'},120)}
function nickUi(){var n=app.querySelector('[data-nick]');if(!n)return;n.onclick=function(){var box=document.createElement('div');box.className='ov';
 box.innerHTML='<div class="order nickbox" style="text-align:left"><div class="k">게임용 성명 등록</div><p style="font:500 14.5px/1.7 var(--sans)">인사 발령판(순위표)에 표시할 게임용 성명을 2~12자로 입력해 주십시오. 실명은 입력하지 마십시오. 입력한 성명은 다른 참여자에게 공개됩니다.</p><input maxlength="12" autocomplete="off" placeholder="예: 한빛나" value="'+esc(NICK)+'"><div class="msg"></div><div class="nav2"><button class="ghost" type="button" data-x>닫기</button><button class="go" type="button" data-s>등록</button></div></div>';
 document.body.appendChild(box);var inp=box.querySelector('input');inp.focus();box.querySelector('[data-x]').onclick=function(){box.remove()};
 box.querySelector('[data-s]').onclick=function(){var v=inp.value.trim(),msg=box.querySelector('.msg');if(v.length<2){msg.textContent='성명은 2자 이상으로 입력해 주십시오.';return}
  var has=Object.keys(ST).some(function(k){return ST[k].mine});var p=has?api('/nick',{uid:UID,nick:v}):Promise.resolve({ok:true,nick:v});
  p.then(function(j){if(!j.ok){msg.textContent=j.error==='nick'?'성명은 2~12자로, 비속어·연락처 없이 입력해 주십시오.':(j.msg||'등록하지 못했습니다.');return}NICK=j.nick;store('clisa_game_nick',NICK);box.remove();sfx('stamp');toast('성명을 등록했습니다');render()})}}}

/* ── 화면: 표제 ── */
function vTitle(){var m=me();
 show('<div class="title"><div class="kick"><span>Clisa Intelligence Bureau</span><span>Live · 2026</span></div>'+
 '<div class="logo"><h1>현실 게임</h1><span class="live">LIVE</span></div>'+
 '<div class="season"><span>SEASON · DECEMBER 2026</span><span>사건 파일 '+D.cases.length+'건</span></div>'+
 '<p class="hook" id="hook"></p></div>'+idcard()+
 '<button class="go red" type="button" data-go="#/cases">'+(m.sealed?'사건 목록으로':'임무 받기')+'</button>'+
 '<button class="ghost" type="button" data-go="#/rank">인사 발령판 보기</button>'+foot());
 typeIn(document.getElementById('hook'),'클리사 정보국은 세계 여러 나라의 정부와 기관이 정보 분석과 전망을 의뢰하는 다국적 비밀 정보기관입니다. 당신은 이곳의 분석관으로서 12월 31일까지 실제로 결과가 나오는 국제 정세 사건을 맡습니다. 단서를 읽고 가능성을 정해 예측을 확정하면, 결과가 나오는 날 점수가 매겨집니다. 점수를 쌓아 수습 분석관에서 정보국장까지 올라가 보십시오.',55);
 fillTrack();nickUi()}

/* ── 화면: 사건 목록 ── */
function vCases(){var h=bar('#/')+'<div class="sec-h">사건 파일</div><div class="sec-s">12월 시즌 · 결과가 나오는 순서대로</div>';
 D.cases.forEach(function(c){var it=ST[c.id]||{},st='',cls='',nc=newCount(c);
  if(it.outcome===0||it.outcome===1){if(it.mine){var w=it.mine.pts>it.result.cl_pts;st=w?'승리':'패배';cls=w?'green':''}else{st='종결';cls='ink'}}
  else if(it.mine){st='확정';cls='blue'}else if(it.state&&it.state!=='open'){st='마감';cls='ink'}
  h+='<button class="folder" type="button" data-go="#/c/'+c.id+'"><span class="tab">'+c.no+'</span><div class="in">'+(st?'<span class="st '+cls+'">'+st+'</span>':'')+
  '<div class="q" style="padding-right:'+(st?'64px':'0')+'">'+esc(c.q)+'</div><div class="meta"><span class="dd">결과까지 D-'+dday(c.due)+'</span><span>참여 '+((it.n||0).toLocaleString())+'명</span>'+(nc&&!it.mine?'<span class="newc">새 단서 '+nc+'</span>':'')+(it.mine?'<span>내 예측 '+it.mine.p+'%</span>':'')+'</div></div></button>'});
 show(h+foot())}

/* ── 화면: 사건 브리핑 ── */
function steps(c,cur){var n=['상황','영향','지시','자료','예측','결과'];return '<div class="prog">'+n.map(function(x,i){return '<i class="'+(i<cur?'on':i===cur?'now':'')+'"></i>'}).join('')+'</div>'}
function fpObj(id){if(!LK)return null;for(var i=0;i<LK.fps.length;i++)if(LK.fps[i].id===id)return LK.fps[i];return null}
function kmd(iso){var a=(iso||'').split('-');return a.length===3?(+a[1])+'월 '+(+a[2])+'일':''}
function closedGuard(c){var it=ST[c.id]||{};if(it.mine||(it.state&&it.state!=='open')){location.replace('#/c/'+c.id+'/r');return true}return false}
/* 1. 긴급 상황 */
function vBrief(c){if(closedGuard(c))return;var fp=fpObj(c.tree.fp[0]),sev=fp?fp.sev:4,recent=c.clues.slice().sort(function(a,b){return a.d<b.d?1:-1}).slice(0,3);
 show(bar('#/cases')+steps(c,0)+'<div class="alert"><span>긴급 상황 보고</span><small>'+esc(c.no)+'</small></div>'+
 '<div class="fpname">'+esc(fp?fp.n:c.tree.caseName)+'</div><div class="sev">위험도 '+[1,2,3,4,5].map(function(i){return '<i class="'+(i<=sev?'on':'')+'"></i>'}).join('')+' '+sev+'/5</div>'+
 '<div class="nowbox"><div class="h">현재 상황 · 11월 30일 기준</div><p>'+esc(c.now)+'</p></div>'+'<div class="asof" style="margin-top:14px;color:var(--ink-2)">그동안의 경과</div><div class="sitrep" id="sit"></div><div class="asof">경과 기준일 '+esc(kmd(LK?LK.asof:''))+' · 클리사 지오폴리틱스 분쟁 지점 보고</div>'+
 '<div class="flash" id="fl"><div style="font:500 11.5px var(--mono);letter-spacing:.14em;color:var(--red)">최근 들어온 소식</div>'+recent.map(function(x){return '<div class="fl"><b>'+esc(x.ds)+'</b><span>'+esc(x.t)+'</span></div>'}).join('')+'</div>'+
 '<div class="stakes"><div class="h">왜 중요한가</div>'+c.meaning.stake.map(function(t){return '<p>'+esc(t)+'</p>'}).join('')+'</div>'+
 '<button class="go red" type="button" data-go="#/c/'+c.id+'/i">각국 국민에게 주는 영향 보기</button><div class="skip">화면을 누르면 글이 한 번에 모두 나옵니다</div>');
 sfx('alarm');var reveal=function(){var fl=app.querySelectorAll('.flash .fl'),sp=app.querySelectorAll('.stakes p'),k=0;fl.forEach(function(e,i){setTimeout(function(){e.classList.add('show');sfx('wire')},reduce?0:i*500)});sp.forEach(function(e,i){setTimeout(function(){e.classList.add('show')},reduce?0:fl.length*500+i*600)})};
 var st=fp?fp.st:'';if(st)typeIn(document.getElementById('sit'),st,90,reveal);else reveal()}
/* 2. 각국 국민에게 미치는 영향 */
function pcls(p){return /군사/.test(p)?'mil':/핵/.test(p)?'nuc':/에너지/.test(p)?'en':''}
function vImpact(c){if(closedGuard(c))return;var mc=mapCells(c),gs=[];mc.forEach(function(y){if(gs.indexOf(y.g)<0)gs.push(y.g)});
 var order=function(g){return g==='KOR'?0:g==='USA'?1:2};
 var pick=mc.slice().sort(function(a,b){return order(a.g)-order(b.g)||b.conf-a.conf}),shown=[],cnt={};pick.forEach(function(y){var o=order(y.g);cnt[y.g]=(cnt[y.g]||0);if((o<2)||(cnt[y.g]<1&&shown.filter(function(z){return order(z.g)===2}).length<4)){shown.push(y);cnt[y.g]++}});
 var allG=LK?LK.groups.length:11;
 show(bar('#/c/'+c.id)+steps(c,1)+'<div class="alert"><span>파급 보고</span><small>'+esc(c.no)+'</small></div>'+
 '<div class="fpname" style="font-size:24px">이 사태가 각국 국민의 생활에 주는 영향</div>'+
 '<div class="tally">이 사태는 클리사 지오폴리틱스가 살피는 '+allG+'개 국민 집단 가운데 <b>'+gs.length+'</b>개 집단의 생활과 이어져 있습니다.</div>'+
 '<div id="imps">'+shown.map(function(y){return '<div class="imp"><div class="ih"><span class="who">'+esc(y.gl)+'</span><span class="pth '+pcls(y.path)+'">'+esc(y.path)+'</span></div><div class="im">'+esc(y.m)+'</div><div class="cf">'+(CONF[y.conf]||'')+' · 나비효과 지도 판단</div></div>'}).join('')+'</div>'+
 '<button class="go red" type="button" data-go="#/c/'+c.id+'/o">상부 지시 수령</button>');
 var L=app.querySelectorAll('.imp');L.forEach(function(e,i){setTimeout(function(){e.classList.add('show');sfx(i%2?'tick':'wire')},reduce?0:300+i*650)})}
/* 3. 상부 지시서 */
function vOrder(c){if(closedGuard(c))return;var m=me(),d=new Date(Date.now()+9*3600e3),no='CI-'+d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+String(d.getUTCDate()).padStart(2,'0')+'-'+c.no.replace(/\D/g,'');
 show(bar('#/c/'+c.id+'/i')+steps(c,2)+'<div class="orderdoc"><div class="top"><span>클리사 정보국 · 지시서</span><span>'+no+'</span></div><span class="urgent">긴급</span>'+
 '<h3>판단 보고 지시</h3><table><tr><td>발신</td><td>정보국장</td></tr><tr><td>수신</td><td>'+esc(m.rank[3]+'급 '+m.rank[1]+' '+(NICK||''))+'</td></tr><tr><td>사건</td><td>'+esc(c.no)+' · 사안: '+esc(c.tree.caseName)+'</td></tr><tr><td>보고 시한</td><td>'+esc(c.dueTxt)+' (D-'+dday(c.due)+')</td></tr></table>'+
 '<div class="ord" id="ord"></div><div class="ctx"><b>의뢰 기관</b> '+esc(c.req.by)+'<br>'+esc(c.req.t)+'</div><div class="sign">정보국장</div></div>'+
 '<div class="case-q" style="font-size:22px;margin-top:18px">'+esc(c.q)+'</div>'+
 '<button class="go red" type="button" data-go="#/c/'+c.id+'/d">임무 수락 · 자료실로</button>');
 sfx('page');setTimeout(function(){sfx('stamp')},reduce?0:450);typeIn(document.getElementById('ord'),c.order,40)}

/* ── 화면: 자료 보드(카드) ── */
var KINDS=[['공식 발표',['정부 발표','군 지휘부 명령','군 주장']],['언론 보도',['언론 보도','사진']],['발언',['발언']],['지난 기록',['기록']]];
function cardsOf(c){var mc=mapCells(c),kc=mc.filter(function(x){return x.g==='KOR'}).length;var cs=[];if(mc.length)cs.push({k:'map',t:'생활로 이어지는 길',ck:'ISSUE TREE · 나비효과 지도',cls:'k-map',sub:'한국 국민에게 이어진 경로 '+kc+'개 · 전체 '+mc.length+'개'});
 KINDS.forEach(function(g,i){var L=c.clues.filter(function(x){return g[1].indexOf(x.kind)>=0});if(L.length)cs.push({k:'g'+i,t:g[0],ck:'단서 '+L.length+'건',cls:'k-clue',list:L})});
 cs.push({k:'crit',t:'‘예’로 보는 기준',ck:'RULE',cls:'k-crit'});return cs}
function vDocs(c,openK){var it=ST[c.id]||{};if(it.mine||(it.state&&it.state!=='open')){location.replace('#/c/'+c.id+'/r');return}
 var cs=cardsOf(c),rd=readSet(c.id),readable=cs.length;
 var h=bar('#/c/'+c.id+'/o')+steps(c,3)+'<div class="fileno"><span>'+c.no+' · 자료실</span><span class="dd">D-'+dday(c.due)+'</span></div><div class="case-q" style="font-size:24px;margin-bottom:4px">'+esc(c.q)+'</div>'+crumb(c)+
 '<div class="readc"><span>자료 '+readable+'건 중 '+cs.filter(function(x){return rd.indexOf(x.k)>=0}).length+'건 열람</span><span>카드를 누르면 펼쳐집니다</span></div><div class="board">';
 cs.forEach(function(x){var nc=x.list?x.list.filter(function(y){return y.d>LASTSEEN}).length:0,ys=x.list?x.list.filter(function(y){return y.dir==='y'}).length:0,ns=x.list?x.list.filter(function(y){return y.dir==='n'}).length:0;
  h+='<button class="card '+x.cls+(rd.indexOf(x.k)>=0?' read':'')+(x.k==='crit'||x.k==='map'?' wide':'')+'" type="button" data-open="'+x.k+'">'+(nc?'<span class="newc">새 단서 '+nc+'</span>':'')+'<div><div class="ck">'+x.ck+'</div><div class="ct">'+x.t+'</div></div>'+
  (x.sub?'<div class="cm">'+esc(x.sub)+'</div>':'')+(x.list?'<div class="cm">'+(ys?'<span class="y">▲ 예 쪽 '+ys+'</span>':'')+(ns?'<span class="n">▼ 아니오 쪽 '+ns+'</span>':'')+'</div>':'')+'</button>'});
 h+='<div class="card lock wide"><div><div class="ck">CLASSIFIED</div><div class="ct">🔒 클리사 지오폴리틱스의 판단과 근거</div></div><div class="cm">예측을 확정하면 공개됩니다</div></div></div>'+
 '<button class="go red" type="button" data-go="#/c/'+c.id+'/p">예측하러 가기</button>'+
 '<div class="foot">원문: '+c.src.map(function(s){return '<a href="'+s[1]+'" target="_blank" rel="noopener">'+esc(s[0])+'</a>'}).join(' · ')+'</div>';
 show(h);
 app.querySelectorAll('[data-open]').forEach(function(b){b.onclick=function(){openCard(c,b.dataset.open)}});
 var lk=app.querySelector('.card.lock');if(lk)lk.onclick=function(){sfx('lock');toast('예측을 확정해야 열립니다')};
 if(openK)openCard(c,openK,true)}
function openCard(c,k,quiet){var x=cardsOf(c).filter(function(y){return y.k===k})[0];if(!x)return;var ov=document.createElement('div');ov.className='ov sheet';document.body.appendChild(ov);var box=ov;
 var body='';
 if(k==='mean')body=c.meaning.stake.map(function(s){return '<p>'+esc(s)+'</p>'}).join('')+'<div style="font:500 12px var(--mono);color:var(--muted)">클리사 지오폴리틱스 해설</div>';
 else if(k==='map'){var mc=mapCells(c),gs=[];mc.forEach(function(y){if(gs.indexOf(y.g)<0)gs.push(y.g)});gs.sort(function(a,b){return(a==='KOR'?-2:a==='USA'?-1:0)-(b==='KOR'?-2:b==='USA'?-1:0)});
  body='<p style="font-size:14.5px;color:var(--ink-2)">이 사건의 무대('+esc(c.tree.fp.map(fpName).join(' · '))+')에서 벌어지는 일이 어떤 경로로 어느 나라 사람들의 생활에 영향을 주는지, 클리사 지오폴리틱스 나비효과 지도의 판단을 그대로 옮겼습니다.</p><div class="chips">'+gs.map(function(g,i){return '<button type="button" data-g="'+g+'" class="'+(i?'':'on')+'">'+esc(LK.L.gs[g]||g)+'</button>'}).join('')+'</div><div id="cells"></div>'+
  '<div style="font:500 12px var(--mono);color:var(--muted);margin-top:12px">나비효과 지도 기준일 '+esc(LK.asof)+' · <a href="/links/">전체 지도 보기</a>'+(c.tree.fc?' · <a href="/forecast/'+c.tree.fc+'/">이 전망의 기록 보기</a>':'')+' · <a href="/case/'+c.tree.case+'/">사안 분석 전체 보기</a></div>';}
 else if(k==='crit')body='<p>'+esc(c.crit)+'</p><p style="font-size:14px;color:var(--ink-2)">결과는 이 기준에 맞는 공식 발표로만 확정합니다.</p>';
 else body=x.list.map(function(y,i){return '<div class="cable"><div class="h"><span>'+(y.d>LASTSEEN?'<span class="newtag">새 단서</span> ':'')+'전문 '+(i+1)+'/'+x.list.length+'</span><span>'+esc(y.ds)+'</span></div><div class="m"><b>출처 종류</b><span>'+esc(y.kind)+'</span></div><div class="t" data-t="'+i+'"></div><span class="dirst '+y.dir+'">'+(y.dir==='y'?'▲ 예 쪽':y.dir==='n'?'▼ 아니오 쪽':'배경')+'</span></div>'}).join('');
 box.innerHTML='<div class="open"><div class="oh"><span>'+x.t+'</span><button type="button" data-close>닫기 ✕</button></div><div class="ob">'+body+'<button class="go" type="button" data-close2>자료실로 돌아가기</button></div></div>';
 var close=function(){if(TYPING)TYPING.finish();ov.remove()};box.querySelector('[data-close]').onclick=close;box.querySelector('[data-close2]').onclick=close;ov.addEventListener('click',function(e){if(e.target===ov)close();else if(TYPING&&!e.target.closest('button'))TYPING.finish()});
 if(k==='map'){var drawG=function(g){var L=mapCells(c).filter(function(y){return y.g===g});box.querySelector('#cells').innerHTML=L.map(function(y){var f=(c.tree.pathsFocus||[]).indexOf(y.path)>=0;return '<div class="cell'+(f?' focus':'')+'"><div class="ph"><span class="pb">'+esc(y.path)+'</span><span class="cf">'+(CONF[y.conf]||'')+'</span></div><div class="mm">'+esc(y.m)+'</div>'+(y.b?'<details><summary>근거와 출처</summary><div class="bb">'+esc(y.b)+(y.s.length?'<br>'+y.s.map(function(u){return '<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(u.replace(/^https?:\/\//,'').slice(0,48))+'…</a>'}).join('<br>'):'')+'</div></details>':'')+'</div>'}).join('');sfx('wire')};
  box.querySelectorAll('[data-g]').forEach(function(b){b.onclick=function(){box.querySelectorAll('[data-g]').forEach(function(z){z.classList.toggle('on',z===b)});drawG(b.dataset.g)}});
  var g0=box.querySelector('[data-g]');if(g0)drawG(g0.dataset.g)}
 markRead(c.id,k);var card=app.querySelector('[data-open="'+k+'"]');if(card)card.classList.add('read');
 var rc=app.querySelector('.readc span');if(rc){var rd=readSet(c.id),cs=cardsOf(c);rc.textContent='자료 '+cs.length+'건 중 '+cs.filter(function(z){return rd.indexOf(z.k)>=0}).length+'건 열람'}
 if(x.list){sfx('wire');var i=0;(function next(){if(i>=x.list.length)return;var el=box.querySelector('[data-t="'+i+'"]'),st=el.parentNode.querySelector('.dirst'),txt=x.list[i].t;i++;
  if(quiet||reduce){el.textContent=txt;st.classList.add('show');next();return}
  typeIn(el,txt,70,function(){st.classList.add('show');sfx('stamp');setTimeout(next,250)})})()}
 else sfx('page')}

/* ── 화면: 예측 ── */
function lab(v){return v<=10?'거의 없다':v<=30?'낮다':v<45?'조금 낮다':v<=55?'반반':v<70?'조금 높다':v<90?'높다':'거의 확실'}
function vPick(c){var it=ST[c.id]||{};if(it.mine||(it.state&&it.state!=='open')){location.replace('#/c/'+c.id+'/r');return}
 show(bar('#/c/'+c.id+'/d')+steps(c,4)+'<div class="fileno"><span>'+c.no+' · 예측</span><span class="dd">D-'+dday(c.due)+'</span></div><div class="case-q" style="font-size:24px">'+esc(c.q)+'</div>'+
 '<div class="dial"><div style="font:700 15px var(--sans)">당신이 보는 ‘예’의 가능성은?</div><div class="big"><span class="v" id="v">50%</span><span class="lab2" id="lab">반반</span></div>'+
 '<input type="range" min="1" max="99" step="1" value="50" id="rg" aria-label="‘예’의 가능성"><div class="ends"><span>절대 아니다</span><span>반반</span><span>틀림없다</span></div>'+
 '<div class="stake"><div class="a">‘예’로 끝나면<b id="sa">0점</b></div><div class="b">‘아니오’로 끝나면<b id="sb">0점</b></div></div></div>'+
 '<div class="warn">확정한 예측은 결과가 나올 때까지 바꿀 수 없습니다.</div>'+
 '<button class="go red" type="button" id="seal">예측 확정하기</button><div class="msg" id="msg"></div>'+
 '<div class="cnt">'+(it.n?'현재 <b>'+it.n.toLocaleString()+'명</b>이 이 사건의 예측을 확정했습니다. ':'아직 예측을 확정한 분석관이 없습니다. 첫 번째로 확정해 보십시오. ')+'다른 분석관의 예측은 확정한 뒤에 공개됩니다.</div>');
 var r=document.getElementById('rg'),last=50;function upd(){var p=+r.value,a=pts(p,1),b=pts(p,0);document.getElementById('v').textContent=p+'%';document.getElementById('lab').textContent=lab(p);
  document.getElementById('v').style.color=p>55?'var(--yes)':p<45?'var(--no)':'var(--ink)';document.getElementById('sa').textContent=(a>0?'+':'')+a+'점';document.getElementById('sb').textContent=(b>0?'+':'')+b+'점';
  if(Math.abs(p-last)>=3){sfx('tick');last=p}}
 r.oninput=upd;upd();
 document.getElementById('seal').onclick=function(){var b=this,msg=document.getElementById('msg'),p=+r.value;b.disabled=true;b.textContent='확정하는 중…';msg.textContent='';
  api('/seal',{qid:c.id,uid:UID,p:p,nick:NICK,t:Date.now()-T0}).then(function(j){
   if(!j.ok){b.disabled=false;b.textContent='예측 확정하기';msg.textContent=j.msg||(j.error==='too_fast'?'자료를 조금 더 읽은 뒤 다시 눌러 주십시오.':'확정하지 못했습니다. 다시 시도해 주십시오.');return}
   ST[c.id]=j.item;store('clisa_game_justsealed',c.id);location.hash='#/c/'+c.id+'/r'})}}

/* ── 화면: 확정·결과 ── */
function distHtml(it,p){var d=it.dist;if(!d)return '';
 if(d.n<10)return '<div class="dist"><div class="t">참여한 분석관 '+d.n+'명</div><div class="few">참여자가 10명을 넘으면 다른 분석관들의 예측 분포를 보여 드립니다.</div></div>';
 var mx=Math.max.apply(null,d.bins.concat(1)),myb=p==null?-1:Math.min(9,Math.floor((p-1)/9.9)),near=p!=null&&Math.abs(p-it.cl)<24,pos=function(v){return((v-1)/98*100).toFixed(1)+'%'},lp=function(v){return Math.max(9,Math.min(91,(v-1)/98*100)).toFixed(1)+'%'};
 var side=p==null?null:p>50?d.yes:p<50?d.no:null,minor=side!=null&&side<.3;
 return '<div class="dist"><div class="t">분석관 '+d.n.toLocaleString()+'명의 예측 분포</div><div class="hist">'+d.bins.map(function(v,i){return '<i class="'+(i===myb?'me':'')+'" style="height:'+Math.max(3,v/mx*100)+'%"></i>'}).join('')+
 '<span class="ln c" style="left:'+pos(it.cl)+'"></span>'+(p!=null?'<span class="ln m" style="left:'+pos(p)+'"></span>':'')+'<span class="mk c" style="left:'+lp(it.cl)+'">클리사 '+it.cl+'%</span>'+(p!=null?'<span class="mk m" style="left:'+lp(p)+';'+(near?'bottom:-36px':'')+'">나 '+p+'%</span>':'')+'</div>'+
 '<div class="s" style="'+(near?'margin-top:30px':'')+'">분석관의 <b>'+pct(d.yes)+'%</b>가 ‘예’ 쪽(51% 이상)을 골랐고, 중간값은 <b>'+d.median+'%</b>입니다.'+(p!=null?' 당신은 분석관의 '+pct(d.below)+'%보다 더 ‘예’ 쪽입니다.':'')+(minor?'<span class="minor">소수파</span>맞히면 분석관 대부분을 이깁니다.':'')+'</div></div>'}
function countUp(el,to,ms){if(reduce||!el){if(el)el.textContent=to;return}var t0=performance.now(),from=0;(function f(t){var k=Math.min(1,(t-t0)/ms);el.textContent=Math.round(from+(to-from)*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})(t0)}
function vResult(c){var it=ST[c.id];if(!it){location.replace('#/c/'+c.id);return}
 var p=it.mine?it.mine.p:null,just=store('clisa_game_justsealed')===c.id,h=bar('#/cases')+steps(c,5)+'<div class="fileno"><span>'+c.no+'</span><span class="dd">'+(it.outcome==null?'결과까지 D-'+dday(c.due):'종결')+'</span></div><div class="case-q" style="font-size:24px">'+esc(c.q)+'</div>';
 if(p!=null){h+=(just?'<span class="bigstamp">예측 확정</span>':'')+'<div class="vs"><div class="p"><b data-cu="'+p+'">'+(just?0:p)+'</b><span>나 (%)</span></div><div class="x">VS</div><div class="p cl"><b data-cu="'+it.cl+'">'+(just?0:it.cl)+'</b><span>클리사 지오폴리틱스 (%)</span></div></div>';
  if(it.outcome==null){var diff=p-it.cl;h+='<div class="duel">'+(Math.abs(diff)<3?'클리사와 거의 같은 예측입니다. 승부는 무승부에 가깝습니다.':diff>0?'당신이 클리사보다 '+diff+'%p 더 ‘예’ 쪽입니다. 결과가 ‘예’면 당신이 이깁니다.':'당신이 클리사보다 '+(-diff)+'%p 더 ‘아니오’ 쪽입니다. 결과가 ‘아니오’면 당신이 이깁니다.')+'</div>'}}
 else h+='<div class="paper"><div class="lab">예측 접수 마감</div><div style="font:600 16px var(--sans)">클리사 지오폴리틱스의 예측은 <b>'+it.cl+'%</b>였습니다.</div></div>';
 if(it.outcome===0||it.outcome===1){var o=it.outcome,cl=it.result.cl_pts;
  if(p!=null){var mp=it.mine.pts,w=mp>cl;h+='<div class="result '+(w?'win':'lose')+'"><div class="h">결과: '+(o?'예':'아니오')+' · '+(mp===cl?'무승부':w?'클리사를 이겼습니다':'클리사가 이겼습니다')+'</div><div class="pt">'+(mp>0?'+':'')+mp+'</div><div class="s">점 · 클리사 '+(cl>0?'+':'')+cl+'점'+(it.result.beat_cl!=null?' · 분석관의 '+pct(it.result.beat_cl)+'%가 클리사를 이김 · 당신은 상위 '+Math.max(1,pct(it.result.better))+'%':'')+'</div></div>'}
  else h+='<div class="paper"><div class="lab">결과</div><div style="font:400 26px var(--head)">'+(o?'예':'아니오')+'</div><div class="crit">'+esc(it.resolved_at||'')+' 확정</div></div>'}
 h+=distHtml(it,p)+'<div class="paper"><div class="lab">클리사 지오폴리틱스의 근거</div><div class="why" style="margin:0">'+esc(c.why)+'</div></div>';
 if(p!=null)h+='<button class="go" type="button" id="share">'+(it.outcome==null?'친구에게 이 사건 보내기':'결과 카드 보내기')+'</button>';
 h+='<div class="nav2"><button class="ghost" type="button" data-go="#/cases">사건 목록</button><button class="go red" type="button" data-go="'+nextCase(c.id)+'">'+(nextCase(c.id)==='#/id'?'내 신분증 보기':'다음 사건 파일')+'</button></div>';
 show(h,just?'shake':'');
 if(just){store('clisa_game_justsealed','');sfx('stamp');setTimeout(function(){app.querySelectorAll('[data-cu]').forEach(function(e){countUp(e,+e.dataset.cu,900)});sfx('wire')},450);toast('예측을 확정했습니다');
  if(!NICK&&!store('clisa_game_nickask')){store('clisa_game_nickask','1');var here=location.hash;setTimeout(function(){if(location.hash!==here)return;location.hash='#/id';toast('인사 발령판에 올릴 게임용 성명을 등록해 보십시오')},2600)}}
 if(it.outcome!=null&&p!=null&&!store('clisa_game_seenres_'+c.id)){store('clisa_game_seenres_'+c.id,'1');sfx(it.mine.pts>it.result.cl_pts?'win':'lose');checkPromo()}
 var sb=document.getElementById('share');if(sb)sb.onclick=function(){share(c,it)}}
function nextCase(id){for(var i=0;i<D.cases.length;i++){var c=D.cases[i],it=ST[c.id]||{};if(c.id!==id&&!it.mine&&(!it.state||it.state==='open'))return '#/c/'+c.id}return '#/id'}

/* ── 공유 카드(그림) ── */
function cardImage(c,it){var W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
 x.fillStyle='#0B1220';x.fillRect(0,0,W,H);x.fillStyle='#E8EEF7';x.fillRect(60,60,W-120,8);x.fillRect(60,76,W-120,3);
 x.font='500 30px "IBM Plex Mono", monospace';x.fillText('CLISA INTELLIGENCE · LIVE',60,130);x.textAlign='right';x.fillText(c.no,W-60,130);x.textAlign='left';
 x.font='400 150px "Black Han Sans", sans-serif';x.fillText('현실 게임',60,300);
 x.save();x.translate(820,250);x.rotate(-0.12);x.strokeStyle='#FF3B47';x.lineWidth=8;x.strokeRect(-10,-60,190,80);x.fillStyle='#FF3B47';x.font='400 64px "Bebas Neue", sans-serif';x.fillText('LIVE',14,8);x.restore();
 x.fillStyle='#E8EEF7';x.font='400 62px "Black Han Sans", sans-serif';var words=c.q.split(' '),line='',y=440;words.forEach(function(w){var t=line?line+' '+w:w;if(x.measureText(t).width>W-120){x.fillText(line,60,y);y+=80;line=w}else line=t});x.fillText(line,60,y);
 y+=120;x.fillStyle='#131D33';x.strokeStyle='#33415C';x.lineWidth=4;x.fillRect(60,y,450,300);x.strokeRect(60,y,450,300);x.fillStyle='#1F4FD8';x.fillRect(570,y,450,300);
 x.fillStyle='#E8EEF7';x.font='400 190px "Bebas Neue", sans-serif';x.textAlign='center';x.fillText(it.mine.p+'%',285,y+210);x.fillStyle='#fff';x.fillText(it.cl+'%',795,y+210);
 x.font='500 30px "IBM Plex Mono", monospace';x.fillStyle='#AEBBD1';x.fillText('나',285,y+270);x.fillStyle='#C9D3E6';x.fillText('클리사',795,y+270);x.textAlign='left';
 y+=380;x.fillStyle='#FF3B47';x.font='400 70px "Black Han Sans", sans-serif';
 if(it.outcome==null)x.fillText('결과까지 D-'+dday(c.due),60,y);else{var w=it.mine.pts>it.result.cl_pts;x.fillText((it.outcome?'결과: 예':'결과: 아니오')+' · '+(w?'클리사를 이겼다':'클리사에게 졌다'),60,y)}
 x.fillStyle='#E8EEF7';x.font='600 40px "Pretendard Variable", sans-serif';x.fillText((NICK||'이름 없는 분석관')+' · '+me().rank[1],60,y+80);
 x.font='500 34px "IBM Plex Mono", monospace';x.fillText('clisa.ai/game',60,H-80);return cv}
function share(c,it){var url='https://clisa.ai/game/',text=it.outcome==null?c.q+' 나는 ‘예’일 가능성을 '+it.mine.p+'%로 봤다. 당신의 판단은? — 현실 게임 · 클리사 지오폴리틱스':c.q+' 나 '+it.mine.p+'% · 클리사 '+it.cl+'% · 결과 '+(it.outcome?'예':'아니오')+' · '+(it.mine.pts>0?'+':'')+it.mine.pts+'점 — 현실 게임';
 var cv=cardImage(c,it);cv.toBlob(function(blob){var file=blob&&window.File?new File([blob],'clisa-game-'+c.id+'.png',{type:'image/png'}):null;
  if(file&&navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],text:text+' '+url}).catch(function(){});return}
  if(navigator.share){navigator.share({title:'현실 게임',text:text,url:url}).catch(function(){});return}
  if(blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='clisa-game-'+c.id+'.png';a.click()}
  if(navigator.clipboard)navigator.clipboard.writeText(text+' '+url).then(function(){toast('결과 카드를 저장하고 문구를 복사했습니다')},function(){toast('결과 카드를 저장했습니다')})},'image/png')}

/* ── 화면: 신분증·인사 발령판 ── */
function vId(){show(bar('#/cases')+'<div class="sec-h">신분증</div><div class="sec-s">CLISA INTELLIGENCE BUREAU</div>'+idcard()+
 '<button class="go red" type="button" data-go="'+nextCase('')+'">'+(nextCase('')==='#/id'?'사건 목록':'남은 사건 파일 열기')+'</button><button class="ghost" type="button" data-go="#/rank">인사 발령판 보기</button>'+foot());
 if(nextCase('')==='#/id')app.querySelector('.go.red').dataset.go='#/cases',wire();fillTrack();nickUi()}
function vRank(){loadBoard().then(function(b){var h=bar('#/')+'<div class="sec-h">인사 발령판</div><div class="sec-s">12월 시즌 · 결과가 확정된 사건의 점수 합계</div><div class="lb">';
 if(!b.ok)h+='<div class="empty">순위를 불러오지 못했습니다.</div>';
 else if(!b.top.length)h+='<div class="empty">첫 결과가 나오는 날(12월 10일 무렵)부터 순위가 매겨집니다. 현재 '+(b.players||0).toLocaleString()+'명의 분석관이 예측을 확정했습니다.</div>';
 else{b.top.forEach(function(r){var lv=0;for(var i=0;i<RANKS.length;i++)if(r.pts>=RANKS[i][0])lv=i;h+='<div class="row'+(r.me?' me':'')+'"><span class="n">'+r.rank+'</span><span>'+ins(lv)+' '+(r.me?'<b style="font:700 15px var(--sans)">나</b> · ':'')+esc(r.nick)+'</span><b>'+r.pts+'</b></div>'});
  if(b.me&&!b.top.some(function(r){return r.me}))h+='<div class="row me"><span class="n">'+b.me.rank+'</span><span>나</span><b>'+b.me.pts+'</b></div>'}
 show(h+'</div><button class="go red" type="button" data-go="#/cases">사건 목록</button>'+foot())})}
function foot(){return '<div class="foot">점수는 얼마나 맞혔는지와 얼마나 확신했는지로 정합니다. 50%를 고르면 결과와 상관없이 0점이고, 확신이 클수록 맞혔을 때 더 많이 얻고 틀렸을 때 더 많이 잃습니다. 예측은 사건마다 한 번만 확정할 수 있습니다. 돈이나 경품은 걸지 않습니다. 결과는 사건마다 미리 밝혀 둔 공식 발표로만 확정합니다.<br>이 화면은 기록을 이어 가기 위해 이 브라우저에 무작위 식별 번호를 저장합니다. 서버에는 그 번호와 게임용 성명, 고른 가능성만 저장하며 실명·이메일은 받지 않습니다.<br><a href="/">클리사 지오폴리틱스</a> · <a href="/play/">역사 게임</a></div>'}

/* ── 길잡이 ── */
function render(){if(TYPING)TYPING.finish();document.querySelectorAll('.ov.sheet').forEach(function(e){e.remove()});var h=location.hash||'#/',m;
 if(h==='#/'||h==='#')return vTitle();if(h==='#/cases')return vCases();if(h==='#/id')return vId();if(h==='#/rank')return vRank();
 if((m=h.match(/^#\/c\/([a-z0-9]+)(?:\/(i|o|d|p|r))?(?:\/(\w+))?$/))){var c=caseById(m[1]);if(!c)return vCases();if(!m[2])return vBrief(c);if(m[2]==='i')return vImpact(c);if(m[2]==='o')return vOrder(c);if(m[2]==='d')return vDocs(c,m[3]);if(m[2]==='p')return vPick(c);return vResult(c)}
 vTitle()}
window.addEventListener('hashchange',function(){sfx('page');render()});
document.addEventListener('pointerdown',function f(){if(SND.on)bgm();document.removeEventListener('pointerdown',f)},{once:true});

app.innerHTML='<div style="padding:60px 0;text-align:center;font:500 13px var(--mono);letter-spacing:.1em">자료를 불러오는 중…</div>';
Promise.all([fetch(DATA,{cache:'no-cache'}).then(function(r){return r.json()}),loadState(),fetch('/data/links.json').then(function(r){return r.ok?r.json():null}).catch(function(){return null})]).then(function(a){D=a[0];LK=a[2];
 if(!a[1].ok)toast('참여 현황을 불러오지 못했습니다');render();checkPromo();
 setTimeout(function(){store('clisa_game_seen',new Date(Date.now()+9*3600e3).toISOString().slice(0,10))},5000)}).catch(function(){app.innerHTML='<div class="paper">자료를 불러오지 못했습니다. 새로 고침해 주십시오.</div>'});
})();
