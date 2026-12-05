/* World of Intelligence(옛 이름 현실 게임) · 클리사 지오폴리틱스 (v1130b) — 화면 하나에 한 가지 일. 서버: api.clisa.ai/game */
(function(){
'use strict';
var LANG='ko',API='https://api.clisa.ai/game', SEASON='2026-12', DATA='/game/data/2026-12.json', REFP='/game/data/2026-12-ref.json', REF=null;
var RANKS=[[0,'수습 분석관',0,7],[150,'분석관',1,6],[400,'선임 분석관',2,5],[750,'수석 분석관',3,4],[1100,'팀장',4,3],[1650,'단장',5,2],[2250,'부국장',6,1]];
/* 사건당 평균 점수 순위 조건(상위 비율, 결과 확정 10건 이상인 분석관끼리). 승진에만 적용 */
var PCT=[null,null,.5,.3,.15,.05,.01];
var DIRR=[null,'정보국장',7,'특'];
var ME=null;
var app=document.getElementById('app');
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var D=null, ST={}, BOARD=null, LK=null, T0=Date.now(), TYPING=null;

function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var UID=store('clisa_game_uid');
if(!/^[a-f0-9]{32}$/.test(UID||'')){UID=Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(16)),function(b){return b.toString(16).padStart(2,'0')}).join('');store('clisa_game_uid',UID)}
var NICK=store('clisa_game_nick')||'';
var LASTSEEN=store('clisa_game_seen')||'2026-11-25';
var pts=function(p,o){return Math.round(18.75*(1-4*Math.pow(p/100-o,2)))};
/* 점수 기간: 하달 24시간 뒤(기간이 48시간 넘을 때)부터 마감까지. 남은 기간 비율 */
function remain(it){var ti=Date.parse(it.issued_at||'')||Date.now(),t1=Date.parse(it.end_at||it.closes_at||'')||Date.now(),t0=t1-ti>2*864e5?ti+864e5:ti,now=Date.now();if(!(t1>t0))return 1;return Math.max(0,Math.min(1,(t1-Math.max(now,t0))/(t1-t0)))}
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
 if(k==='flip'){[0,.09].forEach(function(o,i){var nf=noise(c,.07),ff=c.createBiquadFilter(),gf=c.createGain();ff.type='highpass';ff.frequency.setValueAtTime(i?2600:1400,t+o);nf.connect(ff).connect(gf).connect(out);env(gf,t+o,.002,i?.2:.32,.06);nf.start(t+o);nf.stop(t+o+.08)});osc(c,'sine',160,70,t,.08,.12,out);return}
 if(k==='wire'){[0,.12,.24].forEach(function(o,i){osc(c,'square',i===1?880:780,0,t+o,i===1?.09:.045,.06,out)});return}
 if(k==='alarm'){[0,.22,.44].forEach(function(o){osc(c,'square',880,0,t+o,.1,.07,out);osc(c,'square',660,0,t+o+.11,.1,.07,out)});return}
 if(k==='tick'){osc(c,'triangle',1200,0,t,.02,.05,out);return}
 if(k==='stamp'){/* 쾅 — 묵직한 도장 */osc(c,'sine',150,45,t,.3,.95,out);var n4=noise(c,.12),f4=c.createBiquadFilter(),g4=c.createGain();f4.type='lowpass';f4.frequency.value=1100;n4.connect(f4).connect(g4).connect(out);env(g4,t,.001,.5,.11);n4.start(t);n4.stop(t+.13);return}
 if(k==='lock'){osc(c,'square',330,0,t,.05,.08,out);osc(c,'square',247,0,t+.07,.08,.08,out);return}
 if(k==='win'){[523,659,784,1046].forEach(function(f,i){osc(c,'triangle',f,0,t+i*.09,.28,.14,out)});return}
 if(k==='lose'){[392,330,262].forEach(function(f,i){osc(c,'triangle',f,0,t+i*.14,.35,.13,out)});return}
 if(k==='promo'){osc(c,'sine',70,40,t,.9,.8,out);[392,523,659,784].forEach(function(f,i){osc(c,'triangle',f,0,t+.35+i*.12,.5,.13,out)});[523,659,784].forEach(function(f){osc(c,'triangle',f,0,t+.95,1.6,.1,out)});return}
}
/* 배경음(2026-12-01 고침): 화면과 상관없이 한 목록을 차례로 이어 재생(역사 게임과 같은 방식). 끝나기 3초 전부터 다음 곡을 겹쳐 넣고,
   다음에 다시 들어오면 지난번 다음 곡부터. 곡: 1962 Deep Waters·Uneasy Motif·The Long Wait·Controlled Unease, 새 곡 The Final Count·The Final Tick·The Four-Note Motif(2026-12-01 추가) */
var BGM=true,BV=.22,MUS=['/play/1962/audio/east.mp3','/play/1962/audio/uneasy.mp3','/play/1962/audio/un.mp3','/play/1962/audio/west.mp3','/game/audio/calculated.mp3','/game/audio/finalcount.mp3','/game/audio/finaltick.mp3','/game/audio/fourmotif.mp3'],CUR=null;
/* 2026-12-04: 다른 탭을 보는 동안에는 화면 그리기(requestAnimationFrame)가 멈춰 다음 곡이 소리 0에서 올라오지 못했음 → 탭이 가려져 있으면 바로 목표 소리로 */
function fadeTo(a,v,ms,done){var s=a.volume,t0=performance.now();(function st(){var k=document.hidden?1:Math.min(1,(performance.now()-t0)/ms);a.volume=Math.max(0,Math.min(1,s+(v-s)*k));if(k<1)requestAnimationFrame(st);else if(done)done()})()}
/* 2026-12-04 운영자 결정: 곡이 바뀔 때 겹쳐 키우지 않고, 앞 곡이 끝나면 다음 곡을 바로 원래 소리로 튼다.
   끊김이 없도록 끝나기 10초 전에 다음 곡을 미리 받아 둔다. 처음 소리를 켤 때만 2.5초에 걸쳐 키운다 */
var PRE=null;
function playNext(fade){var i=((+(store('clisa_game_track')||-1))+1)%MUS.length;store('clisa_game_track',String(i));
 var a=PRE&&PRE._i===i?PRE:new Audio(MUS[i]);PRE=null;a.preload='auto';a.volume=fade?0:BV;var old=CUR;CUR=a;
 a.addEventListener('timeupdate',function(){if(CUR===a&&!a._p&&a.duration&&a.duration-a.currentTime<10){a._p=1;var k=(i+1)%MUS.length;var n=new Audio(MUS[k]);n._i=k;n.preload='auto';try{n.load()}catch(e){}PRE=n}});
 a.addEventListener('ended',function(){if(CUR===a)playNext(false)});a.onerror=function(){if(CUR===a&&!a._e){a._e=1;setTimeout(function(){if(CUR===a)playNext(false)},500)}};
 var p=a.play();if(p&&p.catch)p.catch(function(){if(CUR===a)CUR=null});if(fade)fadeTo(a,BV,2500);if(old){old.pause();old.src=''}}
function bgm(){if(!BGM)return;if(!SND.on){if(CUR){var o=CUR;CUR=null;fadeTo(o,0,600,function(){o.pause()})}return}
 if(CUR){if(CUR.paused){var p=CUR.play();if(p&&p.catch)p.catch(function(){})}return}playNext(true)}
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
function loadState(){return api('/state').then(function(j){if(j.ok){(j.items||[]).forEach(function(it){ST[it.id]=it});if(j.me)ME=j.me;SGS=j.sg||null;phPull()}return j})}
var SGS=null;
function loadBoard(){return api('/board').then(function(j){if(j.ok){BOARD=j;if(j.career)ME=j.career}return j})}

/* ── 직급 ── */
function me(){var total=0,win=0,lose=0,done=0,sealed=0;Object.keys(ST).forEach(function(k){var it=ST[k];if(it.mine){sealed++;if(it.mine.pts!=null){done++;total+=it.mine.pts;if(it.result&&it.mine.pts>it.result.cl_pts)win++;else if(it.result&&it.mine.pts<it.result.cl_pts)lose++}}if(it.miss){total+=it.miss}});
 var lv=0;if(ME){total=ME.pts;lv=ME.lv||0}else{for(var i=0;i<RANKS.length;i++)if(total>=RANKS[i][0])lv=i}
 var dir=!!(ME&&ME.dir),r=dir?DIRR:RANKS[lv],n=dir?null:(RANKS[lv+1]||DIRR);
 return{total:total,win:win,lose:lose,done:done,sealed:sealed,rank:r,next:n,lv:lv,dir:dir,avg:ME?ME.avg:null,top:ME?ME.top:null,k:ME?ME.n:0}}
function ins(lv){if(lv===7)return '<span class="ins top dir">특급</span>';var g=RANKS[lv]?RANKS[lv][3]:9;return '<span class="ins'+(lv>=5?' top':lv===4?' lead':'')+'">'+g+'급</span>'}
function checkPromo(){var m=me(),prev=+(store('clisa_game_rank')||0);if(m.rank[2]>prev){store('clisa_game_rank',String(m.rank[2]));if(m.done>0||m.k>0)promo(m,prev)}else if(m.rank[2]<prev)store('clisa_game_rank',String(m.rank[2]))}
function promo(m,prev){var ov=document.createElement('div');ov.className='ov';var d=new Date(Date.now()+9*3600e3),ymd=d.getUTCFullYear()+'년 '+(d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일',pr=prev===7?DIRR:(RANKS[prev]||RANKS[0]),nm=m.rank[3]+'급 '+m.rank[1];
 var no='CI-인사-'+d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+String(d.getUTCDate()).padStart(2,'0')+'-'+UID.slice(0,4).toUpperCase();
 ov.innerHTML='<div class="order hrdoc"><div class="k">클리사 정보국 · 인사 발령서</div><div class="hno">발령 번호 '+no+'</div><h3>승진 임용</h3>'+
 '<table class="hrt"><tr><th>성명</th><td>'+esc(NICK||'이름 없는 분석관')+'</td></tr><tr><th>현 직급</th><td>'+pr[3]+'급 '+pr[1]+'</td></tr><tr><th>발령 사항</th><td>승진 임용</td></tr><tr><th>발령 직급</th><td><b>'+nm+'</b></td></tr></table>'+
 '<div class="hrs">위 사람을 '+nm+'에 임함.</div><div class="hrd">'+ymd+' 자</div><div class="hri">클리사 정보국장</div><div class="seal">클리사<br>정보국</div><button class="go red" type="button">발령 확인</button></div>';
 document.body.appendChild(ov);sfx('promo');ov.querySelector('button').onclick=function(){ov.remove();render()}}

/* ── 공통 ── */
function bar(back){var m=me();return '<div class="bar">'+(back?'<button class="b" type="button" data-go="'+back+'">◀ '+(back==='#/'?'처음':'사건 목록')+'</button>':'<a class="b" href="/" style="text-decoration:none;color:inherit;display:flex;align-items:center">클리사</a>')+
 '<button class="b" type="button" data-snd data-silent="1">'+(SND.on?'소리 켬':'소리 끔')+'</button>'+
 '<button class="id" type="button" data-go="#/id">'+ins(m.rank[2])+'<span class="rk">'+m.rank[1]+'</span><span class="pt">'+m.total+'</span></button></div>'}
function wire(){app.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){location.hash=b.dataset.go}});
 var s=app.querySelector('[data-snd]');if(s)s.onclick=function(){SND.on=!SND.on;store('clisa_game_sound',SND.on?'on':'off');s.textContent=SND.on?'소리 켬':'소리 끔';if(SND.on)sfx('click');bgm()}}
function toast(t){var e=document.getElementById('toast');e.textContent=t;e.classList.add('show');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('show')},2200)}
function show(html,cls){app.innerHTML='<div class="scr '+(cls||'')+'">'+html+'</div>';wire();phNote();window.scrollTo(0,0)}
function caseById(id){for(var i=0;i<D.cases.length;i++)if(D.cases[i].id===id)return D.cases[i]}
/* 번호 순서: 속보 먼저, 그다음 사건 파일, 각각 번호 순 */
function noKey(id){var c=caseById(id)||{},m=String(c.no||'').match(/(\d+)/);return [c.flash?0:1,m?+m[1]:999]}
function byNo(a,b){var x=noKey(a.id),y=noKey(b.id);return x[0]-y[0]||x[1]-y[1]}
function caseShut(c){var it=ST[c.id]||{};return it.outcome===0||it.outcome===1||!!(it.state&&it.state!=='open')}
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
/* 신분증 사진: 이 기기(브라우저)에만 저장하고 서버로 보내지 않는다. 없으면 기본 사람 형체 */
var PHOTO=(function(){try{return localStorage.getItem('clisa_game_photo')||''}catch(e){return ''}})();
var AVATAR='<svg viewBox="0 0 120 150" class="avatar" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="120" height="150" fill="#1A2740"/><circle cx="60" cy="56" r="26" fill="#3A4C6E"/><path d="M14 150c4-34 22-52 46-52s42 18 46 52z" fill="#3A4C6E"/></svg>';
function photoHtml(){return PHOTO?'<img src="'+PHOTO+'" alt="신분증 사진">':AVATAR}
/* 신분증 사진 서버 보관과 공개(2026-12-02 운영자 결정): 작게 줄인 사진을 서버에 두고 다른 분석관에게 보여 준다. 신고된 사진은 확인 전까지 가린다 */
var PHT={pre:'사진은 다른 분석관에게 공개됩니다. 본인을 나타내는 사진만 올려 주십시오. 신고된 사진은 확인 전까지 가려집니다.',fail:'사진을 서버에 저장하지 못했습니다. 이 기기에서만 보입니다.',flag:'사진 신고',flagged:'신고를 접수했습니다. 확인 전까지 사진을 가립니다.',privT:'개인정보 처리',priv:'신분증 사진은 작게 줄여 서버에 저장하고 다른 참여자에게 공개합니다. \'사진 지우기\'를 누르면 서버에서도 지웁니다.',rule:'신분증 사진은 본인을 나타내는 사진만 올릴 수 있으며, 규칙에 어긋난 사진은 지울 수 있습니다.'};
function avp(pid,nick,cls){return '<span class="pav '+(cls||'s')+' ini">'+ini(nick)+(pid?'<img class="phx" src="'+API+'/ph/'+pid+'" alt="">':'')+'</span>'}
function phPush(){if(!UID||!PHOTO)return;api('/photo',{uid:UID,img:PHOTO}).then(function(j){if(!j.ok)toast(PHT.fail)})}
function phPull(){if(PHOTO||!UID)return;api('/photo/me').then(function(j){if(j&&j.ok&&j.img&&!PHOTO){PHOTO=j.img;try{localStorage.setItem('clisa_game_photo',PHOTO)}catch(e){}if(D&&/^#\/id/.test(location.hash))render()}})}
function phNote(){var h=app.querySelector('.prof .phead [data-photo]');if(h&&!app.querySelector('.phnote'))h.closest('.phead').insertAdjacentHTML('beforeend','<p class="phnote">'+PHT.pre+'</p>')}
function phFlagWire(pid){var b=document.getElementById('phflag');if(!b)return;b.onclick=function(){b.disabled=true;api('/flag',{uid:UID,kind:'photo',a:pid}).then(function(j){if(!j.ok){b.disabled=false;toast(j.msg||PHT.fail);return}var im=app.querySelector('.phead .phx');if(im)im.remove();b.hidden=true;sfx('click');toast(PHT.flagged)})}}
document.addEventListener('error',function(e){var t=e.target;if(t&&t.classList&&t.classList.contains('phx'))t.remove()},true);
document.addEventListener('load',function(e){var t=e.target;if(t&&t.classList&&t.classList.contains('phx')&&t.closest('.phead')){var b=document.getElementById('phflag');if(b)b.hidden=false}},true);
function setPhoto(file){if(!file||!/^image\//.test(file.type))return;var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var W=300,H=375,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d'),r=Math.max(W/im.width,H/im.height),w=im.width*r,h=im.height*r;x.drawImage(im,(W-w)/2,(H-h)/2,w,h);
 PHOTO=cv.toDataURL('image/jpeg',.86);try{localStorage.setItem('clisa_game_photo',PHOTO)}catch(e){toast('사진을 이 기기에 저장하지 못했습니다')}sfx('stamp');render();phPush()};im.src=fr.result};fr.readAsDataURL(file)}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-photo],[data-photodel]');if(!t)return;
 if(t.hasAttribute('data-photodel')){PHOTO='';try{localStorage.removeItem('clisa_game_photo')}catch(er){}if(UID)api('/photo/del',{uid:UID});render();return}
 var f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=function(){setPhoto(f.files&&f.files[0])};f.click()});
function fillTrack(){var i=app.querySelector('.track i');if(i)setTimeout(function(){i.style.width=i.dataset.w+'%'},120)}
function nickUi(){var n=app.querySelector('[data-nick]');if(!n)return;n.onclick=function(){var box=document.createElement('div');box.className='ov';
 box.innerHTML='<div class="order nickbox" style="text-align:left"><div class="k">게임용 성명 등록</div><p style="font:500 14.5px/1.7 var(--sans)">인사 발령 공지와 근무성적 순위에 표시할 게임용 성명을 2~12자로 입력해 주십시오. 실명은 입력하지 마십시오. 입력한 성명은 다른 참여자에게 공개됩니다.</p><input maxlength="12" autocomplete="off" placeholder="예: 한빛나" value="'+esc(NICK)+'"><div class="msg"></div><div class="nav2"><button class="ghost" type="button" data-x>닫기</button><button class="go" type="button" data-s>등록</button></div></div>';
 document.body.appendChild(box);var inp=box.querySelector('input');inp.focus();box.querySelector('[data-x]').onclick=function(){box.remove()};
 box.querySelector('[data-s]').onclick=function(){var v=inp.value.trim(),msg=box.querySelector('.msg');if(v.length<2){msg.textContent='성명은 2자 이상으로 입력해 주십시오.';return}
  var has=Object.keys(ST).some(function(k){return ST[k].mine});var p=has?api('/nick',{uid:UID,nick:v}):Promise.resolve({ok:true,nick:v});
  p.then(function(j){if(!j.ok){msg.textContent=j.error==='nick'?'성명은 2~12자로, 비속어·연락처 없이 입력해 주십시오.':(j.msg||'등록하지 못했습니다.');return}NICK=j.nick;store('clisa_game_nick',NICK);box.remove();sfx('stamp');toast('성명을 등록했습니다');render()})}}}

/* ── 화면: 표제 ── */
function sessionStorageGet(k){try{var v=sessionStorage.getItem(k);sessionStorage.setItem(k,'1');return v}catch(e){return null}}
/* ── 별도 앱 설치(World of Intelligence 전용 설치 정보·서비스 워커, /game/ 범위) ── */
var INST=null,STANDALONE=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();INST=e;var b=document.getElementById('inst');if(b)b.hidden=false});
if('serviceWorker' in navigator&&location.pathname.indexOf('/game/')===0){navigator.serviceWorker.register('/game/sw.js',{scope:'/game/'}).then(function(){setTimeout(pushSync,4000)}).catch(function(){})}
function instUi(noTip){if(STANDALONE)return '';var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 return '<button class="ghost" type="button" id="inst"'+(INST?'':' hidden')+'>앱으로 설치하기</button>'+(ios&&!noTip?'<div class="insttip">아이폰에서는 사파리 아래쪽의 공유 단추를 누른 뒤 ‘홈 화면에 추가’를 골라 주십시오. 홈 화면에 설치해야 사건 알림을 받을 수 있습니다.</div>':'')}
document.addEventListener('click',function(e){if(!e.target.closest||!e.target.closest('#inst')||!INST)return;INST.prompt();INST.userChoice.then(function(){INST=null;var b=document.getElementById('inst');if(b)b.hidden=true})});
/* 클리사 정보국 문장(로고) — 영문판과 함께 쓰도록 글자는 영문만, 아래쪽은 클리사 구호 'What’s coming for the world, while there’s still time'의 뒷부분(2026-11-30) */
var EMB=0;function emblem(sz){var i=++EMB;return '<svg class="emb" width="'+sz+'" height="'+sz+'" viewBox="0 0 240 240" role="img" aria-label="Clisa Intelligence Bureau"><defs><path id="et'+i+'" d="M120,120 m-92,0 a92,92 0 1,1 184,0"/><path id="eb'+i+'" d="M120,120 m-100,0 a100,100 0 0,0 200,0"/></defs>'+
 '<circle cx="120" cy="120" r="116" fill="#0F1E3A" stroke="#F2C14E" stroke-width="3"/><circle cx="120" cy="120" r="108" fill="none" stroke="#F2C14E" stroke-width="1"/><circle cx="120" cy="120" r="74" fill="#0B1220" stroke="#F2C14E" stroke-width="2"/>'+
 '<text font-family="IBM Plex Mono,monospace" font-weight="600" font-size="13" letter-spacing="2.2" fill="#E8EEF7"><textPath href="#et'+i+'" startOffset="50%" text-anchor="middle">CLISA INTELLIGENCE BUREAU</textPath></text>'+
 '<text font-family="IBM Plex Mono,monospace" font-weight="600" font-size="13" letter-spacing="3" fill="#F2C14E"><textPath href="#eb'+i+'" startOffset="50%" text-anchor="middle">WHILE THERE’S STILL TIME</textPath></text>'+
 '<path transform="translate(24 120)" d="M0.00,-6.50 L1.59,-2.18 L6.18,-2.01 L2.57,0.83 L3.82,5.26 L0.00,2.70 L-3.82,5.26 L-2.57,0.83 L-6.18,-2.01 L-1.59,-2.18Z" fill="#E8EEF7"/><path transform="translate(216 120)" d="M0.00,-6.50 L1.59,-2.18 L6.18,-2.01 L2.57,0.83 L3.82,5.26 L0.00,2.70 L-3.82,5.26 L-2.57,0.83 L-6.18,-2.01 L-1.59,-2.18Z" fill="#E8EEF7"/>'+
 '<g stroke="#3E5A8F" stroke-width="1.2" fill="none"><ellipse cx="120" cy="120" rx="66" ry="66"/><ellipse cx="120" cy="120" rx="40" ry="66"/><ellipse cx="120" cy="120" rx="14" ry="66"/><line x1="54" y1="120" x2="186" y2="120"/><ellipse cx="120" cy="120" rx="66" ry="30"/></g>'+
 '<g transform="translate(120 120)"><circle r="30" fill="#0F1E3A" stroke="#E8EEF7" stroke-width="2.5"/><circle r="21" fill="none" stroke="#E8EEF7" stroke-width="1.2" opacity=".7"/><circle r="12" fill="#16274A" stroke="#E8EEF7" stroke-width="1" opacity=".9"/><path d="M-15,-14 A20,20 0 0,1 4,-20" fill="none" stroke="#E8EEF7" stroke-width="3" stroke-linecap="round" opacity=".85"/><circle r="6" fill="#FF3B47" class="emb-dot"/></g></svg>'}
function vTitle(){var m=me(),opn=D.cases.filter(function(c){var it=ST[c.id]||{};return(!it.state||it.state==='open')&&dday(c.due)>=0}).map(function(c){return c.due}).sort(),end=opn[0]||null;
 show('<div class="cover"><div class="ctop"><span>CLASSIFIED</span><span>복사 및 반출 금지</span></div>'+emblem(150)+
 '<h1 class="ctl">World of<br>Intelligence</h1><div class="stampx">LIVE · REAL EVENTS</div>'+
 '<p class="hook" id="hook"></p>'+
 '<button class="go red" type="button" data-go="#/cases">'+(m.sealed?'사건 목록으로':'근무 시작')+'</button>'+
 '<div class="ctiles"><div><b>'+D.cases.length+'</b><span>사건 파일</span></div><div><b>'+(end?'D-'+dday(end):'—')+'</b><span>가장 가까운 마감</span></div><div><b>8</b><span>직급 단계</span></div></div>'+
 '<button class="cme" type="button" data-go="#/id">'+ins(m.rank[2])+'<span>'+m.rank[1]+' · '+(NICK?esc(NICK):'성명 미등록')+' · 누적 '+m.total.toLocaleString()+'점</span><em>내 페이지 ▸</em></button></div>'+
 '<button class="ghost" type="button" data-go="#/rank">인사 발령 공지 보기</button>'+instUi()+foot());
 typeIn(document.getElementById('hook'),'클리사 정보국은 세계 여러 나라의 정부와 기관이 정보 분석과 전망을 의뢰하는 다국적 비밀 정보기관입니다. 분석관으로서 실제로 결과가 나오는 국제 정세 사건을 맡아 판단을 보고하고, 근무성적을 쌓아 승진하십시오.',45)}

/* ── 속보 사건(2026-12-01): 1~7일 안에 결과가 나는 짧은 사건. 서버(/game/state)가 내준 내용으로 바로 사건 파일을 만든다. 보고하지 않아도 감점 없음 ── */
function kdate(iso){var d=new Date(Date.parse(iso)-1000+9*3600e3);return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0')}
function mergeFlash(){Object.keys(ST).forEach(function(k){var it=ST[k];if(it.kind!=='flash'||caseById(k))return;var f=it.flash||{};
 D.cases.push({id:k,flash:1,no:f.no||'속보',q:it.q||f.q||'',due:kdate(it.end_at||it.closes_at),issued:it.issued_at,urgent:it.urgent,crit:f.crit||'',now:f.now||'',src:f.src||'',why:f.why||'',clues:(f.clues||[]).map(function(x){return{d:x.d||'',ds:kmd(x.d||''),t:x.t||'',src:x.src||'',kind:x.kind||'언론 보도',dir:x.dir||'o'}}),tree:null})})}
function hasRef(c){return Object.keys(refOf(c)).length>0}
function vFlash(c){var it=ST[c.id]||{};if(it.state&&it.state!=='open'){location.replace('#/c/'+c.id+'/r');return}
 var cl=c.clues.slice().sort(function(a,b){return a.d<b.d?1:-1});
 show(bar('#/cases')+'<div class="alert"><span>속보 사건</span><small>'+esc(c.no)+'</small></div>'+
 '<div class="fileno"><span>'+esc(c.no)+' · 하달 '+kst(c.issued)+'</span><span class="dd">결과까지 D-'+dday(c.due)+'</span></div><div class="case-q" style="font-size:24px">'+esc(c.q)+'</div>'+
 (c.now?'<div class="nowbox"><div class="h">현재 상황</div><p>'+esc(c.now)+'</p></div>':'')+
 '<div class="paper"><div class="lab">‘예’로 보는 기준</div><div style="font:600 15.5px/1.7 var(--sans)">'+esc(c.crit)+'</div>'+(c.src?'<div class="crit">결과 확인: '+esc(c.src)+' · '+kend(it.end_at||it.closes_at)+' 마감</div>':'')+'</div>'+
 (cl.length?'<div class="paper"><div class="lab">단서</div>'+cl.map(function(x){return '<p class="fcl"><b>'+esc(x.ds)+'</b><span>'+esc(x.t)+(x.src?' <a href="'+esc(x.src)+'" target="_blank" rel="noopener">출처</a>':'')+'</span></p>'}).join('')+'</div>':'')+
 (meetOf(c)?'<button class="go" type="button" data-go="#/c/'+c.id+'/m">상황 회의 열기(담당관 '+meetOf(c).voices.length+'명)</button>':'')+(hasRef(c)?'<button class="go" type="button" data-go="#/c/'+c.id+'/d">분석실 열기(자료 '+cardsOf(c).length+'건)</button>':'')+
 '<div class="warn">속보 사건은 보고하지 않아도 감점이 없습니다. 판단은 마감 전까지 언제든 고쳐 보고할 수 있습니다.</div>'+
 '<button class="go red" type="button" data-go="#/c/'+c.id+'/p">'+(it.mine?'판단 고치기':'판단 보고하기')+'</button>'+
 '<div class="cnt">'+(it.n?'현재 <b>'+it.n.toLocaleString()+'명</b>이 이 사건의 판단을 보고했습니다. ':'아직 판단을 보고한 분석관이 없습니다. 첫 번째로 보고해 보십시오. ')+'</div>');sfx('alarm')}

/* ── 화면: 사건 목록 ── */
var CSRT={done:'보고한 사건'};
function vCases(){var h=bar('#/')+'<div class="sec-h">사건 파일</div><div class="sec-s">매주 월요일 정기 하달 · 큰 사건이 생기면 긴급 하달 · 수시로 속보 하달</div><div id="astrip"></div>',wk=null;
 var rk=function(c){return caseShut(c)?3:(ST[c.id]||{}).mine?2:1},cs=D.cases.slice().sort(function(a,b){var d=rk(a)-rk(b);if(d)return d;if(rk(a)===3)return byNo(a,b);return (b.issued||'').localeCompare(a.issued||'')||(a.due||'').localeCompare(b.due||'')||byNo(a,b)});/* 2026-12-05 운영자 결재: 분석관마다 보고하지 않은 사건을 위에(새로 하달된 것부터, 같은 날이면 마감이 가까운 것부터), 보고한 사건은 아래에 따로 묶음 */
 cs.forEach(function(c){var it=ST[c.id]||{},st='',cls='',nc=newCount(c),open=!it.state||it.state==='open';
  var g=caseShut(c)?'x':it.mine?'d':'c';if(g!==wk){wk=g;if(g==='d')h+='<div class="wk">'+CSRT.done+'</div>';else h+=g==='f'?'<div class="wk urg">속보</div>':g==='c'?'<div class="wk">사건 파일</div>':'<div class="wk">마감된 사건</div>'}
  if(it.outcome===0||it.outcome===1){if(it.mine&&it.mine.void){st='점수 제외';cls='ink'}else if(it.mine&&it.mine.pts!=null){st=(it.mine.pts>0?'+':it.mine.pts<0?'−':'')+Math.abs(it.mine.pts)+'점';cls=it.mine.pts>0?'green':''}else if(it.mine){st='종결';cls='ink'}else{st='종결';cls='ink'}}
  else if(it.mine&&it.mine.void){st='점수 제외';cls='ink'}else if(it.mine){st=cutOn(it)?'조기 마감':open?'보고':'마감';cls='blue'}else if(it.state&&it.state!=='open'){st=cutOn(it)?'조기 마감':'마감';cls='ink'}
  if(it.miss){st='미보고';cls=''}
  h+='<button class="folder" type="button" data-go="#/c/'+c.id+(it.mine||!open?'/r':'')+'"><span class="tab">'+c.no+'</span><div class="in">'+(st?'<span class="st '+cls+'">'+st+'</span>':'')+
  '<div class="q" style="padding-right:'+(st?(st.length>2?'92px':'64px'):'0')+'">'+esc(c.q)+'</div><div class="meta">'+(c.flash?'<span class="urgtag">속보</span>':c.urgent?'<span class="urgtag">긴급</span>':'')+((it.outcome===0||it.outcome===1)?'<span class="dd">결과: '+(it.outcome?'예':'아니오')+'</span>':'<span class="dd">결과까지 D-'+dday(c.due)+'</span>')+'<span>참여 '+((it.n||0).toLocaleString())+'명</span>'+(nc&&open?'<span class="newc">새 단서 '+nc+'</span>':'')+(it.mine?'<span>내 판단 '+it.mine.p+'%</span>':'')+(it.miss?'<span>−'+Math.abs(it.miss)+'점</span>':'')+'</div></div></button>'});
 show(h+foot());authStrip()}

/* ── 화면: 사건 브리핑 ── */
function steps(c,cur){var n=['상황','영향','지시','분석','보고','결과'];return '<div class="prog">'+n.map(function(x,i){return '<i class="'+(i<cur?'on':i===cur?'now':'')+'"></i>'}).join('')+'</div>'}
function fpObj(id){if(!LK)return null;for(var i=0;i<LK.fps.length;i++)if(LK.fps[i].id===id)return LK.fps[i];return null}
function cutOn(it){return !!(it&&it.cut_at&&Date.now()>=Date.parse(it.cut_at))}
function kst(iso){var d=new Date(Date.parse(iso)+9*3600e3),h=d.getUTCHours(),m=d.getUTCMinutes();return (d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일 '+(h===12?'낮 12시':h===0?'밤 12시':(h<12?'오전 ':'오후 ')+(h%12)+'시')+(m?' '+m+'분':'')}
function kmd(iso){var a=(iso||'').split('-');return a.length===3?(+a[1])+'월 '+(+a[2])+'일':''}
function closedGuard(c){var it=ST[c.id]||{};if(it.state&&it.state!=='open'){location.replace('#/c/'+c.id+'/r');return true}return false}
/* 1. 긴급 상황 */
function vBrief(c){if(closedGuard(c))return;var fp=fpObj(c.tree.fp[0]),sev=fp?fp.sev:4,recent=c.clues.slice().sort(function(a,b){return a.d<b.d?1:-1}).slice(0,3),st=fp?fp.st:'';
 /* 2026-11-30: 한 화면에 쏟아지지 않게 단계로 나눔. 2026-12-01: 4단계(현재 상황·지도 → 그동안의 경과 → 최근 소식·당사국의 입장 → 왜 중요한가·다가오는 일정). 2026-12-01: 다시 열어도 늘 3단계(한꺼번에 보이면 같은 문제로 보임),
    대신 이미 본 사건·보고한 사건은 '바로 판단 보고하기'를 1단계부터 둠. 단계마다 하나씩 더함: 1 분쟁 지점 지도, 2 당사국의 입장, 3 가장 가까운 다가오는 일정 */
 var seenK='clisa_game_briefseen_'+c.id,all=false,back=!!store(seenK)||!!(ST[c.id]||{}).mine,R0=refOf(c),
  today=new Date(kstToday()).toISOString().slice(0,10),
  evd=function(d){var m=/^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(d||'');return !m?esc(d||''):m[3]?kmd(d):(+m[1])+'년 '+(+m[2])+'월'},
  nev=(R0.events||[]).filter(function(e){return e.d&&e.d.slice(0,10)>=today.slice(0,e.d.length)&&e.d<=c.due}).sort(function(a,b){return a.d<b.d?-1:1})[0],
  pos=(R0.nations||[]).filter(function(n){return n.frame});
 var s1='<div class="bstep" data-s="1"><div class="nowbox"><div class="h">현재 상황 · '+kmd(c.nowAsof||c.issued)+' 기준</div><p>'+esc(c.now)+'</p></div>'+
  '<figure class="bmap"><img src="/game/map/'+c.id+'.svg" alt="" width="640" height="300" onerror="this.parentNode.remove()"><figcaption>분쟁 지점: '+esc(c.tree.fp.map(fpName).join(', '))+'</figcaption></figure></div>',
  s2='<div class="bstep" data-s="2">'+(st?'<div class="asof" style="margin-top:14px;color:var(--ink-2)">그동안의 경과</div><div class="sitrep" id="sit"></div><div class="asof">경과 기준일 '+esc(kmd(LK?LK.asof:''))+' · 클리사 지오폴리틱스 분쟁 지점 보고</div>':'')+'</div><div class="bstep" data-s="3">'+
  '<div class="flash" id="fl"><div style="font:500 11.5px var(--mono);letter-spacing:.14em;color:var(--red)">최근 들어온 소식</div>'+recent.map(function(x){return '<div class="fl"><b>'+esc(x.ds)+'</b><span>'+esc(x.t)+'</span></div>'}).join('')+'</div>'+
  (pos.length?'<div class="posbox"><div class="h">당사국의 입장</div>'+pos.map(function(n){return '<p><b>'+esc(n.name)+'</b>'+esc(n.frame)+'</p>'}).join('')+'</div>':'')+'</div>',
  s3='<div class="bstep" data-s="4"><div class="stakes"><div class="h">왜 중요한가</div>'+c.meaning.stake.map(function(t){return '<p>'+esc(t)+'</p>'}).join('')+'</div>'+
  (nev?'<div class="nextev"><div class="h">다가오는 일정</div><p><b>'+evd(nev.d)+'</b>'+esc(nev.t)+'</p></div>':'')+
  '<button class="go red" type="button" data-go="#/c/'+c.id+'/i">각국 국민에게 주는 영향 보기</button><button class="ghost" type="button" data-go="#/c/'+c.id+'/p">'+((ST[c.id]||{}).mine?'판단 고치기':'바로 판단 보고하기')+'</button></div>';
 show(bar('#/cases')+steps(c,0)+'<div class="alert"><span>긴급 상황 보고</span><small>'+esc(c.no)+'</small></div>'+
 '<div class="fpname">'+esc(fp?fp.n:c.tree.caseName)+'</div><div class="sev">위험도 '+[1,2,3,4,5].map(function(i){return '<i class="'+(i<=sev?'on':'')+'"></i>'}).join('')+' '+sev+'/5</div>'+
 s1+s2+s3+'<div class="bnext"><span class="bc"></span><button class="go red" type="button" id="bnx">다음</button></div>'+(back?'<button class="ghost bskip" type="button" data-go="#/c/'+c.id+'/p">'+((ST[c.id]||{}).mine?'판단 고치기':'바로 판단 보고하기')+'</button>':'')+'<div class="skip">화면을 누르면 글이 한 번에 모두 나옵니다</div>');
 sfx('alarm');
 var wire=function(){app.querySelectorAll('.flash .fl').forEach(function(e,i){setTimeout(function(){e.classList.add('show');sfx('wire')},reduce||all?0:i*500)})},
  stake=function(){app.querySelectorAll('.stakes p').forEach(function(e,i){setTimeout(function(){e.classList.add('show')},reduce||all?0:i*600)})},
  S=app.querySelectorAll('.bstep'),NS=4,nx=app.querySelector('.bnext'),bc=nx.querySelector('.bc'),cur=1;
 var go=function(n){cur=n;S.forEach(function(e){var k=+e.dataset.s;e.hidden=all?false:(k!==n)});if(!all&&n>1)window.scrollTo({top:0,behavior:'smooth'});
  var el=app.querySelector('.bstep[data-s="'+n+'"]');if(el&&!el.dataset.done){el.dataset.done=1;var sit=el.querySelector('#sit');if(sit)typeIn(sit,st,90);if(el.querySelector('#fl'))wire();if(el.querySelector('.stakes'))stake()}
  var last=all||n>=NS;nx.hidden=last;var bk=app.querySelector('.bskip');if(bk)bk.hidden=last;bc.textContent=n+' / '+NS;if(last)store(seenK,'1')};
 document.getElementById('bnx').onclick=function(e){e.stopPropagation();if(TYPING)TYPING.finish();sfx('page');go(cur+1)};
 if(!st){var e2=app.querySelector('.bstep[data-s="2"]');if(e2)e2.remove();S=app.querySelectorAll('.bstep');S.forEach(function(e,i){e.dataset.s=i+1});NS=S.length}
 go(1)}
/* 2. 각국 국민에게 주는 영향 */
function pcls(p){return /군사/.test(p)?'mil':/핵/.test(p)?'nuc':/에너지/.test(p)?'en':''}
function vImpact(c){if(closedGuard(c))return;var mc=mapCells(c),gs=[];mc.forEach(function(y){if(gs.indexOf(y.g)<0)gs.push(y.g)});
 var order=function(g){return g==='KOR'?0:g==='USA'?1:2};
 var pick=mc.slice().sort(function(a,b){return order(a.g)-order(b.g)||b.conf-a.conf}),shown=[],cnt={};pick.forEach(function(y){var o=order(y.g);cnt[y.g]=(cnt[y.g]||0);if((o<2)||(cnt[y.g]<1&&shown.filter(function(z){return order(z.g)===2}).length<4)){shown.push(y);cnt[y.g]++}});
 var allG=LK?LK.groups.length:11,byG={};mc.forEach(function(y){(byG[y.g]=byG[y.g]||[]).push(y)});
 var gsort=gs.slice().sort(function(a,b){return order(a)-order(b)||byG[b].length-byG[a].length});
 var impH=function(y){return '<div class="imp show"><div class="ih"><span class="pth '+pcls(y.path)+'">'+esc(y.path)+'</span></div><div class="im">'+esc(y.m)+'</div><div class="cf">'+(CONF[y.conf]||'')+' · 나비효과 지도 판단</div></div>'};
 show(bar('#/c/'+c.id)+steps(c,1)+'<div class="alert"><span>파급 보고</span><small>'+esc(c.no)+'</small></div>'+
 '<div class="fpname" style="font-size:24px">이 사태가 각국 국민의 생활에 주는 영향</div>'+
 '<div class="tally">이 사태는 클리사 지오폴리틱스가 살피는 '+allG+'개 국민 집단 가운데 <b>'+gs.length+'</b>개 집단의 생활과 이어져 있습니다.</div>'+
 '<div id="imps" class="gboard">'+gsort.map(function(g,i){var L=byG[g],ps=[];L.forEach(function(y){if(ps.indexOf(y.path)<0)ps.push(y.path)});return '<div class="gcard'+(i?'':' on')+'"><button type="button" class="gh"><span class="who">'+esc(L[0].gl)+'</span><span class="gn">경로 '+L.length+'개</span><span class="gp">'+ps.map(function(t){return '<i class="pth '+pcls(t)+'">'+esc(t)+'</i>'}).join('')+'</span></button><div class="gb">'+L.map(impH).join('')+'</div></div>'}).join('')+'</div>'+
 '<button class="go red" type="button" data-go="#/c/'+c.id+'/o">상부 지시 수령</button>');
 var G=app.querySelectorAll('.gcard');G.forEach(function(e,i){setTimeout(function(){e.classList.add('show');sfx(i%2?'tick':'wire')},reduce?0:250+i*260);e.querySelector('.gh').onclick=function(){var on=e.classList.toggle('on');sfx(on?'flip':'click')}})}
/* 3. 상부 지시서 */
function vOrder(c){if(closedGuard(c))return;var m=me(),d=new Date(Date.now()+9*3600e3),no='CI-'+d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+String(d.getUTCDate()).padStart(2,'0')+'-'+c.no.replace(/\D/g,'');
 show(bar('#/c/'+c.id+'/i')+steps(c,2)+'<div class="orderdoc"><div class="top"><span>클리사 정보국 · 지시서</span><span>'+no+'</span></div><span class="urgent">긴급</span>'+
 '<h3>판단 보고 지시</h3><table><tr><td>발신</td><td>정보국장</td></tr><tr><td>수신</td><td>'+esc(m.rank[3]+'급 '+m.rank[1]+' '+(NICK||''))+'</td></tr><tr><td>사건</td><td>'+esc(c.no)+' · 사안: '+esc(c.tree.caseName)+'</td></tr><tr><td>보고 시한</td><td>'+esc(c.dueTxt)+' (D-'+dday(c.due)+')</td></tr></table>'+
 '<div class="ord" id="ord"></div><div class="ctx"><b>의뢰 기관</b> '+esc(c.req.by)+'<br>'+esc(c.req.t)+'</div><div class="sign">정보국장</div></div>'+
 '<div class="case-q" style="font-size:22px;margin-top:18px">'+esc(c.q)+'</div>'+
 '<button class="go red" type="button" data-go="#/c/'+c.id+(meetOf(c)?'/m">임무 수락, 상황 회의로':'/d">임무 수락, 분석실로')+'</button>');
 sfx('page');setTimeout(function(){sfx('stamp')},reduce?0:450);typeIn(document.getElementById('ord'),c.order,40)}

/* ── 화면: 상황 회의(2026-12-01 운영자 지시: 1914·1962 게임처럼 담당관들이 차례로 말하며 사건의 맥락과 의미, 선택지의 뜻을 알려 줌) ── */
function meAddr(){var r=me().rank;return (r[2]===0?'분석관':r[1])+'님'}
function adr(t){return String(t).replace(/\{님\}/g,meAddr())}
function meetOf(c){var R0=refOf(c);return R0.meet&&R0.meet.voices&&R0.meet.voices.length?R0.meet:null}
function vMeet(c){var it=ST[c.id]||{};if(it.state&&it.state!=='open'){location.replace('#/c/'+c.id+'/r');return}var M=meetOf(c);if(!M){location.replace('#/c/'+c.id+(c.flash?'':'/d'));return}
 var V=M.voices,mk='clisa_game_meet_'+c.id,seen=!!store(mk),k=0;
 var vh=function(v){return '<div class="mv r-'+esc(v.r)+'"><div class="mw"><b>'+esc(v.who)+'</b>'+(v.r==='y'?'<i class="y">▲ 가능성 높게</i>':v.r==='n'?'<i class="n">▼ 가능성 낮게</i>':v.r==='red'?'<i class="rd">반론</i>':'')+'</div><div class="mt"></div></div>'};
 show(bar(c.flash?'#/c/'+c.id:'#/c/'+c.id+'/o')+(c.flash?'':steps(c,2))+'<div class="alert"><span>상황 회의</span><small>'+esc(c.no)+'</small></div>'+
  '<div class="case-q" style="font-size:22px;margin-bottom:10px">'+esc(c.q)+'</div><div class="mscene">'+esc(adr(M.scene))+'</div><div id="mvs" class="mvs"></div><div id="mnext"></div><div id="mend"></div>');
 var box=document.getElementById('mvs'),nx=document.getElementById('mnext'),end=document.getElementById('mend');
 function fin(){nx.innerHTML='';store(mk,'1');
  end.innerHTML='<div class="mopt"><div class="lab">선택지의 의미</div>'+M.options.map(function(o){return '<div class="mo"><div class="mh"><b>'+esc(o.h)+'</b><span>'+esc(o.p)+'</span></div><p>'+esc(o.t)+'</p></div>'}).join('')+
   '<div class="mv r-chief mclose"><div class="mw"><b>정보국장</b></div><div class="mt">'+esc(adr(M.close))+'</div></div></div>'+
   '<button class="go" type="button" data-go="#/c/'+c.id+'/d">분석실에서 자료 보기</button><button class="go red" type="button" data-go="#/c/'+c.id+'/p">'+(it.mine?'판단 고치기':'판단 보고하러 가기')+'</button>';
  end.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){location.hash=b.dataset.go}})}
 function add(instant){var v=V[k],w=document.createElement('div');w.innerHTML=vh(v);var d=w.firstChild;box.appendChild(d);var t=d.querySelector('.mt');k++;
  var after=function(){if(k<V.length){nx.innerHTML='<button class="go mnx" type="button">다음 발언 듣기 ('+k+'/'+V.length+')</button><button class="mskip" type="button">남은 발언 한꺼번에 보기</button>';nx.querySelector('.mnx').onclick=function(){sfx('flip');add()};nx.querySelector('.mskip').onclick=all}else fin()};
  var vt=adr(v.t);if(instant){t.textContent=vt;after()}else{nx.innerHTML='<button class="mskip" type="button">건너뛰기</button>';nx.querySelector('.mskip').onclick=function(){voStop();if(TYPING)TYPING.finish()};voPlay(c.id,k-1);typeIn(t,vt,voCps(c.id,k-1,vt),after);if(k>1)d.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}}
 function all(){voStop();if(TYPING)TYPING.finish();while(k<V.length)add(true)}
 if(seen)all();else add();sfx('page')}

/* ── 화면: 자료 보드(카드) ── */
var KINDS=[['공식 발표',['정부 발표','군 지휘부 명령','군 주장']],['언론 보도',['언론 보도','사진']],['발언',['발언']],['지난 기록',['기록']]];
var DRAWERS=[['field','현장 단서','FIELD REPORTS'],['adv','자문단 의견','ADVISORY BOARD'],['brief','정세 보고','SITUATION REPORTS'],['nation','당사국 파일','COUNTRY FILES'],['clisa','클리사 분석','CLISA ANALYSIS'],['school','교범과 영상','TRAINING & VIDEO']];
function refOf(c){return REF&&REF.cases&&REF.cases[c.id]||{}}
function cardsOf(c){var mc=mapCells(c),kc=mc.filter(function(x){return x.g==='KOR'}).length,R0=refOf(c);var cs=[];
 KINDS.forEach(function(g,i){var L=c.clues.filter(function(x){return g[1].indexOf(x.kind)>=0});if(L.length)cs.push({k:'g'+i,dr:'field',t:g[0],ck:'단서 '+L.length+'건',cls:'k-clue',list:L})});
 cs.push({k:'crit',dr:'field',t:'‘예’로 보는 기준',ck:'RULE',cls:'k-crit'});
 (R0.adv||[]).forEach(function(a,i){cs.push({k:'a_'+i,dr:'adv',t:a.r,ck:'ADVISOR · '+(a.lean==='y'?'▲ 가능성 높게':'▼ 가능성 낮게'),cls:'k-adv',sub:a.t.replace(/^([\s\S]*?[다.])\s[\s\S]*$/,'$1'),ref:a})});
 if(R0.brief&&R0.brief.length)cs.push({k:'brief',dr:'brief',t:'매일 정세 브리핑',ck:'최근 '+R0.brief.length+'건',cls:'k-ref',list:R0.brief.map(function(b){return{d:b.d,ds:kmd(b.d),kind:'클리사 지오폴리틱스 정세 브리핑',t:b.h+'. '+b.p,dir:'o',u:b.u}})});
 if(R0.events&&R0.events.length)cs.push({k:'events',dr:'brief',t:'다가오는 일정',ck:'CALENDAR · '+R0.events.length+'건',cls:'k-ref',sub:R0.events[0].t,ref:R0.events});
 if(R0.digest&&R0.digest.length)cs.push({k:'digest',dr:'brief',t:'주간 정세 요약',ck:R0.digest.length+'건',cls:'k-ref',list:R0.digest.map(function(b){return{d:'',ds:'이번 주',kind:'클리사 지오폴리틱스 주간 정세 요약',t:b.h+'. '+b.p,dir:'o'}})});
 (R0.nations||[]).forEach(function(n){cs.push({k:'n_'+n.iso,dr:'nation',iso:n.iso,t:n.name,ck:'COUNTRY FILE · '+n.iso,cls:'k-nat',sub:n.leader,nat:n,part:'a',lock:n.lock});
  if((n.signals&&n.signals.length)||n.driver||(n.watch&&n.watch.length))cs.push({k:'s_'+n.iso,dr:'nation',iso:n.iso,t:n.name+'의 최근 움직임',ck:'SIGNALS · '+n.iso,cls:'k-nat',sub:n.signals&&n.signals.length?'행동·발언 '+n.signals.length+'건':'주시할 신호',nat:n,part:'s',lock:n.lock});
  var w=n.pw;if(w){if(w.comp||w.who||w.issue)cs.push({k:'pp_'+n.iso,dr:'nation',iso:n.iso,t:w.t||n.name+' 권력기관',ck:'POWER · 정치',cls:'k-nat',pw:w,part:'p'});if(w.cmd||w.cap)cs.push({k:'pm_'+n.iso,dr:'nation',iso:n.iso,t:w.mt||n.name+'의 군',ck:'POWER · 군',cls:'k-nat',pw:w,part:'m'})}});
 (R0.counter||[]).forEach(function(x){cs.push({k:'c_'+x.iso,dr:'nation',iso:x.iso,t:(function(n){var ch=n.charCodeAt(n.length-1);return n+((ch>=0xAC00&&ch<=0xD7A3&&(ch-0xAC00)%28)?'이':'가')+' 둘 최선의 수'})(x.name.replace(/\s*\(.*\)/,'')),ck:'OPPONENT VIEW',cls:'k-nat',sub:'그 나라가 스스로 세운 목표에서 본 선택',ref:x,lock:x.lock})});
 var nm={};(R0.nations||[]).concat(R0.counter||[]).forEach(function(n){nm[n.name.replace(/\s*\(.*\)/,'')]=n.iso});
 (R0.pub||[]).forEach(function(z,i){var ct=z.who.split(' · ')[0],inst=z.who.split(' · ').slice(1).join(' · ');cs.push({k:'pb_'+i,dr:'nation',iso:nm[ct]||'',ctn:ct,t:ct+' 여론',ck:'POLL',cls:'k-ref',sub:inst,ref:[z]})});
 (R0.prec||[]).forEach(function(z,i){cs.push({k:'pr_'+i,dr:'clisa',t:z.n,ck:'PRECEDENT · '+z.pe,cls:'k-ref',ref:[z],lock:z.lock})});
 if(mc.length)cs.push({k:'map',dr:'clisa',t:'생활로 이어지는 길',ck:'ISSUE TREE · 나비효과 지도',cls:'k-map',sub:'한국 국민에게 이어진 경로 '+kc+'개 · 전체 '+mc.length+'개'});
 if(R0.case)cs.push({k:'case',dr:'clisa',t:'사안 분석',ck:'CASE FILE',cls:'k-ref',sub:R0.case.t,ref:R0.case,lock:R0.case.lock});
 (R0.feats||[]).forEach(function(f,i){cs.push({k:'f_'+i,dr:'clisa',t:f.t,ck:'FEATURE · '+kmd(f.d),cls:'k-ref',ref:f,lock:f.lock})});
 if(R0.concl&&R0.concl.items&&R0.concl.items.length)cs.push({k:'concl',dr:'clisa',t:'전개 전망과 결론',ck:'CLISA JUDGMENT',cls:'k-ref',ref:R0.concl,lock:1});
 if(R0.acad&&R0.acad.length)cs.push({k:'acad',dr:'school',t:'분석관 교범',ck:'클리사 아카데미 · '+R0.acad.length+'강',cls:'k-ref',ref:R0.acad});
 if(R0.vids&&R0.vids.length)cs.push({k:'vids',dr:'school',t:'영상 브리핑',ck:'VIDEO · '+R0.vids.length+'편',cls:'k-ref',ref:R0.vids});
 return cs}
function vDocs0(c,openK){var it=ST[c.id]||{};if(it.state&&it.state!=='open'){location.replace('#/c/'+c.id+'/r');return}
 var cs=cardsOf(c),rd=readSet(c.id),locked=function(x){return x.lock&&!it.mine},readable=cs.filter(function(x){return !locked(x)}).length;
 var h=bar('#/c/'+c.id+(c.flash?'':'/o'))+steps(c,3)+'<div class="fileno"><span>'+c.no+' · 분석실</span><span class="dd">D-'+dday(c.due)+'</span></div><div class="case-q" style="font-size:24px;margin-bottom:4px">'+esc(c.q)+'</div>'+crumb(c)+
 '<div class="readc"><span>자료 '+readable+'건 중 '+cs.filter(function(x){return rd.indexOf(x.k)>=0}).length+'건 열람</span><span>카드를 누르면 펼쳐집니다</span></div>';
 DRAWERS.forEach(function(dw){var L=cs.filter(function(x){return x.dr===dw[0]});if(!L.length)return;
  h+='<div class="drw"><div class="dh"><b>'+dw[1]+'</b><span>'+dw[2]+'</span></div><div class="board">';var lastIso=null;
  if(dw[0]==='nation'){var ko=[],kf=function(x){return x.iso||x.ctn||''};L.forEach(function(x){if(ko.indexOf(kf(x))<0)ko.push(kf(x))});L=L.map(function(x,i){return[x,i]}).sort(function(a,b){return ko.indexOf(kf(a[0]))-ko.indexOf(kf(b[0]))||a[1]-b[1]}).map(function(z){return z[0]})}
  L.forEach(function(x){if(dw[0]==='nation'){var key=x.iso||x.ctn||'';if(key!==lastIso){lastIso=key;var nn=(x.nat&&x.nat.name)||(x.ref&&x.ref.name)||x.ctn||'';if(!nn){var o=cs.filter(function(y){return y.iso===key&&y.nat})[0];nn=o?o.nat.name:''}h+='<div class="ctry">'+esc(nn)+'</div>'}}if(locked(x)){h+='<button class="card lock'+(x.k==='concl'||x.k==='map'||x.k==='crit'?' wide':'')+'" type="button" data-locked="1"><div><div class="ck">CLASSIFIED</div><div class="ct">🔒 '+esc(x.t)+'</div></div><div class="cm">판단을 보고하면 열립니다</div></button>';return}
   var nc=x.list?x.list.filter(function(y){return y.d&&y.d>LASTSEEN}).length:0,ys=x.list?x.list.filter(function(y){return y.dir==='y'}).length:0,ns=x.list?x.list.filter(function(y){return y.dir==='n'}).length:0;
   h+='<button class="card '+x.cls+(rd.indexOf(x.k)>=0?' read':'')+(x.k==='crit'||x.k==='map'||x.k==='concl'?' wide':'')+'" type="button" data-open="'+x.k+'">'+(nc&&x.cls==='k-clue'?'<span class="newc">새 단서 '+nc+'</span>':'')+'<div><div class="ck">'+x.ck+'</div><div class="ct">'+esc(x.t)+'</div></div>'+
   (x.sub?'<div class="cm">'+esc(x.sub)+'</div>':'')+(x.list&&x.cls==='k-clue'?'<div class="cm">'+(ys?'<span class="y">▲ ‘예’ 근거 '+ys+'건</span>':'')+(ns?'<span class="n">▼ ‘아니오’ 근거 '+ns+'건</span>':'')+'</div>':'')+'</button>'});
  h+='</div></div>'});
 h+='<div class="drw"><div class="board">';
 h+=(it.mine&&it.cl!=null?'<div class="paper wide"><div class="lab">클리사 지오폴리틱스의 판단 · '+it.cl+'%</div><div class="why" style="margin:0">'+esc(c.why)+'</div></div></div>':'<div class="card lock wide"><div><div class="ck">CLASSIFIED</div><div class="ct">🔒 클리사 지오폴리틱스의 판단과 근거</div></div><div class="cm">판단을 보고하면 공개됩니다</div></div></div>')+'</div>'+
 '<button class="go red" type="button" data-go="#/c/'+c.id+'/p">'+(it.mine?'판단 고치기':'판단 보고하러 가기')+'</button>'+
 '<div class="foot">원문: '+(Array.isArray(c.src)?c.src:[]).map(function(s){return '<a href="'+s[1]+'" target="_blank" rel="noopener">'+esc(s[0])+'</a>'}).join(' · ')+'</div>';
 show(h);
 app.querySelectorAll('[data-open]').forEach(function(b){b.dataset.silent='1';b.onclick=function(){if(b.classList.contains('flipping'))return;sfx('flip');if(reduce){openCard(c,b.dataset.open);return}b.classList.add('flipping');setTimeout(function(){b.classList.remove('flipping');openCard(c,b.dataset.open)},260)}});
 app.querySelectorAll('.card.lock').forEach(function(lk){lk.onclick=function(){sfx('lock');toast('판단을 보고해야 열립니다')}});
 if(openK)openCard(c,openK,true)}
/* ── 화면: 분석실(2026-12-01 개편: 먼저 볼 자료 → 증거판 → 깊이 읽기. 운영자 지시 '더 세련되고 풍부하게') ── */
var DL={first:'먼저 볼 자료',firstE:'START HERE',crit:'‘예’로 보는 기준',latest:'가장 최근 단서',next:'다가오는 일정',meet:'상황 회의 다시 보기',board:'증거판',boardE:'EVIDENCE BOARD',up:'가능성을 높이는 근거',down:'가능성을 낮추는 근거',facts:'판단에 참고할 사실',note:'근거를 눌러 읽으면 저울에 올라갑니다. 저울은 읽은 근거의 개수만 보여 줄 뿐, 확률을 정해 주지는 않습니다.',read:'읽음',more:function(n){return n+'건 더 보기'},src:'출처',adv:function(r){return '자문관, '+r},deep:'깊이 읽기',deepE:'DEEP DIVE',count:function(a,b){return '자료 '+a+'건 중 '+b+'건 열람'},tap:'카드를 누르면 펼쳐집니다',nyes:function(n){return '높이는 근거 '+n+'건'},nno:function(n){return '낮추는 근거 '+n+'건'},even:'저울이 기울지 않았습니다.',lean:function(s){return s>0?'읽은 근거 가운데 가능성을 높이는 근거가 더 많습니다.':'읽은 근거 가운데 가능성을 낮추는 근거가 더 많습니다.'},room:'분석실',lockc:'판단을 보고하면 열립니다',lockt:'판단을 보고해야 열립니다',paper:'클리사 지오폴리틱스의 판단',paperl:'클리사 지오폴리틱스의 판단과 근거',paperc:'판단을 보고하면 공개됩니다',fix:'판단 고치기',go:'판단 보고하러 가기',orig:'원문',nf:function(n,r){return r?n+'건 중 '+r+'건 열람':n+'건'}};
function prevOf(x){var f=function(t){t=String(t||'');var m=t.match(/^[\s\S]*?[\uB2E4.?!](?=\s|$)/);t=m?m[0]:t;return t.length>70?t.slice(0,68)+'…':t};
 if(x.sub)return x.sub;if(x.list&&x.list.length)return f(x.list[0].t);if(x.nat)return x.nat.leader||'';if(x.pw)return f(x.part==='m'?(x.pw.cmd||x.pw.cap):(x.pw.comp||x.pw.who));
 var r=x.ref;if(!r)return '';if(Array.isArray(r)){var z=r[0]||{};return f(z.q||z.f||z.t||'')}return f(r.q||r.p||r.note||(r.items&&r.items[0])||'')}
function kindOf(x){var k=x.k;return k.indexOf('pb_')===0?'poll':k.indexOf('pr_')===0?'prec':k.indexOf('c_')===0?'opp':x.nat?'nat':x.pw?'pow':k==='map'?'map':k==='case'||k==='concl'?'case':k.indexOf('f_')===0?'feat':k==='acad'||k==='vids'?'school':'brief'}
function vDocs(c,openK){var it=ST[c.id]||{};if(it.state&&it.state!=='open'){location.replace('#/c/'+c.id+'/r');return}
 var cs=cardsOf(c),rd=readSet(c.id),R0=refOf(c),M=meetOf(c),locked=function(x){return x.lock&&!it.mine};
 var EV=[];c.clues.slice().sort(function(a,b){return a.d<b.d?1:-1}).forEach(function(x,i){EV.push({k:'e_'+(x.d||'')+'_'+i,side:x.dir==='y'?'y':x.dir==='n'?'n':'o',ds:x.ds,who:x.kind,t:x.t,src:x.src,nw:x.d>LASTSEEN})});
 (R0.adv||[]).forEach(function(a,i){EV.push({k:'a_'+i,side:a.lean==='y'?'y':'n',adv:1,who:DL.adv(a.r),t:a.t})});
 var deep=cs.filter(function(x){return x.dr!=='field'&&x.dr!=='adv'}),total=EV.length+deep.filter(function(x){return !locked(x)}).length;
 var isRead=function(k){return rd.indexOf(k)>=0},nread=function(){rd=readSet(c.id);return EV.filter(function(e){return isRead(e.k)}).length+deep.filter(function(x){return isRead(x.k)}).length};
 var latest=c.clues.slice().sort(function(a,b){return a.d<b.d?1:-1})[0],today=new Date(kstToday()).toISOString().slice(0,10),
  nev=(R0.events||[]).filter(function(e){return e.d&&e.d.slice(0,10)>=today}).sort(function(a,b){return a.d<b.d?-1:1})[0];
 var tag=function(s){return s==='y'?'<i class="evt y">▲</i>':s==='n'?'<i class="evt n">▼</i>':''};
 var evH=function(e){return '<button type="button" class="ev '+e.side+(isRead(e.k)?' rd':'')+(e.adv?' adv':'')+'" data-ev="'+esc(e.k)+'"><span class="eh">'+tag(e.side)+(e.ds?'<b>'+esc(e.ds)+'</b>':'')+'<span>'+esc(e.who||'')+'</span>'+(e.nw?'<em>NEW</em>':'')+'</span><span class="et">'+esc(e.t)+'</span><span class="ex">'+(e.src?'<a href="'+esc(e.src)+'" target="_blank" rel="noopener">'+DL.src+'</a>':'')+'</span></button>'};
 var col=function(side){var L=EV.filter(function(e){return e.side===side});if(!L.length)return '';var cut=4;return L.map(function(e,i){return i<cut?evH(e):evH(e).replace('class="ev','hidden class="ev')}).join('')+(L.length>cut?'<button type="button" class="evmore">'+DL.more(L.length-cut)+'</button>':'')};
 var h=bar('#/c/'+c.id+(c.flash?'':'/o'))+steps(c,3)+'<div class="fileno"><span>'+c.no+' '+DL.room+'</span><span class="dd">D-'+dday(c.due)+'</span></div><div class="case-q" style="font-size:24px;margin-bottom:4px">'+esc(c.q)+'</div>'+crumb(c)+
  '<div class="readc"><span id="rdc">'+DL.count(total,nread())+'</span><span>'+DL.tap+'</span></div>';
 h+='<section class="dsec"><div class="dsh"><b>'+DL.first+'</b><span>'+DL.firstE+'</span></div><div class="first">'+
  '<div class="fc crit"><div class="fl">'+DL.crit+'</div><p>'+esc(c.crit)+'</p></div>'+
  (latest?'<div class="fc lat"><div class="fl">'+DL.latest+' <span>'+esc(latest.ds)+'</span></div><p>'+tag(latest.dir)+esc(latest.t)+'</p></div>':'')+
  (nev?'<div class="fc cal"><div class="fl">'+DL.next+' <span>'+esc(/^\d{4}-\d\d-\d\d$/.test(nev.d)?kmd(nev.d):nev.d)+'</span></div><p>'+esc(nev.t)+'</p></div>':'')+
  (M?'<button type="button" class="fc mt" data-go="#/c/'+c.id+'/m"><div class="fl">'+DL.meet+'</div><p>'+esc(M.voices.map(function(v){return v.who}).slice(0,4).join(', '))+'</p></button>':'')+'</div></section>';
 var ny=EV.filter(function(e){return e.side==='y'}).length,nn=EV.filter(function(e){return e.side==='n'}).length;
 h+='<section class="dsec"><div class="dsh"><b>'+DL.board+'</b><span>'+DL.boardE+'</span></div><div class="scale"><svg viewBox="0 0 320 120" aria-hidden="true"><path d="M160 22 L160 104" class="sp"/><path d="M128 110 L192 110" class="sp"/><g id="beam"><path d="M40 30 L280 30" class="sb"/><path d="M40 30 L22 66 L58 66 Z" class="sw y"/><path d="M280 30 L262 66 L298 66 Z" class="sw n"/><text x="40" y="86" class="sn y" id="sny">0</text><text x="280" y="86" class="sn n" id="snn">0</text></g><circle cx="160" cy="30" r="6" class="sc"/></svg><div class="slab" id="slab"></div></div>'+
  '<div class="evcols"><div class="evc"><div class="evh y">▲ '+DL.up+' <span>'+ny+'</span></div>'+col('y')+'</div><div class="evc"><div class="evh n">▼ '+DL.down+' <span>'+nn+'</span></div>'+col('n')+'</div></div>'+
  (EV.filter(function(e){return e.side==='o'}).length?'<div class="evh o">'+DL.facts+'</div><div class="evo">'+col('o')+'</div>':'')+'<p class="snote">'+DL.note+'</p></section>';
 h+='<section class="dsec"><div class="dsh"><b>'+DL.deep+'</b><span>'+DL.deepE+'</span></div>';
 var nd=0;DRAWERS.forEach(function(dw){if(dw[0]==='field'||dw[0]==='adv')return;var L=deep.filter(function(x){return x.dr===dw[0]});if(!L.length)return;var rr=L.filter(function(x){return isRead(x.k)}).length;
  h+='<div class="drw dfold'+(nd++===0?' on':'')+'"><button type="button" class="dtg" aria-expanded="'+(nd===1)+'"><b>'+dw[1]+'</b><span class="den">'+dw[2]+'</span><span class="dct">'+DL.nf(L.filter(function(x){return !locked(x)}).length,rr)+'</span></button><div class="board">';var lastIso=null;
  if(dw[0]==='nation'){var ko=[],kf=function(x){return x.iso||x.ctn||''};L.forEach(function(x){if(ko.indexOf(kf(x))<0)ko.push(kf(x))});L=L.map(function(x,i){return[x,i]}).sort(function(a,b){return ko.indexOf(kf(a[0]))-ko.indexOf(kf(b[0]))||a[1]-b[1]}).map(function(z){return z[0]})}
  L.forEach(function(x){if(dw[0]==='nation'){var key=x.iso||x.ctn||'';if(key!==lastIso){lastIso=key;var nn2=(x.nat&&x.nat.name)||(x.ref&&x.ref.name)||x.ctn||'';if(!nn2){var o=cs.filter(function(y){return y.iso===key&&y.nat})[0];nn2=o?o.nat.name:''}h+='<div class="ctry">'+esc(nn2)+'</div>'}}
   if(locked(x)){h+='<button class="card lock'+(x.k==='concl'||x.k==='map'?' wide':'')+'" type="button" data-locked="1"><div><div class="ck">CLASSIFIED</div><div class="ct">🔒 '+esc(x.t)+'</div></div><div class="cm">'+DL.lockc+'</div></button>';return}
   h+='<button class="card dk-'+kindOf(x)+(isRead(x.k)?' read':'')+(x.k==='map'||x.k==='concl'?' wide':'')+'" type="button" data-open="'+x.k+'"><div><div class="ck">'+x.ck+'</div><div class="ct">'+esc(x.t)+'</div></div><div class="cm">'+esc(prevOf(x))+'</div>'+'</button>'});
  h+='</div></div>'});
 h+='</section><div class="drw"><div class="board">';
 h+=(it.mine&&it.cl!=null?'<div class="paper wide"><div class="lab">'+DL.paper+' '+it.cl+'%</div><div class="why" style="margin:0">'+esc(c.why)+'</div></div></div>':'<div class="card lock wide"><div><div class="ck">CLASSIFIED</div><div class="ct">🔒 '+DL.paperl+'</div></div><div class="cm">'+DL.paperc+'</div></div></div>')+'</div>'+
 '<button class="go red" type="button" data-go="#/c/'+c.id+'/p">'+(it.mine?DL.fix:DL.go)+'</button>'+
 '<div class="foot">'+DL.orig+': '+(Array.isArray(c.src)?c.src:[]).map(function(s){return '<a href="'+s[1]+'" target="_blank" rel="noopener">'+esc(s[0])+'</a>'}).join(', ')+'</div>';
 show(h);
 var tilt=function(){var ry=EV.filter(function(e){return e.side==='y'&&isRead(e.k)}).length,rn=EV.filter(function(e){return e.side==='n'&&isRead(e.k)}).length,a=Math.max(-14,Math.min(14,(rn-ry)*4));
  var bm=document.getElementById('beam');if(bm){bm.style.transform='rotate('+a+'deg)';document.getElementById('sny').textContent=ry;document.getElementById('snn').textContent=rn}
  var sl=document.getElementById('slab');if(sl)sl.textContent=DL.nyes(ry)+', '+DL.nno(rn)+'. '+(ry===rn?DL.even:DL.lean(ry-rn));var rc=document.getElementById('rdc');if(rc)rc.textContent=DL.count(total,nread());app.querySelectorAll('.dfold').forEach(function(d){var q=d.querySelector('.dct');if(q)q.textContent=DL.nf(d.querySelectorAll('.card[data-open]').length,d.querySelectorAll('.card.read[data-open]').length)})};
 tilt();
 app.querySelectorAll('[data-ev]').forEach(function(b){b.onclick=function(e){if(e.target.closest('a'))return;var k=b.dataset.ev;b.classList.toggle('on');if(!isRead(k)){markRead(c.id,k);rd=readSet(c.id);b.classList.add('rd');sfx('flip');tilt()}}});
 app.querySelectorAll('.dtg').forEach(function(t){t.onclick=function(){var d=t.parentNode;d.classList.toggle('on');t.setAttribute('aria-expanded',d.classList.contains('on'));sfx('click')}});
 app.querySelectorAll('.evmore').forEach(function(m){m.onclick=function(){m.parentNode.querySelectorAll('.ev[hidden]').forEach(function(x){x.hidden=false});m.remove();sfx('click')}});
 app.querySelectorAll('[data-open]').forEach(function(b){b.dataset.silent='1';b.onclick=function(){if(b.classList.contains('flipping'))return;sfx('flip');if(reduce){openCard(c,b.dataset.open);setTimeout(tilt,50);return}b.classList.add('flipping');setTimeout(function(){b.classList.remove('flipping');openCard(c,b.dataset.open);setTimeout(tilt,50)},260)}});
 app.querySelectorAll('.card.lock').forEach(function(lk){lk.onclick=function(){sfx('lock');toast(DL.lockt)}});
 if(openK){var eb=app.querySelector('[data-ev="'+openK+'"]');if(eb){eb.click();eb.scrollIntoView({block:'center'})}else{var ob=app.querySelector('[data-open="'+openK+'"]');if(ob)ob.closest('.dfold').classList.add('on');openCard(c,openK,true)}}}
var CMAX=4;/* 단서·브리핑 전문은 처음 4건만, 나머지는 'N건 더 보기'(2026-12-01) */
function fold(root){
 root.querySelectorAll('.rs > p').forEach(function(p){if(p.children.length>1)return;var t=p.textContent;if(t.length<150)return;var m=t.match(/^([\s\S]+?(?:다|요)(?:\([^)]*\))?\.)\s+([\s\S]+)$/);if(!m||m[1].length>t.length-30)return;
  var tail=p.innerHTML.slice(p.innerHTML.indexOf(esc(m[2]).slice(0,12)));if(tail===p.innerHTML)return;p.innerHTML=esc(m[1])+' <span class="more" hidden>'+tail+'</span><button class="rdmore" type="button">이어서 읽기</button>'});
 root.querySelectorAll('.rs > ul, .rs > ol').forEach(function(l){var li=l.children;if(li.length<=4)return;var n=li.length-3;for(var i=3;i<li.length;i++)li[i].hidden=true;var b=document.createElement('button');b.type='button';b.className='rdmore';b.textContent=n+'개 더 보기';b.onclick=function(){for(var i=3;i<li.length;i++)li[i].hidden=false;b.remove();sfx('click')};l.after(b)});
 root.querySelectorAll('.rdmore').forEach(function(b){if(b.onclick)return;b.onclick=function(){var s=b.previousElementSibling;if(s){s.hidden=false;}b.remove();sfx('click')}});
 var pr=root.querySelectorAll('.prec');if(pr.length>1)pr.forEach(function(d,i){if(!i)return;d.classList.add('shut');var h=document.createElement('button');h.type='button';h.className='rdmore pshut';h.textContent='펼쳐 보기';d.appendChild(h);h.onclick=function(){d.classList.remove('shut');h.remove();sfx('page')}})}
function openCard(c,k,quiet){var x=cardsOf(c).filter(function(y){return y.k===k})[0];if(!x)return;var ov=document.createElement('div');ov.className='ov sheet';document.body.appendChild(ov);var box=ov;
 var body='';
 if(k==='mean')body=c.meaning.stake.map(function(s){return '<p>'+esc(s)+'</p>'}).join('')+'<div style="font:500 12px var(--mono);color:var(--muted)">클리사 지오폴리틱스 해설</div>';
 else if(k==='map'){var mc=mapCells(c),gs=[];mc.forEach(function(y){if(gs.indexOf(y.g)<0)gs.push(y.g)});gs.sort(function(a,b){return(a==='KOR'?-2:a==='USA'?-1:0)-(b==='KOR'?-2:b==='USA'?-1:0)});
  body='<p style="font-size:14.5px;color:var(--ink-2)">이 사건의 무대('+esc(c.tree.fp.map(fpName).join(' · '))+')에서 벌어지는 일이 어떤 경로로 어느 나라 사람들의 생활에 영향을 주는지, 클리사 지오폴리틱스 나비효과 지도의 판단을 그대로 옮겼습니다.</p><div class="chips">'+gs.map(function(g,i){return '<button type="button" data-g="'+g+'" class="'+(i?'':'on')+'">'+esc(LK.L.gs[g]||g)+'</button>'}).join('')+'</div><div id="cells"></div>'+
  '<div style="font:500 12px var(--mono);color:var(--muted);margin-top:12px">나비효과 지도 기준일 '+esc(LK.asof)+' · <a href="/links/">전체 지도 보기</a>'+(c.tree.fc?' · <a href="/forecast/'+c.tree.fc+'/">이 전망의 기록 보기</a>':'')+' · <a href="/case/'+c.tree.case+'/">사안 분석 전체 보기</a></div>';}
 else if(x.nat){var n=x.nat,sec=function(t,b){return b?'<div class="rs"><h5>'+t+'</h5>'+b+'</div>':''},ul=function(a){return a&&a.length?'<ul>'+a.map(function(z){return '<li>'+esc(z)+'</li>'}).join('')+'</ul>':''};
  body=x.part==='s'?'':sec('지도자','<p>'+esc(n.leader)+'</p>')+sec('현재 상황','<p>'+esc(n.sit)+'</p>')+
  sec('이 사안을 보는 눈',n.frame?'<p>'+esc(n.frame)+'</p>':'')+sec('전략 방향',(n.strategy?'<p>'+esc(n.strategy)+'</p>':'')+ul(n.goals))+sec('넘지 않으려는 선',ul(n.red));
  if(x.part==='s')body+=sec('최근 신호',n.signals&&n.signals.length?'<ul class="sig">'+n.signals.map(function(z){return '<li><span class="w '+z.w+'">'+(z.w==='did'?'행동':'발언')+'</span><b>'+esc(z.k||'')+'</b> '+esc(z.t)+' <i>'+esc(z.d||'')+'</i></li>'}).join('')+'</ul>':'')+
  sec('전략의 동인',n.driver?'<p>'+esc(n.driver)+'</p>':'')+sec('주시할 신호',ul(n.watch));
  if(n.cu)body+='<div class="rl"><a href="'+n.cu+'" target="_blank" rel="noopener">나라 분석 전체 보기</a>'+(n.pu?' · <a href="'+n.pu+'" target="_blank" rel="noopener">권력 구조</a>':'')+(n.lu?' · <a href="'+n.lu+'" target="_blank" rel="noopener">'+esc(n.ln||'결정권자')+'</a>':'')+'</div>'}
 else if(x.pw){var w=x.pw,sc=function(t,b){return b?'<div class="rs"><h5>'+t+'</h5><p>'+esc(b)+'</p></div>':''};
  body=x.part==='m'?sc('군 통수 체계',w.cmd)+sc('군사력',w.cap)+(w.mu?'<div class="rl"><a href="'+w.mu+'" target="_blank" rel="noopener">'+esc(w.mt||'군')+' 전체 보기</a></div>':''):
  sc('현재 정치 지형',w.comp)+sc('누가 움직이나',w.who)+(w.issue?'<div class="rs"><h5>이 사안의 쟁점 · '+esc(w.issue.h)+'</h5><p>'+esc(w.issue.p)+'</p></div>':'')+(w.pu?'<div class="rl"><a href="'+w.pu+'" target="_blank" rel="noopener">'+esc(w.t||'권력 구조')+' 전체 보기</a></div>':'')}
 else if(k==='events')body=x.ref.map(function(z){return '<div class="rs"><h5>'+esc(/^\d{4}-\d\d-\d\d$/.test(z.d)?kmd(z.d):z.d)+'</h5><p>'+esc(z.t)+(z.src?' <span style="color:var(--muted);font-size:13px">('+esc(z.src)+')</span>':'')+'</p></div>'}).join('')+'<p style="font-size:13.5px;color:var(--ink-2)">이 날짜 전후로 판단을 바꿀 소식이 나올 수 있습니다.</p>';
 else if(k.indexOf('pr_')===0)body=x.ref.map(function(z){return '<div class="prec"><div class="pe">'+esc(z.pe)+'</div>'+(z.f?'<div class="rs"><h5>무슨 일이었나</h5><p>'+esc(z.f)+'</p></div>':'')+(z.o?'<div class="rs"><h5>어떻게 끝났나</h5><p>'+esc(z.o)+'</p></div>':'')+(z.w?'<div class="rs"><h5>결과를 결정지은 요인</h5><p>'+esc(z.w)+'</p></div>':'')+(z.df?'<div class="rs"><h5>현재와 다른 점</h5><p>'+esc(z.df)+'</p></div>':'')+'</div>'}).join('');
 else if(k.indexOf('c_')===0){var cx=x.ref;body='<p style="font-size:14px;color:var(--ink-2)">'+esc(cx.note)+'</p><div class="rs"><h5>그 나라가 앞세우는 목표</h5><ul>'+cx.goals.map(function(z){return '<li>'+esc(z)+'</li>'}).join('')+'</ul></div><div class="rs"><h5>그 나라 처지에서 본 선택의 순서</h5><ol>'+cx.ranked.map(function(z){return '<li>'+esc(z)+'</li>'}).join('')+'</ol></div>'+(cx.read?'<div class="rs"><h5>클리사 지오폴리틱스의 해석</h5><p>'+esc(cx.read)+'</p></div>':'')}
 else if(k.indexOf('pb_')===0)body=x.ref.map(function(z){return '<div class="prec"><div class="pe">'+esc(z.who.replace(/ · /g,', '))+'</div><p class="rt" style="font-size:18px!important">'+esc(z.q)+'</p><div class="rs"><h5>'+esc(z.u||'추이')+'</h5><p style="font-family:var(--mono)">'+esc(z.se)+'</p></div>'+(z.rd?'<div class="rs"><h5>읽는 법</h5><p>'+esc(z.rd)+'</p></div>':'')+(z.la?'<div class="cap" style="font-size:12.5px;color:var(--muted)">최근 조사: '+esc(z.la)+'</div>':'')+'</div>'}).join('');
 else if(k==='case'){var r=x.ref;body='<p class="rt">'+esc(r.t)+'</p>'+(r.q?'<div class="rs"><h5>핵심 질문</h5><p>'+esc(r.q)+'</p></div>':'')+(r.eq?'<div class="rs"><h5>맞물린 구조</h5><p>'+esc(r.eq)+'</p></div>':'')+(r.a?'<div class="rs"><h5>한국에 대한 함의</h5><p>'+esc(r.a)+'</p></div>':'')+
  (r.ins&&r.ins.length?'<div class="rs"><h5>클리사 지오폴리틱스의 통찰</h5><ul>'+r.ins.map(function(z){return '<li>'+esc(z)+'</li>'}).join('')+'</ul></div>':'')+'<div class="rl"><a href="'+r.u+'" target="_blank" rel="noopener">사안 분석 전체 보기</a></div>'}
 else if(k==='concl'){var r2=x.ref;body=r2.items.map(function(z){return '<div class="rs"><p>'+esc(z)+'</p></div>'}).join('')+'<div class="rl"><a href="'+r2.u+'" target="_blank" rel="noopener">사안 분석 전체 보기</a></div>'}
 else if(k.indexOf('f_')===0){var f=x.ref;body='<p class="rt">'+esc(f.t)+'</p><div class="rs"><p>'+esc(f.p)+'</p></div><div class="rl"><a href="'+f.u+'" target="_blank" rel="noopener">특집 전문 보기</a>'+(f.v?' · <a href="'+f.u+'" target="_blank" rel="noopener">'+esc(f.v)+'</a>':'')+'</div>'}
 else if(k==='acad')body='<p style="font-size:14.5px;color:var(--ink-2)">이 사건을 판단할 때 쓸 수 있는 이론과 사례를 다룬 클리사 아카데미 강의입니다.</p>'+x.ref.map(function(z){return '<a class="rk2" href="'+z.u+'" target="_blank" rel="noopener"><span>강의</span>'+esc(z.t)+'</a>'}).join('');
 else if(k==='vids')body=x.ref.map(function(z){return '<a class="rk2" href="'+z.u+'" target="_blank" rel="noopener"><span>영상</span>'+esc(z.t)+'<i>'+esc(z.l||'')+'</i></a>'}).join('');
 else if(k.indexOf('a_')===0){var av=x.ref,mineA=(ST[c.id]||{}).mine;body='<div class="advh '+av.lean+'">'+(av.lean==='y'?'▲ 가능성을 높게 봅니다':'▼ 가능성을 낮게 봅니다')+'</div><div class="rs"><p>'+esc(av.t)+'</p></div>'+(mineA?'<div class="advp">이 자문관의 판단 <b>'+av.p+'%</b></div>':'<div class="advp lock">🔒 이 자문관의 확률은 판단을 보고하면 공개됩니다</div>')+'<p style="font-size:12.5px;color:var(--muted)">자문관은 클리사 지오폴리틱스의 자료를 바탕으로 관점별 의견을 정리한 가상의 인물입니다.</p>'}
 else if(k==='crit')body='<p>'+esc(c.crit)+'</p><p style="font-size:14px;color:var(--ink-2)">결과는 이 기준에 맞는 공식 발표로만 확정합니다.</p>';
 else body=x.list.map(function(y,i){return '<div class="cable"'+(i>=CMAX?' hidden':'')+'><div class="h"><span>'+(y.d>LASTSEEN?'<span class="newtag">새 단서</span> ':'')+'전문 '+(i+1)+'/'+x.list.length+'</span><span>'+esc(y.ds)+'</span></div><div class="m"><b>출처 종류</b><span>'+esc(y.kind)+'</span></div><div class="t" data-t="'+i+'"></div>'+(y.u?'<a class="src2" href="'+y.u+'" target="_blank" rel="noopener">브리핑 원문 보기</a>':'')+'<span class="dirst '+y.dir+'">'+(y.dir==='y'?'▲ ‘예’ 근거':y.dir==='n'?'▼ ‘아니오’ 근거':(x.cls==='k-ref'?'정세 보고':'배경'))+'</span></div>'}).join('')+(x.list.length>CMAX?'<button class="morebtn" type="button" id="cbm">'+(x.list.length-CMAX)+'건 더 보기</button>':'');
 box.innerHTML='<div class="open"><div class="oh"><span>'+x.t+'</span><button type="button" data-close>닫기 ✕</button></div><div class="ob">'+body+'<button class="go" type="button" data-close2>분석실로 돌아가기</button></div></div>';fold(box);
 var close=function(){if(TYPING)TYPING.finish();ov.remove()};box.querySelector('[data-close]').onclick=close;box.querySelector('[data-close2]').onclick=close;ov.addEventListener('click',function(e){if(e.target===ov)close();else if(TYPING&&!e.target.closest('button'))TYPING.finish()});
 if(k==='map'){var drawG=function(g){var L=mapCells(c).filter(function(y){return y.g===g});box.querySelector('#cells').innerHTML=L.map(function(y){var f=(c.tree.pathsFocus||[]).indexOf(y.path)>=0;return '<div class="cell'+(f?' focus':'')+'"><div class="ph"><span class="pb">'+esc(y.path)+'</span><span class="cf">'+(CONF[y.conf]||'')+'</span></div><div class="mm">'+esc(y.m)+'</div>'+(y.b?'<details><summary>근거와 출처</summary><div class="bb">'+esc(y.b)+(y.s.length?'<br>'+y.s.map(function(u){return '<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(u.replace(/^https?:\/\//,'').slice(0,48))+'…</a>'}).join('<br>'):'')+'</div></details>':'')+'</div>'}).join('');sfx('wire')};
  box.querySelectorAll('[data-g]').forEach(function(b){b.onclick=function(){box.querySelectorAll('[data-g]').forEach(function(z){z.classList.toggle('on',z===b)});drawG(b.dataset.g)}});
  var g0=box.querySelector('[data-g]');if(g0)drawG(g0.dataset.g)}
 markRead(c.id,k);var card=app.querySelector('[data-open="'+k+'"]');if(card)card.classList.add('read');
 var rc=app.querySelector('.readc span');if(rc){var rd=readSet(c.id),cs=cardsOf(c);rc.textContent='자료 '+cs.filter(function(z){return !(z.lock&&!(ST[c.id]||{}).mine)}).length+'건 중 '+cs.filter(function(z){return rd.indexOf(z.k)>=0}).length+'건 열람'}
 if(x.list){sfx('wire');var i=0;var cbm=box.querySelector('#cbm');if(cbm)cbm.onclick=function(){if(TYPING)TYPING.finish();box.querySelectorAll('.cable[hidden]').forEach(function(e){e.hidden=false});x.list.forEach(function(y,j){if(j<CMAX)return;var el=box.querySelector('[data-t="'+j+'"]');el.textContent=y.t;el.parentNode.querySelector('.dirst').classList.add('show')});cbm.remove();sfx('page')};
  (function next(){if(i>=x.list.length||i>=CMAX)return;var el=box.querySelector('[data-t="'+i+'"]'),st=el.parentNode.querySelector('.dirst'),txt=x.list[i].t;i++;
  if(quiet||reduce){el.textContent=txt;st.classList.add('show');next();return}
  typeIn(el,txt,70,function(){st.classList.add('show');sfx('stamp');setTimeout(next,250)})})()}
 else sfx('page')}

/* ── 화면: 예측 ── */
function lab(v){return v<=10?'거의 없다':v<=30?'낮다':v<45?'조금 낮다':v<=55?'반반':v<70?'조금 높다':v<90?'높다':'거의 확실'}
function vPick(c){var it=ST[c.id]||{};if(it.state&&it.state!=='open'){location.replace('#/c/'+c.id+'/r');return}
 var had=!!it.mine,p0=had?it.mine.p:50,f=remain(it);
 show(bar(had?'#/c/'+c.id+'/r':'#/c/'+c.id+(c.flash?'':'/d'))+steps(c,4)+'<div class="fileno"><span>'+c.no+' · '+(had?'판단 고치기':'판단 보고')+'</span><span class="dd">D-'+dday(c.due)+'</span></div><div class="case-q" style="font-size:24px">'+esc(c.q)+'</div>'+
 '<div class="dial"><div style="font:700 15px var(--sans)">'+(had?'현재 판단은 '+p0+'%입니다. 고쳐 보고할 ‘예’의 가능성은?':'당신이 보는 ‘예’의 가능성은?')+'</div><div class="big"><span class="v" id="v">'+p0+'%</span><span class="lab2" id="lab">반반</span></div>'+
 '<input type="range" min="1" max="99" step="1" value="'+p0+'" id="rg" aria-label="‘예’의 가능성"><div class="ends"><span>절대 아니다</span><span>반반</span><span>틀림없다</span></div>'+
 '<div class="stk">이 판단을 마감까지 유지하면 받는 점수</div><div class="stake"><div class="a">‘예’로 끝나면<b id="sa">0점</b></div><div class="b">‘아니오’로 끝나면<b id="sb">0점</b></div></div></div>'+
 '<div class="warn">판단은 마감 전까지 언제든 고쳐 보고할 수 있습니다. 일찍 맞힐수록 점수가 높습니다.</div><div class="warn2">남은 점수 기간 '+Math.round(f*100)+'% · 점수 기준과 조기 마감은 <button type="button" class="lnk" data-rules>운영 규칙</button>을 참고하십시오.</div>'+
 '<button class="go red" type="button" id="seal">'+(had?'판단 고치기':'판단 보고하기')+'</button><div class="msg" id="msg"></div>'+
 '<div class="cnt">'+(it.n?'현재 <b>'+it.n.toLocaleString()+'명</b>이 이 사건의 판단을 보고했습니다. ':'아직 판단을 보고한 분석관이 없습니다. 첫 번째로 보고해 보십시오. ')+(had?'':'다른 분석관의 판단은 보고한 뒤에 공개됩니다.')+'</div>');
 var r=document.getElementById('rg'),last=p0;function upd(){var p=+r.value,a=Math.round(pts(p,1)*f),b=Math.round(pts(p,0)*f);document.getElementById('v').textContent=p+'%';document.getElementById('lab').textContent=lab(p);
  document.getElementById('v').style.color=p>55?'var(--yes)':p<45?'var(--no)':'var(--ink)';document.getElementById('sa').textContent=(a>0?'+':a<0?'−':'')+Math.abs(a)+'점';document.getElementById('sb').textContent=(b>0?'+':b<0?'−':'')+Math.abs(b)+'점';
  if(Math.abs(p-last)>=3){sfx('tick');last=p}}
 r.oninput=upd;upd();
 document.getElementById('seal').onclick=function(){var b=this,msg=document.getElementById('msg'),p=+r.value,lbl=had?'판단 고치기':'판단 보고하기';
  if(had&&p===p0){msg.textContent='현재 판단과 같은 값입니다. 바꿀 값을 고른 뒤 눌러 주십시오.';return}
  b.disabled=true;b.textContent=had?'고치는 중…':'보고하는 중…';msg.textContent='';
  api('/seal',{qid:c.id,uid:UID,p:p,nick:NICK,t:Date.now()-T0}).then(function(j){
   if(!j.ok){b.disabled=false;b.textContent=lbl;msg.textContent=j.msg||(j.error==='too_fast'?'자료를 조금 더 읽은 뒤 다시 눌러 주십시오.':'보고하지 못했습니다. 다시 시도해 주십시오.');return}
   ST[c.id]=j.item;store('clisa_game_justsealed',c.id+(j.first?'|1':'|2'));location.hash='#/c/'+c.id+'/r'})}}

/* ── 화면: 내 예측·결과 ── */
function distHtml(it,p){var d=it.dist;if(!d)return '';
 if(d.n<10)return '<div class="dist"><div class="t">참여한 분석관 '+d.n+'명</div><div class="few">참여자가 10명을 넘으면 다른 분석관들의 판단 분포를 보여 드립니다.</div></div>';
 var mx=Math.max.apply(null,d.bins.concat(1)),myb=p==null?-1:Math.min(9,Math.floor((p-1)/9.9)),near=p!=null&&Math.abs(p-it.cl)<24,pos=function(v){return((v-1)/98*100).toFixed(1)+'%'},lp=function(v){return Math.max(9,Math.min(91,(v-1)/98*100)).toFixed(1)+'%'};
 var side=p==null?null:p>50?d.yes:p<50?d.no:null,minor=side!=null&&side<.3;
 return '<div class="dist"><div class="t">분석관 '+d.n.toLocaleString()+'명의 판단 분포</div><div class="hist">'+d.bins.map(function(v,i){return '<i class="'+(i===myb?'me':'')+'" style="height:'+Math.max(3,v/mx*100)+'%"></i>'}).join('')+
 '<span class="ln c" style="left:'+pos(it.cl)+'"></span>'+(p!=null?'<span class="ln m" style="left:'+pos(p)+'"></span>':'')+'<span class="mk c" style="left:'+lp(it.cl)+'">클리사 '+it.cl+'%</span>'+(p!=null?'<span class="mk m" style="left:'+lp(p)+';'+(near?'bottom:-36px':'')+'">나 '+p+'%</span>':'')+'</div>'+
 '<div class="s" style="'+(near?'margin-top:30px':'')+'">분석관의 <b>'+pct(d.yes)+'%</b>가 ‘예’일 가능성을 51% 이상으로 봤고, 중간값은 <b>'+d.median+'%</b>입니다.'+(p!=null?' 분석관의 '+pct(d.below)+'%는 당신보다 ‘예’일 가능성을 낮게 봤습니다.':'')+(minor?'<span class="minor">소수파</span>맞히면 분석관 대부분을 이깁니다.':'')+'</div></div>'}
function advBox(c,p){var A=refOf(c).adv||[];if(!A.length||p==null)return '';return '<div class="paper advbox"><div class="lab">자문단의 판단</div>'+A.map(function(a){return '<div class="advrow"><span>'+esc(a.r)+'</span><b class="'+a.lean+'">'+a.p+'%</b></div>'}).join('')+'<div class="advrow me"><span>나</span><b>'+p+'%</b></div></div>'}
function countUp(el,to,ms){if(reduce||!el){if(el)el.textContent=to;return}var t0=performance.now(),from=0;(function f(t){var k=Math.min(1,(t-t0)/ms);el.textContent=Math.round(from+(to-from)*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})(t0)}
function vResult(c){var it=ST[c.id];if(!it){location.replace('#/c/'+c.id);return}
 var p=it.mine?it.mine.p:null,js=(store('clisa_game_justsealed')||'').split('|'),just=js[0]===c.id,first=js[1]==='1',open=!it.state||it.state==='open',h=bar('#/cases')+steps(c,5)+'<div class="fileno"><span>'+c.no+'</span><span class="dd">'+(it.outcome==null?'결과까지 D-'+dday(c.due):'종결')+'</span></div><div class="case-q" style="font-size:24px">'+esc(c.q)+'</div>';
 var med=it.dist&&it.dist.median!=null?it.dist.median:p;
 if(p!=null){h+=(just?'<span class="bigstamp">'+(first?'판단 보고':'수정 보고')+'</span>':'')+'<div class="vs"><div class="p"><b data-cu="'+p+'">'+(just?0:p)+'</b><span>나 (%)</span></div><div class="x">VS</div><div class="p cl"><b data-cu="'+med+'">'+(just?0:med)+'</b><span>분석관 중간값 (%)</span></div></div>';
  h+='<div class="mymeta">첫 보고 '+kst(it.mine.at)+(it.mine.k>1?' · '+(it.mine.k-1)+'회 수정 · 마지막 수정 '+kst(it.mine.up):'')+'</div>';
  if(it.mine.void)h+='<div class="duel">당신의 판단은 조기 마감 시각 이후에 보고되어 점수에 반영되지 않습니다.</div>';
  else if(it.outcome==null){var diff=p-med;h+='<div class="duel">'+(Math.abs(diff)<3?'분석관 중간값과 거의 같은 판단입니다. 결과와 상관없이 순위는 중간쯤에 머뭅니다.':diff>0?'분석관 중간값보다 ‘예’일 가능성을 '+diff+'%p 더 높게 봤습니다. 결과가 ‘예’면 분석관 대부분을 앞섭니다.':'분석관 중간값보다 ‘예’일 가능성을 '+(-diff)+'%p 더 낮게 봤습니다. 결과가 ‘아니오’면 분석관 대부분을 앞섭니다.')+'</div>'}}
 if(cutOn(it))h+='<div class="paper cut"><div class="lab">보고 접수 조기 마감 · '+kst(it.cut_at)+'</div>'+(it.note?'<div style="font:600 16px/1.6 var(--sans)">'+esc(it.note)+'</div>':'')+'<div class="crit">결과를 사실상 결정짓는 공식 발표가 나와 이 시각에 보고 접수를 마감했습니다. 이후에 보고하거나 고친 판단은 점수 계산에서 제외합니다.</div></div>';
 if(p==null&&it.miss)h+='<div class="paper miss"><div class="lab">보고 누락 · −'+Math.abs(it.miss)+'점</div><div style="font:600 16px/1.6 var(--sans)">이 사건에 판단을 보고하지 않아 7점이 감점되었습니다.</div><div class="crit">게임에서 첫 판단을 보고한 뒤에 하달된 사건에 마감까지 판단을 보고하지 않으면, 결과가 나올 때 7점을 잃습니다.</div></div>';
 if(p==null)h+='<div class="paper"><div class="lab">보고 접수 마감</div><div style="font:600 16px var(--sans)">클리사 지오폴리틱스의 판단은 <b>'+it.cl+'%</b>였습니다.</div></div>';
 if(it.outcome===0||it.outcome===1){var o=it.outcome,cl=it.result?it.result.cl_pts:null;
  if(p!=null&&!it.mine.void){var mp=it.mine.pts,rs=it.result||{},up=rs.better!=null?Math.max(1,pct(rs.better)):null;h+='<div class="result '+(mp>0?'win':'lose')+'"><div class="h">결과: '+(o?'예':'아니오')+(up!=null?' · 분석관 '+(rs.n||0).toLocaleString()+'명 중 상위 '+up+'%':'')+'</div><div class="pt">'+(mp>0?'+':mp<0?'−':'')+Math.abs(mp)+'</div><div class="s">점 · 판단이 걸려 있던 기간에 비례해 매긴 점수입니다.</div><div class="s2">참고: 클리사 지오폴리틱스 '+(cl>0?'+':cl<0?'−':'')+Math.abs(cl)+'점</div></div>'}
  else h+='<div class="paper"><div class="lab">결과</div><div style="font:400 26px var(--head)">'+(o?'예':'아니오')+'</div><div class="crit">'+esc(kmd(it.resolved_at)||it.resolved_at||'')+' 확정</div></div>'}
 h+=distHtml(it,p)+advBox(c,p)+'<div class="paper"><div class="lab">클리사 지오폴리틱스의 근거</div><div class="why" style="margin:0">'+esc(c.why)+'</div></div>';
 if(p!=null||!open)h+=notesBox(c,it);
 if(p!=null&&open)h+='<div class="nav2"><button class="ghost" type="button" data-go="#/c/'+c.id+'/d">분석실 다시 보기</button><button class="go red" type="button" data-go="#/c/'+c.id+'/p">판단 고치기</button></div>';
 if(p!=null)h+=pushBox();
 if(p!=null)h+='<button class="go" type="button" id="share">'+(it.outcome==null?'친구에게 이 사건 보내기':'결과 카드 보내기')+'</button>';
 h+='<div class="nav2"><button class="ghost" type="button" data-go="#/cases">사건 목록</button><button class="go red" type="button" data-go="'+nextCase(c.id)+'">'+(nextCase(c.id)==='#/id'?'내 페이지 보기':'다음 사건 파일')+'</button></div>';
 show(h,just?'shake':'');
 if(just){store('clisa_game_justsealed','');sfx('stamp');setTimeout(function(){app.querySelectorAll('[data-cu]').forEach(function(e){countUp(e,+e.dataset.cu,900)});sfx('wire')},450);toast(first?'판단을 보고했습니다':'판단을 고쳐 보고했습니다');
  if(first&&!NICK&&!store('clisa_game_nickask')){store('clisa_game_nickask','1');var here=location.hash;setTimeout(function(){if(location.hash!==here)return;location.hash='#/id';toast('인사 발령 공지에 실릴 게임용 성명을 등록해 주십시오')},2600)}}
 if(it.outcome!=null&&p!=null&&!it.mine.void&&!store('clisa_game_seenres_'+c.id)){store('clisa_game_seenres_'+c.id,'1');sfx(it.mine.pts>it.result.cl_pts?'win':'lose');checkPromo()}
 var sb=document.getElementById('share');if(sb)sb.onclick=function(){share(c,it)};pushUi(true);if(document.getElementById('nts')){wireNotes(c,it);loadNotes(c,it)}}
function nextCase(id){var L=D.cases.slice().sort(byNo);for(var i=0;i<L.length;i++){var c=L[i],it=ST[c.id]||{};if(c.id!==id&&!it.mine&&(!it.state||it.state==='open'))return '#/c/'+c.id}return '#/id'}

/* ── 공유 카드(그림) ── */
function cardImage(c,it){var W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
 x.fillStyle='#0B1220';x.fillRect(0,0,W,H);x.fillStyle='#E8EEF7';x.fillRect(60,60,W-120,8);x.fillRect(60,76,W-120,3);
 x.font='500 30px "IBM Plex Mono", monospace';x.fillText('CLISA INTELLIGENCE · LIVE',60,130);x.textAlign='right';x.fillText(c.no,W-60,130);x.textAlign='left';
 x.font='400 128px "Bebas Neue", sans-serif';x.fillText('WORLD OF',60,240);x.fillText('INTELLIGENCE',60,350);
 x.save();x.translate(870,248);x.rotate(-0.12);x.font='400 72px "Bebas Neue", sans-serif';var sw=x.measureText('LIVE').width;x.strokeStyle='#FF3B47';x.lineWidth=7;x.strokeRect(-sw/2-26,-48,sw+52,96);x.lineWidth=2;x.strokeRect(-sw/2-15,-37,sw+30,74);x.fillStyle='#FF3B47';x.textAlign='center';x.textBaseline='middle';x.fillText('LIVE',0,5);x.restore();x.textAlign='left';x.textBaseline='alphabetic';
 x.fillStyle='#E8EEF7';x.font='400 62px "Black Han Sans", sans-serif';var words=c.q.split(' '),line='',y=440;words.forEach(function(w){var t=line?line+' '+w:w;if(x.measureText(t).width>W-120){x.fillText(line,60,y);y+=80;line=w}else line=t});x.fillText(line,60,y);
 y+=120;x.fillStyle='#131D33';x.strokeStyle='#33415C';x.lineWidth=4;x.fillRect(60,y,450,300);x.strokeRect(60,y,450,300);x.fillStyle='#1F4FD8';x.fillRect(570,y,450,300);
 x.fillStyle='#E8EEF7';x.font='400 190px "Bebas Neue", sans-serif';x.textAlign='center';x.fillText(it.mine.p+'%',285,y+210);x.fillStyle='#fff';x.fillText((it.dist&&it.dist.median!=null?it.dist.median:it.mine.p)+'%',795,y+210);
 x.font='500 30px "IBM Plex Mono", monospace';x.fillStyle='#AEBBD1';x.fillText('나',285,y+270);x.fillStyle='#C9D3E6';x.fillText('분석관 중간값',795,y+270);x.textAlign='left';
 y+=380;x.fillStyle='#FF3B47';x.font='400 70px "Black Han Sans", sans-serif';
 if(it.outcome==null||it.mine.void)x.fillText(it.outcome==null?'결과까지 D-'+dday(c.due):'결과: '+(it.outcome?'예':'아니오'),60,y);else{var bt=it.result&&it.result.better!=null?Math.max(1,pct(it.result.better)):null;x.fillText((it.outcome?'결과: 예':'결과: 아니오')+' · '+(it.mine.pts>0?'+':it.mine.pts<0?'−':'')+Math.abs(it.mine.pts)+'점'+(bt!=null?' · 상위 '+bt+'%':''),60,y)}
 x.fillStyle='#E8EEF7';x.font='600 40px "Pretendard Variable", sans-serif';x.fillText((NICK||'이름 없는 분석관')+' · '+me().rank[1],60,y+80);
 x.font='500 34px "IBM Plex Mono", monospace';x.fillText('clisa.ai/game',60,H-80);return cv}
function share(c,it){var url='https://clisa.ai/game/'+(c.slug?'c/'+c.slug+'/':''),text=(it.outcome==null||it.mine.void)?c.q+' 나는 ‘예’일 가능성을 '+it.mine.p+'%로 봤다. 당신의 판단은? — World of Intelligence · 클리사 지오폴리틱스':c.q+' 나 '+it.mine.p+'% · 결과 '+(it.outcome?'예':'아니오')+' · '+(it.mine.pts>0?'+':it.mine.pts<0?'−':'')+Math.abs(it.mine.pts)+'점'+(it.result&&it.result.better!=null?' · 분석관 상위 '+Math.max(1,pct(it.result.better))+'%':'')+' — World of Intelligence';
 var cv=cardImage(c,it);cv.toBlob(function(blob){var file=blob&&window.File?new File([blob],'clisa-game-'+c.id+'.png',{type:'image/png'}):null;
  if(file&&navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],text:text+' '+url}).catch(function(){});return}
  if(navigator.share){navigator.share({title:'World of Intelligence',text:text,url:url}).catch(function(){});return}
  if(blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='clisa-game-'+c.id+'.png';a.click()}
  if(navigator.clipboard)navigator.clipboard.writeText(text+' '+url).then(function(){toast('결과 카드를 저장하고 문구를 복사했습니다')},function(){toast('결과 카드를 저장했습니다')})},'image/png')}

/* ── 화면: 신분증·인사 발령 공지 ── */
/* ── 분석관 판단 근거·공감·댓글·팔로우(2026-12-01 '나안') ──
   다른 분석관의 판단과 근거는 그 사건에 내가 판단을 보고한 뒤이거나 마감 뒤에만 보인다(서버가 막음). */
function ini(n){n=String(n||'?').trim();return esc(n.charAt(0)||'?')}
function avi(nick,mine,pid){return mine?'<span class="pav s">'+photoHtml()+'</span>':avp(pid,nick,'s')}
function ago(s){var t=(Date.now()-Date.parse(s))/1e3;if(t<60)return '방금';if(t<3600)return Math.floor(t/60)+'분 전';if(t<86400)return Math.floor(t/3600)+'시간 전';return kdt(s)}
function noteHtml(c,n){var lvb=ins(n.lv===7?7:n.lv||0);
 return '<article class="note" data-a="'+n.pid+'"><div class="ph">'+avi(n.nick,n.mine,n.pid)+'<div class="pw"><button class="who" type="button" data-u="'+n.pid+'">'+esc(n.mine?(NICK||n.nick):n.nick)+'</button> '+lvb+(n.fol?'<span class="fb">팔로우 중</span>':'')+'<small>'+ago(n.at)+'</small></div><span class="np"><small>‘예’</small>'+n.p+'%</span></div>'+
 '<div class="nt">'+esc(n.txt)+'</div><div class="na"><button type="button" class="lk'+(n.liked?' on':'')+'"'+(n.mine?' disabled':'')+'>공감 <b>'+n.likes+'</b></button><button type="button" class="cm">댓글 <b>'+n.cmts+'</b></button>'+
 (n.mine?'':'<button type="button" class="fl">'+(n.fol?'팔로우 취소':'팔로우')+'</button><button type="button" class="rp" aria-label="신고">신고</button>')+'</div><div class="cl" hidden></div></article>'}
function cmtHtml(x){return '<div class="cmt" data-id="'+x.id+'">'+avi(x.nick,x.mine,x.pid)+'<div class="cb"><button class="who" type="button" data-u="'+x.pid+'">'+esc(x.mine?(NICK||x.nick):x.nick)+'</button> '+ins(x.lv||0)+'<span>'+ago(x.at)+'</span><p>'+esc(x.txt)+'</p>'+(x.mine?'<button type="button" class="cdel">지우기</button>':'<button type="button" class="crp">신고</button>')+'</div></div>'}
function notesBox(c,it){var open=!it.state||it.state==='open',mine=it.mine;
 return '<section class="nts" id="nts"><div class="ntsh">분석관 판단 근거<span id="ntn"></span></div>'+
 (mine&&open?'<div class="nme"><textarea id="ntx" maxlength="200" rows="3" placeholder="이 판단의 근거를 한두 문장으로 남겨 주십시오. 다른 분석관에게 공개됩니다."></textarea><div class="nmr"><span id="ntc">0/200</span><button class="go" type="button" id="nsv">근거 올리기</button></div><div class="msg" id="nms"></div></div>':'')+
 '<div id="ntl"><div class="pempty">불러오는 중…</div></div></section>'}
function loadNotes(c,it){var box=document.getElementById('ntl');if(!box)return;
 api('/notes?qid='+c.id).then(function(j){if(!document.getElementById('ntl'))return;
  if(!j.ok){box.innerHTML='<div class="pempty">근거를 불러오지 못했습니다.</div>';return}
  if(j.locked){box.innerHTML='<div class="pempty">판단을 보고하면 다른 분석관의 근거를 볼 수 있습니다.</div>';return}
  var L=j.notes||[],mineN=L.filter(function(n){return n.mine})[0],tx=document.getElementById('ntx');
  if(tx&&mineN&&!tx.value){tx.value=mineN.txt;document.getElementById('nsv').textContent='근거 고치기';document.getElementById('ntc').textContent=tx.value.length+'/200'}
  document.getElementById('ntn').textContent=L.length?L.length+'건':'';
  var same=L,oth=[];/* 2026-12-03 운영자 결정: 국문·영문 근거를 언어로 나누지 않고 함께 보여 준다 */
  box.innerHTML=(same.length?same.map(function(n){return noteHtml(c,n)}).join(''):(oth.length?'':'<div class="pempty">'+(it.state&&it.state!=='open'?'이 사건에는 분석관이 남긴 근거가 없습니다.':'아직 남긴 근거가 없습니다. 첫 근거를 남겨 보십시오.')+'</div>'))+(oth.length?'<button class="ghost olang" type="button" id="olg">'+(LANG==='ko'?'영어로 남긴 근거 '+oth.length+'건 보기':'Notes in Korean ('+oth.length+')')+'</button><div id="olb" hidden>'+oth.map(function(n){return noteHtml(c,n)}).join('')+'</div>':'');
  var og=document.getElementById('olg');if(og)og.onclick=function(){var b=document.getElementById('olb');b.hidden=!b.hidden};wireNotes(c,it)})}
function wireNotes(c,it){var root=document.getElementById('nts');if(!root)return;
 var tx=document.getElementById('ntx');if(tx&&!tx._w){tx._w=1;tx.oninput=function(){document.getElementById('ntc').textContent=tx.value.length+'/200'};
  document.getElementById('nsv').onclick=function(){var b=this,ms=document.getElementById('nms'),v=tx.value.trim();if(v.length<2){ms.textContent='2자 이상 입력해 주십시오.';return}b.disabled=true;ms.textContent='';
   api('/note',{uid:UID,qid:c.id,txt:v,lang:LANG}).then(function(j){b.disabled=false;if(!j.ok){ms.textContent=j.msg||'근거를 올리지 못했습니다. 다시 시도해 주십시오.';return}sfx('stamp');toast('근거를 올렸습니다');loadNotes(c,it)})}}
 root.querySelectorAll('[data-u]').forEach(function(e){e.onclick=function(){location.hash='#/u/'+e.dataset.u}});
 root.querySelectorAll('.note').forEach(function(el){if(el._w)return;el._w=1;var a=el.dataset.a;
  var lk=el.querySelector('.lk');if(lk&&!lk.disabled)lk.onclick=function(){var on=!lk.classList.contains('on');lk.disabled=true;api('/like',{uid:UID,qid:c.id,a:a,on:on?1:0}).then(function(j){lk.disabled=false;if(!j.ok){toast(j.msg||'공감하지 못했습니다');return}lk.classList.toggle('on',!!j.liked);lk.querySelector('b').textContent=j.likes;if(on)sfx('tick')})};
  var fl=el.querySelector('.fl');if(fl)fl.onclick=function(){var on=fl.textContent==='팔로우';fl.disabled=true;api('/follow',{uid:UID,t:a,on:on?1:0}).then(function(j){fl.disabled=false;if(!j.ok){toast(j.msg||'팔로우를 처리하지 못했습니다. 다시 시도해 주십시오.');return}fl.textContent=j.fol?'팔로우 취소':'팔로우';toast(j.fol?'팔로우했습니다':'팔로우를 취소했습니다');MYP=null})};
  var rp=el.querySelector('.rp');if(rp)rp.onclick=function(){flagIt({kind:'note',qid:c.id,a:a})};
  el.querySelector('.cm').onclick=function(){var cl=el.querySelector('.cl');if(!cl.hidden){cl.hidden=true;return}cl.hidden=false;loadCmts(c,el,a)}})}
function loadCmts(c,el,a){var cl=el.querySelector('.cl');cl.innerHTML='<div class="pempty">불러오는 중…</div>';
 api('/cmts?qid='+c.id+'&a='+a).then(function(j){var L=(j.ok&&j.cmts)||[];
  cl.innerHTML=L.map(cmtHtml).join('')+'<div class="cin"><input maxlength="200" placeholder="댓글을 입력해 주십시오"><button class="go" type="button">올리기</button></div><div class="msg"></div>';
  el.querySelector('.cm b').textContent=L.length;
  cl.querySelectorAll('[data-u]').forEach(function(e){e.onclick=function(){location.hash='#/u/'+e.dataset.u}});
  cl.querySelectorAll('.crp').forEach(function(b){b.onclick=function(){flagIt({kind:'cmt',id:b.closest('.cmt').dataset.id})}});
  cl.querySelectorAll('.cdel').forEach(function(b){b.onclick=function(){api('/cmt',{uid:UID,qid:c.id,a:a,del:b.closest('.cmt').dataset.id}).then(function(){loadCmts(c,el,a)})}});
  var inp=cl.querySelector('.cin input'),go=cl.querySelector('.cin button'),ms=cl.querySelector('.msg');
  var send=function(){var v=inp.value.trim();if(v.length<2){ms.textContent='2자 이상 입력해 주십시오.';return}go.disabled=true;api('/cmt',{uid:UID,qid:c.id,a:a,txt:v,lang:LANG}).then(function(j){go.disabled=false;if(!j.ok){ms.textContent=j.msg||'근거를 올리지 못했습니다. 다시 시도해 주십시오.';return}sfx('tick');loadCmts(c,el,a)})};
  go.onclick=send;inp.onkeydown=function(e){if(e.key==='Enter')send()}})}
function flagIt(b){var ov=document.createElement('div');ov.className='ov';ov.innerHTML='<div class="order nickbox" style="text-align:left"><div class="k">신고</div><p style="font:500 14.5px/1.7 var(--sans)">비속어나 모욕, 연락처나 광고가 담긴 글, 사건과 상관없는 글은 신고해 주십시오. 신고된 글은 운영자가 확인하며, 3명이 신고한 글은 바로 감춰집니다.</p><div class="nav2"><button class="ghost" type="button" data-x>닫기</button><button class="go red" type="button" data-s>신고하기</button></div></div>';
 document.body.appendChild(ov);ov.querySelector('[data-x]').onclick=function(){ov.remove()};ov.querySelector('[data-s]').onclick=function(){b.uid=UID;api('/flag',b).then(function(j){ov.remove();toast(j.ok?'신고를 접수했습니다':'신고하지 못했습니다')})}}
/* 팔로워·팔로잉 목록 */
function followSheet(w){infoSheet(w==='ers'?'나를 팔로우하는 분석관':'내가 팔로우하는 분석관','<section id="fls"><p>불러오는 중…</p></section>');
 api('/follows?w='+w).then(function(j){var s=document.getElementById('fls');if(!s)return;var L=(j.ok&&j.list)||[];
  s.innerHTML=L.length?L.map(function(x){return '<button class="frow" type="button" data-u="'+x.pid+'">'+avp(x.pid,x.nick,'s')+'<b>'+esc(x.nick)+'</b> '+ins(x.lv||0)+'</button>'}).join(''):'<p>'+(w==='ers'?'아직 나를 팔로우하는 분석관이 없습니다.':'아직 팔로우한 분석관이 없습니다. 판단 근거에서 이름을 누르면 그 분석관의 페이지가 열립니다.')+'</p>';
  s.querySelectorAll('[data-u]').forEach(function(e){e.onclick=function(){document.querySelectorAll('.ov.sheet').forEach(function(o){o.remove()});location.hash='#/u/'+e.dataset.u}})})}
/* 다른 분석관의 페이지 */
var UPC={};
function vUser(pid){if(MYP&&MYP.pid===pid){location.replace('#/id');return}var U=UPC[pid];
 if(!U){show(bar('#/rank')+'<div class="pempty" style="padding:40px 0;text-align:center;color:#AEBBD1">불러오는 중…</div>');
  api('/u?p='+pid).then(function(j){if(!j.ok){show(bar('#/rank')+'<div class="paper">분석관을 찾지 못했습니다.</div>');return}if(j.self){location.replace('#/id');return}j.t=Date.now();UPC[pid]=j;if(location.hash==='#/u/'+pid)vUser(pid)});return}
 var lv=U.lv||0,rk=U.board&&U.board.rank?U.board.rank.toLocaleString()+'위':'—',rows=(U.items||[]).map(function(it){var c=caseById(it.id);return Object.assign({no:c?c.no:'',q2:c?c.q:it.q,n:0},it)});
 var res=rows.filter(function(r){return hitOf(r)!=null}),hits=res.filter(function(r){return hitOf(r)}).length;
 rows.sort(function(a,b){var ta=Date.parse(a.resolved_at||(a.mine&&a.mine.at)||a.end_at)||0,tb=Date.parse(b.resolved_at||(b.mine&&b.mine.at)||b.end_at)||0;return tb-ta});
 var rn=RANKS[Math.min(lv,6)];var rname=lv===7?DIRR:rn;
 var h=bar('#/rank')+'<div class="prof"><div class="pcover"><span>CLISA INTELLIGENCE BUREAU</span><span>ANALYST</span>'+emblem(170)+'</div>'+
 '<div class="phead">'+avp(pid,U.nick,'big')+'<div class="pname"><h2>'+esc(U.nick)+'</h2><button class="nick" type="button" id="phflag" hidden>'+PHT.flag+'</button></div>'+
 '<div class="prk">'+ins(lv)+' <b>'+rname[1]+'</b>'+(U.since?'<span>근무 시작일 '+kymd(U.since)+'</span>':'')+'</div>'+
 '<div class="pfol"><span>팔로워 <b id="ufc">'+U.followers+'</b></span><span>팔로잉 <b>'+U.following+'</b></span></div>'+
 '<div class="pact one"><button class="go'+(U.fol?'':' red')+'" type="button" id="ufb">'+(U.fol?'팔로우 취소':'팔로우')+'</button></div></div>'+
 '<div class="pstat"><div><b>'+(U.pts||0).toLocaleString()+'</b><span>누적 점수</span></div><div><b>'+rk+'</b><span>'+(U.board&&U.board.rank?'전체 '+U.board.of.toLocaleString()+'명 가운데':'첫 결과가 나온 뒤 집계')+'</span></div><div><b>'+rows.filter(function(r){return r.mine}).length+'</b><span>볼 수 있는 보고</span></div><div><b>'+(res.length?hits+'/'+res.length:'—')+'</b><span>맞힌 사건</span></div></div></div>'+
 '<div class="pfh">근무 기록<span>'+rows.length+'건</span></div>'+(U.hidden?'<div class="lockn">진행 중인 사건 '+U.hidden+'건의 판단은 그 사건에 판단을 보고하면 볼 수 있습니다.</div>':'')+
 (rows.length?rows.slice().sort(byNo).map(function(r){return postHtml(r,U.nick,pid)}).join(''):'<div class="pcard pempty">볼 수 있는 기록이 없습니다.</div>')+foot();
 show(h);phFlagWire(pid);var fb=document.getElementById('ufb');fb.onclick=function(){var on=!U.fol;fb.disabled=true;api('/follow',{uid:UID,t:pid,on:on?1:0}).then(function(j){fb.disabled=false;if(!j.ok){toast(j.msg||'팔로우를 처리하지 못했습니다. 다시 시도해 주십시오.');return}U.fol=j.fol;U.followers=j.followers;MYP=null;sfx(j.fol?'stamp':'click');toast(j.fol?'팔로우했습니다':'팔로우를 취소했습니다');vUser(pid)})};
 if(Date.now()-U.t>60e3){delete UPC[pid]}}

/* ── 내 기록 카드(2026-12-01): 맞힌 사건·순위·누적 점수·최근 판단을 그림 한 장으로, 내 공개 페이지 링크와 함께 보냄 ── */
function rrect(x,X,Y,W,H,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+W,Y,X+W,Y+H,r);x.arcTo(X+W,Y+H,X,Y+H,r);x.arcTo(X,Y+H,X,Y,r);x.arcTo(X,Y,X+W,Y,r);x.closePath()}
function wrapT(x,t,maxW,maxL){var out=[],line='';String(t).split(' ').forEach(function(w){var s=line?line+' '+w:w;if(x.measureText(s).width>maxW&&line){out.push(line);line=w}else line=s});if(line)out.push(line);if(out.length>maxL){out=out.slice(0,maxL);out[maxL-1]=out[maxL-1].replace(/.{2}$/,'')+'…'}return out}
function profCardImage(cb){var m=me(),rows=myRows(),mineR=rows.filter(function(r){return r.mine}),res=mineR.filter(function(r){return hitOf(r)!=null}),hits=res.filter(function(r){return hitOf(r)}).length,bd=MYP&&MYP.board;
 var W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
 var draw=function(emb,av){
  x.fillStyle='#11161F';x.fillRect(0,0,W,H);
  /* 표지 띠 */var g=x.createLinearGradient(0,0,W,360);g.addColorStop(0,'#1D3E73');g.addColorStop(.6,'#10254A');g.addColorStop(1,'#0B1220');x.fillStyle=g;x.fillRect(0,0,W,360);
  if(emb){x.globalAlpha=.25;x.drawImage(emb,W-330,-60,400,400);x.globalAlpha=1}
  x.fillStyle='#C9D6EE';x.font='500 28px "IBM Plex Mono", monospace';x.fillText('CLISA INTELLIGENCE BUREAU',60,80);
  x.fillStyle='#F2C14E';x.font='400 34px "Bebas Neue", sans-serif';x.fillText('WORLD OF INTELLIGENCE · LIVE · REAL EVENTS',60,130);
  /* 문서 */x.fillStyle='#F4ECDA';rrect(x,40,250,W-80,950,28);x.fill();
  /* 사진 */var cx=W/2,cy=300,R=110;x.save();x.beginPath();x.arc(cx,cy,R+10,0,7);x.fillStyle='#F4ECDA';x.fill();x.beginPath();x.arc(cx,cy,R,0,7);x.clip();
  if(av){var s=Math.max(2*R/av.width,2*R/av.height),w=av.width*s,h=av.height*s;x.drawImage(av,cx-w/2,cy-h/2,w,h)}else{x.fillStyle='#1D3E73';x.fillRect(cx-R,cy-R,2*R,2*R);x.fillStyle='#F2D27A';x.font='400 110px "Black Han Sans", sans-serif';x.textAlign='center';x.fillText((NICK||'분').charAt(0),cx,cy+38);x.textAlign='left'}
  x.restore();
  x.textAlign='center';x.fillStyle='#2B2417';x.font='400 66px "PretendardHead", "Black Han Sans", sans-serif';x.fillText(NICK||'이름 없는 분석관',cx,500);
  x.fillStyle='#5C4D33';x.font='700 36px "Pretendard Variable", sans-serif';x.fillText((m.rank[3]==='특'?'특급 ':m.rank[3]+'급 ')+m.rank[1],cx,556);
  /* 숫자 4개 */var cells=[[m.total.toLocaleString(),'누적 점수'],[bd&&bd.rank?bd.rank.toLocaleString()+'위':'—',bd&&bd.rank?'전체 '+bd.of.toLocaleString()+'명 가운데':'순위 집계 전'],[String(mineR.length),'보고한 사건'],[res.length?hits+'/'+res.length:'—','맞힌 사건']];
  var cw=(W-120)/4;x.strokeStyle='#C2AC80';x.lineWidth=2;x.beginPath();x.moveTo(60,600);x.lineTo(W-60,600);x.moveTo(60,770);x.lineTo(W-60,770);x.stroke();
  cells.forEach(function(c,i){var X=60+cw*i+cw/2;if(i){x.beginPath();x.moveTo(60+cw*i,620);x.lineTo(60+cw*i,750);x.stroke()}x.fillStyle='#2B2417';x.font='400 76px "Bebas Neue", sans-serif';x.fillText(c[0],X,700);x.fillStyle='#7E6C4E';x.font='600 25px "Pretendard Variable", sans-serif';x.fillText(c[1],X,742)});
  /* 최근 판단 3건 */x.textAlign='left';x.fillStyle='#1D3E73';x.font='800 28px "Pretendard Variable", sans-serif';x.fillText('최근 판단',80,818);
  var rec=mineR.slice().sort(function(a,b){return (Date.parse(b.mine.up||b.mine.at)||0)-(Date.parse(a.mine.up||a.mine.at)||0)}).slice(0,3),y=878;
  if(!rec.length){x.fillStyle='#5C4D33';x.font='600 32px "Pretendard Variable", sans-serif';x.fillText('첫 판단을 보고하고 기록을 쌓아 보십시오.',80,y+10)}
  rec.forEach(function(r){var hit=hitOf(r);x.fillStyle='#EADFC6';rrect(x,70,y-44,W-140,100,18);x.fill();
   x.fillStyle='#5C4D33';x.font='700 22px "Pretendard Variable", sans-serif';x.fillText('‘예’',98,y-10);x.fillStyle='#1D3E73';x.font='400 56px "Bebas Neue", sans-serif';x.fillText(r.mine.last+'%',96,y+42);
   x.fillStyle='#2B2417';x.font='700 30px "Pretendard Variable", sans-serif';var L=wrapT(x,r.q2||'',W-420,2);L.forEach(function(t,i){x.fillText(t,250,y+(L.length>1?i*38-4:16))});
   var tag=r.outcome==null?'진행 중':hit===true?'맞힘':hit===false?'빗나감':'결과 ‘'+(r.outcome?'예':'아니오')+'’';x.textAlign='right';x.fillStyle=hit===true?'#1B6E45':hit===false?'#A61B22':'#7E6C4E';x.font='800 28px "Pretendard Variable", sans-serif';x.fillText(tag,W-96,y+16);x.textAlign='left';y+=118});
  /* 아래 */x.fillStyle='#F2F4F7';x.font='600 34px "Pretendard Variable", sans-serif';x.textAlign='center';x.fillText('실제 국제 정세 사건을 판단하고 겨루는 게임',cx,H-92);
  x.fillStyle='#F2C14E';x.font='500 32px "IBM Plex Mono", monospace';x.fillText('clisa.ai/game',cx,H-40);x.textAlign='left';cb(cv)};
 var emb=new Image(),av=null,n=PHOTO?2:1,done=function(){if(--n===0)draw(emb.complete&&emb.naturalWidth?emb:null,av)};
 emb.onload=done;emb.onerror=function(){emb=null;done()};emb.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(emblem(240).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));
 if(PHOTO){av=new Image();av.onload=done;av.onerror=function(){av=null;done()};av.src=PHOTO}}
function profShare(){var m=me(),bd=MYP&&MYP.board,rows=myRows(),res=rows.filter(function(r){return hitOf(r)!=null}),hits=res.filter(function(r){return hitOf(r)}).length;
 var url='https://clisa.ai/game/'+(MYP&&MYP.pid?'#/u/'+MYP.pid:''),text='World of Intelligence '+(m.rank[3]==='특'?'특급':m.rank[3]+'급')+' '+m.rank[1]+' '+(NICK||'이름 없는 분석관')+' · 누적 '+m.total.toLocaleString()+'점'+(bd&&bd.rank?' · 전체 '+bd.of.toLocaleString()+'명 가운데 '+bd.rank.toLocaleString()+'위':'')+(res.length?' · 맞힌 사건 '+hits+'/'+res.length:'')+'. 실제 국제 정세 사건을 판단하고 겨루는 게임입니다. 저를 팔로우하고 함께 겨뤄 보세요.';
 var go=function(){profCardImage(function(cv){cv.toBlob(function(blob){var file=blob&&window.File?new File([blob],'woi-analyst.png',{type:'image/png'}):null;
  if(file&&navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],text:text+' '+url}).catch(function(){});return}
  if(navigator.share){navigator.share({title:'World of Intelligence',text:text,url:url}).catch(function(){});return}
  if(blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='woi-analyst.png';a.click()}
  if(navigator.clipboard)navigator.clipboard.writeText(text+' '+url).then(function(){toast('기록 카드를 저장하고 문구를 복사했습니다')},function(){toast('기록 카드를 저장했습니다')})},'image/png')})};
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(go);else go()}

/* ── 개인 페이지(2026-12-01): 페이스북 개인 페이지처럼 — 머리(표지·사진·성명·직급), 숫자 4개, 승진, 점수 추이, 근무 기록(보고마다 글 하나), 설정 ── */
var MYP=null;
function kdt(s,t){var d=new Date(Date.parse(s)+9*3600e3);return (d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일'+(t?' '+String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0'):'')}
function kymd(s){var d=new Date(Date.parse(s)+9*3600e3);return d.getUTCFullYear()+'년 '+(d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일'}
function kend(s){return kdt(new Date(Date.parse(s)-1000).toISOString())}
function sgn(v){return (v>0?'+':v<0?'−':'')+Math.abs(v)}
/* 서버의 개인 기록(/me)이 없을 때(배포 전·연결 실패)는 이번 달 사건 상태로 만든다 */
function myRows(){if(MYP&&MYP.items)return MYP.items.map(function(it){var c=caseById(it.id);return Object.assign({no:c?c.no:'',q2:c?c.q:it.q},it)});
 var out=[];D.cases.forEach(function(c){var it=ST[c.id];if(!it||!(it.mine||it.miss!=null))return;var r={id:c.id,no:c.no,q2:c.q,issued_at:it.issued_at,end_at:it.end_at||it.closes_at,state:it.state,outcome:it.outcome,resolved_at:it.resolved_at,n:it.n||0};
  if(it.mine)r.mine={first:null,last:it.mine.p,k:it.mine.k||1,at:it.mine.at,up:it.mine.up||it.mine.at};
  if(it.miss!=null)r.miss=it.miss;else if(it.mine&&it.mine.void)r.void=1;else if(it.mine&&it.mine.pts!=null)r.pts=it.mine.pts;
  if(it.result)r.cl_pts=it.result.cl_pts;out.push(r)});return out}
/* 맞힘: 마지막 판단이 50%보다 결과 쪽에 있었는지(50%는 셈하지 않음) */
function hitOf(r){if(r.outcome==null||!r.mine||r.void)return null;var p=r.mine.last;if(p===50)return null;return (p>50)===(r.outcome===1)}
function profChart(rows){var ev=rows.filter(function(r){return r.pts!=null||r.miss!=null}).map(function(r){return{t:Date.parse(r.resolved_at||r.end_at),v:r.pts!=null?r.pts:r.miss,q:r.q2,no:r.no}}).sort(function(a,b){return a.t-b.t});
 if(!ev.length)return '<div class="pempty">결과가 확정된 사건이 생기면 누적 점수의 변화가 여기에 그려집니다.</div>';
 var acc=0,pt=[{t:ev[0].t-864e5,y:0}];ev.forEach(function(e){acc+=e.v;pt.push({t:e.t,y:acc,e:e})});
 var W=600,H=170,L=44,Rr=14,T=16,B=26,t0=pt[0].t,t1=pt[pt.length-1].t,ys=pt.map(function(p){return p.y}),lo=Math.min(0,Math.min.apply(null,ys)),hi=Math.max(10,Math.max.apply(null,ys));
 var X=function(t){return L+(t1>t0?(t-t0)/(t1-t0):1)*(W-L-Rr)},Y=function(y){return T+(hi-y)/(hi-lo||1)*(H-T-B)};
 var d=pt.map(function(p,i){return(i?'L':'M')+X(p.t).toFixed(1)+' '+Y(p.y).toFixed(1)}).join(' ');
 var g='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+Y(0).toFixed(1)+'" y2="'+Y(0).toFixed(1)+'" class="z"/><text x="'+(L-8)+'" y="'+(Y(hi)+4).toFixed(1)+'" text-anchor="end">'+hi+'</text><text x="'+(L-8)+'" y="'+(Y(0)+4).toFixed(1)+'" text-anchor="end">0</text>'+(lo<0?'<text x="'+(L-8)+'" y="'+(Y(lo)+4).toFixed(1)+'" text-anchor="end">'+lo+'</text>':'');
 g+='<text x="'+L+'" y="'+(H-6)+'">'+kdt(new Date(t0).toISOString())+'</text><text x="'+(W-Rr)+'" y="'+(H-6)+'" text-anchor="end">'+kdt(new Date(t1).toISOString())+'</text>';
 g+='<path d="'+d+'" class="ln"/>'+pt.slice(1).map(function(p){return '<circle cx="'+X(p.t).toFixed(1)+'" cy="'+Y(p.y).toFixed(1)+'" r="5" class="'+(p.e.v<0?'neg':'pos')+'"><title>'+esc((p.e.no?p.e.no+' · ':'')+p.e.q)+' '+sgn(p.e.v)+'점 · 누적 '+p.y+'점</title></circle>'}).join('');
 return '<svg class="pchart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="누적 점수 변화, 현재 '+acc+'점">'+g+'</svg>'}
function postHtml(r,other,opid){var who=esc(other||NICK||'이름 없는 분석관'),av=other?avp(opid,other,'s'):'<span class="pav s">'+photoHtml()+'</span>',c=caseById(r.id),go=c?(' data-go="#/c/'+r.id+(r.mine?'/r':'')+'" role="button" tabindex="0"'):'';
 var open=r.state==='open'&&r.outcome==null,ch=[];
 if(r.miss!=null&&!r.mine)return '<article class="post miss"'+go+'><div class="ph">'+av+'<div class="pw"><b>'+who+'</b> <span>· 보고 누락</span><small>'+(r.end_at?kend(r.end_at)+' 마감':'')+'</small></div>'+(r.no?'<span class="pno">'+esc(r.no)+'</span>':'')+'</div><div class="pq">'+esc(r.q2)+'</div><div class="pf"><span class="chip bad"><b>'+sgn(r.miss)+'점</b></span><span class="chip">마감까지 판단을 보고하지 않음</span></div></article>';
 if(!r.mine)return '';var m=r.mine,hit=hitOf(r);
 if(open)ch.push('<span class="chip">진행 중 · '+kend(r.end_at)+' 마감</span>');
 else if(r.outcome==null)ch.push('<span class="chip">마감 · 결과 대기</span>');
 else{ch.push('<span class="chip '+(hit===true?'ok':hit===false?'bad':'')+'">결과 ‘'+(r.outcome?'예':'아니오')+'’'+(hit===true?' · 맞힘':hit===false?' · 빗나감':'')+'</span>');
  if(r.void)ch.push('<span class="chip">마감 뒤 보고 · 점수 없음</span>');else if(r.pts!=null)ch.push('<span class="chip '+(r.pts>0?'ok':r.pts<0?'bad':'')+'"><b>'+sgn(r.pts)+'점</b></span>');
  if(r.cl_pts!=null&&r.pts!=null)ch.push('<span class="chip">클리사 '+sgn(r.cl_pts)+'점 · '+(r.pts>r.cl_pts?'클리사를 앞섬':r.pts<r.cl_pts?'클리사에 뒤짐':'클리사와 같음')+'</span>')}
 if(r.n)ch.push('<span class="chip">분석관 '+r.n.toLocaleString()+'명 보고</span>');
 return '<article class="post"'+go+'><div class="ph">'+av+'<div class="pw"><b>'+who+'</b> <span>· 판단 보고</span><small>'+kdt(m.at,1)+(m.k>1?' · '+(m.k-1)+'회 수정':'')+'</small></div>'+(r.no?'<span class="pno">'+esc(r.no)+'</span>':'')+'</div>'+
  '<div class="pq">'+esc(r.q2)+'</div>'+(r.note?'<div class="pnote">'+esc(r.note)+'</div>':'')+'<div class="pj"><b>'+m.last+'%</b><span>‘예’일 가능성'+(m.first!=null&&m.first!==m.last?'<small>처음 '+m.first+'% → 최종 '+m.last+'%</small>':'')+'</span></div><div class="pf">'+ch.join('')+'</div></article>'}
function vId(){var m=me(),rows=myRows(),mineR=rows.filter(function(r){return r.mine}),res=mineR.filter(function(r){return hitOf(r)!=null}),hits=res.filter(function(r){return hitOf(r)}).length;
 var start=mineR.map(function(r){return r.mine.at}).sort()[0],bd=MYP&&MYP.board,rk=bd&&bd.rank?bd.rank.toLocaleString()+'위':'—',rks=bd&&bd.rank?'전체 '+bd.of.toLocaleString()+'명 가운데':'첫 결과가 나온 뒤 집계';
 var last=function(r){var t=Date.parse(r.mine?r.mine.up:r.end_at)||0;if(r.resolved_at)t=Math.max(t,Date.parse(r.resolved_at)||0);return t};
 rows.sort(function(a,b){return last(b)-last(a)});
 var nx=nextCase(''),h=bar('#/cases')+'<div class="prof"><div class="pcover"><span>CLISA INTELLIGENCE BUREAU</span><span>NO. '+UID.slice(0,6).toUpperCase()+'</span>'+emblem(170)+'</div>'+
 '<div class="phead"><button class="pav" type="button" data-photo aria-label="사진 바꾸기">'+photoHtml()+'<span class="pc">'+(PHOTO?'사진 바꾸기':'사진 올리기')+'</span></button>'+
 '<div class="pname"><h2>'+esc(NICK||'이름 없는 분석관')+'</h2><button class="nick" type="button" data-nick>'+(NICK?'성명 바꾸기':'성명 등록')+'</button></div>'+
 '<div class="prk">'+ins(m.rank[2])+' <b>'+m.rank[1]+'</b>'+(start?'<span>근무 시작일 '+kymd(start)+'</span>':'')+'</div>'+(MYP&&MYP.pid?'<div class="pfol"><button type="button" data-fl="ers">팔로워 <b>'+(MYP.followers||0)+'</b></button><button type="button" data-fl="ing">팔로잉 <b>'+(MYP.following||0)+'</b></button></div>':'')+
 '<div class="pact"><button class="go red" type="button" data-go="'+(nx==='#/id'?'#/cases':nx)+'">'+(nx==='#/id'?'사건 목록':'남은 사건 보고하기')+'</button><button class="go" type="button" data-go="#/rank">순위 보기</button></div></div>'+
 '<div class="pstat"><div><b>'+m.total.toLocaleString()+'</b><span>누적 점수</span></div><div><b>'+rk+'</b><span>'+rks+'</span></div><div><b>'+mineR.length+'</b><span>보고한 사건</span></div><div><b>'+(res.length?hits+'/'+res.length:'—')+'</b><span>맞힌 사건</span></div></div></div>'+
 authBox()+'<button class="go pshare" type="button" id="psh">내 기록 카드 보내기</button>'+
 '<section class="pcard"><h3>승진</h3>'+promoBox(m)+'</section>'+
 '<section class="pcard"><h3>점수 추이</h3>'+profChart(rows)+'</section>'+
 '<div class="pfh">근무 기록<span>'+rows.length+'건</span></div>'+(rows.length?rows.slice().sort(byNo).map(function(r){return postHtml(r)}).join(''):'<div class="pcard pempty">아직 보고한 사건이 없습니다. 사건 목록에서 첫 판단을 보고해 주십시오.</div>')+
 '<section class="pcard"><h3>설정</h3>'+pushBox()+instUi(1)+(PHOTO?'<div class="pset"><button class="ghost" type="button" data-photodel>사진 지우기</button></div>':'')+'</section>'+foot();
 show(h);var mv=document.getElementById('mv');if(mv)mv.onclick=moveSheet;authUi();pushUi(false);fillTrack();nickUi();app.querySelectorAll('[data-fl]').forEach(function(b){b.onclick=function(){followSheet(b.dataset.fl)}});var ps=document.getElementById('psh');if(ps)ps.onclick=profShare;
 app.querySelectorAll('.post[data-go]').forEach(function(e){e.onkeydown=function(k){if(k.key==='Enter')location.hash=e.dataset.go}});
 if(!vId.busy&&(!MYP||Date.now()-MYP.t>60e3)){vId.busy=1;api('/me').then(function(j){vId.busy=0;if(j.ok){j.t=Date.now();MYP=j;if(j.me)ME=j.me;if(location.hash==='#/id')vId()}})}}
function promoBox(m){var nx=m.next,isD=nx&&nx[2]===7,need=nx&&!isD?Math.max(0,nx[0]-m.total):0,w=nx&&!isD?Math.max(2,Math.min(100,(m.total-m.rank[0])/(nx[0]-m.rank[0])*100)):100,np=nx&&!isD?PCT[nx[2]]:null;
 var topTxt=m.top!=null?'상위 '+Math.max(1,Math.round(m.top*100))+'%':'결과 확정 '+(m.k||0)+'건 · 10건부터 순위 집계';
 var req=!nx?'<div class="req">누적 점수 1위를 지키면 자리를 유지합니다.</div>':isD?'<div class="req">정보국장은 1급 부국장 가운데 결과가 확정된 사건이 10건 이상이고 누적 점수가 1위인 1명이 맡습니다.</div>':
  '<div class="req">누적 '+nx[0].toLocaleString()+'점'+(np?' · 사건당 평균 점수 상위 '+Math.round(np*100)+'% 이내'+(nx[2]===6?'(1%가 3명 미만이면 상위 3명)':''):'')+(np?'<span>현재 '+topTxt+'</span>':'')+'</div>';
 return '<div class="promo"><div class="row"><span>'+(nx?'다음 직급 <b class="nxr">'+nx[3]+'급 '+nx[1]+'</b>'+(isD?'':'까지'):'최고 직급에 올랐습니다')+'</span>'+(nx&&!isD?'<b>'+need.toLocaleString()+'점 남음</b>':'')+'</div>'+req+
 '<div class="track"><i data-w="'+w+'"></i></div><div class="ladder">'+RANKS.concat([DIRR]).map(function(r){var cur=m.rank[2];return '<span class="'+(r[2]===cur?'now':r[2]<cur?'on':'')+'">'+r[3]+'급 '+r[1]+(r[2]===7?' · 부국장 중 누적 점수 1위':(r[0]?' · '+r[0].toLocaleString()+'점':'')+(PCT[r[2]]?' · 상위 '+Math.round(PCT[r[2]]*100)+'%':''))+'</span>'}).join('')+'</div></div>'}
function vRank(){loadBoard().then(function(b){var h=bar('#/')+'<div class="sec-h">인사 발령 공지</div><div class="sec-s">클리사 정보국 인사과 · 누적 점수 기준</div>';
 if(b.ok)h+='<div class="dirbox">'+(b.dir?'<div class="lab">'+ins(7)+' 정보국장</div><div class="nm">'+esc(b.dir.nick)+'</div><div class="sm">누적 '+b.dir.pts.toLocaleString()+'점</div>':'<div class="lab">'+ins(7)+' 정보국장 · 공석</div><div class="sm">1급 부국장 가운데 결과가 확정된 사건이 10건 이상이고 누적 점수가 1위인 분석관이 정보국장을 맡습니다.</div>')+'</div>';
 h+='<div class="lbh">근무성적 순위 · 결과가 확정된 사건의 점수 합계</div><div class="lb">';
 if(!b.ok)h+='<div class="empty">순위를 불러오지 못했습니다.</div>';
 else if(!b.top.length)h+='<div class="empty">첫 결과가 나오는 날(12월 10일 무렵)부터 순위가 매겨집니다. 현재 '+(b.players||0).toLocaleString()+'명의 분석관이 판단을 보고했습니다.</div>';
 else{b.top.forEach(function(r){var lv=r.dir?7:r.lv!=null?r.lv:0;if(r.lv==null)for(var i=0;i<RANKS.length;i++)if(r.pts>=RANKS[i][0])lv=i;h+='<div class="row'+(r.me?' me':'')+(r.pid?' go2':'')+'"'+(r.pid?' data-go="'+(r.me?'#/id':'#/u/'+r.pid)+'" role="button" tabindex="0"':'')+'><span class="n">'+r.rank+'</span><span>'+(r.me?'<span class="pav xs">'+photoHtml()+'</span>':r.pid?avp(r.pid,r.nick,'xs'):'')+ins(lv)+' '+(r.me?'<b style="font:700 15px var(--sans)">나</b> · ':'')+esc(r.nick)+'</span><b>'+r.pts+'</b></div>'});
  if(b.me&&!b.top.some(function(r){return r.me}))h+='<div class="row me"><span class="n">'+b.me.rank+'</span><span>'+ins(me().rank[2])+' 나</span><b>'+b.me.pts+'</b></div>'}
 show(h+'</div><button class="go red" type="button" data-go="#/cases">사건 목록</button>'+foot())})}
function foot(){return '<div class="foot2"><button type="button" data-rules>운영 규칙</button><i>·</i><button type="button" data-privacy>개인정보 처리</button><i>·</i><a href="/">클리사 지오폴리틱스</a><i>·</i><a href="/play/">역사 게임</a><i>·</i><a href="/en/game/" hreflang="en" lang="en">English</a></div>'}
/* ── 새 사건 알림(게임 앱 알림) ── */
var IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),STANDALONE=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
function pushOk(){return 'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window}
function b64k(s){var p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/')),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function pushReg(){return navigator.serviceWorker.register('/game/sw.js',{scope:'/game/'}).then(function(){return navigator.serviceWorker.ready})}
function pushSub(){return pushOk()?pushReg().then(function(r){return r.pushManager.getSubscription()}).catch(function(){return null}):Promise.resolve(null)}
function pushPost(path,b){return fetch(API+'/push/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()})}
function pushOn(){return Notification.requestPermission().then(function(perm){if(perm!=='granted')throw new Error('perm');return fetch(API+'/push/key').then(function(r){return r.json()})}).then(function(k){return pushReg().then(function(r){return r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64k(k.key)})})})
 .then(function(sub){return pushPost('sub',{sub:sub.toJSON(),uid:UID,tz:new Date().getTimezoneOffset(),hello:1})}).then(function(j){if(!j.ok)throw new Error('srv');store('clisa_game_pushsync',String(Date.now()))})}
function pushOff(){return pushSub().then(function(s){if(!s)return;var ep=s.endpoint;return s.unsubscribe().then(function(){return pushPost('unsub',{endpoint:ep})})})}
function pushBox(){return '<div class="pushbox" id="pb"><div class="k">사건 알림</div><p>새 사건이 하달되거나, 보고한 사건의 결과가 나오거나, 보고하지 않은 사건의 마감이 하루 남으면 알려 드립니다. 기기 시각으로 밤 10시부터 아침 8시까지는 보내지 않습니다.</p><div class="pst"></div><button class="go" type="button" style="display:none">알림 받기</button></div>'}
function pushUi(hideOn){var box=document.getElementById('pb');if(!box)return;var st=box.querySelector('.pst'),bt=box.querySelector('button');
 var set=function(msg,label){st.textContent=msg||'';if(label){bt.textContent=label;bt.style.display=''}else bt.style.display='none'};
 if(!pushOk()){if(IOS&&!STANDALONE)set('아이폰에서는 사파리 아래쪽의 공유 단추를 누른 뒤 ‘홈 화면에 추가’를 골라 주십시오. 홈 화면에 설치해야 사건 알림을 받을 수 있습니다.');else set('이 브라우저에서는 알림을 받을 수 없습니다.');return}
 if(Notification.permission==='denied'){set('이 사이트의 알림이 브라우저 설정에서 차단되어 있습니다. 브라우저 설정에서 알림을 허용한 뒤 다시 눌러 주십시오.');return}
 pushSub().then(function(sub){if(sub&&Notification.permission==='granted'){if(hideOn){box.remove();return}set('알림을 받고 있습니다.','알림 끄기');bt.onclick=function(){bt.disabled=true;pushOff().then(function(){toast('알림을 껐습니다');sfx('click');pushUi(hideOn)},function(){toast('알림을 끄지 못했습니다. 잠시 뒤 다시 시도해 주십시오.')}).then(function(){bt.disabled=false})}}
  else{set('','알림 받기');bt.onclick=function(){bt.disabled=true;pushOn().then(function(){toast('알림을 켰습니다');sfx('stamp');pushUi(false)},function(e){if(e&&e.message==='perm'&&Notification.permission==='denied')pushUi(hideOn);else toast('알림을 켜지 못했습니다. 잠시 뒤 다시 시도해 주십시오.')}).then(function(){bt.disabled=false})}}})}
function pushSync(){if(!pushOk()||Notification.permission!=='granted')return;var t=+(store('clisa_game_pushsync')||0);if(Date.now()-t<86400e3)return;
 pushSub().then(function(s){if(!s)return;return pushPost('sub',{sub:s.toJSON(),uid:UID,tz:new Date().getTimezoneOffset()}).then(function(j){if(j.ok)store('clisa_game_pushsync',String(Date.now()))})}).catch(function(){})}
/* ── 기기 연결(2026-12-02): 구글 로그인과 이어하기 번호. 구글이 주는 고유 번호만 서버에 해시로 남기고 이메일과 이름은 보관하지 않는다 ── */
var GCID='';
var AL={h:'기기 연결',off:'휴대전화와 컴퓨터에서 같은 신분증으로 이어 가려면 구글 계정을 연결해 주십시오. 클리사는 구글이 주는 계정 고유 번호만 보관하고, 이메일 주소와 이름은 보관하지 않습니다.',on:'구글 계정에 연결되어 있습니다. 다른 기기에서도 구글로 로그인하면 이 신분증으로 이어집니다.',inapp:'앱 안에서 열린 화면에서는 구글 로그인이 되지 않습니다. 앱의 메뉴에서 ‘다른 브라우저로 열기’를 누르거나, 아래 이어하기 번호를 써 주십시오.',off2:'휴대전화와 컴퓨터를 오가며 하신다면, 이 기기에서 6자리 번호를 받아 다른 기기의 신분증 화면에 넣어 주십시오. 직급과 판단 보고 기록이 그대로 이어집니다.',code2:'이어하기 번호 받기 또는 넣기',code:'이어하기 번호로 옮기기',out:'이 기기에서 로그아웃',unl:'구글 연결 해제',outq:'로그아웃하면 이 기기는 새 신분증으로 시작하고, 신분증 사진도 이 기기에서 지워집니다. 판단 보고 기록은 구글 계정에 남아 있어 다시 로그인하면 이어집니다. 계속하려면 한 번 더 눌러 주십시오.',unlq:'연결을 해제하면 다른 기기에서 구글로 로그인해도 이 신분증으로 이어지지 않습니다. 이 기기의 기록은 그대로 남습니다. 계속하려면 한 번 더 눌러 주십시오.',ok:'구글 계정을 연결했습니다',sw:function(n){return '구글 계정의 신분증으로 바꿨습니다'+(n?'. 이 기기의 판단 보고 '+n+'건을 합쳤습니다':'')},fail:'구글 로그인을 마치지 못했습니다. 잠시 뒤에 다시 시도해 주십시오.',
 mvT:'다른 기기로 옮기기',mvA:'이 기기에서 번호 받기',mvAp:'번호를 받은 뒤 10분 안에 새 기기의 신분증 화면에서 입력하면 직급과 판단 보고 기록을 그대로 이어 갈 수 있습니다. 번호는 한 번만 쓸 수 있고, 신분증 사진은 옮겨지지 않습니다.',mvGet:'번호 받기',mvGet2:'새 번호 받기',mvLeft:function(s){return Math.floor(s/60)+'분 '+(s%60)+'초 안에 입력해 주십시오'},mvExp:'번호가 만료되었습니다. 새 번호를 받아 주십시오.',mvB:'다른 기기에서 받은 번호 넣기',mvBp:'번호를 넣으면 이 기기는 번호를 준 신분증으로 바뀌고, 이 기기의 판단 보고 기록은 그 신분증에 합쳐집니다. 같은 사건에 두 기록이 있으면 번호를 준 기기의 기록을 남깁니다.',mvPh:'6자리 번호',mvGo:'이어 가기',mvOld:'예전 인사 번호(32자리)도 넣을 수 있습니다.',mvBad:function(n){return '번호가 맞지 않거나 만료되었습니다.'+(n!=null?' 남은 시도는 '+n+'번입니다.':'')},mvTry:'잘못 넣은 횟수가 많아 1시간 동안 넣을 수 없습니다.',mvSelf:'이 기기에서 받은 번호입니다. 다른 기기에서 넣어 주십시오.',mvSame:'이 기기의 인사 번호와 같습니다. 다른 기기의 번호를 넣어 주십시오.',mvOldQ:'예전 인사 번호를 불러오면 이 기기의 현재 기록은 더는 이어지지 않습니다. 계속하려면 한 번 더 눌러 주십시오.',mvOk:function(n){return '신분증을 옮겨 왔습니다'+(n?'. 이 기기의 판단 보고 '+n+'건을 합쳤습니다':'')},
 strip:'휴대전화와 컴퓨터에서 같은 기록으로 이어 하기',stripB:'구글 계정 연결',stripC:'이어하기 번호',stripX:'닫기'};
var AUTH=null,GISQ=0;
function authState(cb){api('/auth/state',{uid:UID}).then(function(j){if(j.ok){AUTH=j;if(cb)cb()}})}
function inApp(){return /KAKAOTALK|Instagram|FBAN|FBAV|Line\/|Barcelona|Threads|NAVER\(inapp|DaumApps|Twitter|; wv\)/i.test(navigator.userAgent||'')}
var AKEYS=['clisa_game_nick','clisa_game_nickask','clisa_game_pushsync','clisa_game_seenres','clisa_game_justsealed'];
function authGo(uid,nick,msg){AKEYS.forEach(function(k){try{localStorage.removeItem(k)}catch(e){}});store('clisa_game_uid',uid);store('clisa_game_rank','99');if(nick)store('clisa_game_nick',nick);try{if(msg)sessionStorage.setItem('clisa_game_authmsg',msg)}catch(e){}sfx('stamp');setTimeout(function(){location.replace(location.pathname+'#/id');location.reload()},400)}
function gisLoad(cb){if(window.google&&google.accounts&&google.accounts.id)return cb();if(GISQ){GISQ.push(cb);return}GISQ=[cb];var s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=function(){var q=GISQ;GISQ=0;q.forEach(function(f){f()})};s.onerror=function(){GISQ=0};document.head.appendChild(s)}
function gisCred(r){api('/auth/google',{uid:UID,cred:r&&r.credential}).then(function(j){if(!j.ok){toast(AL.fail);return}AUTH=j;if(j.uid!==UID){authGo(j.uid,j.nick,AL.sw(j.merged));return}if(j.nick&&!NICK){NICK=j.nick;store('clisa_game_nick',NICK)}sfx('stamp');toast(AL.ok);if(location.hash==='#/id')vId()})}
function gisButton(el){if(!GCID||inApp())return;gisLoad(function(){try{google.accounts.id.initialize({client_id:GCID,callback:gisCred,ux_mode:'popup',auto_select:false,itp_support:true});el.innerHTML='';google.accounts.id.renderButton(el,{type:'standard',theme:'outline',size:'large',text:'continue_with',shape:'rectangular',logo_alignment:'left',width:Math.min(320,el.clientWidth||300),locale:'ko'})}catch(e){}})}
function authBox(){if(!GCID)return '<section class="pcard auth" id="auth"><h3>'+AL.h+'</h3><p>'+AL.off2+'</p><button class="go" type="button" id="mv">'+AL.code2+'</button></section>';var on=AUTH&&AUTH.google;return '<section class="pcard auth" id="auth"><h3>'+AL.h+(on?'<span class="aon">✓ Google</span>':'')+'</h3><p>'+(on?AL.on:inApp()?AL.inapp:AL.off)+'</p>'+(on||inApp()?'':'<div id="gbtn" class="gbtn"></div>')+'<div class="pset"><button class="ghost" type="button" id="mv">'+AL.code+'</button>'+(on?'<button class="ghost" type="button" id="aout">'+AL.out+'</button><button class="ghost" type="button" id="aunl">'+AL.unl+'</button>':'')+'</div><div class="msg" id="amsg"></div></section>'}
function authUi(){var g=document.getElementById('gbtn');if(g)gisButton(g);
 var arm=function(id,q,f){var b=document.getElementById(id);if(!b)return;var a=0;b.onclick=function(){if(!a){a=1;document.getElementById('amsg').textContent=q;sfx('click');return}f()}};
 arm('aout',AL.outq,function(){var u=Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(16)),function(b){return b.toString(16).padStart(2,'0')}).join('');try{localStorage.removeItem('clisa_game_photo')}catch(e){}if(window.google&&google.accounts&&google.accounts.id)try{google.accounts.id.disableAutoSelect()}catch(e){}authGo(u,'','')});
 arm('aunl',AL.unlq,function(){api('/auth/unlink',{uid:UID}).then(function(j){if(j.ok){AUTH=j;vId()}})});
 if(GCID&&!AUTH&&!authUi.busy){authUi.busy=1;authState(function(){authUi.busy=0;if(location.hash==='#/id')vId()})}}
function authStrip(){var el=document.getElementById('astrip');if(!el||store('clisa_game_astrip'))return;var n=Object.keys(ST).filter(function(k){return ST[k]&&ST[k].mine}).length;if(!n)return;
 var put=function(){if(!AUTH||AUTH.google||!document.getElementById('astrip'))return;el.innerHTML='<div class="astrip"><span>'+AL.strip+'</span><button type="button" class="go" data-go="#/id">'+AL.stripB+'</button><button type="button" class="ax" aria-label="'+AL.stripX+'">✕</button></div>';el.querySelector('.ax').onclick=function(){store('clisa_game_astrip','1');el.innerHTML=''}};
 if(!GCID){el.innerHTML='<div class="astrip"><span>'+AL.strip+'</span><button type="button" class="go" id="asgo">'+AL.stripC+'</button><button type="button" class="ax" aria-label="'+AL.stripX+'">✕</button></div>';document.getElementById('asgo').onclick=moveSheet;el.querySelector('.ax').onclick=function(){store('clisa_game_astrip','1');el.innerHTML=''};return}
 if(AUTH)put();else authState(put)}
setTimeout(function(){try{var m=sessionStorage.getItem('clisa_game_authmsg');if(m){sessionStorage.removeItem('clisa_game_authmsg');toast(m)}}catch(e){}},1200);
function moveSheet(){infoSheet(AL.mvT,'<section><h4>'+AL.mvA+'</h4><p>'+AL.mvAp+'</p><div class="mvcode" id="mvc" hidden></div><div class="msg" id="mvt"></div><button class="go" type="button" id="mvget">'+AL.mvGet+'</button></section><section><h4>'+AL.mvB+'</h4><p>'+AL.mvBp+'</p><div class="nickbox" style="border:0;padding:0;margin:0"><input id="mvin" inputmode="numeric" maxlength="48" autocomplete="one-time-code" autocapitalize="off" spellcheck="false" placeholder="'+AL.mvPh+'"></div><p class="mvold">'+AL.mvOld+'</p><div class="msg" id="mvmsg"></div><button class="go" type="button" id="mvgo">'+AL.mvGo+'</button></section>');
 var tm=null;document.getElementById('mvget').onclick=function(){var b=this;b.disabled=true;api('/auth/code',{uid:UID}).then(function(j){b.disabled=false;var t=document.getElementById('mvt'),c=document.getElementById('mvc');if(!t)return;if(!j.ok){t.textContent=j.msg||AL.mvExp;return}c.hidden=false;c.textContent=j.code.slice(0,3)+' '+j.code.slice(3);var end=Date.now()+j.exp*1000;clearInterval(tm);
  var tick=function(){var s=Math.round((end-Date.now())/1000),t2=document.getElementById('mvt');if(!t2){clearInterval(tm);return}if(s<=0){clearInterval(tm);c.hidden=true;t2.textContent=AL.mvExp;return}t2.textContent=AL.mvLeft(s)};tick();tm=setInterval(tick,1000);b.textContent=AL.mvGet2;sfx('stamp')})};
 var armed=false;document.getElementById('mvgo').onclick=function(){var raw=document.getElementById('mvin').value||'',msg=document.getElementById('mvmsg'),dg=raw.replace(/\D/g,''),hx=raw.toLowerCase().replace(/[^0-9a-f]/g,''),b=this;
  if(hx.length===32){if(hx===UID){msg.textContent=AL.mvSame;return}if(!armed){armed=true;msg.textContent=AL.mvOldQ;return}authGo(hx,'','');return}
  if(dg.length!==6){msg.textContent=AL.mvBad(null);sfx('lock');return}
  b.disabled=true;api('/auth/claim',{uid:UID,code:dg}).then(function(j){b.disabled=false;if(!j.ok){msg.textContent=j.error==='tries'?AL.mvTry:j.error==='self'?AL.mvSelf:AL.mvBad(j.left);sfx('lock');return}authGo(j.uid,j.nick,AL.mvOk(j.merged))})}}
function infoSheet(title,body){var ov=document.createElement('div');ov.className='ov sheet';ov.innerHTML='<div class="open"><div class="oh"><span>'+title+'</span><button type="button" data-close>닫기 ✕</button></div><div class="ob rules">'+body+'</div></div>';document.body.appendChild(ov);sfx('page');
 var close=function(){ov.remove()};ov.querySelector('[data-close]').onclick=close;ov.addEventListener('click',function(e){if(e.target===ov)close()})}
function rulesHtml(){var row=function(p){var a=pts(p,1),b=pts(p,0),f=function(v){return(v>0?'+':v<0?'−':'')+Math.abs(v)};return '<tr><td>'+p+'%</td><td class="'+(a?'y':'')+'">'+f(a)+'</td><td class="'+(b?'n':'')+'">'+f(b)+'</td></tr>'};
 return '<section><h4>01 점수</h4><p>점수는 얼마나 맞혔는지와 얼마나 확신했는지로 정합니다(브라이어 점수 방식). 확신이 클수록 맞히면 더 많이 얻고, 틀리면 더 많이 잃습니다.</p>'+
 '<table class="sct"><tr><th>판단</th><th>맞히면</th><th>틀리면</th></tr>'+[90,70,50].map(row).join('')+'</table><div class="cap">점수 기간 내내 같은 판단을 유지했을 때</div></section>'+
 '<section><h4>02 판단 고치기</h4><p>판단은 마감 전까지 언제든 고쳐 보고할 수 있습니다. 점수는 판단이 걸려 있던 기간에 비례해 매기므로, 일찍 맞힐수록 점수가 높습니다. 하달 뒤 첫 24시간은 점수 기간에 넣지 않으므로, 시간대가 다른 나라의 분석관도 같은 출발선에서 시작합니다.</p></section>'+
 '<section><h4>03 보고 누락</h4><p>게임에서 첫 판단을 보고한 뒤에 하달된 사건에 마감까지 판단을 보고하지 않으면 7점을 잃습니다. 하달 뒤 1~7일 안에 결과가 나오는 속보 사건은 보고하지 않아도 감점이 없습니다.</p></section>'+
 '<section><h4>04 결과 확정과 조기 마감</h4><p>결과는 사건마다 미리 밝혀 둔 공식 발표로만 확정합니다. 결과일 전에 결과를 사실상 결정짓는 공식 발표가 나오면 그 시각에 보고 접수를 마감하고, 그 이후에 보고하거나 고친 판단은 점수 계산에서 제외합니다.</p></section>'+
 '<section><h4>05 승진</h4><p>누적 점수와 사건당 평균 점수 순위(결과가 확정된 사건이 10건 이상인 분석관끼리)를 함께 봅니다. 순위 조건은 승진할 때만 적용합니다. 누적 점수가 현재 직급의 기준 점수 아래로 내려가면 강등됩니다. 정보국장은 1급 부국장 가운데 결과가 확정된 사건이 10건 이상이고 누적 점수가 1위인 1명이 맡습니다.</p></section>'+
 '<section><h4>06 판단 근거와 댓글</h4><p>판단을 보고한 사건에는 그 판단의 근거를 남길 수 있고, 다른 분석관의 근거에 공감하거나 댓글을 달 수 있습니다. 다른 분석관의 판단과 근거는 그 사건에 판단을 보고했거나 보고 접수가 마감된 뒤에만 볼 수 있습니다. 팔로우한 분석관도 마찬가지입니다. 근거는 보고 접수가 마감되기 전까지만 남기거나 고칠 수 있습니다. 비속어·모욕, 연락처·링크·광고는 쓸 수 없으며, 3명이 신고한 글은 바로 감춰집니다.</p></section>'+
 '<section><h4>07 보상</h4><p>돈이나 경품은 걸지 않습니다.</p></section>'}
document.addEventListener('click',function(e){var t=e.target.closest('[data-rules],[data-privacy]');if(!t)return;
 if(t.hasAttribute('data-rules'))infoSheet('운영 규칙',rulesHtml());
 else infoSheet('개인정보 처리','<section><p>이 화면은 기록을 이어 가기 위해 이 브라우저에 무작위 식별 번호를 저장합니다. 서버에는 그 번호와 게임용 성명, 고른 가능성과 그 시각, 남긴 판단 근거·댓글·공감·팔로우만 저장하며 실명·이메일은 받지 않습니다. 판단 근거와 댓글, 팔로워·팔로잉 수는 다른 참여자에게 공개됩니다. 사건 알림을 켜면 알림을 받을 기기의 수신 주소와 시간대도 저장하며, 알림을 끄면 이를 지웁니다.</p></section>')});

var _infoSheet0=infoSheet;infoSheet=function(t,h){if(t===PHT.privT&&h.indexOf(PHT.priv)<0)h=h.replace(/<\/p><\/section>\s*$/,' '+PHT.priv+'</p></section>');return _infoSheet0(t,h)};
var _rules0=rulesHtml;rulesHtml=function(){return _rules0().replace(/(<h4>06[\s\S]*?)(<\/p><\/section>)/,'$1 '+PHT.rule+'$2')};
/* ── 길잡이 ── */
function render(){if(TYPING)TYPING.finish();document.querySelectorAll('.ov.sheet').forEach(function(e){e.remove()});var h=location.hash||'#/',m;
 if(h==='#/'||h==='#')return vTitle();if(h==='#/cases')return vCases();if(h==='#/id')return vId();if(h==='#/rank')return vRank();if((m=h.match(/^#\/u\/([a-f0-9]{12})$/)))return vUser(m[1]);
 if((m=h.match(/^#\/c\/([a-z0-9]+)(?:\/(i|o|m|d|p|r))?(?:\/(\w+))?$/))){var c=caseById(m[1]);if(!c)return vCases();if(c.flash&&(!m[2]||m[2]==='i'||m[2]==='o'||(m[2]==='d'&&!hasRef(c))))return vFlash(c);if(!m[2])return vBrief(c);if(m[2]==='i')return vImpact(c);if(m[2]==='o')return vOrder(c);if(m[2]==='m')return vMeet(c);if(m[2]==='d')return vDocs(c,m[3]);if(m[2]==='p')return vPick(c);return vResult(c)}
 vTitle()}
window.addEventListener('hashchange',function(){sfx('page');render();if(SND.on&&!CUR)bgm()});
document.addEventListener('pointerdown',function f(){if(SND.on)bgm();document.removeEventListener('pointerdown',f)},{once:true});

/* ── 질문 제안함(2026-12-03 운영자 결재): 사건 목록 맨 아래에서 질문을 제안하고, 채택된 사건 파일에 제안한 분석관의 성명을 밝힌다 ── */
var SGT={btn:'질문 제안하기',lead:'새로운 국제 정세 질문을 제안해 주십시오. 채택되면 새 사건으로 하달하고, 사건 파일에 제안한 분석관의 이름을 밝힙니다.',q:'질문',qh:'예 또는 아니오로 답할 수 있는 한 문장',qp:'2027년 3월 31일까지 러시아와 우크라이나가 휴전에 서명할까?',due:'마감일',src:'결과를 확인할 곳',srcp:'보기: 정부 발표, 주요 통신사 보도',send:'제안 보내기',done:'제안을 받았습니다. 채택되면 알림으로 알려 드리겠습니다.',by:function(n){return '제안: '+n+' 분석관'},need:'질문, 마감일, 결과를 확인할 곳을 모두 입력해 주십시오.',fail:'잠시 뒤에 다시 시도해 주십시오.',priv:'질문 제안함에 보내신 내용은 채택 여부를 검토하고 사건 파일을 만드는 데에만 씁니다.'};
function sgDay(n){var d=new Date(Date.now()+9*3600e3+n*864e5);return d.toISOString().slice(0,10)}
function sgBox(){return '<section class="sgbox" id="sgbox"><button class="ghost" type="button" id="sgopen">'+SGT.btn+'</button><p class="sglead">'+SGT.lead+'</p>'+
 '<form id="sgf" hidden novalidate><label><b>'+SGT.q+'</b><small>'+SGT.qh+'</small><textarea name="q" rows="3" maxlength="200" placeholder="'+esc(SGT.qp)+'"></textarea></label>'+
 '<label><b>'+SGT.due+'</b><input name="due" type="date" min="'+sgDay(7)+'" max="'+sgDay(365)+'"></label>'+
 '<label><b>'+SGT.src+'</b><input name="src" type="text" maxlength="200" placeholder="'+esc(SGT.srcp)+'"></label>'+
 '<input name="hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" class="sghp"><button class="go" type="submit">'+SGT.send+'</button></form><p class="sgdone" hidden>'+SGT.done+'</p></section>'}
function sgHook(){var h=location.hash||'',m=/^#\/c\/([^\/]+)/.exec(h);
 if(/^#\/cases/.test(h)){var f=app.querySelector('.foot2');if(f&&!app.querySelector('#sgbox'))f.insertAdjacentHTML('beforebegin',sgBox());
  [].forEach.call(app.querySelectorAll('.folder[data-go]'),function(b){var id=(/#\/c\/([^\/]+)/.exec(b.getAttribute('data-go'))||[])[1],it=id&&ST[id];if(it&&it.by){var mt=b.querySelector('.meta');if(mt&&!mt.querySelector('.sgby'))mt.insertAdjacentHTML('beforeend','<span class="sgby">'+esc(SGT.by(it.by))+'</span>')}})}
 else if(m&&ST[m[1]]&&ST[m[1]].by){var q=app.querySelector('.case-q');if(q&&!app.querySelector('.sgby'))q.insertAdjacentHTML('afterend','<div class="sgby sgbyc">'+esc(SGT.by(ST[m[1]].by))+'</div>')}}
/* ── 방문 측정(2026-12-03, 내부용): 첫 화면 방문·처음 온 사람·사건 열람·판단 화면을 세션마다 한 번씩 서버에 센다. 화면에는 보이지 않는다 ── */
function evCh(){var s=(location.search.match(/[?&]src=([a-z]+)/)||[])[1];if(s==='app')return 'app';var r='';try{r=new URL(document.referrer).hostname}catch(e){}
 if(/(^|\.)(t\.co|x\.com|twitter\.com)$/.test(r))return 'x';if(/threads\.(net|com)$/.test(r))return 'threads';if(/facebook\.com$|fb\.com$/.test(r))return 'facebook';if(/(^|\.)google\./.test(r))return 'google';if(/naver\.com$/.test(r))return 'naver';if(/clisa\.ai$/.test(r))return 'clisa';return r?'other':'direct'}
function evt(k){var key='woi_ev_'+k;try{if(sessionStorage.getItem(key))return;sessionStorage.setItem(key,'1')}catch(e){}
 try{fetch(API+'/ev',{method:'POST',keepalive:true,headers:{'Content-Type':'text/plain'},body:JSON.stringify({uid:UID,ev:k,lang:LANG,ch:evCh()})}).catch(function(){})}catch(e){}}
function evHook(){var h=location.hash||'';if(/^#\/c\/[^\/]+/.test(h))evt('case');if(/^#\/c\/[^\/]+\/p$/.test(h))evt('pick')}
(function(){var f=!store('clisa_game_seen')&&!store('clisa_game_ev1');evt('visit');if(f){evt('first');store('clisa_game_ev1','1')}})();
/* ── 상황 회의 음성(2026-12-03 운영자 결재: 담당관마다 분명히 다른 목소리) ── 음성 목록(vo.json)이 있는 판(현재 영문판)에서만 소리를 켠 경우 발언마다 읽어 주고, 글자는 음성 길이에 맞춰 찍는다. 배경음악은 그동안 줄인다 */
var VO=null,VA=null;try{fetch((location.pathname.indexOf('/en/')===0?'/en':'')+'/game/audio/meet/vo.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(j){VO=j}).catch(function(){})}catch(e){}
function voGet(cid,i){return SND.on&&VO&&VO[cid]&&VO[cid][i]||null}
function voCps(cid,i,txt){var v=voGet(cid,i);return v?Math.max(8,txt.length/Math.max(1,v.d-0.3)):70}
function voDuck(on){if(typeof CUR!=='undefined'&&CUR){try{fadeTo(CUR,on?BV*0.35:BV,400)}catch(e){}}}
function voStop(){if(VA){var a=VA;VA=null;try{a.pause()}catch(e){}voDuck(false)}}
function voPlay(cid,i){voStop();var v=voGet(cid,i);if(!v)return;var a=new Audio(v.f);VA=a;voDuck(true);a.onended=function(){if(VA===a){VA=null;voDuck(false)}};var p=a.play();if(p&&p.catch)p.catch(function(){if(VA===a){VA=null;voDuck(false)}})}
var _sfx0=sfx;sfx=function(k){if(k==='key'&&VA)return;return _sfx0.apply(this,arguments)};
var _bgm0=bgm;bgm=function(){if(!SND.on)voStop();return _bgm0.apply(this,arguments)};
var _show0=show;show=function(h,c){voStop();_show0(h,c);try{sgHook()}catch(e){}try{evHook()}catch(e){}};
document.addEventListener('click',function(e){if(e.target&&e.target.id==='sgopen'){var f=document.getElementById('sgf');if(f){f.hidden=!f.hidden;if(!f.hidden)f.q.focus()}}});
document.addEventListener('submit',function(e){var f=e.target;if(!f||f.id!=='sgf')return;e.preventDefault();
 var q=f.q.value.trim(),due=f.due.value,src=f.src.value.trim();if(q.length<10||!due||src.length<2){toast(SGT.need);return}
 var b=f.querySelector('button[type=submit]');b.disabled=true;
 api('/sugg',{uid:UID,q:q,due:due,src:src,hp:f.hp.value,lang:LANG}).then(function(j){b.disabled=false;if(j&&j.ok){f.hidden=true;var d=document.querySelector('#sgbox .sgdone');if(d)d.hidden=false;var o=document.getElementById('sgopen');if(o)o.hidden=true;sfx('stamp')}else toast((j&&j.msg)||SGT.fail)},function(){b.disabled=false;toast(SGT.fail)})});
var _infoSheet1=infoSheet;infoSheet=function(t,h){if(t===PHT.privT&&h.indexOf(SGT.priv)<0)h=h.replace(/<\/p><\/section>\s*$/,' '+SGT.priv+'</p></section>');return _infoSheet1(t,h)};
/* ── 사건 처음부터 다시 보기(2026-12-04 운영자 결재) ── 결과 화면에서 상황 브리핑부터 다시 진행한다(상황 회의는 음성과 함께 처음부터). 보고 기록과 점수는 그대로 둔다.
   마감된 사건도 다시 볼 수 있고, 그때는 판단 단추 자리에 결과 화면으로 돌아가는 단추를 둔다 */
var RPT={btn:'사건 처음부터 다시 보기',back:'결과 화면으로 돌아가기'};
var RPL={},RPON=null;try{RPL=JSON.parse(sessionStorage.getItem('woi_rpl')||'{}')||{}}catch(e){}
function rpSave(){try{sessionStorage.setItem('woi_rpl',JSON.stringify(RPL))}catch(e){}}
function rpShut(id){var it=ST[id]||{};return !!(it.state&&it.state!=='open')}
var _render1=render;render=function(){var m=/^#\/c\/([a-z0-9]+)(?:\/(?:i|o|m|d)(?:\/\w+)?)?$/.exec(location.hash||''),it=m&&RPL[m[1]]&&rpShut(m[1])?ST[m[1]]:null,s;RPON=it?m[1]:null;
 if(!it)return _render1();s=it.state;it.state='open';try{return _render1()}finally{it.state=s}};
function rpSwap(root,id){root.querySelectorAll('[data-go$="/p"]').forEach(function(b){b.dataset.go='#/c/'+id+'/r';b.textContent=RPT.back;b.hidden=false})}
function rpHook(){var m=/^#\/c\/([a-z0-9]+)(\/r)?/.exec(location.hash||'');if(!m||!caseById(m[1]))return;var id=m[1];
 if(m[2]){if(document.getElementById('rpgo'))return;delete RPL[id];rpSave();
  var navs=[].slice.call(app.querySelectorAll('.nav2')),dn=navs.filter(function(n){return n.querySelector('[data-go$="/d"]')})[0],last=navs[navs.length-1];if(!last)return;
  var b=document.createElement('button');b.className='ghost';b.type='button';b.id='rpgo';b.textContent=RPT.btn;
  b.onclick=function(){RPL[id]=1;rpSave();try{localStorage.removeItem('clisa_game_meet_'+id)}catch(e){}sfx('page');location.hash='#/c/'+id};
  if(dn)dn.parentNode.insertBefore(b,dn.nextSibling);else last.parentNode.insertBefore(b,last);return}
 if(!(RPL[id]&&(RPON===id||rpShut(id))))return;rpSwap(app,id);
 var me2=document.getElementById('mend');if(me2&&window.MutationObserver)new MutationObserver(function(){rpSwap(me2,id)}).observe(me2,{childList:true})}
var _show1=show;show=function(h,c){_show1(h,c);try{rpHook()}catch(e){}};
/* ── 채택 알림(2026-12-04 운영자 결재) ── 알림을 켜지 않은 제안자도 다음에 게임에 들어오면 자기 제안이 사건으로 하달된 것을 한 번 알게 한다(성명이 같은 사건, 기기마다 한 번).
   질문 제안함 보조: 질문에 날짜를 쓰면 마감일 칸을 그 날짜로 맞춘다(마감일 칸을 직접 고친 뒤에는 건드리지 않음). 질문 앞뒤에 하나만 붙은 따옴표는 뗀다 */
var SGOK={t:'제안하신 질문이 새 사건으로 하달되었습니다.',x:'닫기',w:function(n){return '제안하신 다른 질문 '+n+'건은 검토하고 있습니다.'}};
function sgMine(c){var it=ST[c.id]||{};return (SGS&&SGS.a&&SGS.a.indexOf(c.id)>=0)||!!(NICK&&it.by&&it.by===NICK)}
function sgOk(){if(!D||!D.cases)return;var h=location.hash||'';
 D.cases.forEach(function(c){if(sgMine(c)&&h.indexOf('#/c/'+c.id)===0)store('woi_sgok_'+c.id,'1')});
 if(document.getElementById('sgok'))return;
 var c=D.cases.filter(function(c){return sgMine(c)&&!store('woi_sgok_'+c.id)})[0];if(!c)return;
 var e=document.createElement('div');e.className='sgok';e.id='sgok';e.setAttribute('role','status');
 e.innerHTML='<button type="button" class="x" aria-label="'+SGOK.x+'">✕</button><b>'+SGOK.t+'</b><span class="q">'+esc(c.q)+'</span>'+(SGS&&SGS.w>0?'<span class="w">'+SGOK.w(SGS.w)+'</span>':'');
 var f=app.firstElementChild;if(f&&f.nextSibling)app.insertBefore(e,f.nextSibling);else app.insertBefore(e,app.firstChild);
 e.onclick=function(ev){store('woi_sgok_'+c.id,'1');e.remove();if(ev.target&&ev.target.classList.contains('x')){sfx('click');return}sfx('page');location.hash='#/c/'+c.id};sfx('stamp')}
var _show2=show;show=function(h,c){_show2(h,c);try{sgOk()}catch(e){}};
/* ── 제안 수정안 의견 요청(2026-12-04 운영자 결재) ── 운영자가 제안을 다듬은 안을 올리면(game_sugg.state='revise') 제안한 분석관에게 배너와 창으로 보여 주고 의견을 받는다 */
var SGRV={ban:'제안하신 질문을 다듬은 안을 검토하고 있습니다.',open:'수정안 보기',title:'제안하신 질문의 수정안',orig:'제안하신 질문',rev:'검토 중인 수정안',why:'고친 이유',due:'의견 마감',ok:'이대로 좋습니다',say:'의견 보내기',close:'닫기',ph:'의견(선택)',done:'의견을 받았습니다. 검토하겠습니다.',fail:'잠시 뒤에 다시 시도해 주십시오.',need:'의견을 5자 이상 적어 주십시오.',dd:function(d){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(d||'');return m?(+m[2])+'월 '+(+m[3])+'일':d||''}};
function sgRev(){var r=SGS&&SGS.r;if(!r||!r.length||document.getElementById('sgrv'))return;
 var x=r.filter(function(i){return !i.rp&&!store('woi_sgrv_'+i.id+'_'+(i.v||''))})[0];if(!x)return;
 var e=document.createElement('div');e.className='sgok sgrv';e.id='sgrv';e.setAttribute('role','status');
 e.innerHTML='<button type="button" class="x" aria-label="'+SGRV.close+'">✕</button><b>'+SGRV.ban+'</b><span class="q">'+esc(x.q)+'</span><span class="w">'+SGRV.open+' ›</span>';
 var f=app.firstElementChild;if(f&&f.nextSibling)app.insertBefore(e,f.nextSibling);else app.insertBefore(e,app.firstChild);
 e.onclick=function(ev){if(ev.target&&ev.target.classList.contains('x')){store('woi_sgrv_'+x.id+'_'+(x.v||''),'1');e.remove();sfx('click');return}sgRevSheet(x)};sfx('stamp')}
function sgRevSheet(x){
 infoSheet(SGRV.title,'<section class="fbx sgrvx"><dl><dt>'+SGRV.orig+'</dt><dd>'+esc(x.q)+'</dd><dt>'+SGRV.rev+'</dt><dd class="rq">'+esc(x.rq)+'</dd>'+(x.note?'<dt>'+SGRV.why+'</dt><dd>'+esc(x.note)+'</dd>':'')+(x.due?'<dt>'+SGRV.due+'</dt><dd>'+esc(SGRV.dd(x.due))+'</dd>':'')+'</dl>'+
  '<form id="sgrvf" novalidate><button class="go" type="button" data-ok="1">'+SGRV.ok+'</button><label><b>'+SGRV.say+'</b><textarea name="b" rows="4" maxlength="600" placeholder="'+SGRV.ph+'"></textarea></label><button class="ghost" type="submit">'+SGRV.say+'</button></form><p class="fbdone" hidden>'+SGRV.done+'</p></section>');
 var f=document.getElementById('sgrvf');if(!f)return;
 function send(ok,txt){var bs=f.querySelectorAll('button');bs.forEach(function(b){b.disabled=true});
  api('/sugg/reply',{uid:UID,id:x.id,ok:ok?1:0,text:txt,lang:LANG}).then(function(j){bs.forEach(function(b){b.disabled=false});if(j&&j.ok){x.rp=1;f.hidden=true;var d=f.parentNode.querySelector('.fbdone');if(d)d.hidden=false;var b=document.getElementById('sgrv');if(b)b.remove();sfx('stamp')}else toast((j&&j.msg)||SGRV.fail)},function(){bs.forEach(function(b){b.disabled=false});toast(SGRV.fail)})}
 f.querySelector('[data-ok]').onclick=function(){send(true,f.b.value.trim())};
 f.onsubmit=function(ev){ev.preventDefault();var t=f.b.value.trim();if(t.length<5){toast(SGRV.need);return}send(false,t)}}
var _show4=show;show=function(h,c){_show4(h,c);try{sgRev()}catch(e){}};
/* ── 상황 회의 음성과 글자 맞추기(2026-12-04) ── 글자를 정해진 속도가 아니라 실제 재생 위치에 맞춰 찍는다. 음성이 늦게 시작하면 기다리고(최대 1.5초), 재생이 막히면 음성 길이에 맞춘 속도로 찍는다. 발언이 바뀐 직후 0.7초 동안은 건너뛰기를 받지 않는다(다음 발언 단추를 두 번 누르는 실수 방지) */
var VSYNC=null,SKIPT=0;
var _voPlay1=voPlay;voPlay=function(cid,i){_voPlay1(cid,i);var v=voGet(cid,i);VSYNC=v&&VA?{a:VA,d:v.d,t:Date.now()}:null};
var _typeIn1=typeIn;typeIn=function(el,text,cps,done){var S=VSYNC;VSYNC=null;
 if(!S||!el||reduce||S.a!==VA||Date.now()-S.t>200)return _typeIn1(el,text,cps,done);
 if(TYPING)TYPING.finish();SKIPT=Date.now();
 var a=S.a,D=Math.max(1,S.d-0.3),stop=false,t0=Date.now(),shown=0,rate=Math.max(1,text.length/(D*20));el.textContent='';el.classList.add('cur');
 var job={finish:function(){if(stop)return;stop=true;el.textContent=text;el.classList.remove('cur');TYPING=null;if(done)done()}};TYPING=job;
 (function step(){if(stop)return;var tgt=shown;
  if(VA===a&&a.currentTime>0)tgt=Math.floor(text.length*Math.min(1,a.currentTime/D));
  else if(VA!==a||Date.now()-t0>1500)tgt=shown+rate;
  if(tgt>shown){shown=Math.min(text.length,Math.ceil(tgt));el.textContent=text.slice(0,shown)}
  if(shown>=text.length||a.ended){job.finish();return}
  setTimeout(step,50)})()};
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('.mskip');if(b&&Date.now()-SKIPT<700){e.stopPropagation();e.preventDefault()}},true);
/* ── 제안자 안내(2026-12-04 운영자 결재) ── 제안 직후 알림 켜기 권유, 불채택 알림 배너, 내 페이지의 '내 제안' 목록 */
var SGX={ask:'검토 결과를 알림으로 받으시겠습니까?',on:'알림 켜기',dec:'제안하신 질문은 이번에는 사건으로 내지 않기로 했습니다.',mine:'내 제안',close:'닫기',st:{'new':'접수됨',review:'검토 중',revise:'수정안 의견 요청',issued:'하달됨',declined:'이번에는 채택하지 않음'},okT:'알림을 켰습니다',failT:'알림을 켜지 못했습니다. 잠시 뒤 다시 시도해 주십시오.'};
function sgAsk(){var d=document.querySelector('#sgbox .sgdone');if(!d||d.querySelector('.sgask')||!pushOk()||Notification.permission==='denied')return;
 pushSub().then(function(sub){if(sub&&Notification.permission==='granted')return;
  d.insertAdjacentHTML('beforeend','<span class="sgask"><span>'+SGX.ask+'</span><button class="go" type="button">'+SGX.on+'</button></span>');
  var b=d.querySelector('.sgask button');b.onclick=function(){b.disabled=true;pushOn().then(function(){toast(SGX.okT);sfx('stamp');var a=d.querySelector('.sgask');if(a)a.remove()},function(){b.disabled=false;toast(SGX.failT)})}})}
new MutationObserver(function(){var d=document.querySelector('#sgbox .sgdone');if(d&&!d.hidden)try{sgAsk()}catch(e){}}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['hidden']});
function sgDec(){var l=SGS&&SGS.l;if(!l||document.getElementById('sgdc')||document.getElementById('sgok')||document.getElementById('sgrv'))return;
 var x=l.filter(function(i){return i.st==='declined'&&!store('woi_sgdc_'+i.id)})[0];if(!x)return;
 var e=document.createElement('div');e.className='sgok';e.id='sgdc';e.setAttribute('role','status');
 e.innerHTML='<button type="button" class="x" aria-label="'+SGX.close+'">✕</button><b>'+SGX.dec+'</b><span class="q">'+esc(x.q)+'</span>'+(x.why?'<span class="w">'+esc(x.why)+'</span>':'');
 var f=app.firstElementChild;if(f&&f.nextSibling)app.insertBefore(e,f.nextSibling);else app.insertBefore(e,app.firstChild);
 e.onclick=function(){store('woi_sgdc_'+x.id,'1');e.remove();sfx('click')};sfx('stamp')}
function sgMineHtml(){var l=SGS&&SGS.l;if(!l||!l.length)return '';
 return '<section class="pcard sgmine"><h3>'+SGX.mine+'</h3>'+l.map(function(i){var st=SGX.st[i.st]||SGX.st['new'];
  return '<div class="sgm'+(i.st==='issued'&&i.qid?' go2':'')+'"'+(i.st==='issued'&&i.qid?' data-go="#/c/'+esc(i.qid)+'" role="button" tabindex="0"':'')+(i.st==='revise'?' data-sgrv="'+i.id+'" role="button" tabindex="0"':'')+'><span class="q">'+esc(i.q)+'</span><span class="st s-'+i.st+'">'+st+'</span>'+(i.st==='declined'&&i.why?'<span class="why">'+esc(i.why)+'</span>':'')+'</div>'}).join('')+'</section>'}
var _show5=show;show=function(h,c){if(location.hash==='#/id'&&typeof h==='string'&&h.indexOf('sgmine')<0){var k=h.lastIndexOf('<section class="pcard"><h3>');if(k>0)h=h.slice(0,k)+sgMineHtml()+h.slice(k)}_show5(h,c);
 try{sgDec()}catch(e){}
 try{app.querySelectorAll('[data-sgrv]').forEach(function(el){el.onclick=function(){var r=(SGS&&SGS.r||[]).filter(function(x){return String(x.id)===el.dataset.sgrv})[0];if(r)sgRevSheet(r)}})}catch(e){}};
/* ── 채택된 제안(2026-12-04 운영자 결재) ── 내 페이지와 분석관 페이지에 채택되어 하달된 제안만 보여 준다(검토 중·불채택은 본인만) */
var SGAT={t:'채택된 제안'};
function sgaHtml(ids){var L=(ids||[]).map(function(id){return caseById(id)}).filter(Boolean);if(!L.length)return '';
 return '<section class="pcard sgmine sga"><h3>'+SGAT.t+'</h3>'+L.map(function(c){return '<div class="sgm go2" data-go="#/c/'+esc(c.id)+'" role="button" tabindex="0"><span class="q">'+esc(c.no+' · '+c.q)+'</span></div>'}).join('')+'</section>'}
var _show6=show;show=function(h,c){try{if(typeof h==='string'&&h.indexOf(' sga"')<0){var hh=location.hash||'',ids=null,m=hh.match(/^#\/u\/([a-f0-9]{12})$/);
 if(hh==='#/id')ids=(SGS&&SGS.l||[]).filter(function(i){return i.st==='issued'&&i.qid}).map(function(i){return i.qid});else if(m&&UPC[m[1]])ids=UPC[m[1]].sga;
 var x=ids&&ids.length?sgaHtml(ids):'',k=h.indexOf('<div class="pfh">');if(x&&k>0)h=h.slice(0,k)+x+h.slice(k)}}catch(e){}_show6(h,c)};
/* ── 글자 수 한도(2026-12-04 운영자 결재) ── 근거와 댓글을 영문판 400자, 국문판 200자까지 받는다(서버도 같은 한도). 댓글 칸을 여러 줄 입력칸으로 바꾸고 글자 수를 보여 준다 */
var LIM=LANG==='en'?400:200;
var CMX={ph:'댓글을 입력해 주십시오',up:'올리기',ld:'불러오는 중…',min:'2자 이상 입력해 주십시오.',fail:'댓글을 올리지 못했습니다. 다시 시도해 주십시오.'};
function limNote(){var tx=document.getElementById('ntx'),tc=document.getElementById('ntc');if(!tx||tx._lim)return;tx._lim=1;tx.maxLength=LIM;if(tc)tc.textContent=tx.value.length+'/'+LIM}
document.addEventListener('input',function(e){var t=e.target;if(t&&t.id==='ntx'){var tc=document.getElementById('ntc');if(tc)tc.textContent=t.value.length+'/'+LIM}
 else if(t&&t.classList&&t.classList.contains('cinx')){var k=t.parentNode.querySelector('.cic');if(k)k.textContent=t.value.length+'/'+LIM;t.style.height='auto';t.style.height=Math.min(t.scrollHeight,160)+'px'}});
new MutationObserver(function(){limNote();var tc=document.getElementById('ntc'),tx=document.getElementById('ntx');if(tc&&tx&&tc.textContent!==tx.value.length+'/'+LIM)tc.textContent=tx.value.length+'/'+LIM}).observe(document.body,{childList:true,subtree:true,characterData:true});
loadCmts=function(c,el,a){var cl=el.querySelector('.cl');cl.innerHTML='<div class="pempty">'+CMX.ld+'</div>';
 api('/cmts?qid='+c.id+'&a='+a).then(function(j){var L=(j.ok&&j.cmts)||[];
  cl.innerHTML=L.map(cmtHtml).join('')+'<div class="cin"><div class="cinw"><textarea class="cinx" rows="1" maxlength="'+LIM+'" placeholder="'+CMX.ph+'"></textarea><span class="cic">0/'+LIM+'</span></div><button class="go" type="button">'+CMX.up+'</button></div><div class="msg"></div>';
  el.querySelector('.cm b').textContent=L.length;
  cl.querySelectorAll('[data-u]').forEach(function(e){e.onclick=function(){location.hash='#/u/'+e.dataset.u}});
  cl.querySelectorAll('.crp').forEach(function(b){b.onclick=function(){flagIt({kind:'cmt',id:b.closest('.cmt').dataset.id})}});
  cl.querySelectorAll('.cdel').forEach(function(b){b.onclick=function(){api('/cmt',{uid:UID,qid:c.id,a:a,del:b.closest('.cmt').dataset.id}).then(function(){loadCmts(c,el,a)})}});
  var inp=cl.querySelector('.cinx'),go=cl.querySelector('.cin .go'),ms=cl.querySelector('.msg');
  var send=function(){var v=inp.value.trim();if(v.length<2){ms.textContent=CMX.min;return}go.disabled=true;api('/cmt',{uid:UID,qid:c.id,a:a,txt:v,lang:LANG}).then(function(j){go.disabled=false;if(!j.ok){ms.textContent=j.msg||CMX.fail;return}sfx('tick');loadCmts(c,el,a)})};
  go.onclick=send;inp.onkeydown=function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();send()}}})};
/* ── 작전 상황판(2026-12-05 시안) ── 사건 목록 위에 세계 지도를 두고 사건 위치마다 핀을 꽂는다. 보고하지 않은 사건은 깜박이고, 속보는 붉게. 핀(또는 겹친 핀 묶음)을 누르면 아래 목록을 그 사건들로 거른다 */
var OPS={t:'작전 상황판',live:'진행 중 사건',wait:'보고 대기',done:'보고 완료',flash:'속보',all:'전체 사건 보기',here:'이 지점의',cnt:function(n){return '사건 '+n+'건'},dd:'결과까지 D-',more:'외 ',hint:'지점을 누르면 그 지점의 사건만 보입니다',next:'다음 결과까지',dh:function(d){return d?d+'일 ':''},swipe:'지도를 옆으로 밀어 보십시오'};
var OPSLOC={s001:[35.2,31.8,'예루살렘','l'],k2:[116.4,39.9,'베이징'],f01:[36.5,48.2,'우크라이나 전선'],f03:[56.4,26.6,'호르무즈 해협'],f04:[51.4,35.7,'테헤란','t'],u01:[21.0,52.2,'바르샤바','t'],k3:[-80.2,25.8,'마이애미'],f73:[4.4,50.8,'브뤼셀','l'],f13:[1.7,61.0,'북해 브렌트','l'],f07:[120.2,24.0,'대만해협','b'],f39:[-77.0,38.9,'워싱턴'],u02:[24.5,59.8,'핀란드만','t'],u03:[30.5,50.4,'키이우','t'],u04:[103.4,14.3,'태국 캄보디아 국경']};
var OPSISO={UKR:[31,49],RUS:[37.6,55.8],ISR:[35,31.6],IRN:[52,32.6],CHN:[116.4,39.9],TWN:[121,23.7],USA:[-77,38.9],POL:[21,52.2],KOR:[127,37.5],PRK:[125.8,39],JPN:[139.7,35.7],THA:[100.5,13.8],KHM:[104.9,11.6],DEU:[13.4,52.5],FRA:[2.3,48.9],GBR:[-0.1,51.5]};
var OPSN={USA:'840',CHN:'156',RUS:'643',UKR:'804',ISR:'376',IRN:'364',TWN:'158',POL:'616',THA:'764',KHM:'116',FIN:'246',LBY:'434',BLR:'112',EST:'233',ROU:'642',DEU:'276',HUN:'348',FRA:'250',GBR:'826',KOR:'410',PRK:'408',JPN:'392',SAU:'682',ARE:'784'};
var OPSM=null,OPSF=null,OPSG=[];
function opsLoc(c){if(c.loc)return c.loc;if(OPSLOC[c.id])return OPSLOC[c.id];var i=(c.isos||[]).filter(function(x){return OPSISO[x]})[0];return i?OPSISO[i]:null}
function opsState(c){var it=ST[c.id]||{};if(c.flash&&!it.mine)return 'f';return it.mine?'d':'w'}
function opsXY(l){return [(l[0]-OPSM.lon0)/(OPSM.lon1-OPSM.lon0)*OPSM.W,(OPSM.lat1-l[1])/(OPSM.lat1-OPSM.lat0)*OPSM.H]}
function opsMount(){var host=document.getElementById('astrip');if(!host||document.getElementById('ops'))return;
 if(!OPSM){fetch('/game/data/opsmap.json').then(function(r){return r.json()}).then(function(j){OPSM=j;OPSM.lat0=4;OPSM.H=OPSM.W*(OPSM.lat1-OPSM.lat0)/(OPSM.lon1-OPSM.lon0);opsMount()}).catch(function(){});return}
 var cs=D.cases.filter(function(c){return !caseShut(c)&&opsLoc(c)}),nW=cs.filter(function(c){return opsState(c)!=='d'}).length,nF=cs.filter(function(c){return c.flash}).length;
 var box=document.createElement('section');box.id='ops';box.className='ops';
 box.innerHTML='<div class="ops-h"><b>'+OPS.t+'</b><span class="ops-clk" id="opsclk"></span></div>'+
  '<div class="ops-s"><span>'+OPS.live+' <i>'+cs.length+'</i></span><span class="w">'+OPS.wait+' <i>'+nW+'</i></span>'+(nF?'<span class="f">'+OPS.flash+' <i>'+nF+'</i></span>':'')+'</div>'+
  '<div class="ops-map" id="opsmap"><div class="ops-in" id="opsin"><svg viewBox="0 0 '+OPSM.W+' '+OPSM.H.toFixed(1)+'" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="opsg" width="25" height="25" patternUnits="userSpaceOnUse"><path class="gr" d="M25 0H0V25"/></pattern></defs><rect width="100%" height="100%" fill="url(#opsg)"/><g class="land">'+
  OPSM.c.map(function(x){return '<path data-iso="'+x[0]+'" d="'+x[1]+'"/>'}).join('')+'</g></svg><div class="ops-sweep"></div><div class="ops-pins" id="opspins"></div></div></div>'+
  '<div class="ops-lg"><span class="w">'+OPS.wait+'</span><span class="d">'+OPS.done+'</span><span class="f">'+OPS.flash+'</span><em id="opshint">'+OPS.hint+'</em></div>'+
  '<div class="ops-pop" id="opspop" hidden></div>';
 host.parentNode.insertBefore(box,host.nextSibling);
 var dues=cs.map(function(c){return Date.parse(c.due+'T23:59:59+09:00')}).filter(function(x){return x>Date.now()}).sort(),z2=function(n){return ('0'+n).slice(-2)};
 var tick=function(){var e=document.getElementById('opsclk');if(!e){clearInterval(window._opsT);return}var now=new Date();
  while(dues.length&&dues[0]<=now)dues.shift();if(dues.length){var r=Math.floor((dues[0]-now)/1000);e.innerHTML=OPS.next+' <b>'+OPS.dh(Math.floor(r/86400))+z2(Math.floor(r%86400/3600))+':'+z2(Math.floor(r%3600/60))+':'+z2(r%60)+'</b>'}else e.textContent=''};tick();clearInterval(window._opsT);window._opsT=setInterval(tick,1000);
 var map=document.getElementById('opsmap'),inn=document.getElementById('opsin');
 if(map.clientWidth<560){document.getElementById('opshint').textContent=OPS.swipe;map.scrollLeft=inn.clientWidth*(28-OPSM.lon0)/(OPSM.lon1-OPSM.lon0)-map.clientWidth/2}
 opsPins(cs);if(window._opsR)window.removeEventListener('resize',window._opsR);window._opsR=function(){if(document.getElementById('ops'))opsPins(cs)};window.addEventListener('resize',window._opsR)}
function opsPins(cs){var inn=document.getElementById('opsin'),pins=document.getElementById('opspins');if(!inn||!pins)return;
 var w=inn.clientWidth,k=w/OPSM.W,R=20,P=cs.map(function(c){var l=opsLoc(c),q=opsXY(l);return {c:c,l:l,x:q[0]*k,y:q[1]*k,s:opsState(c)}}),G=[];
 P.forEach(function(p){var g=G.filter(function(g){return Math.hypot(g.x-p.x,g.y-p.y)<R})[0];if(g)g.m.push(p);else G.push({x:p.x,y:p.y,m:[p]})});
 OPSG=G;pins.innerHTML=G.map(function(g,i){var st=g.m.some(function(p){return p.s==='f'})?'f':g.m.some(function(p){return p.s==='w'})?'w':'d',l=g.m[0].l,nm=l[2]||'',sd=l[3]||'r';
  return '<button type="button" class="ops-pin s-'+st+' lb-'+sd+'" data-g="'+i+'" style="left:'+g.x.toFixed(1)+'px;top:'+g.y.toFixed(1)+'px" aria-label="'+esc((nm?nm+': ':'')+g.m.map(function(p){return p.c.q}).join(' / '))+'"><i></i>'+(g.m.length>1?'<b>'+g.m.length+'</b>':'')+(nm?'<span>'+esc(nm)+(g.m.length>1?' '+OPS.more+(g.m.length-1):'')+'</span>':'')+'</button>'}).join('');
 pins.querySelectorAll('.ops-pin').forEach(function(b){var g=G[+b.dataset.g];
  b.onmouseenter=function(){opsHi(g,true)};b.onmouseleave=function(){if(!b.classList.contains('on'))opsHi(g,false)};
  b.onclick=function(ev){ev.stopPropagation();var on=b.classList.contains('on');pins.querySelectorAll('.ops-pin.on').forEach(function(x){x.classList.remove('on')});if(on){opsHi(g,false);return opsFilter(null)}b.classList.add('on');opsHi(g,true);opsPop(g);opsFilter(g.m.map(function(p){return p.c.id}))}})}
function opsHi(g,on){var set={};g.m.forEach(function(p){(p.c.isos||[]).forEach(function(x){if(OPSN[x])set[OPSN[x]]=1})});
 document.querySelectorAll('#opsmap .land path').forEach(function(p){p.classList.toggle('hi',!!(on&&set[p.dataset.iso]))})}
function opsPop(g){var pop=document.getElementById('opspop'),l=g.m[0].l;
 pop.innerHTML='<div class="h"><span>'+(l[2]?esc(l[2])+' '+OPS.cnt(g.m.length):OPS.here+' '+OPS.cnt(g.m.length))+'</span><button type="button" class="x" id="opsx">'+OPS.all+'</button></div>'+g.m.map(function(p){var it=ST[p.c.id]||{};return '<a href="#/c/'+p.c.id+(it.mine?'/r':'')+'" class="s-'+p.s+'"><small>'+esc(p.c.no)+'<em></em>'+OPS.dd+dday(p.c.due)+(p.s==='d'?'<em></em>'+OPS.done:'')+'</small>'+esc(p.c.q)+'</a>'}).join('');
 pop.hidden=false;document.getElementById('opsx').onclick=function(){document.querySelectorAll('.ops-pin.on').forEach(function(x){x.classList.remove('on')});opsHi(g,false);opsFilter(null)}}
function opsFilter(ids){OPSF=ids;
 document.querySelectorAll('.folder[data-go]').forEach(function(f){var m=/#\/c\/([a-z0-9]+)/.exec(f.dataset.go||'');f.style.display=!ids||(m&&ids.indexOf(m[1])>=0)?'':'none'});
 document.querySelectorAll('.scr .wk').forEach(function(w){var n=w.nextElementSibling,vis=false;while(n&&!n.classList.contains('wk')){if(n.classList.contains('folder')&&n.style.display!=='none')vis=true;n=n.nextElementSibling}w.style.display=vis?'':'none'});
 if(!ids)document.getElementById('opspop').hidden=true}
var _vCasesOps=vCases;vCases=function(){_vCasesOps.apply(this,arguments);OPSF=null;opsMount()};
/* ── 의견 보내기(2026-12-04 운영자 결재) ── 바닥글 단추 → 창에서 내용과 이메일(선택)을 받아 앱 의견 접수(/msg)로 보낸다. 받는 메일 주소도 함께 보여 준다 */
var FBT={btn:'의견 보내기',lead:'게임에서 잘못된 곳, 고쳤으면 하는 점, 바라는 기능을 알려 주십시오. 답장을 원하시면 이메일 주소를 함께 적어 주십시오. 이메일로 보내셔도 됩니다: ',mail:'clisageo@clisa.ai',body:'내용',email:'이메일 주소(선택)',send:'보내기',done:'의견을 받았습니다. 고맙습니다.',need:'내용을 5자 이상 적어 주십시오.',bad:'이메일 주소를 확인해 주십시오.',fail:'잠시 뒤에 다시 시도해 주십시오.',priv:'의견 보내기로 보내신 내용과 이메일 주소는 의견을 검토하고 답하는 데에만 씁니다.'};
var FB_T0=0;
function fbHook(){var f=app.querySelector('.foot2');if(!f||f.querySelector('#fbopen'))return;f.insertAdjacentHTML('beforeend','<i>·</i><button type="button" id="fbopen">'+FBT.btn+'</button>')}
var _show3=show;show=function(h,c){_show3(h,c);try{fbHook()}catch(e){}};
document.addEventListener('click',function(e){if(!e.target||e.target.id!=='fbopen')return;FB_T0=Date.now();
 infoSheet(FBT.btn,'<section class="fbx"><p>'+FBT.lead+'<a href="mailto:'+FBT.mail+'">'+FBT.mail+'</a></p><form id="fbf" novalidate><label><b>'+FBT.body+'</b><textarea name="b" rows="5" maxlength="3000"></textarea></label><label><b>'+FBT.email+'</b><input name="e" type="email" maxlength="200" autocomplete="email"></label><input name="hp" class="sghp" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="go" type="submit">'+FBT.send+'</button></form><p class="fbdone" hidden>'+FBT.done+'</p></section>')});
document.addEventListener('submit',function(e){var f=e.target;if(!f||f.id!=='fbf')return;e.preventDefault();
 var b=f.b.value.trim(),m=f.e.value.trim();if(b.length<5){toast(FBT.need);return}if(m&&!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(m)){toast(FBT.bad);return}
 var k=f.querySelector('button[type=submit]');k.disabled=true;
 fetch(API.replace(/\/game$/,'')+'/msg',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({body:b,email:m,ctx:'game '+(location.hash||'#/').slice(0,80),lang:LANG,hp:f.hp.value,t:Date.now()-FB_T0})}).then(function(r){return r.json()}).then(function(j){k.disabled=false;if(j&&j.ok){f.hidden=true;var d=f.parentNode.querySelector('.fbdone');if(d)d.hidden=false;sfx('stamp')}else toast(FBT.fail)},function(){k.disabled=false;toast(FBT.fail)})});
var _infoSheet2=infoSheet;infoSheet=function(t,h){if(t===PHT.privT&&h.indexOf(FBT.priv)<0)h=h.replace(/<\/p><\/section>\s*$/,' '+FBT.priv+'</p></section>');return _infoSheet2(t,h)};
/* ── 사이트 쪽 링크는 새 탭으로(2026-12-04 운영자 요청) ── 게임 밖(클리사 지오폴리틱스 쪽)으로 가는 링크는 게임 화면을 남겨 두고 새 탭이나 창에서 연다. 국문·영문 게임 사이 이동은 그대로 */
document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a||a.target||a.hasAttribute('download'))return;
 var u;try{u=new URL(a.getAttribute('href'),location.href)}catch(x){return}if(u.origin!==location.origin&&!/(^|\.)clisa\.ai$/.test(u.hostname))return;
 if(/^\/(en\/)?game(\/|$)/.test(u.pathname))return;a.target='_blank';a.rel='noopener'},true);
var SGMON={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
function sgDate(t){var m=/(\d{4})\s*\uB144\s*(\d{1,2})\s*\uC6D4\s*(\d{1,2})\s*\uC77C/.exec(t),y,mo,d;
 if(m){y=+m[1];mo=+m[2];d=+m[3]}else if((m=/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})\b/i.exec(t))){y=+m[3];mo=SGMON[m[1].toLowerCase()];d=+m[2]}
 else if((m=/\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?,?\s+(\d{4})\b/i.exec(t))){y=+m[3];mo=SGMON[m[2].toLowerCase()];d=+m[1]}
 else return '';var s=y+'-'+String(mo).padStart(2,'0')+'-'+String(d).padStart(2,'0');return isNaN(Date.parse(s))?'':s}
document.addEventListener('input',function(e){var f=e.target&&e.target.form;if(!f||f.id!=='sgf')return;
 if(e.target.name==='due'){f.dataset.dueSet='1';return}
 if(e.target.name==='q'&&!f.dataset.dueSet){var d=sgDate(f.q.value);if(d&&d>=f.due.min&&d<=f.due.max)f.due.value=d}});
document.addEventListener('submit',function(e){var f=e.target;if(!f||f.id!=='sgf')return;var v=f.q.value.trim();
 if((v.match(/["“”]/g)||[]).length===1)f.q.value=v.replace(/^["“”]\s*|\s*["“”]$/g,'')},true);

/* ── 오늘의 훈련(2026-12-06 운영자 결재: 현실 게임에 포함. 같은 날 운영자 지시로 첫 화면에서는 '근무 시작' 단추 위로) ── 첫 화면 '근무 시작' 위와 사건 목록 머리에 훈련으로 가는 줄을 둔다. 오늘 세트를 마쳤으면 점수와 연속 횟수를 보인다. */
var DRL={t:'오늘의 훈련',go:'3분, 5문제',done:function(p,k){return '완료 '+p+', 연속 '+k+'회'},href:'/game/drill/',pt:function(v){return (v>0?'+':v<0?'−':'')+Math.abs(v)+'점'}},DRS=null,DRB=false;
function drlLoad(){if(DRS||DRB)return;DRB=true;fetch('/game/data/drill.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(j){DRS=j;drlPaint()}).catch(function(){})}
function drlHtml(cls){var st=null;try{st=JSON.parse(localStorage.getItem('clisa_drill')||'null')}catch(e){}
 var cur=DRS&&DRS.cur,set=cur&&DRS.sets[cur],m=st&&st.sets&&set&&st.sets[cur+(set.rev?'r'+set.rev:'')],sub=DRL.go,dn=false;
 if(set&&m&&m.at&&m.ans){var tot=0;m.ans.forEach(function(p,i){var a=set.q[i]?set.q[i].a:0;tot+=Math.round(18.75*(1-4*Math.pow(p/100-a,2)))});sub=DRL.done(DRL.pt(tot),(st.streak&&st.streak.n)||1);dn=true}
 return '<a class="drl '+cls+(dn?' dn':'')+'" href="'+DRL.href+'" data-drl><b>'+DRL.t+'</b><span>'+sub+'</span><em aria-hidden="true">'+(dn?'✓':'▸')+'</em></a>'}
function drlPaint(){var a=app.querySelector('.go.red[data-go="#/cases"]');if(a&&!app.querySelector('.drl.h')){a.insertAdjacentHTML('beforebegin',drlHtml('h'))}else{var o=app.querySelector('.drl.h');if(o)o.outerHTML=drlHtml('h')}
 var s=app.querySelector('.sec-s');if(s&&document.getElementById('astrip')){var c=app.querySelector('.drl.c');if(c)c.outerHTML=drlHtml('c');else s.insertAdjacentHTML('afterend',drlHtml('c'))}}
/* 같은 날 운영자 지시: 훈련에 가서도 배경음악이 끊기지 않게, 게임 안에서는 훈련 쪽을 화면 전체를 덮는 창으로 연다(쪽을 옮기지 않으므로 음악이 이어짐). 뒤로 가기·Esc·훈련 쪽의 '클리사 정보국'으로 닫는다 */
function drlOpen(){if(document.querySelector('.drlov'))return;var o=document.createElement('div');o.className='drlov';o.innerHTML='<iframe src="'+DRL.href+'?in=1" title="'+DRL.t+'"></iframe>';document.body.appendChild(o);document.documentElement.style.overflow='hidden';
 try{history.pushState({drl:1},'',location.href)}catch(e){}if(SND.on)bgm()}
function drlClose(){var o=document.querySelector('.drlov');if(!o)return;o.remove();document.documentElement.style.overflow='';drlPaint()}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-drl]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();drlOpen()});
window.addEventListener('message',function(e){if(e.origin!==location.origin||!e.data||e.data.t!=='drl-snd')return;var b=app.querySelector('[data-snd]');if(b)b.click();else{SND.on=!SND.on;store('clisa_game_sound',SND.on?'on':'off');bgm()}
 try{e.source.postMessage({t:'drl-snd-state',on:SND.on},location.origin)}catch(x){}});
window.addEventListener('message',function(e){if(e.origin!==location.origin||!e.data||e.data.t!=='drl-close')return;if(history.state&&history.state.drl)history.back();else drlClose()});
window.addEventListener('popstate',function(){if(!(history.state&&history.state.drl))drlClose()});
window.addEventListener('hashchange',function(){drlClose()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&document.querySelector('.drlov')){if(history.state&&history.state.drl)history.back();else drlClose()}});
/* 같은 날 운영자 지시: 게임 밖 쪽(첫 화면, 전망, 사안, 지정학 신경망 등)으로 가는 연결은 역사 게임처럼 새 탭으로 열어 배경음악이 끊기지 않게 한다. 영문판·국문판 전환과 메일은 그대로 */
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target||a.hasAttribute('data-drl')||a.protocol==='mailto:'||a.origin!==location.origin)return;var p=a.pathname||'';if(/^\/(en\/)?game\//.test(p))return;a.target='_blank';a.rel='noopener'},true);
var _vTitleDrl=vTitle;vTitle=function(){_vTitleDrl.apply(this,arguments);drlPaint();drlLoad()};
var _vCasesDrl=vCases;vCases=function(){_vCasesDrl.apply(this,arguments);drlPaint();drlLoad()};

if(!location.hash&&window.GAME_START){try{history.replaceState(null,'',location.pathname+location.search+window.GAME_START)}catch(e){location.hash=window.GAME_START}}
app.innerHTML='<div style="padding:60px 0;text-align:center;font:500 13px var(--mono);letter-spacing:.1em">자료를 불러오는 중…</div>';
Promise.all([fetch(DATA,{cache:'no-cache'}).then(function(r){return r.json()}),loadState(),fetch('/data/links.json').then(function(r){return r.ok?r.json():null}).catch(function(){return null}),fetch(REFP,{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})]).then(function(a){D=a[0];LK=a[2];REF=a[3];mergeFlash();
 if(!a[1].ok)toast('참여 현황을 불러오지 못했습니다');render();checkPromo();if(window.GAME_SHEET==='rules'&&!sessionStorageGet('woi_rules_shown')){infoSheet('운영 규칙',rulesHtml())}
 setTimeout(function(){store('clisa_game_seen',new Date(Date.now()+9*3600e3).toISOString().slice(0,10))},5000)}).catch(function(){app.innerHTML='<div class="paper">자료를 불러오지 못했습니다. 새로 고침해 주십시오.</div>'});
})();
