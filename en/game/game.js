
(function(){
'use strict';
var LANG='en',API='https://api.clisa.ai/game', SEASON='2026-12', DATA='/en/game/data/2026-12.json', REFP='/en/game/data/2026-12-ref.json', REF=null;
var RANKS=[[0,'Probationary Analyst',0,7],[150,'Analyst',1,6],[400,'Senior Analyst',2,5],[750,'Principal Analyst',3,4],[1100,'Section Chief',4,3],[1650,'Division Chief',5,2],[2250,'Deputy Director',6,1]];

var PCT=[null,null,.5,.3,.15,.05,.01];
var DIRR=[null,'Director',7,'D'];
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

function remain(it){var ti=Date.parse(it.issued_at||'')||Date.now(),t1=Date.parse(it.end_at||it.closes_at||'')||Date.now(),t0=t1-ti>2*864e5?ti+864e5:ti,now=Date.now();if(!(t1>t0))return 1;return Math.max(0,Math.min(1,(t1-Math.max(now,t0))/(t1-t0)))}
var pct=function(v){return Math.round((v||0)*100)};
var MON=['January','February','March','April','May','June','July','August','September','October','November','December'],MS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function tzs(d){try{var p=new Intl.DateTimeFormat('en-US',{timeZoneName:'short'}).formatToParts(d).filter(function(x){return x.type==='timeZoneName'})[0];return p?p.value:''}catch(e){return ''}}
function hm(d){var h=d.getHours(),m=d.getMinutes();return (h%12||12)+(m?':'+String(m).padStart(2,'0'):'')+(h<12?' a.m.':' p.m.')}
function n0(v){return Number(v).toLocaleString('en-US')}
function dd(n){return n<=0?'today':n===1?'in 1 day':'in '+n+' days'}
function dl(n){return n<=0?'Closes today':n===1?'1 day left':n+' days left'}
function kstToday(){var d=new Date(Date.now()+9*3600e3);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())}
function dday(s){var a=s.split('-').map(Number);return Math.max(0,Math.round((Date.UTC(a[0],a[1]-1,a[2])-kstToday())/864e5))}


var SND={on:store('clisa_game_sound')!=='off',ctx:null,bgm:null};
function ac(){if(!SND.on)return null;try{if(!SND.ctx){var A=window.AudioContext||window.webkitAudioContext;if(!A)return null;SND.ctx=new A()}if(SND.ctx.state==='suspended')SND.ctx.resume();return SND.ctx}catch(e){return null}}
function noise(c,d){var b=c.createBuffer(1,Math.max(1,Math.floor(c.sampleRate*d)),c.sampleRate),x=b.getChannelData(0);for(var i=0;i<x.length;i++)x[i]=Math.random()*2-1;var s=c.createBufferSource();s.buffer=b;return s}
function env(g,t,a,p,d){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d)}
function osc(c,type,f1,f2,t,dur,peak,out){var o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);o.connect(g).connect(out);env(g,t,.005,peak,dur);o.start(t);o.stop(t+dur+.05)}
function sfx(k){var c=ac();if(!c)return;var t=c.currentTime,out=c.destination;
 if(k==='click'){osc(c,'square',220,90,t,.06,.16,out);var n=noise(c,.04),f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.frequency.value=2200;f.Q.value=1.4;n.connect(f).connect(g).connect(out);env(g,t,.001,.35,.04);n.start(t);n.stop(t+.05);return}
 if(k==='key'){var n2=noise(c,.02),f2=c.createBiquadFilter(),g2=c.createGain();f2.type='bandpass';f2.frequency.value=3400;f2.Q.value=1.3;n2.connect(f2).connect(g2).connect(out);env(g2,t,.001,.07,.025);n2.start(t);n2.stop(t+.03);return}
 if(k==='page'){var n3=noise(c,.25),f3=c.createBiquadFilter(),g3=c.createGain();f3.type='bandpass';f3.Q.value=.8;f3.frequency.setValueAtTime(700,t);f3.frequency.exponentialRampToValueAtTime(3500,t+.2);n3.connect(f3).connect(g3).connect(out);env(g3,t,.02,.22,.22);n3.start(t);n3.stop(t+.26);return}
 if(k==='flip'){[0,.09].forEach(function(o,i){var nf=noise(c,.07),ff=c.createBiquadFilter(),gf=c.createGain();ff.type='highpass';ff.frequency.setValueAtTime(i?2600:1400,t+o);nf.connect(ff).connect(gf).connect(out);env(gf,t+o,.002,i?.2:.32,.06);nf.start(t+o);nf.stop(t+o+.08)});osc(c,'sine',160,70,t,.08,.12,out);return}
 if(k==='wire'){[0,.12,.24].forEach(function(o,i){osc(c,'square',i===1?880:780,0,t+o,i===1?.09:.045,.06,out)});return}
 if(k==='alarm'){[0,.22,.44].forEach(function(o){osc(c,'square',880,0,t+o,.1,.07,out);osc(c,'square',660,0,t+o+.11,.1,.07,out)});return}
 if(k==='tick'){osc(c,'triangle',1200,0,t,.02,.05,out);return}
 if(k==='stamp'){osc(c,'sine',150,45,t,.3,.95,out);var n4=noise(c,.12),f4=c.createBiquadFilter(),g4=c.createGain();f4.type='lowpass';f4.frequency.value=1100;n4.connect(f4).connect(g4).connect(out);env(g4,t,.001,.5,.11);n4.start(t);n4.stop(t+.13);return}
 if(k==='lock'){osc(c,'square',330,0,t,.05,.08,out);osc(c,'square',247,0,t+.07,.08,.08,out);return}
 if(k==='win'){[523,659,784,1046].forEach(function(f,i){osc(c,'triangle',f,0,t+i*.09,.28,.14,out)});return}
 if(k==='lose'){[392,330,262].forEach(function(f,i){osc(c,'triangle',f,0,t+i*.14,.35,.13,out)});return}
 if(k==='promo'){osc(c,'sine',70,40,t,.9,.8,out);[392,523,659,784].forEach(function(f,i){osc(c,'triangle',f,0,t+.35+i*.12,.5,.13,out)});[523,659,784].forEach(function(f){osc(c,'triangle',f,0,t+.95,1.6,.1,out)});return}
}

var BGM=true,BV=.22,MUS=['/play/1962/audio/east.mp3','/play/1962/audio/uneasy.mp3','/play/1962/audio/un.mp3','/play/1962/audio/west.mp3','/game/audio/calculated.mp3','/game/audio/finalcount.mp3','/game/audio/finaltick.mp3','/game/audio/fourmotif.mp3'],CUR=null;

function fadeTo(a,v,ms,done){var s=a.volume,t0=performance.now();(function st(){var k=document.hidden?1:Math.min(1,(performance.now()-t0)/ms);a.volume=Math.max(0,Math.min(1,s+(v-s)*k));if(k<1)requestAnimationFrame(st);else if(done)done()})()}

var PRE=null;
function playNext(fade){var i=((+(store('clisa_game_track')||-1))+1)%MUS.length;store('clisa_game_track',String(i));
 var a=PRE&&PRE._i===i?PRE:new Audio(MUS[i]);PRE=null;a.preload='auto';a.volume=fade?0:BV;var old=CUR;CUR=a;
 a.addEventListener('timeupdate',function(){if(CUR===a&&!a._p&&a.duration&&a.duration-a.currentTime<10){a._p=1;var k=(i+1)%MUS.length;var n=new Audio(MUS[k]);n._i=k;n.preload='auto';try{n.load()}catch(e){}PRE=n}});
 a.addEventListener('ended',function(){if(CUR===a)playNext(false)});a.onerror=function(){if(CUR===a&&!a._e){a._e=1;setTimeout(function(){if(CUR===a)playNext(false)},500)}};
 var p=a.play();if(p&&p.catch)p.catch(function(){if(CUR===a)CUR=null});if(fade)fadeTo(a,BV,2500);if(old){old.pause();old.src=''}}
function bgm(){if(!BGM)return;if(!SND.on){if(CUR){var o=CUR;CUR=null;fadeTo(o,0,600,function(){o.pause()})}return}
 if(CUR){if(CUR.paused){var p=CUR.play();if(p&&p.catch)p.catch(function(){})}return}playNext(true)}
document.addEventListener('click',function(e){var b=e.target.closest('button');if(b&&!b.disabled&&!b.dataset.silent)sfx('click')},true);


function typeIn(el,text,cps,done){if(!el)return;if(TYPING){TYPING.finish()}
 if(reduce){el.textContent=text;if(done)done();return}
 var i=0,stop=false;el.textContent='';el.classList.add('cur');
 var job={finish:function(){if(stop)return;stop=true;el.textContent=text;el.classList.remove('cur');TYPING=null;if(done)done()}};TYPING=job;
 (function step(){if(stop)return;if(i>=text.length){job.finish();return}var n=Math.max(1,Math.round(text.length/220));el.textContent=text.slice(0,i+=n);if(i%4<n)sfx('key');setTimeout(step,1000/(cps||45))})();}
app.addEventListener('click',function(e){if(TYPING&&!e.target.closest('button'))TYPING.finish()});


function api(path,body){var q=body?'':(path.indexOf('?')>0?'&':'?')+'uid='+UID+'&season='+SEASON+'&lang=en';if(body&&!body.lang)body.lang='en';
 return fetch(API+path+q,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}).then(function(r){return r.json().catch(function(){return{ok:false}}).then(function(j){if(!r.ok&&!j.msg)j.msg='Couldn’t reach the server. Please try again in a moment.';return j})}).catch(function(){return{ok:false,msg:'Couldn’t reach the server. Please try again in a moment.'}})}
function loadState(){return api('/state').then(function(j){if(j.ok){(j.items||[]).forEach(function(it){ST[it.id]=it});if(j.me)ME=j.me;SGS=j.sg||null;phPull()}return j})}
var SGS=null;
function loadBoard(){return api('/board').then(function(j){if(j.ok){BOARD=j;if(j.career)ME=j.career}return j})}


function me(){var total=0,win=0,lose=0,done=0,sealed=0;Object.keys(ST).forEach(function(k){var it=ST[k];if(it.mine){sealed++;if(it.mine.pts!=null){done++;total+=it.mine.pts;if(it.result&&it.mine.pts>it.result.cl_pts)win++;else if(it.result&&it.mine.pts<it.result.cl_pts)lose++}}if(it.miss){total+=it.miss}});
 var lv=0;if(ME){total=ME.pts;lv=ME.lv||0}else{for(var i=0;i<RANKS.length;i++)if(total>=RANKS[i][0])lv=i}
 var dir=!!(ME&&ME.dir),r=dir?DIRR:RANKS[lv],n=dir?null:(RANKS[lv+1]||DIRR);
 return{total:total,win:win,lose:lose,done:done,sealed:sealed,rank:r,next:n,lv:lv,dir:dir,avg:ME?ME.avg:null,top:ME?ME.top:null,k:ME?ME.n:0}}
function ins(lv){if(lv===7)return '<span class="ins top dir">DIR</span>';var g=RANKS[lv]?RANKS[lv][2]+1:0;return '<span class="ins'+(lv>=5?' top':lv===4?' lead':'')+'">L'+g+'</span>'}
function checkPromo(){var m=me(),prev=+(store('clisa_game_rank')||0);if(m.rank[2]>prev){store('clisa_game_rank',String(m.rank[2]));if(m.done>0||m.k>0)promo(m,prev)}else if(m.rank[2]<prev)store('clisa_game_rank',String(m.rank[2]))}
function promo(m,prev){var ov=document.createElement('div');ov.className='ov';var d=new Date(Date.now()+9*3600e3),ld=new Date(),ymd=MON[ld.getMonth()]+' '+ld.getDate()+', '+ld.getFullYear(),pr=prev===7?DIRR:(RANKS[prev]||RANKS[0]),nm=m.rank[1];
 var no='CI-HR-'+d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+String(d.getUTCDate()).padStart(2,'0')+'-'+UID.slice(0,4).toUpperCase();
 ov.innerHTML='<div class="order hrdoc"><div class="k">Clisa Intelligence Bureau · Personnel Order</div><div class="hno">Order no. '+no+'</div><h3>Promotion</h3>'+
 '<table class="hrt"><tr><th>Name</th><td>'+esc(NICK||'Unnamed analyst')+'</td></tr><tr><th>Current rank</th><td>'+pr[1]+'</td></tr><tr><th>Action</th><td>Promotion</td></tr><tr><th>New rank</th><td><b>'+nm+'</b></td></tr></table>'+
 '<div class="hrs">The above-named is hereby promoted to '+nm+'.</div><div class="hrd">Effective '+ymd+'</div><div class="hri">Director, Clisa Intelligence Bureau</div><div class="seal">CLISA<br>BUREAU</div><button class="go red" type="button">Acknowledge</button></div>';
 document.body.appendChild(ov);sfx('promo');ov.querySelector('button').onclick=function(){ov.remove();render()}}


function bar(back){var m=me();return '<div class="bar">'+(back?'<button class="b" type="button" data-go="'+back+'">◀ '+(back==='#/'?'Home':'Case files')+'</button>':'<a class="b" href="/en/" style="text-decoration:none;color:inherit;display:flex;align-items:center">Clisa</a>')+
 '<button class="b" type="button" data-snd data-silent="1">'+(SND.on?'Sound on':'Sound off')+'</button>'+
 '<button class="id" type="button" data-go="#/id">'+ins(m.rank[2])+'<span class="rk">'+m.rank[1]+'</span><span class="pt">'+m.total+'</span></button></div>'}
function wire(){app.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){location.hash=b.dataset.go}});
 var s=app.querySelector('[data-snd]');if(s)s.onclick=function(){SND.on=!SND.on;store('clisa_game_sound',SND.on?'on':'off');s.textContent=SND.on?'Sound on':'Sound off';if(SND.on)sfx('click');bgm()}}
function toast(t){var e=document.getElementById('toast');e.textContent=t;e.classList.add('show');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('show')},2200)}
function show(html,cls){app.innerHTML='<div class="scr '+(cls||'')+'">'+html+'</div>';wire();phNote();window.scrollTo(0,0)}
function caseById(id){for(var i=0;i<D.cases.length;i++)if(D.cases[i].id===id)return D.cases[i]}

function noKey(id){var c=caseById(id)||{},m=String(c.no||'').match(/(\d+)/);return [c.flash?0:1,m?+m[1]:999]}
function byNo(a,b){var x=noKey(a.id),y=noKey(b.id);return x[0]-y[0]||x[1]-y[1]}
function caseShut(c){var it=ST[c.id]||{};return it.outcome===0||it.outcome===1||!!(it.state&&it.state!=='open')}
function readSet(id){try{return JSON.parse(store('clisa_game_read_'+id)||'[]')}catch(e){return[]}}
function markRead(id,k){var r=readSet(id);if(r.indexOf(k)<0){r.push(k);store('clisa_game_read_'+id,JSON.stringify(r))}}
function newCount(c){return c.clues.filter(function(x){return x.d>LASTSEEN}).length}



var CONF={3:'High confidence',2:'Medium confidence',1:'Low confidence'};
function fpName(id){if(!LK)return id;for(var i=0;i<LK.fps.length;i++)if(LK.fps[i].id===id)return LK.fps[i].n;return id}
function mapCells(c){if(!LK||!c.tree)return[];var P=LK.L.paths,G=LK.groups;return LK.cells.filter(function(x){return c.tree.fp.indexOf(x.f)>=0&&x.v===1}).map(function(x){return{f:x.f,path:P[x.p],g:G[x.g],gl:LK.L.gl[G[x.g]]||G[x.g],conf:x.c,m:x.m,b:x.b,s:x.s||[]}})}
var VG=(function(){var L=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'']).join(',');var M={KR:'KOR',US:'USA',DE:'DEU',GB:'GBR',FR:'FRA',IT:'ITA',JP:'JPN',SE:'NEU',NO:'NEU',DK:'NEU',FI:'NEU',IS:'NEU',EE:'NEU',LV:'NEU',LT:'NEU',ES:'SEU',PT:'SEU',GR:'SEU',NL:'WCEU',BE:'WCEU',LU:'WCEU',AT:'WCEU',CH:'WCEU',IE:'WCEU',PL:'WCEU',CZ:'WCEU',SK:'WCEU',HU:'WCEU',RO:'WCEU',BG:'WCEU',HR:'WCEU',SI:'WCEU'};var m=L.match(/-([A-Z]{2})\b/);if(m&&M[m[1]])return M[m[1]];var l=(L.split(',')[0]||'').slice(0,2).toLowerCase();return {ko:'KOR',de:'DEU',fr:'FRA',it:'ITA',ja:'JPN',es:'SEU',pt:'SEU',el:'SEU',sv:'NEU',nb:'NEU',no:'NEU',da:'NEU',fi:'NEU',nl:'WCEU',pl:'WCEU',cs:'WCEU'}[l]||''})();
function gord(g){return g===VG?0:g==='PARTY'?1:2}
function crumb(c,active){var t=c.tree;if(!t)return '';var mc0=mapCells(c),g0=VG&&mc0.some(function(x){return x.g===VG})?VG:'',cells=mc0.filter(function(x){return x.g===g0}),paths=[];cells.forEach(function(x){if(paths.indexOf(x.path)<0)paths.push(x.path)});
 var fpn=t.fp.map(fpName).join(' · ');
 return '<div class="crumb"><span>Impact on daily life</span><i>›</i>'+(g0?'<span>'+esc(LK.L.gl[g0]||g0)+'</span><i>›</i><span>'+esc(paths.slice(0,3).join(' · '))+'</span><i>›</i>':'')+'<span>Flashpoint: '+esc(fpn)+'</span><i>›</i><span>Issue: '+esc(t.caseName)+'</span><i>›</i><span class="on">'+esc(c.no)+'</span></div>'}



var PHOTO=(function(){try{return localStorage.getItem('clisa_game_photo')||''}catch(e){return ''}})();
var AVATAR='<svg viewBox="0 0 120 150" class="avatar" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="120" height="150" fill="#1A2740"/><circle cx="60" cy="56" r="26" fill="#3A4C6E"/><path d="M14 150c4-34 22-52 46-52s42 18 46 52z" fill="#3A4C6E"/></svg>';
function photoHtml(){return PHOTO?'<img src="'+PHOTO+'" alt="ID photo">':AVATAR}

var PHT={pre:'Your photo is visible to other analysts. Please upload only a photo that represents you. Reported photos are hidden until they’re reviewed.',fail:'Couldn’t save your photo to the server. It’s visible only on this device.',flag:'Report photo',flagged:'Report received. The photo is hidden until it’s reviewed.',privT:'Privacy',priv:'Your ID photo is stored on our server at a reduced size and shown to other players. Tapping “Remove photo” also deletes it from the server.',rule:'Your ID photo must be one that represents you. Photos that break the rules may be removed.'};
function avp(pid,nick,cls){return '<span class="pav '+(cls||'s')+' ini">'+ini(nick)+(pid?'<img class="phx" src="'+API+'/ph/'+pid+'" alt="">':'')+'</span>'}
function phPush(){if(!UID||!PHOTO)return;api('/photo',{uid:UID,img:PHOTO}).then(function(j){if(!j.ok)toast(PHT.fail)})}
function phPull(){if(PHOTO||!UID)return;api('/photo/me').then(function(j){if(j&&j.ok&&j.img&&!PHOTO){PHOTO=j.img;try{localStorage.setItem('clisa_game_photo',PHOTO)}catch(e){}if(D&&/^#\/id/.test(location.hash))render()}})}
function phNote(){var h=app.querySelector('.prof .phead [data-photo]');if(h&&!app.querySelector('.phnote'))h.closest('.phead').insertAdjacentHTML('beforeend','<p class="phnote">'+PHT.pre+'</p>')}
function phFlagWire(pid){var b=document.getElementById('phflag');if(!b)return;b.onclick=function(){b.disabled=true;api('/flag',{uid:UID,kind:'photo',a:pid}).then(function(j){if(!j.ok){b.disabled=false;toast(j.msg||PHT.fail);return}var im=app.querySelector('.phead .phx');if(im)im.remove();b.hidden=true;sfx('click');toast(PHT.flagged)})}}
document.addEventListener('error',function(e){var t=e.target;if(t&&t.classList&&t.classList.contains('phx'))t.remove()},true);
document.addEventListener('load',function(e){var t=e.target;if(t&&t.classList&&t.classList.contains('phx')&&t.closest('.phead')){var b=document.getElementById('phflag');if(b)b.hidden=false}},true);
function setPhoto(file){if(!file||!/^image\//.test(file.type))return;var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var W=300,H=375,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d'),r=Math.max(W/im.width,H/im.height),w=im.width*r,h=im.height*r;x.drawImage(im,(W-w)/2,(H-h)/2,w,h);
 PHOTO=cv.toDataURL('image/jpeg',.86);try{localStorage.setItem('clisa_game_photo',PHOTO)}catch(e){toast('Couldn’t save the photo to this device')}sfx('stamp');render();phPush()};im.src=fr.result};fr.readAsDataURL(file)}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-photo],[data-photodel]');if(!t)return;
 if(t.hasAttribute('data-photodel')){PHOTO='';try{localStorage.removeItem('clisa_game_photo')}catch(er){}if(UID)api('/photo/del',{uid:UID});render();return}
 var f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=function(){setPhoto(f.files&&f.files[0])};f.click()});
function fillTrack(){var i=app.querySelector('.track i');if(i)setTimeout(function(){i.style.width=i.dataset.w+'%'},120)}
function nickUi(){var n=app.querySelector('[data-nick]');if(!n)return;n.onclick=function(){var box=document.createElement('div');box.className='ov';
 box.innerHTML='<div class="order nickbox" style="text-align:left"><div class="k">Choose a codename</div><p style="font:500 14.5px/1.7 var(--sans)">Enter a codename of 2 to 12 characters. It appears on the Personnel Bulletin and in the rankings, and other players can see it. Please don’t use your real name.</p><input maxlength="12" autocomplete="off" placeholder="e.g. Nightjar" value="'+esc(NICK)+'"><div class="msg"></div><div class="nav2"><button class="ghost" type="button" data-x>Close</button><button class="go" type="button" data-s>Save</button></div></div>';
 document.body.appendChild(box);var inp=box.querySelector('input');inp.focus();box.querySelector('[data-x]').onclick=function(){box.remove()};
 box.querySelector('[data-s]').onclick=function(){var v=inp.value.trim(),msg=box.querySelector('.msg');if(v.length<2){msg.textContent='Your codename needs at least 2 characters.';return}
  var has=Object.keys(ST).some(function(k){return ST[k].mine});var p=has?api('/nick',{uid:UID,nick:v}):Promise.resolve({ok:true,nick:v});
  p.then(function(j){if(!j.ok){msg.textContent=j.error==='nick'?'Use 2 to 12 characters, with no profanity or contact details.':(j.msg||'Couldn’t save your codename. Please try again.');return}NICK=j.nick;store('clisa_game_nick',NICK);box.remove();sfx('stamp');toast('Codename saved');render()})}}}


function sessionStorageGet(k){try{var v=sessionStorage.getItem(k);sessionStorage.setItem(k,'1');return v}catch(e){return null}}

var INST=null,STANDALONE=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();INST=e;var b=document.getElementById('inst');if(b)b.hidden=false});
if('serviceWorker' in navigator&&location.pathname.indexOf('/en/game/')===0){navigator.serviceWorker.register('/en/game/sw.js',{scope:'/en/game/'}).then(function(){setTimeout(pushSync,4000)}).catch(function(){})}
function instUi(noTip){if(STANDALONE)return '';var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 return '<button class="ghost" type="button" id="inst"'+(INST?'':' hidden')+'>Install the app</button>'+(ios&&!noTip?'<div class="insttip">On iPhone, tap the Share button at the bottom of Safari, then choose “Add to Home Screen.” You’ll only get case alerts once the game is on your Home Screen.</div>':'')}
document.addEventListener('click',function(e){if(!e.target.closest||!e.target.closest('#inst')||!INST)return;INST.prompt();INST.userChoice.then(function(){INST=null;var b=document.getElementById('inst');if(b)b.hidden=true})});

var EMB=0;function emblem(sz){var i=++EMB;return '<svg class="emb" width="'+sz+'" height="'+sz+'" viewBox="0 0 240 240" role="img" aria-label="Clisa Intelligence Bureau"><defs><path id="et'+i+'" d="M120,120 m-92,0 a92,92 0 1,1 184,0"/><path id="eb'+i+'" d="M120,120 m-100,0 a100,100 0 0,0 200,0"/></defs>'+
 '<circle cx="120" cy="120" r="116" fill="#0F1E3A" stroke="#F2C14E" stroke-width="3"/><circle cx="120" cy="120" r="108" fill="none" stroke="#F2C14E" stroke-width="1"/><circle cx="120" cy="120" r="74" fill="#0B1220" stroke="#F2C14E" stroke-width="2"/>'+
 '<text font-family="IBM Plex Mono,monospace" font-weight="600" font-size="13" letter-spacing="2.2" fill="#E8EEF7"><textPath href="#et'+i+'" startOffset="50%" text-anchor="middle">CLISA INTELLIGENCE BUREAU</textPath></text>'+
 '<text font-family="IBM Plex Mono,monospace" font-weight="600" font-size="13" letter-spacing="3" fill="#F2C14E"><textPath href="#eb'+i+'" startOffset="50%" text-anchor="middle">WHILE THERE’S STILL TIME</textPath></text>'+
 '<path transform="translate(24 120)" d="M0.00,-6.50 L1.59,-2.18 L6.18,-2.01 L2.57,0.83 L3.82,5.26 L0.00,2.70 L-3.82,5.26 L-2.57,0.83 L-6.18,-2.01 L-1.59,-2.18Z" fill="#E8EEF7"/><path transform="translate(216 120)" d="M0.00,-6.50 L1.59,-2.18 L6.18,-2.01 L2.57,0.83 L3.82,5.26 L0.00,2.70 L-3.82,5.26 L-2.57,0.83 L-6.18,-2.01 L-1.59,-2.18Z" fill="#E8EEF7"/>'+
 '<g stroke="#3E5A8F" stroke-width="1.2" fill="none"><ellipse cx="120" cy="120" rx="66" ry="66"/><ellipse cx="120" cy="120" rx="40" ry="66"/><ellipse cx="120" cy="120" rx="14" ry="66"/><line x1="54" y1="120" x2="186" y2="120"/><ellipse cx="120" cy="120" rx="66" ry="30"/></g>'+
 '<g transform="translate(120 120)"><circle r="30" fill="#0F1E3A" stroke="#E8EEF7" stroke-width="2.5"/><circle r="21" fill="none" stroke="#E8EEF7" stroke-width="1.2" opacity=".7"/><circle r="12" fill="#16274A" stroke="#E8EEF7" stroke-width="1" opacity=".9"/><path d="M-15,-14 A20,20 0 0,1 4,-20" fill="none" stroke="#E8EEF7" stroke-width="3" stroke-linecap="round" opacity=".85"/><circle r="6" fill="#FF3B47" class="emb-dot"/></g></svg>'}
function vTitle(){var m=me(),opn=D.cases.filter(function(c){var it=ST[c.id]||{};return(!it.state||it.state==='open')&&dday(c.due)>=0}).map(function(c){return c.due}).sort(),end=opn[0]||null;
 show('<div class="cover"><div class="ctop"><span>CLASSIFIED</span><span>EYES ONLY</span></div>'+emblem(150)+
 '<h1 class="ctl">World of<br>Intelligence</h1><div class="stampx">LIVE · REAL EVENTS</div>'+
 '<p class="hook" id="hook"></p>'+
 '<button class="go red" type="button" data-go="#/cases">'+(m.sealed?'Go to case files':'Report for duty')+'</button>'+
 '<div class="ctiles"><div><b>'+D.cases.length+'</b><span>Case files</span></div><div><b>'+(end?(dday(end)<1?'Today':dday(end)+(dday(end)===1?' day':' days')):'—')+'</b><span>Next deadline</span></div><div><b>8</b><span>Ranks</span></div></div>'+
 '<button class="cme" type="button" data-go="#/id">'+ins(m.rank[2])+'<span>'+m.rank[1]+' · '+(NICK?esc(NICK):'No codename yet')+' · '+n0(m.total)+' pts</span><em>My profile ▸</em></button></div>'+
 '<button class="ghost" type="button" data-go="#/rank">View the Personnel Bulletin</button>'+instUi()+foot());
 typeIn(document.getElementById('hook'),'The Clisa Intelligence Bureau is a secret multinational agency that governments and institutions around the world turn to for intelligence analysis and forecasts. As an analyst, you take on real-world cases that will be decided soon, file your assessments, and earn promotions for accurate calls.',45)}


function kdate(iso){var d=new Date(Date.parse(iso)-1000+9*3600e3);return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0')}
function mergeFlash(){Object.keys(ST).forEach(function(k){var it=ST[k];if(it.kind!=='flash'||!it.q||caseById(k))return;var f=it.flash||{};
 D.cases.push({id:k,flash:1,no:f.no||'Flash',q:it.q||f.q||'',due:kdate(it.end_at||it.closes_at),issued:it.issued_at,urgent:it.urgent,crit:f.crit||'',now:f.now||'',src:f.src||'',why:f.why||'',clues:(f.clues||[]).map(function(x){return{d:x.d||'',ds:kmd(x.d||''),t:x.t||'',src:x.src||'',kind:x.kind||'News report',dir:x.dir||'o'}}),tree:null})})}
function hasRef(c){return Object.keys(refOf(c)).length>0}
function vFlash(c){var it=ST[c.id]||{};if(it.state&&it.state!=='open'){location.replace('#/c/'+c.id+'/r');return}
 var cl=c.clues.slice().sort(function(a,b){return a.d<b.d?1:-1});
 show(bar('#/cases')+'<div class="alert"><span>FLASH CASE</span><small>'+esc(c.no)+'</small></div>'+
 '<div class="fileno"><span>'+esc(c.no)+' · Issued '+kst(c.issued)+'</span><span class="dd">Outcome '+dd(dday(c.due))+'</span></div><div class="case-q" style="font-size:24px">'+esc(c.q)+'</div>'+
 (c.now?'<div class="nowbox"><div class="h">Current situation</div><p>'+esc(c.now)+'</p></div>':'')+
 '<div class="paper"><div class="lab">What counts as “yes”</div><div style="font:600 15.5px/1.7 var(--sans)">'+esc(c.crit)+'</div>'+(c.src?'<div class="crit">Resolution source: '+esc(c.src)+' · Closes '+kend(it.end_at||it.closes_at)+'</div>':'')+'</div>'+
 (cl.length?'<div class="paper"><div class="lab">Clues</div>'+cl.map(function(x){return '<p class="fcl"><b>'+esc(x.ds)+'</b><span>'+esc(x.t)+(x.src?' <a href="'+esc(x.src)+'" target="_blank" rel="noopener">Source</a>':'')+'</span></p>'}).join('')+'</div>':'')+
 (meetOf(c)?'<button class="go" type="button" data-go="#/c/'+c.id+'/m">Join the briefing ('+meetOf(c).voices.length+' officers)</button>':'')+(hasRef(c)?'<button class="go" type="button" data-go="#/c/'+c.id+'/d">Open the analysis room ('+cardsOf(c).length+' files)</button>':'')+
 '<div class="warn">Skipping a flash case won’t cost you any points. You can revise your assessment at any time before the deadline.</div>'+
 '<button class="go red" type="button" data-go="#/c/'+c.id+'/p">'+(it.mine?'Revise assessment':'Submit assessment')+'</button>'+
 '<div class="cnt">'+(it.n?'<b>'+n0(it.n)+(it.n===1?' analyst has':' analysts have')+'</b> weighed in on this case. ':'No one has weighed in yet. Be the first. ')+'</div>');sfx('alarm')}


var CSRT={done:'Already filed'};
function vCases(){var h=bar('#/')+'<div class="sec-h">Case files</div><div class="sec-s">New cases every Monday · urgent cases when big news breaks · flash cases as events unfold</div><div id="astrip"></div>',wk=null;
 var rk=function(c){return caseShut(c)?3:(ST[c.id]||{}).mine?2:1},cs=D.cases.slice().sort(function(a,b){var d=rk(a)-rk(b);if(d)return d;if(rk(a)===3)return byNo(a,b);return (b.issued||'').localeCompare(a.issued||'')||(a.due||'').localeCompare(b.due||'')||byNo(a,b)});
 cs.forEach(function(c){var it=ST[c.id]||{},st='',cls='',nc=newCount(c),open=!it.state||it.state==='open';
  var g=caseShut(c)?'x':it.mine?'d':'c';if(g!==wk){wk=g;if(g==='d')h+='<div class="wk">'+CSRT.done+'</div>';else h+=g==='f'?'<div class="wk urg">Flash</div>':g==='c'?'<div class="wk">Case files</div>':'<div class="wk">Closed</div>'}
  if(it.outcome===0||it.outcome===1){if(it.mine&&it.mine.void){st='Not scored';cls='ink'}else if(it.mine&&it.mine.pts!=null){st=(it.mine.pts>0?'+':it.mine.pts<0?'−':'')+Math.abs(it.mine.pts)+' pts';cls=it.mine.pts>0?'green':''}else if(it.mine){st='Closed';cls='ink'}else{st='Closed';cls='ink'}}
  else if(it.mine&&it.mine.void){st='Not scored';cls='ink'}else if(it.mine){st=cutOn(it)?'Closed early':open?'Filed':'Closed';cls='blue'}else if(it.state&&it.state!=='open'){st=cutOn(it)?'Closed early':'Closed';cls='ink'}
  if(it.miss){st='Missed';cls=''}
  h+='<button class="folder" type="button" data-go="#/c/'+c.id+(it.mine||!open?'/r':'')+'"><span class="tab">'+c.no+'</span><div class="in">'+(st?'<span class="st '+cls+'">'+st+'</span>':'')+
  '<div class="q" style="padding-right:'+(st?(st.length>6?'112px':'76px'):'0')+'">'+esc(c.q)+'</div><div class="meta">'+(c.flash?'<span class="urgtag">FLASH</span>':c.urgent?'<span class="urgtag">URGENT</span>':'')+((it.outcome===0||it.outcome===1)?'<span class="dd">Outcome: '+(it.outcome?'Yes':'No')+'</span>':'<span class="dd">Outcome '+dd(dday(c.due))+'</span>')+'<span>'+n0(it.n||0)+' filed</span>'+(nc&&open?'<span class="newc">'+nc+' new '+(nc===1?'clue':'clues')+'</span>':'')+(it.mine?'<span>Your call: '+it.mine.p+'%</span>':'')+(it.miss?'<span>−'+Math.abs(it.miss)+' pts</span>':'')+'</div></div></button>'});
 show(h+foot());authStrip()}


function steps(c,cur){var n=['Situation','Impact','Orders','Analysis','Report','Outcome'];return '<div class="prog">'+n.map(function(x,i){return '<i class="'+(i<cur?'on':i===cur?'now':'')+'"></i>'}).join('')+'</div>'}
function fpObj(id){if(!LK)return null;for(var i=0;i<LK.fps.length;i++)if(LK.fps[i].id===id)return LK.fps[i];return null}
function cutOn(it){return !!(it&&it.cut_at&&Date.now()>=Date.parse(it.cut_at))}
function kst(iso){var d=new Date(Date.parse(iso)),h=d.getHours(),m=d.getMinutes();return MS[d.getMonth()]+' '+d.getDate()+', '+(h===12&&!m?'noon':h===0&&!m?'midnight':hm(d))+' '+tzs(d)}
function kmd(iso){var a=(iso||'').split('-');return a.length===3?MON[(+a[1])-1]+' '+(+a[2]):''}
function closedGuard(c){var it=ST[c.id]||{};if(it.state&&it.state!=='open'){location.replace('#/c/'+c.id+'/r');return true}return false}

function vBrief(c){if(closedGuard(c))return;var fp=fpObj(c.tree.fp[0]),sev=fp?fp.sev:4,recent=c.clues.slice().sort(function(a,b){return a.d<b.d?1:-1}).slice(0,3),st=fp?fp.st:'';
 
 var seenK='clisa_game_briefseen_'+c.id,all=false,back=!!store(seenK)||!!(ST[c.id]||{}).mine,R0=refOf(c),
  today=new Date(kstToday()).toISOString().slice(0,10),
  evd=function(d){var m=/^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(d||'');return !m?esc(d||''):m[3]?kmd(d):MON[(+m[2])-1]+' '+m[1]},
  nev=(R0.events||[]).filter(function(e){return e.d&&e.d.slice(0,10)>=today.slice(0,e.d.length)&&e.d<=c.due}).sort(function(a,b){return a.d<b.d?-1:1})[0],
  pos=(R0.nations||[]).filter(function(n){return n.frame});
 var s1='<div class="bstep" data-s="1"><div class="nowbox"><div class="h">Current situation · as of '+kmd(c.nowAsof||c.issued)+'</div><p>'+esc(c.now)+'</p></div>'+
  '<figure class="bmap"><img src="/game/map/'+c.id+'.svg" alt="" width="640" height="300" onerror="this.parentNode.remove()"><figcaption>Flashpoint'+(c.tree.fp.length>1?'s':'')+': '+esc(c.tree.fp.map(fpName).join(', '))+'</figcaption></figure></div>',
  s2='<div class="bstep" data-s="2">'+(st?'<div class="asof" style="margin-top:14px;color:var(--ink-2)">Background</div><div class="sitrep" id="sit"></div><div class="asof">As of '+esc(kmd(LK?LK.asof:''))+' · Clisa Geopolitics flashpoint report</div>':'')+'</div><div class="bstep" data-s="3">'+
  '<div class="flash" id="fl"><div style="font:500 11.5px var(--mono);letter-spacing:.14em;color:var(--red)">LATEST NEWS</div>'+recent.map(function(x){return '<div class="fl"><b>'+esc(x.ds)+'</b><span>'+esc(x.t)+'</span></div>'}).join('')+'</div>'+
  (pos.length?'<div class="posbox"><div class="h">Where the parties stand</div>'+pos.map(function(n){return '<p><b>'+esc(n.name)+'</b>'+esc(n.frame)+'</p>'}).join('')+'</div>':'')+'</div>',
  s3='<div class="bstep" data-s="4"><div class="stakes"><div class="h">Why it matters</div>'+c.meaning.stake.map(function(t){return '<p>'+esc(t)+'</p>'}).join('')+'</div>'+
  (nev?'<div class="nextev"><div class="h">Coming up</div><p><b>'+evd(nev.d)+'</b>'+esc(nev.t)+'</p></div>':'')+
  '<button class="go red" type="button" data-go="#/c/'+c.id+'/i">See how it affects people in each country</button><button class="ghost" type="button" data-go="#/c/'+c.id+'/p">'+((ST[c.id]||{}).mine?'Revise assessment':'Skip to your assessment')+'</button></div>';
 show(bar('#/cases')+steps(c,0)+'<div class="alert"><span>SITUATION REPORT</span><small>'+esc(c.no)+'</small></div>'+
 '<div class="fpname">'+esc(fp?fp.n:c.tree.caseName)+'</div><div class="sev">Risk level '+[1,2,3,4,5].map(function(i){return '<i class="'+(i<=sev?'on':'')+'"></i>'}).join('')+' '+sev+'/5</div>'+
 s1+s2+s3+'<div class="bnext"><span class="bc"></span><button class="go red" type="button" id="bnx">Next</button></div>'+(back?'<button class="ghost bskip" type="button" data-go="#/c/'+c.id+'/p">'+((ST[c.id]||{}).mine?'Revise assessment':'Skip to your assessment')+'</button>':'')+'<div class="skip">Tap or click anywhere to show the full text</div>');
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

function pcls(p){return /Military/.test(p)?'mil':/Nuclear/.test(p)?'nuc':/Energy/.test(p)?'en':''}
function vImpact(c){if(closedGuard(c))return;var mc=mapCells(c),gs=[];mc.forEach(function(y){if(gs.indexOf(y.g)<0)gs.push(y.g)});
 var order=gord;
 var pick=mc.slice().sort(function(a,b){return order(a.g)-order(b.g)||b.conf-a.conf}),shown=[],cnt={};pick.forEach(function(y){var o=order(y.g);cnt[y.g]=(cnt[y.g]||0);if((o<2)||(cnt[y.g]<1&&shown.filter(function(z){return order(z.g)===2}).length<4)){shown.push(y);cnt[y.g]++}});
 var allG=LK?LK.groups.length:11,byG={};mc.forEach(function(y){(byG[y.g]=byG[y.g]||[]).push(y)});
 var gsort=gs.slice().sort(function(a,b){return order(a)-order(b)||byG[b].length-byG[a].length});
 var impH=function(y){return '<div class="imp show"><div class="ih"><span class="pth '+pcls(y.path)+'">'+esc(y.path)+'</span></div><div class="im">'+esc(y.m)+'</div><div class="cf">'+(CONF[y.conf]||'')+' · Ripple Effects map</div></div>'};
 show(bar('#/c/'+c.id)+steps(c,1)+'<div class="alert"><span>IMPACT REPORT</span><small>'+esc(c.no)+'</small></div>'+
 '<div class="fpname" style="font-size:24px">How this affects people’s daily lives</div>'+
 '<div class="tally">Of the '+allG+' population groups Clisa Geopolitics tracks, <b>'+gs.length+'</b> '+(gs.length===1?'is':'are')+' affected by this situation.</div>'+
 '<div id="imps" class="gboard">'+gsort.map(function(g,i){var L=byG[g],ps=[];L.forEach(function(y){if(ps.indexOf(y.path)<0)ps.push(y.path)});return '<div class="gcard'+(i?'':' on')+'"><button type="button" class="gh"><span class="who">'+esc(L[0].gl)+'</span><span class="gn">'+L.length+(L.length===1?' path':' paths')+'</span><span class="gp">'+ps.map(function(t){return '<i class="pth '+pcls(t)+'">'+esc(t)+'</i>'}).join('')+'</span></button><div class="gb">'+L.map(impH).join('')+'</div></div>'}).join('')+'</div>'+
 '<button class="go red" type="button" data-go="#/c/'+c.id+'/o">Receive your orders</button>');
 var G=app.querySelectorAll('.gcard');G.forEach(function(e,i){setTimeout(function(){e.classList.add('show');sfx(i%2?'tick':'wire')},reduce?0:250+i*260);e.querySelector('.gh').onclick=function(){var on=e.classList.toggle('on');sfx(on?'flip':'click')}})}

function vOrder(c){if(closedGuard(c))return;var m=me(),d=new Date(Date.now()+9*3600e3),no='CI-'+d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+String(d.getUTCDate()).padStart(2,'0')+'-'+c.no.replace(/\D/g,'');
 show(bar('#/c/'+c.id+'/i')+steps(c,2)+'<div class="orderdoc"><div class="top"><span>Clisa Intelligence Bureau · Tasking Order</span><span>'+no+'</span></div><span class="urgent">URGENT</span>'+
 '<h3>Request for Assessment</h3><table><tr><td>From</td><td>The Director</td></tr><tr><td>To</td><td>'+esc(m.rank[1]+' '+(NICK||''))+'</td></tr><tr><td>Case</td><td>'+esc(c.no)+' · Issue: '+esc(c.tree.caseName)+'</td></tr><tr><td>Deadline</td><td>'+esc(c.dueTxt)+' ('+dl(dday(c.due)).toLowerCase()+')</td></tr></table>'+
 '<div class="ord" id="ord"></div><div class="ctx"><b>Requested by</b> '+esc(c.req.by)+'<br>'+esc(c.req.t)+'</div><div class="sign">The Director</div></div>'+
 '<div class="case-q" style="font-size:22px;margin-top:18px">'+esc(c.q)+'</div>'+
 '<button class="go red" type="button" data-go="#/c/'+c.id+(meetOf(c)?'/m">Accept · Go to the briefing':'/d">Accept · Go to the analysis room')+'</button>');
 sfx('page');setTimeout(function(){sfx('stamp')},reduce?0:450);typeIn(document.getElementById('ord'),c.order,40)}


function meAddr(){var i=me().rank[2];return i>=6?'Deputy Director':i>=4?'chief':'analyst'}
function adr(t){var a=meAddr();return String(t).replace(/\{Addr\}/g,a.charAt(0).toUpperCase()+a.slice(1)).replace(/\{addr\}/g,a)}
function meetOf(c){var R0=refOf(c);return R0.meet&&R0.meet.voices&&R0.meet.voices.length?R0.meet:null}
function vMeet(c){var it=ST[c.id]||{};if(it.state&&it.state!=='open'){location.replace('#/c/'+c.id+'/r');return}var M=meetOf(c);if(!M){location.replace('#/c/'+c.id+(c.flash?'':'/d'));return}
 var V=M.voices,mk='clisa_game_meet_'+c.id,seen=!!store(mk),k=0;
 var vh=function(v){return '<div class="mv r-'+esc(v.r)+'"><div class="mw"><b>'+esc(v.who)+'</b>'+(v.r==='y'?'<i class="y">▲ Leans yes</i>':v.r==='n'?'<i class="n">▼ Leans no</i>':v.r==='red'?'<i class="rd">Counterpoint</i>':'')+'</div><div class="mt"></div></div>'};
 show(bar(c.flash?'#/c/'+c.id:'#/c/'+c.id+'/o')+(c.flash?'':steps(c,2))+'<div class="alert"><span>Briefing</span><small>'+esc(c.no)+'</small></div>'+
  '<div class="case-q" style="font-size:22px;margin-bottom:10px">'+esc(c.q)+'</div><div class="mscene">'+esc(adr(M.scene))+'</div><div id="mvs" class="mvs"></div><div id="mnext"></div><div id="mend"></div>');
 var box=document.getElementById('mvs'),nx=document.getElementById('mnext'),end=document.getElementById('mend');
 function fin(){nx.innerHTML='';store(mk,'1');
  end.innerHTML='<div class="mopt"><div class="lab">What each call means</div>'+M.options.map(function(o){return '<div class="mo"><div class="mh"><b>'+esc(o.h)+'</b><span>'+esc(o.p)+'</span></div><p>'+esc(o.t)+'</p></div>'}).join('')+
   '<div class="mv r-chief mclose"><div class="mw"><b>Director</b></div><div class="mt">'+esc(adr(M.close))+'</div></div></div>'+
   '<button class="go" type="button" data-go="#/c/'+c.id+'/d">Review the case files</button><button class="go red" type="button" data-go="#/c/'+c.id+'/p">'+(it.mine?'Revise your assessment':'File your assessment')+'</button>';
  end.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){location.hash=b.dataset.go}})}
 function add(instant){var v=V[k],w=document.createElement('div');w.innerHTML=vh(v);var d=w.firstChild;box.appendChild(d);var t=d.querySelector('.mt');k++;
  var after=function(){if(k<V.length){nx.innerHTML='<button class="go mnx" type="button">Next speaker ('+k+'/'+V.length+')</button><button class="mskip" type="button">Show all at once</button>';nx.querySelector('.mnx').onclick=function(){sfx('flip');add()};nx.querySelector('.mskip').onclick=all}else fin()};
  var vt=adr(v.t);if(instant){t.textContent=vt;after()}else{nx.innerHTML='<button class="mskip" type="button">Skip</button>';nx.querySelector('.mskip').onclick=function(){voStop();if(TYPING)TYPING.finish()};voPlay(c.id,k-1);typeIn(t,vt,voCps(c.id,k-1,vt),after);if(k>1)d.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}}
 function all(){voStop();if(TYPING)TYPING.finish();while(k<V.length)add(true)}
 if(seen)all();else add();sfx('page')}


var KINDS=[['Official statements',['Government statement','Military order','Military claim']],['News reports',['News report','Photo']],['Remarks',['Remarks']],['History',['History']]];
var DRAWERS=[['field','Field clues','FIELD REPORTS'],['adv','Advisory board','ADVISORY BOARD'],['brief','Situation reports','SITUATION REPORTS'],['nation','Country files','COUNTRY FILES'],['clisa','Clisa analysis','CLISA ANALYSIS'],['school','Manuals and videos','TRAINING & VIDEO']];
function refOf(c){return REF&&REF.cases&&REF.cases[c.id]||{}}
function cardsOf(c){var mc=mapCells(c),kc=VG?mc.filter(function(x){return x.g===VG}).length:0,R0=refOf(c);var cs=[];
 KINDS.forEach(function(g,i){var L=c.clues.filter(function(x){return g[1].indexOf(x.kind)>=0});if(L.length)cs.push({k:'g'+i,dr:'field',t:g[0],ck:L.length+(L.length===1?' CLUE':' CLUES'),cls:'k-clue',list:L})});
 cs.push({k:'crit',dr:'field',t:'What counts as “yes”',ck:'RULE',cls:'k-crit'});
 (R0.adv||[]).forEach(function(a,i){cs.push({k:'a_'+i,dr:'adv',t:a.r,ck:'ADVISOR · '+(a.lean==='y'?'▲ LEANS YES':'▼ LEANS NO'),cls:'k-adv',sub:a.t.replace(/^([\s\S]*?[.!?])\s(?=[A-Z“"])[\s\S]*$/,'$1'),ref:a})});
 if(R0.brief&&R0.brief.length)cs.push({k:'brief',dr:'brief',t:'Daily briefing',ck:R0.brief.length+' RECENT',cls:'k-ref',list:R0.brief.map(function(b){return{d:b.d,ds:kmd(b.d),kind:'Clisa Geopolitics daily briefing',t:b.h.replace(/[.!?]$/,'')+'. '+b.p,dir:'o',u:b.u}})});
 if(R0.events&&R0.events.length)cs.push({k:'events',dr:'brief',t:'Coming up',ck:'CALENDAR · '+R0.events.length,cls:'k-ref',sub:R0.events[0].t,ref:R0.events});
 if(R0.digest&&R0.digest.length)cs.push({k:'digest',dr:'brief',t:'Weekly digest',ck:R0.digest.length+(R0.digest.length===1?' ITEM':' ITEMS'),cls:'k-ref',list:R0.digest.map(function(b){return{d:'',ds:'This week',kind:'Clisa Geopolitics weekly digest',t:b.h.replace(/[.!?]$/,'')+'. '+b.p,dir:'o'}})});
 (R0.nations||[]).forEach(function(n){cs.push({k:'n_'+n.iso,dr:'nation',iso:n.iso,t:n.name,ck:'COUNTRY FILE · '+n.iso,cls:'k-nat',sub:n.leader,nat:n,part:'a',lock:n.lock});
  if((n.signals&&n.signals.length)||n.driver||(n.watch&&n.watch.length))cs.push({k:'s_'+n.iso,dr:'nation',iso:n.iso,t:n.name+': recent moves',ck:'SIGNALS · '+n.iso,cls:'k-nat',sub:n.signals&&n.signals.length?n.signals.length+(n.signals.length===1?' action or statement':' actions and statements'):'Signals to watch',nat:n,part:'s',lock:n.lock});
  var w=n.pw;if(w){if(w.comp||w.who||w.issue)cs.push({k:'pp_'+n.iso,dr:'nation',iso:n.iso,t:w.t||n.name+': power structure',ck:'POWER · POLITICS',cls:'k-nat',pw:w,part:'p'});if(w.cmd||w.cap)cs.push({k:'pm_'+n.iso,dr:'nation',iso:n.iso,t:w.mt||n.name+': the military',ck:'POWER · MILITARY',cls:'k-nat',pw:w,part:'m'})}});
 (R0.counter||[]).forEach(function(x){cs.push({k:'c_'+x.iso,dr:'nation',iso:x.iso,t:(function(n){return n+(/s$/.test(n)?'’':'’s')+' best move'})(x.name.replace(/\s*\(.*\)/,'')),ck:'OPPONENT VIEW',cls:'k-nat',sub:'Its options, judged by its own goals',ref:x,lock:x.lock})});
 var nm={};(R0.nations||[]).concat(R0.counter||[]).forEach(function(n){nm[n.name.replace(/\s*\(.*\)/,'')]=n.iso});
 (R0.pub||[]).forEach(function(z,i){var ct=z.who.split(' · ')[0],inst=z.who.split(' · ').slice(1).join(' · ');cs.push({k:'pb_'+i,dr:'nation',iso:nm[ct]||'',ctn:ct,t:'Public opinion in '+(/^(United|Netherlands|Philippines)/.test(ct)?'the ':'')+ct,ck:'POLL',cls:'k-ref',sub:inst,ref:[z]})});
 (R0.prec||[]).forEach(function(z,i){cs.push({k:'pr_'+i,dr:'clisa',t:z.n,ck:'PRECEDENT · '+z.pe,cls:'k-ref',ref:[z],lock:z.lock})});
 if(mc.length)cs.push({k:'map',dr:'clisa',t:'Knock-on effects on daily life',ck:'ISSUE TREE · RIPPLE EFFECTS',cls:'k-map',sub:(kc?kc+(kc===1?' path':' paths')+' to '+(LK.L.gl[VG]||VG)+' · ':'')+mc.length+' in all'});
 if(R0.case)cs.push({k:'case',dr:'clisa',t:'Issue analysis',ck:'CASE FILE',cls:'k-ref',sub:R0.case.t,ref:R0.case,lock:R0.case.lock});
 (R0.feats||[]).forEach(function(f,i){cs.push({k:'f_'+i,dr:'clisa',t:f.t,ck:'FEATURE · '+kmd(f.d),cls:'k-ref',ref:f,lock:f.lock})});
 if(R0.concl&&R0.concl.items&&R0.concl.items.length)cs.push({k:'concl',dr:'clisa',t:'Outlook and conclusions',ck:'CLISA JUDGMENT',cls:'k-ref',ref:R0.concl,lock:1});
 if(R0.acad&&R0.acad.length)cs.push({k:'acad',dr:'school',t:'Analyst’s manual',ck:'CLISA ACADEMY · '+R0.acad.length+(R0.acad.length===1?' LECTURE':' LECTURES'),cls:'k-ref',ref:R0.acad});
 if(R0.vids&&R0.vids.length)cs.push({k:'vids',dr:'school',t:'Video briefings',ck:'VIDEO · '+R0.vids.length,cls:'k-ref',ref:R0.vids});
 return cs}
function vDocs0(c,openK){var it=ST[c.id]||{};if(it.state&&it.state!=='open'){location.replace('#/c/'+c.id+'/r');return}
 var cs=cardsOf(c),rd=readSet(c.id),locked=function(x){return x.lock&&!it.mine},readable=cs.filter(function(x){return !locked(x)}).length;
 var h=bar('#/c/'+c.id+(c.flash?'':'/o'))+steps(c,3)+'<div class="fileno"><span>'+c.no+' · Analysis room</span><span class="dd">'+dl(dday(c.due))+'</span></div><div class="case-q" style="font-size:24px;margin-bottom:4px">'+esc(c.q)+'</div>'+crumb(c)+
 '<div class="readc"><span>'+cs.filter(function(x){return rd.indexOf(x.k)>=0}).length+' of '+readable+' files read</span><span>Tap a card to open it</span></div>';
 DRAWERS.forEach(function(dw){var L=cs.filter(function(x){return x.dr===dw[0]});if(!L.length)return;
  h+='<div class="drw"><div class="dh"><b>'+dw[1]+'</b><span>'+dw[2]+'</span></div><div class="board">';var lastIso=null;
  if(dw[0]==='nation'){var ko=[],kf=function(x){return x.iso||x.ctn||''};L.forEach(function(x){if(ko.indexOf(kf(x))<0)ko.push(kf(x))});L=L.map(function(x,i){return[x,i]}).sort(function(a,b){return ko.indexOf(kf(a[0]))-ko.indexOf(kf(b[0]))||a[1]-b[1]}).map(function(z){return z[0]})}
  L.forEach(function(x){if(dw[0]==='nation'){var key=x.iso||x.ctn||'';if(key!==lastIso){lastIso=key;var nn=(x.nat&&x.nat.name)||(x.ref&&x.ref.name)||x.ctn||'';if(!nn){var o=cs.filter(function(y){return y.iso===key&&y.nat})[0];nn=o?o.nat.name:''}h+='<div class="ctry">'+esc(nn)+'</div>'}}if(locked(x)){h+='<button class="card lock'+(x.k==='concl'||x.k==='map'||x.k==='crit'?' wide':'')+'" type="button" data-locked="1"><div><div class="ck">CLASSIFIED</div><div class="ct">🔒 '+esc(x.t)+'</div></div><div class="cm">Unlocks when you file your assessment</div></button>';return}
   var nc=x.list?x.list.filter(function(y){return y.d&&y.d>LASTSEEN}).length:0,ys=x.list?x.list.filter(function(y){return y.dir==='y'}).length:0,ns=x.list?x.list.filter(function(y){return y.dir==='n'}).length:0;
   h+='<button class="card '+x.cls+(rd.indexOf(x.k)>=0?' read':'')+(x.k==='crit'||x.k==='map'||x.k==='concl'?' wide':'')+'" type="button" data-open="'+x.k+'">'+(nc&&x.cls==='k-clue'?'<span class="newc">'+nc+' new</span>':'')+'<div><div class="ck">'+x.ck+'</div><div class="ct">'+esc(x.t)+'</div></div>'+
   (x.sub?'<div class="cm">'+esc(x.sub)+'</div>':'')+(x.list&&x.cls==='k-clue'?'<div class="cm">'+(ys?'<span class="y">▲ '+ys+' for “yes”</span>':'')+(ns?'<span class="n">▼ '+ns+' for “no”</span>':'')+'</div>':'')+'</button>'});
  h+='</div></div>'});
 h+='<div class="drw"><div class="board">';
 h+=(it.mine&&it.cl!=null?'<div class="paper wide"><div class="lab">Clisa Geopolitics’ assessment · '+it.cl+'%</div><div class="why" style="margin:0">'+esc(c.why)+'</div></div></div>':'<div class="card lock wide"><div><div class="ck">CLASSIFIED</div><div class="ct">🔒 Clisa Geopolitics’ assessment and reasoning</div></div><div class="cm">Revealed when you file your assessment</div></div></div>')+'</div>'+
 '<button class="go red" type="button" data-go="#/c/'+c.id+'/p">'+(it.mine?'Revise assessment':'Go to your assessment')+'</button>'+
 '<div class="foot">Sources: '+(Array.isArray(c.src)?c.src:[]).map(function(s){return '<a href="'+s[1]+'" target="_blank" rel="noopener">'+esc(s[0])+'</a>'}).join(' · ')+'</div>';
 show(h);
 app.querySelectorAll('[data-open]').forEach(function(b){b.dataset.silent='1';b.onclick=function(){if(b.classList.contains('flipping'))return;sfx('flip');if(reduce){openCard(c,b.dataset.open);return}b.classList.add('flipping');setTimeout(function(){b.classList.remove('flipping');openCard(c,b.dataset.open)},260)}});
 app.querySelectorAll('.card.lock').forEach(function(lk){lk.onclick=function(){sfx('lock');toast('File your assessment to unlock this')}});
 if(openK)openCard(c,openK,true)}

var DL={first:'Start here',firstE:'KEY FACTS',crit:'What counts as “yes”',latest:'Latest clue',next:'Coming up',meet:'Replay the briefing',board:'Evidence board',boardE:'WEIGH THE CLUES',up:'Toward yes',down:'Toward no',facts:'Background',note:'Tap an item to read it and add it to the scale. Only items you’ve read count, and the scale doesn’t pick a probability for you.',read:'Read',more:function(n){return 'Show '+n+' more'},src:'Source',adv:function(r){return 'Advisor · '+r},deep:'Full case files',deepE:'DEEP DIVE',count:function(a,b){return b+' of '+a+' files read'},tap:'Tap a card to open it',nyes:function(n){return n===0?'No items toward yes':n===1?'1 item toward yes':n+' items toward yes'},nno:function(n){return n===0?'none toward no':n+' toward no'},even:'The scale is level so far.',lean:function(s){return s>0?'So far, what you’ve read leans yes.':'So far, what you’ve read leans no.'},room:'· Analysis room',lockc:'Unlocks when you file your assessment',lockt:'File your assessment to unlock this',paper:'Clisa Geopolitics’ assessment ·',paperl:'Clisa Geopolitics’ assessment and reasoning',paperc:'Revealed when you file your assessment',fix:'Revise assessment',go:'Go to your assessment',orig:'Sources',nf:function(n,r){return r?r+' of '+n+' read':n+(n===1?' file':' files')}};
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
 var h=bar('#/c/'+c.id+(c.flash?'':'/o'))+steps(c,3)+'<div class="fileno"><span>'+c.no+' '+DL.room+'</span><span class="dd">'+dl(dday(c.due))+'</span></div><div class="case-q" style="font-size:24px;margin-bottom:4px">'+esc(c.q)+'</div>'+crumb(c)+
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
var CMAX=4;
function fold(root){
 root.querySelectorAll('.rs > p').forEach(function(p){if(p.children.length>1)return;var t=p.textContent;if(t.length<150)return;var m=t.match(/^([\s\S]{40,}?[a-z0-9)”"'%][.!?](?:\([^)]*\))?)\s+(?=[A-Z“"])([\s\S]+)$/);if(!m||m[1].length>t.length-30)return;
  var tail=p.innerHTML.slice(p.innerHTML.indexOf(esc(m[2]).slice(0,12)));if(tail===p.innerHTML)return;p.innerHTML=esc(m[1])+' <span class="more" hidden>'+tail+'</span><button class="rdmore" type="button">Read more</button>'});
 root.querySelectorAll('.rs > ul, .rs > ol').forEach(function(l){var li=l.children;if(li.length<=4)return;var n=li.length-3;for(var i=3;i<li.length;i++)li[i].hidden=true;var b=document.createElement('button');b.type='button';b.className='rdmore';b.textContent='Show '+n+' more';b.onclick=function(){for(var i=3;i<li.length;i++)li[i].hidden=false;b.remove();sfx('click')};l.after(b)});
 root.querySelectorAll('.rdmore').forEach(function(b){if(b.onclick)return;b.onclick=function(){var s=b.previousElementSibling;if(s){s.hidden=false;}b.remove();sfx('click')}});
 var pr=root.querySelectorAll('.prec');if(pr.length>1)pr.forEach(function(d,i){if(!i)return;d.classList.add('shut');var h=document.createElement('button');h.type='button';h.className='rdmore pshut';h.textContent='Expand';d.appendChild(h);h.onclick=function(){d.classList.remove('shut');h.remove();sfx('page')}})}
function openCard(c,k,quiet){var x=cardsOf(c).filter(function(y){return y.k===k})[0];if(!x)return;var ov=document.createElement('div');ov.className='ov sheet';document.body.appendChild(ov);var box=ov;
 var body='';
 if(k==='mean')body=c.meaning.stake.map(function(s){return '<p>'+esc(s)+'</p>'}).join('')+'<div style="font:500 12px var(--mono);color:var(--muted)">Clisa Geopolitics commentary</div>';
 else if(k==='map'){var mc=mapCells(c),gs=[];mc.forEach(function(y){if(gs.indexOf(y.g)<0)gs.push(y.g)});gs.sort(function(a,b){return gord(a)-gord(b)});
  body='<p style="font-size:14.5px;color:var(--ink-2)">How events in this case’s theater ('+esc(c.tree.fp.map(fpName).join(' · '))+') reach the daily lives of people in different countries, and by which paths, as assessed in the Clisa Geopolitics Ripple Effects map.</p><div class="chips">'+gs.map(function(g,i){return '<button type="button" data-g="'+g+'" class="'+(i?'':'on')+'">'+esc(LK.L.gs[g]||g)+'</button>'}).join('')+'</div><div id="cells"></div>'+
  '<div style="font:500 12px var(--mono);color:var(--muted);margin-top:12px">Ripple Effects map as of '+esc(kmd(LK.asof))+' · <a href="/en/links/">See the full map</a>'+(c.tree.fc?' · <a href="/en/forecast/'+c.tree.fc+'/">See this forecast’s record</a>':'')+' · <a href="/en/case/'+c.tree.case+'/">Read the full issue analysis</a></div>';}
 else if(x.nat){var n=x.nat,sec=function(t,b){return b?'<div class="rs"><h5>'+t+'</h5>'+b+'</div>':''},ul=function(a){return a&&a.length?'<ul>'+a.map(function(z){return '<li>'+esc(z)+'</li>'}).join('')+'</ul>':''};
  body=x.part==='s'?'':sec('Leader','<p>'+esc(n.leader)+'</p>')+sec('Current situation','<p>'+esc(n.sit)+'</p>')+
  sec('How it sees the issue',n.frame?'<p>'+esc(n.frame)+'</p>':'')+sec('Strategic direction',(n.strategy?'<p>'+esc(n.strategy)+'</p>':'')+ul(n.goals))+sec('Red lines',ul(n.red));
  if(x.part==='s')body+=sec('Recent signals',n.signals&&n.signals.length?'<ul class="sig">'+n.signals.map(function(z){return '<li><span class="w '+z.w+'">'+(z.w==='did'?'Did':'Said')+'</span><b>'+esc(z.k||'')+'</b> '+esc(z.t)+' <i>'+esc(z.d||'')+'</i></li>'}).join('')+'</ul>':'')+
  sec('What drives its strategy',n.driver?'<p>'+esc(n.driver)+'</p>':'')+sec('Signals to watch',ul(n.watch));
  if(n.cu)body+='<div class="rl"><a href="'+n.cu+'" target="_blank" rel="noopener">Full country analysis</a>'+(n.pu?' · <a href="'+n.pu+'" target="_blank" rel="noopener">Power structure</a>':'')+(n.lu?' · <a href="'+n.lu+'" target="_blank" rel="noopener">'+esc(n.ln||'Decision-maker')+'</a>':'')+'</div>'}
 else if(x.pw){var w=x.pw,sc=function(t,b){return b?'<div class="rs"><h5>'+t+'</h5><p>'+esc(b)+'</p></div>':''};
  body=x.part==='m'?sc('Chain of command',w.cmd)+sc('Military capabilities',w.cap)+(w.mu?'<div class="rl"><a href="'+w.mu+'" target="_blank" rel="noopener">More on '+esc(w.mt||'the military')+'</a></div>':''):
  sc('The political landscape',w.comp)+sc('Who calls the shots',w.who)+(w.issue?'<div class="rs"><h5>At issue here · '+esc(w.issue.h)+'</h5><p>'+esc(w.issue.p)+'</p></div>':'')+(w.pu?'<div class="rl"><a href="'+w.pu+'" target="_blank" rel="noopener">More on '+esc(w.t||'the power structure')+'</a></div>':'')}
 else if(k==='events')body=x.ref.map(function(z){return '<div class="rs"><h5>'+esc(/^\d{4}-\d\d-\d\d$/.test(z.d)?kmd(z.d):z.d)+'</h5><p>'+esc(z.t)+(z.src?' <span style="color:var(--muted);font-size:13px">('+esc(z.src)+')</span>':'')+'</p></div>'}).join('')+'<p style="font-size:13.5px;color:var(--ink-2)">News that could change your assessment may emerge around these dates.</p>';
 else if(k.indexOf('pr_')===0)body=x.ref.map(function(z){return '<div class="prec"><div class="pe">'+esc(z.pe)+'</div>'+(z.f?'<div class="rs"><h5>What happened</h5><p>'+esc(z.f)+'</p></div>':'')+(z.o?'<div class="rs"><h5>How it ended</h5><p>'+esc(z.o)+'</p></div>':'')+(z.w?'<div class="rs"><h5>What decided the outcome</h5><p>'+esc(z.w)+'</p></div>':'')+(z.df?'<div class="rs"><h5>How today is different</h5><p>'+esc(z.df)+'</p></div>':'')+'</div>'}).join('');
 else if(k.indexOf('c_')===0){var cx=x.ref;body='<p style="font-size:14px;color:var(--ink-2)">'+esc(cx.note)+'</p><div class="rs"><h5>The goals it puts first</h5><ul>'+cx.goals.map(function(z){return '<li>'+esc(z)+'</li>'}).join('')+'</ul></div><div class="rs"><h5>Its options, ranked from its own standpoint</h5><ol>'+cx.ranked.map(function(z){return '<li>'+esc(z)+'</li>'}).join('')+'</ol></div>'+(cx.read?'<div class="rs"><h5>Clisa Geopolitics’ reading</h5><p>'+esc(cx.read)+'</p></div>':'')}
 else if(k.indexOf('pb_')===0)body=x.ref.map(function(z){return '<div class="prec"><div class="pe">'+esc(z.who.replace(/ · /g,', '))+'</div><p class="rt" style="font-size:18px!important">'+esc(z.q)+'</p><div class="rs"><h5>'+esc(z.u||'Trend')+'</h5><p style="font-family:var(--mono)">'+esc(z.se)+'</p></div>'+(z.rd?'<div class="rs"><h5>How to read it</h5><p>'+esc(z.rd)+'</p></div>':'')+(z.la?'<div class="cap" style="font-size:12.5px;color:var(--muted)">Latest poll: '+esc(z.la)+'</div>':'')+'</div>'}).join('');
 else if(k==='case'){var r=x.ref;body='<p class="rt">'+esc(r.t)+'</p>'+(r.q?'<div class="rs"><h5>The central question</h5><p>'+esc(r.q)+'</p></div>':'')+(r.eq?'<div class="rs"><h5>How the pieces interlock</h5><p>'+esc(r.eq)+'</p></div>':'')+(r.a?'<div class="rs"><h5>What it means for South Korea</h5><p>'+esc(r.a)+'</p></div>':'')+
  (r.ins&&r.ins.length?'<div class="rs"><h5>Clisa Geopolitics’ insights</h5><ul>'+r.ins.map(function(z){return '<li>'+esc(z)+'</li>'}).join('')+'</ul></div>':'')+'<div class="rl"><a href="'+r.u+'" target="_blank" rel="noopener">Read the full issue analysis</a></div>'}
 else if(k==='concl'){var r2=x.ref;body=r2.items.map(function(z){return '<div class="rs"><p>'+esc(z)+'</p></div>'}).join('')+'<div class="rl"><a href="'+r2.u+'" target="_blank" rel="noopener">Read the full issue analysis</a></div>'}
 else if(k.indexOf('f_')===0){var f=x.ref;body='<p class="rt">'+esc(f.t)+'</p><div class="rs"><p>'+esc(f.p)+'</p></div><div class="rl"><a href="'+f.u+'" target="_blank" rel="noopener">Read the full feature</a>'+(f.v?' · <a href="'+f.u+'" target="_blank" rel="noopener">'+esc(f.v)+'</a>':'')+'</div>'}
 else if(k==='acad')body='<p style="font-size:14.5px;color:var(--ink-2)">Clisa Academy lectures covering theories and cases you can apply to this one.</p>'+x.ref.map(function(z){return '<a class="rk2" href="'+z.u+'" target="_blank" rel="noopener"><span>Lecture</span>'+esc(z.t)+'</a>'}).join('');
 else if(k==='vids')body=x.ref.map(function(z){return '<a class="rk2" href="'+z.u+'" target="_blank" rel="noopener"><span>Video</span>'+esc(z.t)+'<i>'+esc(z.l||'')+'</i></a>'}).join('');
 else if(k.indexOf('a_')===0){var av=x.ref,mineA=(ST[c.id]||{}).mine;body='<div class="advh '+av.lean+'">'+(av.lean==='y'?'▲ Leans toward “yes”':'▼ Leans toward “no”')+'</div><div class="rs"><p>'+esc(av.t)+'</p></div>'+(mineA?'<div class="advp">This advisor’s call <b>'+av.p+'%</b></div>':'<div class="advp lock">🔒 File your assessment to see this advisor’s call</div>')+'<p style="font-size:12.5px;color:var(--muted)">The advisors are fictional characters. Each offers a different perspective based on Clisa Geopolitics’ research.</p>'}
 else if(k==='crit')body='<p>'+esc(c.crit)+'</p><p style="font-size:14px;color:var(--ink-2)">The outcome is settled only by an official announcement that meets this standard.</p>';
 else body=x.list.map(function(y,i){return '<div class="cable"'+(i>=CMAX?' hidden':'')+'><div class="h"><span>'+(y.d>LASTSEEN?'<span class="newtag">NEW</span> ':'')+'CABLE '+(i+1)+'/'+x.list.length+'</span><span>'+esc(y.ds)+'</span></div><div class="m"><b>Source type</b><span>'+esc(y.kind)+'</span></div><div class="t" data-t="'+i+'"></div>'+(y.u?'<a class="src2" href="'+y.u+'" target="_blank" rel="noopener">Read the original briefing</a>':'')+'<span class="dirst '+y.dir+'">'+(y.dir==='y'?'▲ Points to “yes”':y.dir==='n'?'▼ Points to “no”':(x.cls==='k-ref'?'Situation report':'Background'))+'</span></div>'}).join('')+(x.list.length>CMAX?'<button class="morebtn" type="button" id="cbm">Show '+(x.list.length-CMAX)+' more</button>':'');
 box.innerHTML='<div class="open"><div class="oh"><span>'+x.t+'</span><button type="button" data-close>Close ✕</button></div><div class="ob">'+body+'<button class="go" type="button" data-close2>Back to the analysis room</button></div></div>';fold(box);
 var close=function(){if(TYPING)TYPING.finish();ov.remove()};box.querySelector('[data-close]').onclick=close;box.querySelector('[data-close2]').onclick=close;ov.addEventListener('click',function(e){if(e.target===ov)close();else if(TYPING&&!e.target.closest('button'))TYPING.finish()});
 if(k==='map'){var drawG=function(g){var L=mapCells(c).filter(function(y){return y.g===g});box.querySelector('#cells').innerHTML=L.map(function(y){var f=(c.tree.pathsFocus||[]).indexOf(y.path)>=0;return '<div class="cell'+(f?' focus':'')+'"><div class="ph"><span class="pb">'+esc(y.path)+'</span><span class="cf">'+(CONF[y.conf]||'')+'</span></div><div class="mm">'+esc(y.m)+'</div>'+(y.b?'<details><summary>Reasoning and sources</summary><div class="bb">'+esc(y.b)+(y.s.length?'<br>'+y.s.map(function(u){return '<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(u.replace(/^https?:\/\//,'').slice(0,48))+'…</a>'}).join('<br>'):'')+'</div></details>':'')+'</div>'}).join('');sfx('wire')};
  box.querySelectorAll('[data-g]').forEach(function(b){b.onclick=function(){box.querySelectorAll('[data-g]').forEach(function(z){z.classList.toggle('on',z===b)});drawG(b.dataset.g)}});
  var g0=box.querySelector('[data-g]');if(g0)drawG(g0.dataset.g)}
 markRead(c.id,k);var card=app.querySelector('[data-open="'+k+'"]');if(card)card.classList.add('read');
 var rc=app.querySelector('.readc span');if(rc){var rd=readSet(c.id),cs=cardsOf(c);rc.textContent=cs.filter(function(z){return rd.indexOf(z.k)>=0}).length+' of '+cs.filter(function(z){return !(z.lock&&!(ST[c.id]||{}).mine)}).length+' files read'}
 if(x.list){sfx('wire');var i=0;var cbm=box.querySelector('#cbm');if(cbm)cbm.onclick=function(){if(TYPING)TYPING.finish();box.querySelectorAll('.cable[hidden]').forEach(function(e){e.hidden=false});x.list.forEach(function(y,j){if(j<CMAX)return;var el=box.querySelector('[data-t="'+j+'"]');el.textContent=y.t;el.parentNode.querySelector('.dirst').classList.add('show')});cbm.remove();sfx('page')};
  (function next(){if(i>=x.list.length||i>=CMAX)return;var el=box.querySelector('[data-t="'+i+'"]'),st=el.parentNode.querySelector('.dirst'),txt=x.list[i].t;i++;
  if(quiet||reduce){el.textContent=txt;st.classList.add('show');next();return}
  typeIn(el,txt,70,function(){st.classList.add('show');sfx('stamp');setTimeout(next,250)})})()}
 else sfx('page')}


function lab(v){return v<=10?'Remote':v<=30?'Unlikely':v<45?'Leaning no':v<=55?'Toss-up':v<70?'Leaning yes':v<90?'Likely':'Near certain'}
function vPick(c){var it=ST[c.id]||{};if(it.state&&it.state!=='open'){location.replace('#/c/'+c.id+'/r');return}
 var had=!!it.mine,p0=had?it.mine.p:50,f=remain(it);
 show(bar(had?'#/c/'+c.id+'/r':'#/c/'+c.id+(c.flash?'':'/d'))+steps(c,4)+'<div class="fileno"><span>'+c.no+' · '+(had?'Revise assessment':'Your assessment')+'</span><span class="dd">'+dl(dday(c.due))+'</span></div><div class="case-q" style="font-size:24px">'+esc(c.q)+'</div>'+
 '<div class="dial"><div style="font:700 15px var(--sans)">'+(had?'Your current assessment is '+p0+'%. What is your revised probability of “yes”?':'How likely is “yes”?')+'</div><div class="big"><span class="v" id="v">'+p0+'%</span><span class="lab2" id="lab">Toss-up</span></div>'+
 '<input type="range" min="1" max="99" step="1" value="'+p0+'" id="rg" aria-label="Probability of yes"><div class="ends"><span>No chance</span><span>50-50</span><span>Certain</span></div>'+
 '<div class="stk">Points if you hold this assessment until the deadline</div><div class="stake"><div class="a">If “yes”<b id="sa">0 pts</b></div><div class="b">If “no”<b id="sb">0 pts</b></div></div></div>'+
 '<div class="warn">You can revise your assessment at any time before the deadline. The earlier you’re right, the more you score.</div><div class="warn2">'+Math.round(f*100)+'% of the scoring period left · For scoring and early closure, see the <button type="button" class="lnk" data-rules>rules</button>.</div>'+
 '<button class="go red" type="button" id="seal">'+(had?'Revise assessment':'Submit assessment')+'</button><div class="msg" id="msg"></div>'+
 '<div class="cnt">'+(it.n?'<b>'+n0(it.n)+(it.n===1?' analyst has':' analysts have')+'</b> weighed in on this case. ':'No one has weighed in yet. Be the first. ')+(had?'':'Other analysts’ assessments are revealed once you file yours.')+'</div>');
 var r=document.getElementById('rg'),last=p0;function upd(){var p=+r.value,a=Math.round(pts(p,1)*f),b=Math.round(pts(p,0)*f);document.getElementById('v').textContent=p+'%';document.getElementById('lab').textContent=lab(p);
  document.getElementById('v').style.color=p>55?'var(--yes)':p<45?'var(--no)':'var(--ink)';document.getElementById('sa').textContent=(a>0?'+':a<0?'−':'')+Math.abs(a)+' pts';document.getElementById('sb').textContent=(b>0?'+':b<0?'−':'')+Math.abs(b)+' pts';
  if(Math.abs(p-last)>=3){sfx('tick');last=p}}
 r.oninput=upd;upd();
 document.getElementById('seal').onclick=function(){var b=this,msg=document.getElementById('msg'),p=+r.value,lbl=had?'Revise assessment':'Submit assessment';
  if(had&&p===p0){msg.textContent='That’s the same as your current assessment. Choose a new value first.';return}
  b.disabled=true;b.textContent=had?'Revising…':'Submitting…';msg.textContent='';
  api('/seal',{qid:c.id,uid:UID,p:p,nick:NICK,t:Date.now()-T0}).then(function(j){
   if(!j.ok){b.disabled=false;b.textContent=lbl;msg.textContent=j.msg||(j.error==='too_fast'?'Take a little more time with the files, then try again.':'Your assessment could not be filed. Please try again.');return}
   ST[c.id]=j.item;store('clisa_game_justsealed',c.id+(j.first?'|1':'|2'));location.hash='#/c/'+c.id+'/r'})}}


function distHtml(it,p){var d=it.dist;if(!d)return '';
 if(d.n<10)return '<div class="dist"><div class="t">'+d.n+(d.n===1?' analyst':' analysts')+' so far</div><div class="few">Once more than 10 analysts have filed, you’ll see how their assessments are spread.</div></div>';
 var mx=Math.max.apply(null,d.bins.concat(1)),myb=p==null?-1:Math.min(9,Math.floor((p-1)/9.9)),near=p!=null&&Math.abs(p-it.cl)<24,pos=function(v){return((v-1)/98*100).toFixed(1)+'%'},lp=function(v){return Math.max(9,Math.min(91,(v-1)/98*100)).toFixed(1)+'%'};
 var side=p==null?null:p>50?d.yes:p<50?d.no:null,minor=side!=null&&side<.3;
 return '<div class="dist"><div class="t">How '+n0(d.n)+' analysts see it</div><div class="hist">'+d.bins.map(function(v,i){return '<i class="'+(i===myb?'me':'')+'" style="height:'+Math.max(3,v/mx*100)+'%"></i>'}).join('')+
 '<span class="ln c" style="left:'+pos(it.cl)+'"></span>'+(p!=null?'<span class="ln m" style="left:'+pos(p)+'"></span>':'')+'<span class="mk c" style="left:'+lp(it.cl)+'">Clisa '+it.cl+'%</span>'+(p!=null?'<span class="mk m" style="left:'+lp(p)+';'+(near?'bottom:-36px':'')+'">You '+p+'%</span>':'')+'</div>'+
 '<div class="s" style="'+(near?'margin-top:30px':'')+'"><b>'+pct(d.yes)+'%</b> of analysts put “yes” at 51% or higher; the median is <b>'+d.median+'%</b>.'+(p!=null?' '+pct(d.below)+'% rated “yes” less likely than you did.':'')+(minor?'<span class="minor">MINORITY CALL</span>If you’re right, you beat most analysts.':'')+'</div></div>'}
function advBox(c,p){var A=refOf(c).adv||[];if(!A.length||p==null)return '';return '<div class="paper advbox"><div class="lab">How the advisors called it</div>'+A.map(function(a){return '<div class="advrow"><span>'+esc(a.r)+'</span><b class="'+a.lean+'">'+a.p+'%</b></div>'}).join('')+'<div class="advrow me"><span>You</span><b>'+p+'%</b></div></div>'}
function countUp(el,to,ms){if(reduce||!el){if(el)el.textContent=to;return}var t0=performance.now(),from=0;(function f(t){var k=Math.min(1,(t-t0)/ms);el.textContent=Math.round(from+(to-from)*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})(t0)}
function vResult(c){var it=ST[c.id];if(!it){location.replace('#/c/'+c.id);return}
 var p=it.mine?it.mine.p:null,js=(store('clisa_game_justsealed')||'').split('|'),just=js[0]===c.id,first=js[1]==='1',open=!it.state||it.state==='open',h=bar('#/cases')+steps(c,5)+'<div class="fileno"><span>'+c.no+'</span><span class="dd">'+(it.outcome==null?'Outcome '+dd(dday(c.due)):'Closed')+'</span></div><div class="case-q" style="font-size:24px">'+esc(c.q)+'</div>';
 var med=it.dist&&it.dist.median!=null?it.dist.median:p;
 if(p!=null){h+=(just?'<span class="bigstamp">'+(first?'FILED':'REVISED')+'</span>':'')+'<div class="vs"><div class="p"><b data-cu="'+p+'">'+(just?0:p)+'</b><span>You (%)</span></div><div class="x">VS</div><div class="p cl"><b data-cu="'+med+'">'+(just?0:med)+'</b><span>Analyst median (%)</span></div></div>';
  h+='<div class="mymeta">First filed '+kst(it.mine.at)+(it.mine.k>1?' · revised '+(it.mine.k-1===1?'once':(it.mine.k-1)+' times')+' · last revised '+kst(it.mine.up):'')+'</div>';
  if(it.mine.void)h+='<div class="duel">Your assessment was filed after the early close, so it won’t be scored.</div>';
  else if(it.outcome==null){var diff=p-med;h+='<div class="duel">'+(Math.abs(diff)<3?'Your assessment is close to the analyst median. Whatever the outcome, you’ll land near the middle.':diff>0?'You rated “yes” '+diff+(diff===1?' point':' points')+' more likely than the analyst median. If the answer is “yes,” you’ll beat most analysts.':'You rated “yes” '+(-diff)+(-diff===1?' point':' points')+' less likely than the analyst median. If the answer is “no,” you’ll beat most analysts.')+'</div>'}}
 if(cutOn(it))h+='<div class="paper cut"><div class="lab">Closed early · '+kst(it.cut_at)+'</div>'+(it.note?'<div style="font:600 16px/1.6 var(--sans)">'+esc(it.note)+'</div>':'')+'<div class="crit">An official announcement that effectively settles the outcome came out, so submissions closed at this time. Assessments filed or revised after that are not scored.</div></div>';
 if(p==null&&it.miss)h+='<div class="paper miss"><div class="lab">Missed · −'+Math.abs(it.miss)+' pts</div><div style="font:600 16px/1.6 var(--sans)">You lost 7 points for not filing an assessment on this case.</div><div class="crit">Once you’ve filed your first assessment, any case issued after that which you leave unanswered by the deadline costs you 7 points when the outcome is known.</div></div>';
 if(p==null)h+='<div class="paper"><div class="lab">Submissions closed</div><div style="font:600 16px var(--sans)">Clisa Geopolitics’ assessment was <b>'+it.cl+'%</b>.</div></div>';
 if(it.outcome===0||it.outcome===1){var o=it.outcome,cl=it.result?it.result.cl_pts:null;
  if(p!=null&&!it.mine.void){var mp=it.mine.pts,rs=it.result||{},up=rs.better!=null?Math.max(1,pct(rs.better)):null;h+='<div class="result '+(mp>0?'win':'lose')+'"><div class="h">Outcome: '+(o?'Yes':'No')+(up!=null?' · top '+up+'% of '+n0(rs.n||0)+' analysts':'')+'</div><div class="pt">'+(mp>0?'+':mp<0?'−':'')+Math.abs(mp)+'</div><div class="s">points · scored in proportion to how long each assessment stood.</div><div class="s2">For reference: Clisa Geopolitics '+(cl>0?'+':cl<0?'−':'')+Math.abs(cl)+' pts</div></div>'}
  else h+='<div class="paper"><div class="lab">Outcome</div><div style="font:400 26px var(--head)">'+(o?'Yes':'No')+'</div><div class="crit">Resolved '+esc(kmd((it.resolved_at||'').slice(0,10))||it.resolved_at||'')+'</div></div>'}
 h+=distHtml(it,p)+advBox(c,p)+'<div class="paper"><div class="lab">Clisa Geopolitics’ reasoning</div><div class="why" style="margin:0">'+esc(c.why)+'</div></div>';
 if(p!=null||!open)h+=notesBox(c,it);
 if(p!=null&&open)h+='<div class="nav2"><button class="ghost" type="button" data-go="#/c/'+c.id+'/d">Back to the analysis room</button><button class="go red" type="button" data-go="#/c/'+c.id+'/p">Revise assessment</button></div>';
 if(p!=null)h+=pushBox();
 if(p!=null)h+='<button class="go" type="button" id="share">'+(it.outcome==null?'Send this case to a friend':'Share your result card')+'</button>';
 h+='<div class="nav2"><button class="ghost" type="button" data-go="#/cases">Case files</button><button class="go red" type="button" data-go="'+nextCase(c.id)+'">'+(nextCase(c.id)==='#/id'?'Go to my profile':'Next case file')+'</button></div>';
 show(h,just?'shake':'');
 if(just){store('clisa_game_justsealed','');sfx('stamp');setTimeout(function(){app.querySelectorAll('[data-cu]').forEach(function(e){countUp(e,+e.dataset.cu,900)});sfx('wire')},450);toast(first?'Assessment filed':'Assessment revised');
  if(first&&!NICK&&!store('clisa_game_nickask')){store('clisa_game_nickask','1');var here=location.hash;setTimeout(function(){if(location.hash!==here)return;location.hash='#/id';toast('Choose a codename for the Personnel Bulletin')},2600)}}
 if(it.outcome!=null&&p!=null&&!it.mine.void&&!store('clisa_game_seenres_'+c.id)){store('clisa_game_seenres_'+c.id,'1');sfx(it.mine.pts>it.result.cl_pts?'win':'lose');checkPromo()}
 var sb=document.getElementById('share');if(sb)sb.onclick=function(){share(c,it)};pushUi(true);if(document.getElementById('nts')){wireNotes(c,it);loadNotes(c,it)}}
function nextCase(id){var L=D.cases.slice().sort(byNo);for(var i=0;i<L.length;i++){var c=L[i],it=ST[c.id]||{};if(c.id!==id&&!it.mine&&(!it.state||it.state==='open'))return '#/c/'+c.id}return '#/id'}


function cardImage(c,it){var W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
 x.fillStyle='#0B1220';x.fillRect(0,0,W,H);x.fillStyle='#E8EEF7';x.fillRect(60,60,W-120,8);x.fillRect(60,76,W-120,3);
 x.font='500 30px "IBM Plex Mono", monospace';x.fillText('CLISA INTELLIGENCE · LIVE',60,130);x.textAlign='right';x.fillText(c.no,W-60,130);x.textAlign='left';
 x.font='400 128px "Bebas Neue", sans-serif';x.fillText('WORLD OF',60,240);x.fillText('INTELLIGENCE',60,350);
 x.save();x.translate(870,248);x.rotate(-0.12);x.font='400 72px "Bebas Neue", sans-serif';var sw=x.measureText('LIVE').width;x.strokeStyle='#FF3B47';x.lineWidth=7;x.strokeRect(-sw/2-26,-48,sw+52,96);x.lineWidth=2;x.strokeRect(-sw/2-15,-37,sw+30,74);x.fillStyle='#FF3B47';x.textAlign='center';x.textBaseline='middle';x.fillText('LIVE',0,5);x.restore();x.textAlign='left';x.textBaseline='alphabetic';
 x.fillStyle='#E8EEF7';x.font='400 58px "Black Han Sans", sans-serif';var words=c.q.split(' '),line='',y=440;words.forEach(function(w){var t=line?line+' '+w:w;if(x.measureText(t).width>W-120){x.fillText(line,60,y);y+=80;line=w}else line=t});x.fillText(line,60,y);
 y+=120;x.fillStyle='#131D33';x.strokeStyle='#33415C';x.lineWidth=4;x.fillRect(60,y,450,300);x.strokeRect(60,y,450,300);x.fillStyle='#1F4FD8';x.fillRect(570,y,450,300);
 x.fillStyle='#E8EEF7';x.font='400 190px "Bebas Neue", sans-serif';x.textAlign='center';x.fillText(it.mine.p+'%',285,y+210);x.fillStyle='#fff';x.fillText((it.dist&&it.dist.median!=null?it.dist.median:it.mine.p)+'%',795,y+210);
 x.font='500 30px "IBM Plex Mono", monospace';x.fillStyle='#AEBBD1';x.fillText('ME',285,y+270);x.fillStyle='#C9D3E6';x.fillText('ANALYST MEDIAN',795,y+270);x.textAlign='left';
 y+=380;x.fillStyle='#FF3B47';x.font='400 70px "Black Han Sans", sans-serif';
 if(it.outcome==null||it.mine.void)x.fillText(it.outcome==null?'OUTCOME '+dd(dday(c.due)).toUpperCase():'OUTCOME: '+(it.outcome?'YES':'NO'),60,y);else{var bt=it.result&&it.result.better!=null?Math.max(1,pct(it.result.better)):null;x.fillText((it.outcome?'OUTCOME: YES':'OUTCOME: NO')+' · '+(it.mine.pts>0?'+':it.mine.pts<0?'−':'')+Math.abs(it.mine.pts)+' PTS'+(bt!=null?' · TOP '+bt+'%':''),60,y)}
 x.fillStyle='#E8EEF7';x.font='600 40px "Pretendard Variable", sans-serif';x.fillText((NICK||'Unnamed analyst')+' · '+me().rank[1],60,y+80);
 x.font='500 34px "IBM Plex Mono", monospace';x.fillText('clisa.ai/en/game',60,H-80);return cv}
function share(c,it){var url='https://clisa.ai/en/game/'+(c.slug?'c/'+c.slug+'/':''),text=(it.outcome==null||it.mine.void)?c.q+' I put “yes” at '+it.mine.p+'%. What’s your call? — World of Intelligence · Clisa Geopolitics':c.q+' My call: '+it.mine.p+'% · Outcome: '+(it.outcome?'Yes':'No')+' · '+(it.mine.pts>0?'+':it.mine.pts<0?'−':'')+Math.abs(it.mine.pts)+' pts'+(it.result&&it.result.better!=null?' · top '+Math.max(1,pct(it.result.better))+'% of analysts':'')+' — World of Intelligence';
 var cv=cardImage(c,it);cv.toBlob(function(blob){var file=blob&&window.File?new File([blob],'clisa-game-'+c.id+'.png',{type:'image/png'}):null;
  if(file&&navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],text:text+' '+url}).catch(function(){});return}
  if(navigator.share){navigator.share({title:'World of Intelligence',text:text,url:url}).catch(function(){});return}
  if(blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='clisa-game-'+c.id+'.png';a.click()}
  if(navigator.clipboard)navigator.clipboard.writeText(text+' '+url).then(function(){toast('Result card saved and text copied')},function(){toast('Result card saved')})},'image/png')}



function ini(n){n=String(n||'?').trim();return esc(n.charAt(0)||'?')}
function avi(nick,mine,pid){return mine?'<span class="pav s">'+photoHtml()+'</span>':avp(pid,nick,'s')}
function ago(s){var t=(Date.now()-Date.parse(s))/1e3;if(t<60)return 'just now';if(t<3600)return Math.floor(t/60)+'m ago';if(t<86400)return Math.floor(t/3600)+'h ago';return kdt(s)}
function noteHtml(c,n){var lvb=ins(n.lv===7?7:n.lv||0);
 return '<article class="note" data-a="'+n.pid+'"><div class="ph">'+avi(n.nick,n.mine,n.pid)+'<div class="pw"><button class="who" type="button" data-u="'+n.pid+'">'+esc(n.mine?(NICK||n.nick):n.nick)+'</button> '+lvb+(n.fol?'<span class="fb">Following</span>':'')+'<small>'+ago(n.at)+'</small></div><span class="np"><small>Yes</small>'+n.p+'%</span></div>'+
 '<div class="nt">'+esc(n.txt)+'</div><div class="na"><button type="button" class="lk'+(n.liked?' on':'')+'"'+(n.mine?' disabled':'')+'>Like <b>'+n.likes+'</b></button><button type="button" class="cm">Comments <b>'+n.cmts+'</b></button>'+
 (n.mine?'':'<button type="button" class="fl">'+(n.fol?'Unfollow':'Follow')+'</button><button type="button" class="rp" aria-label="Report">Report</button>')+'</div><div class="cl" hidden></div></article>'}
function cmtHtml(x){return '<div class="cmt" data-id="'+x.id+'">'+avi(x.nick,x.mine,x.pid)+'<div class="cb"><button class="who" type="button" data-u="'+x.pid+'">'+esc(x.mine?(NICK||x.nick):x.nick)+'</button> '+ins(x.lv||0)+'<span>'+ago(x.at)+'</span><p>'+esc(x.txt)+'</p>'+(x.mine?'<button type="button" class="cdel">Delete</button>':'<button type="button" class="crp">Report</button>')+'</div></div>'}
function notesBox(c,it){var open=!it.state||it.state==='open',mine=it.mine;
 return '<section class="nts" id="nts"><div class="ntsh">Analysts’ reasoning<span id="ntn"></span></div>'+
 (mine&&open?'<div class="nme"><textarea id="ntx" maxlength="200" rows="3" placeholder="Explain your assessment in a sentence or two. Other analysts will see it."></textarea><div class="nmr"><span id="ntc">0/200</span><button class="go" type="button" id="nsv">Post reasoning</button></div><div class="msg" id="nms"></div></div>':'')+
 '<div id="ntl"><div class="pempty">Loading…</div></div></section>'}
function loadNotes(c,it){var box=document.getElementById('ntl');if(!box)return;
 api('/notes?qid='+c.id).then(function(j){if(!document.getElementById('ntl'))return;
  if(!j.ok){box.innerHTML='<div class="pempty">Couldn’t load the reasoning.</div>';return}
  if(j.locked){box.innerHTML='<div class="pempty">File your assessment to see other analysts’ reasoning.</div>';return}
  var L=j.notes||[],mineN=L.filter(function(n){return n.mine})[0],tx=document.getElementById('ntx');
  if(tx&&mineN&&!tx.value){tx.value=mineN.txt;document.getElementById('nsv').textContent='Edit reasoning';document.getElementById('ntc').textContent=tx.value.length+'/200'}
  document.getElementById('ntn').textContent=L.length?String(L.length):'';
  var same=L,oth=[];
  box.innerHTML=(same.length?same.map(function(n){return noteHtml(c,n)}).join(''):(oth.length?'':'<div class="pempty">'+(it.state&&it.state!=='open'?'No analyst left any reasoning on this case.':'No reasoning yet. Be the first to explain your call.')+'</div>'))+(oth.length?'<button class="ghost olang" type="button" id="olg">'+('Show '+oth.length+' in Korean')+'</button><div id="olb" hidden>'+oth.map(function(n){return noteHtml(c,n)}).join('')+'</div>':'');
  var og=document.getElementById('olg');if(og)og.onclick=function(){var b=document.getElementById('olb');b.hidden=!b.hidden};wireNotes(c,it)})}
function wireNotes(c,it){var root=document.getElementById('nts');if(!root)return;
 var tx=document.getElementById('ntx');if(tx&&!tx._w){tx._w=1;tx.oninput=function(){document.getElementById('ntc').textContent=tx.value.length+'/200'};
  document.getElementById('nsv').onclick=function(){var b=this,ms=document.getElementById('nms'),v=tx.value.trim();if(v.length<2){ms.textContent='Please enter at least 2 characters.';return}b.disabled=true;ms.textContent='';
   api('/note',{uid:UID,qid:c.id,txt:v,lang:LANG}).then(function(j){b.disabled=false;if(!j.ok){ms.textContent=j.msg||'Couldn’t post your reasoning. Please try again.';return}sfx('stamp');toast('Reasoning posted');loadNotes(c,it)})}}
 root.querySelectorAll('[data-u]').forEach(function(e){e.onclick=function(){location.hash='#/u/'+e.dataset.u}});
 root.querySelectorAll('.note').forEach(function(el){if(el._w)return;el._w=1;var a=el.dataset.a;
  var lk=el.querySelector('.lk');if(lk&&!lk.disabled)lk.onclick=function(){var on=!lk.classList.contains('on');lk.disabled=true;api('/like',{uid:UID,qid:c.id,a:a,on:on?1:0}).then(function(j){lk.disabled=false;if(!j.ok){toast(j.msg||'Couldn’t register your like');return}lk.classList.toggle('on',!!j.liked);lk.querySelector('b').textContent=j.likes;if(on)sfx('tick')})};
  var fl=el.querySelector('.fl');if(fl)fl.onclick=function(){var on=fl.textContent==='Follow';fl.disabled=true;api('/follow',{uid:UID,t:a,on:on?1:0}).then(function(j){fl.disabled=false;if(!j.ok){toast(j.msg||'Couldn’t update follow. Please try again.');return}fl.textContent=j.fol?'Unfollow':'Follow';toast(j.fol?'Following':'Unfollowed');MYP=null})};
  var rp=el.querySelector('.rp');if(rp)rp.onclick=function(){flagIt({kind:'note',qid:c.id,a:a})};
  el.querySelector('.cm').onclick=function(){var cl=el.querySelector('.cl');if(!cl.hidden){cl.hidden=true;return}cl.hidden=false;loadCmts(c,el,a)}})}
function loadCmts(c,el,a){var cl=el.querySelector('.cl');cl.innerHTML='<div class="pempty">Loading…</div>';
 api('/cmts?qid='+c.id+'&a='+a).then(function(j){var L=(j.ok&&j.cmts)||[];
  cl.innerHTML=L.map(cmtHtml).join('')+'<div class="cin"><input maxlength="200" placeholder="Add a comment"><button class="go" type="button">Post</button></div><div class="msg"></div>';
  el.querySelector('.cm b').textContent=L.length;
  cl.querySelectorAll('[data-u]').forEach(function(e){e.onclick=function(){location.hash='#/u/'+e.dataset.u}});
  cl.querySelectorAll('.crp').forEach(function(b){b.onclick=function(){flagIt({kind:'cmt',id:b.closest('.cmt').dataset.id})}});
  cl.querySelectorAll('.cdel').forEach(function(b){b.onclick=function(){api('/cmt',{uid:UID,qid:c.id,a:a,del:b.closest('.cmt').dataset.id}).then(function(){loadCmts(c,el,a)})}});
  var inp=cl.querySelector('.cin input'),go=cl.querySelector('.cin button'),ms=cl.querySelector('.msg');
  var send=function(){var v=inp.value.trim();if(v.length<2){ms.textContent='Please enter at least 2 characters.';return}go.disabled=true;api('/cmt',{uid:UID,qid:c.id,a:a,txt:v,lang:LANG}).then(function(j){go.disabled=false;if(!j.ok){ms.textContent=j.msg||'Couldn’t post your comment. Please try again.';return}sfx('tick');loadCmts(c,el,a)})};
  go.onclick=send;inp.onkeydown=function(e){if(e.key==='Enter')send()}})}
function flagIt(b){var ov=document.createElement('div');ov.className='ov';ov.innerHTML='<div class="order nickbox" style="text-align:left"><div class="k">Report</div><p style="font:500 14.5px/1.7 var(--sans)">Please report posts that contain profanity, insults, contact details or advertising, or that have nothing to do with the case. Reported posts are reviewed by the operators, and any post reported by three people is hidden immediately.</p><div class="nav2"><button class="ghost" type="button" data-x>Close</button><button class="go red" type="button" data-s>Report</button></div></div>';
 document.body.appendChild(ov);ov.querySelector('[data-x]').onclick=function(){ov.remove()};ov.querySelector('[data-s]').onclick=function(){b.uid=UID;api('/flag',b).then(function(j){ov.remove();toast(j.ok?'Report received':'Couldn’t send your report')})}}

function followSheet(w){infoSheet(w==='ers'?'Analysts following you':'Analysts you follow','<section id="fls"><p>Loading…</p></section>');
 api('/follows?w='+w).then(function(j){var s=document.getElementById('fls');if(!s)return;var L=(j.ok&&j.list)||[];
  s.innerHTML=L.length?L.map(function(x){return '<button class="frow" type="button" data-u="'+x.pid+'">'+avp(x.pid,x.nick,'s')+'<b>'+esc(x.nick)+'</b> '+ins(x.lv||0)+'</button>'}).join(''):'<p>'+(w==='ers'?'No one is following you yet.':'You aren’t following anyone yet. Tap a name in the reasoning section to open that analyst’s profile.')+'</p>';
  s.querySelectorAll('[data-u]').forEach(function(e){e.onclick=function(){document.querySelectorAll('.ov.sheet').forEach(function(o){o.remove()});location.hash='#/u/'+e.dataset.u}})})}

var UPC={};
function vUser(pid){if(MYP&&MYP.pid===pid){location.replace('#/id');return}var U=UPC[pid];
 if(!U){show(bar('#/rank')+'<div class="pempty" style="padding:40px 0;text-align:center;color:#AEBBD1">Loading…</div>');
  api('/u?p='+pid).then(function(j){if(!j.ok){show(bar('#/rank')+'<div class="paper">Analyst not found.</div>');return}if(j.self){location.replace('#/id');return}j.t=Date.now();UPC[pid]=j;if(location.hash==='#/u/'+pid)vUser(pid)});return}
 var lv=U.lv||0,rk=U.board&&U.board.rank?'#'+n0(U.board.rank):'—',rows=(U.items||[]).map(function(it){var c=caseById(it.id);return Object.assign({no:c?c.no:'',q2:c?c.q:it.q,n:0},it)});
 var res=rows.filter(function(r){return hitOf(r)!=null}),hits=res.filter(function(r){return hitOf(r)}).length;
 rows.sort(function(a,b){var ta=Date.parse(a.resolved_at||(a.mine&&a.mine.at)||a.end_at)||0,tb=Date.parse(b.resolved_at||(b.mine&&b.mine.at)||b.end_at)||0;return tb-ta});
 var rn=RANKS[Math.min(lv,6)];var rname=lv===7?DIRR:rn;
 var h=bar('#/rank')+'<div class="prof"><div class="pcover"><span>CLISA INTELLIGENCE BUREAU</span><span>ANALYST</span>'+emblem(170)+'</div>'+
 '<div class="phead">'+avp(pid,U.nick,'big')+'<div class="pname"><h2>'+esc(U.nick)+'</h2><button class="nick" type="button" id="phflag" hidden>'+PHT.flag+'</button></div>'+
 '<div class="prk">'+ins(lv)+' <b>'+rname[1]+'</b>'+(U.since?'<span>On duty since '+kymd(U.since)+'</span>':'')+'</div>'+
 '<div class="pfol"><span><b id="ufc">'+U.followers+'</b> '+(U.followers===1?'follower':'followers')+'</span><span><b>'+U.following+'</b> following</span></div>'+
 '<div class="pact one"><button class="go'+(U.fol?'':' red')+'" type="button" id="ufb">'+(U.fol?'Unfollow':'Follow')+'</button></div></div>'+
 '<div class="pstat"><div><b>'+n0(U.pts||0)+'</b><span>Total points</span></div><div><b>'+rk+'</b><span>'+(U.board&&U.board.rank?'of '+n0(U.board.of)+' analysts':'Ranked after the first outcome')+'</span></div><div><b>'+rows.filter(function(r){return r.mine}).length+'</b><span>Visible reports</span></div><div><b>'+(res.length?hits+'/'+res.length:'—')+'</b><span>Called right</span></div></div></div>'+
 '<div class="pfh">Service record<span>'+rows.length+'</span></div>'+(U.hidden?'<div class="lockn">'+(U.hidden===1?'Their assessment on 1 open case is':'Their assessments on '+U.hidden+' open cases are')+' hidden until you file on '+(U.hidden===1?'that case':'those cases')+'.</div>':'')+
 (rows.length?rows.slice().sort(byNo).map(function(r){return postHtml(r,U.nick,pid)}).join(''):'<div class="pcard pempty">Nothing to show yet.</div>')+foot();
 show(h);phFlagWire(pid);var fb=document.getElementById('ufb');fb.onclick=function(){var on=!U.fol;fb.disabled=true;api('/follow',{uid:UID,t:pid,on:on?1:0}).then(function(j){fb.disabled=false;if(!j.ok){toast(j.msg||'Couldn’t update follow. Please try again.');return}U.fol=j.fol;U.followers=j.followers;MYP=null;sfx(j.fol?'stamp':'click');toast(j.fol?'Following':'Unfollowed');vUser(pid)})};
 if(Date.now()-U.t>60e3){delete UPC[pid]}}


function rrect(x,X,Y,W,H,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+W,Y,X+W,Y+H,r);x.arcTo(X+W,Y+H,X,Y+H,r);x.arcTo(X,Y+H,X,Y,r);x.arcTo(X,Y,X+W,Y,r);x.closePath()}
function wrapT(x,t,maxW,maxL){var out=[],line='';String(t).split(' ').forEach(function(w){var s=line?line+' '+w:w;if(x.measureText(s).width>maxW&&line){out.push(line);line=w}else line=s});if(line)out.push(line);if(out.length>maxL){out=out.slice(0,maxL);out[maxL-1]=out[maxL-1].replace(/.{2}$/,'')+'…'}return out}
function profCardImage(cb){var m=me(),rows=myRows(),mineR=rows.filter(function(r){return r.mine}),res=mineR.filter(function(r){return hitOf(r)!=null}),hits=res.filter(function(r){return hitOf(r)}).length,bd=MYP&&MYP.board;
 var W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
 var draw=function(emb,av){
  x.fillStyle='#11161F';x.fillRect(0,0,W,H);
  var g=x.createLinearGradient(0,0,W,360);g.addColorStop(0,'#1D3E73');g.addColorStop(.6,'#10254A');g.addColorStop(1,'#0B1220');x.fillStyle=g;x.fillRect(0,0,W,360);
  if(emb){x.globalAlpha=.25;x.drawImage(emb,W-330,-60,400,400);x.globalAlpha=1}
  x.fillStyle='#C9D6EE';x.font='500 28px "IBM Plex Mono", monospace';x.fillText('CLISA INTELLIGENCE BUREAU',60,80);
  x.fillStyle='#F2C14E';x.font='400 34px "Bebas Neue", sans-serif';x.fillText('WORLD OF INTELLIGENCE · LIVE · REAL EVENTS',60,130);
  x.fillStyle='#F4ECDA';rrect(x,40,250,W-80,950,28);x.fill();
  var cx=W/2,cy=300,R=110;x.save();x.beginPath();x.arc(cx,cy,R+10,0,7);x.fillStyle='#F4ECDA';x.fill();x.beginPath();x.arc(cx,cy,R,0,7);x.clip();
  if(av){var s=Math.max(2*R/av.width,2*R/av.height),w=av.width*s,h=av.height*s;x.drawImage(av,cx-w/2,cy-h/2,w,h)}else{x.fillStyle='#1D3E73';x.fillRect(cx-R,cy-R,2*R,2*R);x.fillStyle='#F2D27A';x.font='400 110px "Black Han Sans", sans-serif';x.textAlign='center';x.fillText((NICK||'A').charAt(0).toUpperCase(),cx,cy+38);x.textAlign='left'}
  x.restore();
  x.textAlign='center';x.fillStyle='#2B2417';x.font='400 66px "PretendardHead", "Black Han Sans", sans-serif';x.fillText(NICK||'Unnamed analyst',cx,500);
  x.fillStyle='#5C4D33';x.font='700 36px "Pretendard Variable", sans-serif';x.fillText(m.rank[1],cx,556);
  var cells=[[n0(m.total),'Total points'],[bd&&bd.rank?'#'+n0(bd.rank):'—',bd&&bd.rank?'of '+n0(bd.of)+' analysts':'Not yet ranked'],[String(mineR.length),'Cases filed'],[res.length?hits+'/'+res.length:'—','Called right']];
  var cw=(W-120)/4;x.strokeStyle='#C2AC80';x.lineWidth=2;x.beginPath();x.moveTo(60,600);x.lineTo(W-60,600);x.moveTo(60,770);x.lineTo(W-60,770);x.stroke();
  cells.forEach(function(c,i){var X=60+cw*i+cw/2;if(i){x.beginPath();x.moveTo(60+cw*i,620);x.lineTo(60+cw*i,750);x.stroke()}x.fillStyle='#2B2417';x.font='400 76px "Bebas Neue", sans-serif';x.fillText(c[0],X,700);x.fillStyle='#7E6C4E';x.font='600 25px "Pretendard Variable", sans-serif';x.fillText(c[1],X,742)});
  x.textAlign='left';x.fillStyle='#1D3E73';x.font='800 28px "Pretendard Variable", sans-serif';x.fillText('RECENT CALLS',80,818);
  var rec=mineR.slice().sort(function(a,b){return (Date.parse(b.mine.up||b.mine.at)||0)-(Date.parse(a.mine.up||a.mine.at)||0)}).slice(0,3),y=878;
  if(!rec.length){x.fillStyle='#5C4D33';x.font='600 32px "Pretendard Variable", sans-serif';x.fillText('File your first assessment and start your record.',80,y+10)}
  rec.forEach(function(r){var hit=hitOf(r);x.fillStyle='#EADFC6';rrect(x,70,y-44,W-140,100,18);x.fill();
   x.fillStyle='#5C4D33';x.font='700 22px "Pretendard Variable", sans-serif';x.fillText('YES',98,y-10);x.fillStyle='#1D3E73';x.font='400 56px "Bebas Neue", sans-serif';x.fillText(r.mine.last+'%',96,y+42);
   x.fillStyle='#2B2417';x.font='700 30px "Pretendard Variable", sans-serif';var L=wrapT(x,r.q2||'',W-420,2);L.forEach(function(t,i){x.fillText(t,250,y+(L.length>1?i*38-4:16))});
   var tag=r.outcome==null?'Open':hit===true?'Right':hit===false?'Wrong':'Outcome: '+(r.outcome?'Yes':'No');x.textAlign='right';x.fillStyle=hit===true?'#1B6E45':hit===false?'#A61B22':'#7E6C4E';x.font='800 28px "Pretendard Variable", sans-serif';x.fillText(tag,W-96,y+16);x.textAlign='left';y+=118});
  x.fillStyle='#F2F4F7';x.font='600 34px "Pretendard Variable", sans-serif';x.textAlign='center';x.fillText('The game of calling real-world geopolitical events',cx,H-92);
  x.fillStyle='#F2C14E';x.font='500 32px "IBM Plex Mono", monospace';x.fillText('clisa.ai/en/game',cx,H-40);x.textAlign='left';cb(cv)};
 var emb=new Image(),av=null,n=PHOTO?2:1,done=function(){if(--n===0)draw(emb.complete&&emb.naturalWidth?emb:null,av)};
 emb.onload=done;emb.onerror=function(){emb=null;done()};emb.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(emblem(240).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));
 if(PHOTO){av=new Image();av.onload=done;av.onerror=function(){av=null;done()};av.src=PHOTO}}
function profShare(){var m=me(),bd=MYP&&MYP.board,rows=myRows(),res=rows.filter(function(r){return hitOf(r)!=null}),hits=res.filter(function(r){return hitOf(r)}).length;
 var url='https://clisa.ai/en/game/'+(MYP&&MYP.pid?'#/u/'+MYP.pid:''),text=(NICK||'Unnamed analyst')+', '+m.rank[1]+' at World of Intelligence · '+n0(m.total)+' pts'+(bd&&bd.rank?' · ranked #'+n0(bd.rank)+' of '+n0(bd.of):'')+(res.length?' · called '+hits+' of '+res.length+' right':'')+'. It’s a game where you call real-world geopolitical events. Follow me and see if you can do better.';
 var go=function(){profCardImage(function(cv){cv.toBlob(function(blob){var file=blob&&window.File?new File([blob],'woi-analyst.png',{type:'image/png'}):null;
  if(file&&navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],text:text+' '+url}).catch(function(){});return}
  if(navigator.share){navigator.share({title:'World of Intelligence',text:text,url:url}).catch(function(){});return}
  if(blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='woi-analyst.png';a.click()}
  if(navigator.clipboard)navigator.clipboard.writeText(text+' '+url).then(function(){toast('Record card saved and text copied')},function(){toast('Record card saved')})},'image/png')})};
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(go);else go()}


var MYP=null;
function kdt(s,t){var d=new Date(Date.parse(s));return MS[d.getMonth()]+' '+d.getDate()+(t?', '+hm(d):'')}
function kymd(s){var d=new Date(Date.parse(s));return MON[d.getMonth()]+' '+d.getDate()+', '+d.getFullYear()}
function kend(s){var d=new Date(Date.parse(s)-1000);return kdt(d.toISOString(),1)+' '+tzs(d)}
function sgn(v){return (v>0?'+':v<0?'−':'')+Math.abs(v)}

function myRows(){if(MYP&&MYP.items)return MYP.items.map(function(it){var c=caseById(it.id);return Object.assign({no:c?c.no:'',q2:c?c.q:it.q},it)});
 var out=[];D.cases.forEach(function(c){var it=ST[c.id];if(!it||!(it.mine||it.miss!=null))return;var r={id:c.id,no:c.no,q2:c.q,issued_at:it.issued_at,end_at:it.end_at||it.closes_at,state:it.state,outcome:it.outcome,resolved_at:it.resolved_at,n:it.n||0};
  if(it.mine)r.mine={first:null,last:it.mine.p,k:it.mine.k||1,at:it.mine.at,up:it.mine.up||it.mine.at};
  if(it.miss!=null)r.miss=it.miss;else if(it.mine&&it.mine.void)r.void=1;else if(it.mine&&it.mine.pts!=null)r.pts=it.mine.pts;
  if(it.result)r.cl_pts=it.result.cl_pts;out.push(r)});return out}

function hitOf(r){if(r.outcome==null||!r.mine||r.void)return null;var p=r.mine.last;if(p===50)return null;return (p>50)===(r.outcome===1)}
function profChart(rows){var ev=rows.filter(function(r){return r.pts!=null||r.miss!=null}).map(function(r){return{t:Date.parse(r.resolved_at||r.end_at),v:r.pts!=null?r.pts:r.miss,q:r.q2,no:r.no}}).sort(function(a,b){return a.t-b.t});
 if(!ev.length)return '<div class="pempty">Once a case is resolved, your running score will be charted here.</div>';
 var acc=0,pt=[{t:ev[0].t-864e5,y:0}];ev.forEach(function(e){acc+=e.v;pt.push({t:e.t,y:acc,e:e})});
 var W=600,H=170,L=44,Rr=14,T=16,B=26,t0=pt[0].t,t1=pt[pt.length-1].t,ys=pt.map(function(p){return p.y}),lo=Math.min(0,Math.min.apply(null,ys)),hi=Math.max(10,Math.max.apply(null,ys));
 var X=function(t){return L+(t1>t0?(t-t0)/(t1-t0):1)*(W-L-Rr)},Y=function(y){return T+(hi-y)/(hi-lo||1)*(H-T-B)};
 var d=pt.map(function(p,i){return(i?'L':'M')+X(p.t).toFixed(1)+' '+Y(p.y).toFixed(1)}).join(' ');
 var g='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+Y(0).toFixed(1)+'" y2="'+Y(0).toFixed(1)+'" class="z"/><text x="'+(L-8)+'" y="'+(Y(hi)+4).toFixed(1)+'" text-anchor="end">'+hi+'</text><text x="'+(L-8)+'" y="'+(Y(0)+4).toFixed(1)+'" text-anchor="end">0</text>'+(lo<0?'<text x="'+(L-8)+'" y="'+(Y(lo)+4).toFixed(1)+'" text-anchor="end">'+lo+'</text>':'');
 g+='<text x="'+L+'" y="'+(H-6)+'">'+kdt(new Date(t0).toISOString())+'</text><text x="'+(W-Rr)+'" y="'+(H-6)+'" text-anchor="end">'+kdt(new Date(t1).toISOString())+'</text>';
 g+='<path d="'+d+'" class="ln"/>'+pt.slice(1).map(function(p){return '<circle cx="'+X(p.t).toFixed(1)+'" cy="'+Y(p.y).toFixed(1)+'" r="5" class="'+(p.e.v<0?'neg':'pos')+'"><title>'+esc((p.e.no?p.e.no+' · ':'')+p.e.q)+' '+sgn(p.e.v)+' pts · total '+p.y+' pts</title></circle>'}).join('');
 return '<svg class="pchart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Running score, now '+acc+' points">'+g+'</svg>'}
function postHtml(r,other,opid){var who=esc(other||NICK||'Unnamed analyst'),av=other?avp(opid,other,'s'):'<span class="pav s">'+photoHtml()+'</span>',c=caseById(r.id),go=c?(' data-go="#/c/'+r.id+(r.mine?'/r':'')+'" role="button" tabindex="0"'):'';
 var open=r.state==='open'&&r.outcome==null,ch=[];
 if(r.miss!=null&&!r.mine)return '<article class="post miss"'+go+'><div class="ph">'+av+'<div class="pw"><b>'+who+'</b> <span>· missed a case</span><small>'+(r.end_at?'closed '+kend(r.end_at):'')+'</small></div>'+(r.no?'<span class="pno">'+esc(r.no)+'</span>':'')+'</div><div class="pq">'+esc(r.q2)+'</div><div class="pf"><span class="chip bad"><b>'+sgn(r.miss)+' pts</b></span><span class="chip">No assessment filed by the deadline</span></div></article>';
 if(!r.mine)return '';var m=r.mine,hit=hitOf(r);
 if(open)ch.push('<span class="chip">Open · Closes '+kend(r.end_at)+'</span>');
 else if(r.outcome==null)ch.push('<span class="chip">Closed · Awaiting outcome</span>');
 else{ch.push('<span class="chip '+(hit===true?'ok':hit===false?'bad':'')+'">Outcome: '+(r.outcome?'Yes':'No')+(hit===true?' · right':hit===false?' · wrong':'')+'</span>');
  if(r.void)ch.push('<span class="chip">Filed after close · not scored</span>');else if(r.pts!=null)ch.push('<span class="chip '+(r.pts>0?'ok':r.pts<0?'bad':'')+'"><b>'+sgn(r.pts)+' pts</b></span>');
  if(r.cl_pts!=null&&r.pts!=null)ch.push('<span class="chip">Clisa '+sgn(r.cl_pts)+' pts · '+(r.pts>r.cl_pts?'beat Clisa':r.pts<r.cl_pts?'behind Clisa':'tied with Clisa')+'</span>')}
 if(r.n)ch.push('<span class="chip">'+n0(r.n)+(r.n===1?' analyst':' analysts')+' filed</span>');
 return '<article class="post"'+go+'><div class="ph">'+av+'<div class="pw"><b>'+who+'</b> <span>· filed an assessment</span><small>'+kdt(m.at,1)+(m.k>1?' · revised '+(m.k-1===1?'once':(m.k-1)+' times'):'')+'</small></div>'+(r.no?'<span class="pno">'+esc(r.no)+'</span>':'')+'</div>'+
  '<div class="pq">'+esc(r.q2)+'</div>'+(r.note?'<div class="pnote">'+esc(r.note)+'</div>':'')+'<div class="pj"><b>'+m.last+'%</b><span>chance of “yes”'+(m.first!=null&&m.first!==m.last?'<small>first '+m.first+'% → final '+m.last+'%</small>':'')+'</span></div><div class="pf">'+ch.join('')+'</div></article>'}
function vId(){var m=me(),rows=myRows(),mineR=rows.filter(function(r){return r.mine}),res=mineR.filter(function(r){return hitOf(r)!=null}),hits=res.filter(function(r){return hitOf(r)}).length;
 var start=mineR.map(function(r){return r.mine.at}).sort()[0],bd=MYP&&MYP.board,rk=bd&&bd.rank?'#'+n0(bd.rank):'—',rks=bd&&bd.rank?'of '+n0(bd.of)+' analysts':'Ranked after the first outcome';
 var last=function(r){var t=Date.parse(r.mine?r.mine.up:r.end_at)||0;if(r.resolved_at)t=Math.max(t,Date.parse(r.resolved_at)||0);return t};
 rows.sort(function(a,b){return last(b)-last(a)});
 var nx=nextCase(''),h=bar('#/cases')+'<div class="prof"><div class="pcover"><span>CLISA INTELLIGENCE BUREAU</span><span>NO. '+UID.slice(0,6).toUpperCase()+'</span>'+emblem(170)+'</div>'+
 '<div class="phead"><button class="pav" type="button" data-photo aria-label="Change photo">'+photoHtml()+'<span class="pc">'+(PHOTO?'Change photo':'Add photo')+'</span></button>'+
 '<div class="pname"><h2>'+esc(NICK||'Unnamed analyst')+'</h2><button class="nick" type="button" data-nick>'+(NICK?'Change codename':'Choose a codename')+'</button></div>'+
 '<div class="prk">'+ins(m.rank[2])+' <b>'+m.rank[1]+'</b>'+(start?'<span>On duty since '+kymd(start)+'</span>':'')+'</div>'+(MYP&&MYP.pid?'<div class="pfol"><button type="button" data-fl="ers"><b>'+(MYP.followers||0)+'</b> '+((MYP.followers||0)===1?'follower':'followers')+'</button><button type="button" data-fl="ing"><b>'+(MYP.following||0)+'</b> following</button></div>':'')+
 '<div class="pact"><button class="go red" type="button" data-go="'+(nx==='#/id'?'#/cases':nx)+'">'+(nx==='#/id'?'Case files':'File on open cases')+'</button><button class="go" type="button" data-go="#/rank">Rankings</button></div></div>'+
 '<div class="pstat"><div><b>'+n0(m.total)+'</b><span>Total points</span></div><div><b>'+rk+'</b><span>'+rks+'</span></div><div><b>'+mineR.length+'</b><span>Cases filed</span></div><div><b>'+(res.length?hits+'/'+res.length:'—')+'</b><span>Called right</span></div></div></div>'+
 authBox()+'<button class="go pshare" type="button" id="psh">Share my record card</button>'+
 '<section class="pcard"><h3>Promotion</h3>'+promoBox(m)+'</section>'+
 '<section class="pcard"><h3>Score history</h3>'+profChart(rows)+'</section>'+
 '<div class="pfh">Service record<span>'+rows.length+'</span></div>'+(rows.length?rows.slice().sort(byNo).map(function(r){return postHtml(r)}).join(''):'<div class="pcard pempty">You haven’t filed on any case yet. Pick one from the case files to get started.</div>')+
 '<section class="pcard"><h3>Settings</h3>'+pushBox()+instUi(1)+(PHOTO?'<div class="pset"><button class="ghost" type="button" data-photodel>Remove photo</button></div>':'')+'</section>'+foot();
 show(h);var mv=document.getElementById('mv');if(mv)mv.onclick=moveSheet;authUi();pushUi(false);fillTrack();nickUi();app.querySelectorAll('[data-fl]').forEach(function(b){b.onclick=function(){followSheet(b.dataset.fl)}});var ps=document.getElementById('psh');if(ps)ps.onclick=profShare;
 app.querySelectorAll('.post[data-go]').forEach(function(e){e.onkeydown=function(k){if(k.key==='Enter')location.hash=e.dataset.go}});
 if(!vId.busy&&(!MYP||Date.now()-MYP.t>60e3)){vId.busy=1;api('/me').then(function(j){vId.busy=0;if(j.ok){j.t=Date.now();MYP=j;if(j.me)ME=j.me;if(location.hash==='#/id')vId()}})}}
function promoBox(m){var nx=m.next,isD=nx&&nx[2]===7,need=nx&&!isD?Math.max(0,nx[0]-m.total):0,w=nx&&!isD?Math.max(2,Math.min(100,(m.total-m.rank[0])/(nx[0]-m.rank[0])*100)):100,np=nx&&!isD?PCT[nx[2]]:null;
 var topTxt=m.top!=null?'top '+Math.max(1,Math.round(m.top*100))+'%':(m.k||0)+' resolved · ranked from 10';
 var req=!nx?'<div class="req">You keep the post as long as you hold the top total score.</div>':isD?'<div class="req">The Director is the one Deputy Director with at least 10 resolved cases and the highest total score.</div>':
  '<div class="req">'+n0(nx[0])+' total points'+(np?' · top '+Math.round(np*100)+'% by average score per case'+(nx[2]===6?' (or the top 3, if 1% is fewer than 3 analysts)':''):'')+(np?'<span>Now: '+topTxt+'</span>':'')+'</div>';
 return '<div class="promo"><div class="row"><span>'+(nx?'Next rank: <b class="nxr">'+nx[1]+'</b>':'You’ve reached the top rank')+'</span>'+(nx&&!isD?'<b>'+n0(need)+' pts to go</b>':'')+'</div>'+req+
 '<div class="track"><i data-w="'+w+'"></i></div><div class="ladder">'+RANKS.concat([DIRR]).map(function(r){var cur=m.rank[2];return '<span class="'+(r[2]===cur?'now':r[2]<cur?'on':'')+'">'+(r[2]===7?'':'L'+(r[2]+1)+' ')+r[1]+(r[2]===7?' · top Deputy Director by total score':(r[0]?' · '+n0(r[0])+' pts':'')+(PCT[r[2]]?' · top '+Math.round(PCT[r[2]]*100)+'%':''))+'</span>'}).join('')+'</div></div>'}
function vRank(){loadBoard().then(function(b){var h=bar('#/')+'<div class="sec-h">Personnel Bulletin</div><div class="sec-s">Clisa Intelligence Bureau, Personnel Division · by total score</div>';
 if(b.ok)h+='<div class="dirbox">'+(b.dir?'<div class="lab">'+ins(7)+' Director</div><div class="nm">'+esc(b.dir.nick)+'</div><div class="sm">'+n0(b.dir.pts)+' total points</div>':'<div class="lab">'+ins(7)+' Director · vacant</div><div class="sm">The post goes to the Deputy Director with at least 10 resolved cases and the highest total score.</div>')+'</div>';
 h+='<div class="lbh">Performance rankings · total points on resolved cases</div><div class="lb">';
 if(!b.ok)h+='<div class="empty">Couldn’t load the rankings.</div>';
 else if(!b.top.length)h+='<div class="empty">Rankings begin when the first outcome is in (around December 10). '+n0(b.players||0)+((b.players||0)===1?' analyst has':' analysts have')+' filed so far.</div>';
 else{b.top.forEach(function(r){var lv=r.dir?7:r.lv!=null?r.lv:0;if(r.lv==null)for(var i=0;i<RANKS.length;i++)if(r.pts>=RANKS[i][0])lv=i;h+='<div class="row'+(r.me?' me':'')+(r.pid?' go2':'')+'"'+(r.pid?' data-go="'+(r.me?'#/id':'#/u/'+r.pid)+'" role="button" tabindex="0"':'')+'><span class="n">'+r.rank+'</span><span>'+(r.me?'<span class="pav xs">'+photoHtml()+'</span>':r.pid?avp(r.pid,r.nick,'xs'):'')+ins(lv)+' '+(r.me?'<b style="font:700 15px var(--sans)">You</b> · ':'')+esc(r.nick)+'</span><b>'+r.pts+'</b></div>'});
  if(b.me&&!b.top.some(function(r){return r.me}))h+='<div class="row me"><span class="n">'+b.me.rank+'</span><span>'+ins(me().rank[2])+' You</span><b>'+b.me.pts+'</b></div>'}
 show(h+'</div><button class="go red" type="button" data-go="#/cases">Case files</button>'+foot())})}
function foot(){return '<div class="foot2"><button type="button" data-rules>Rules</button><i>·</i><button type="button" data-privacy>Privacy</button><i>·</i><a href="/en/">Clisa Geopolitics</a><i>·</i><a href="/en/play/">History games</a><i>·</i><a href="/game/" hreflang="ko" lang="ko">한국어</a></div>'}

var IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),STANDALONE=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
function pushOk(){return 'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window}
function b64k(s){var p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/')),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function pushReg(){return navigator.serviceWorker.register('/en/game/sw.js',{scope:'/en/game/'}).then(function(){return navigator.serviceWorker.ready})}
function pushSub(){return pushOk()?pushReg().then(function(r){return r.pushManager.getSubscription()}).catch(function(){return null}):Promise.resolve(null)}
function pushPost(path,b){return fetch(API+'/push/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()})}
function pushOn(){return Notification.requestPermission().then(function(perm){if(perm!=='granted')throw new Error('perm');return fetch(API+'/push/key').then(function(r){return r.json()})}).then(function(k){return pushReg().then(function(r){return r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64k(k.key)})})})
 .then(function(sub){return pushPost('sub',{sub:sub.toJSON(),uid:UID,tz:new Date().getTimezoneOffset(),hello:1,lang:'en'})}).then(function(j){if(!j.ok)throw new Error('srv');store('clisa_game_pushsync',String(Date.now()))})}
function pushOff(){return pushSub().then(function(s){if(!s)return;var ep=s.endpoint;return s.unsubscribe().then(function(){return pushPost('unsub',{endpoint:ep})})})}
function pushBox(){return '<div class="pushbox" id="pb"><div class="k">Case alerts</div><p>Get notified when a new case is issued, when an outcome comes in on a case you filed, or when a case you haven’t filed on has one day left. No alerts between 10 p.m. and 8 a.m. your device’s time.</p><div class="pst"></div><button class="go" type="button" style="display:none">Turn on alerts</button></div>'}
function pushUi(hideOn){var box=document.getElementById('pb');if(!box)return;var st=box.querySelector('.pst'),bt=box.querySelector('button');
 var set=function(msg,label){st.textContent=msg||'';if(label){bt.textContent=label;bt.style.display=''}else bt.style.display='none'};
 if(!pushOk()){if(IOS&&!STANDALONE)set('On iPhone, tap the Share button at the bottom of Safari, then choose “Add to Home Screen.” You’ll only get case alerts once the game is on your Home Screen.');else set('This browser can’t receive alerts.');return}
 if(Notification.permission==='denied'){set('Notifications for this site are blocked in your browser settings. Allow them there, then try again.');return}
 pushSub().then(function(sub){if(sub&&Notification.permission==='granted'){if(hideOn){box.remove();return}set('Alerts are on.','Turn off alerts');bt.onclick=function(){bt.disabled=true;pushOff().then(function(){toast('Alerts turned off');sfx('click');pushUi(hideOn)},function(){toast('Couldn’t turn off alerts. Please try again in a moment.')}).then(function(){bt.disabled=false})}}
  else{set('','Turn on alerts');bt.onclick=function(){bt.disabled=true;pushOn().then(function(){toast('Alerts turned on');sfx('stamp');pushUi(false)},function(e){if(e&&e.message==='perm'&&Notification.permission==='denied')pushUi(hideOn);else toast('Couldn’t turn on alerts. Please try again in a moment.')}).then(function(){bt.disabled=false})}}})}
function pushSync(){if(!pushOk()||Notification.permission!=='granted')return;var t=+(store('clisa_game_pushsync')||0);if(Date.now()-t<86400e3)return;
 pushSub().then(function(s){if(!s)return;return pushPost('sub',{sub:s.toJSON(),uid:UID,tz:new Date().getTimezoneOffset(),lang:'en'}).then(function(j){if(j.ok)store('clisa_game_pushsync',String(Date.now()))})}).catch(function(){})}

var GCID='';
var AL={h:'Link your devices',off:'To keep one ID across your phone and computer, link a Google account. Clisa stores only the account ID Google provides, not your email address or name.',on:'Linked to a Google account. Sign in with Google on any other device to continue with this ID.',inapp:'Google sign-in doesn’t work in in-app browsers. Open this page in your regular browser from the app’s menu, or use a sync code below.',off2:'Playing on more than one device? Get a six-digit code here, then enter it on the ID screen of your other device. Your rank and assessment history come with you.',code2:'Get or enter a sync code',code:'Use a sync code instead',out:'Sign out on this device',unl:'Unlink Google account',outq:'If you sign out, this device starts over with a new ID and your ID photo is removed from it. Your assessments stay with your Google account, so they come back when you sign in again. Tap again to confirm.',unlq:'If you unlink, signing in with Google on another device will no longer open this ID. Your record stays on this device. Tap again to confirm.',ok:'Google account linked',sw:function(n){return 'Switched to the ID on your Google account'+(n?'. '+n+(n===1?' assessment from this device was':' assessments from this device were')+' merged':'')},fail:'Google sign-in didn’t go through. Please try again in a moment.',
 mvT:'Move to another device',mvA:'Get a code on this device',mvAp:'Enter this code on your other device’s ID screen within 10 minutes to bring over your rank and assessment history. Each code works once. Your ID photo stays on this device.',mvGet:'Get a code',mvGet2:'Get a new code',mvLeft:function(s){return 'Expires in '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},mvExp:'This code has expired. Get a new one.',mvB:'Enter a code from another device',mvBp:'This device will switch to the ID that created the code, and its assessments will be merged in. If both devices filed on the same case, the one from the device that created the code is kept.',mvPh:'Six-digit code',mvGo:'Continue',mvOld:'You can also enter an old 32-character personnel number.',mvBad:function(n){return 'That code is incorrect or has expired.'+(n!=null?' '+n+(n===1?' try':' tries')+' left.':'')},mvTry:'Too many incorrect attempts. Try again in an hour.',mvSelf:'This code was created on this device. Enter it on your other device.',mvSame:'That’s this device’s own number. Enter the number from your other device.',mvOldQ:'Once you load it, the current record on this device will no longer continue. Tap again to proceed.',mvOk:function(n){return 'Your ID is now on this device'+(n?'. '+n+(n===1?' assessment from this device was':' assessments from this device were')+' merged':'')},
 strip:'Use one ID on your phone and computer',stripB:'Link Google account',stripC:'Link devices',stripX:'Close'};
var AUTH=null,GISQ=0;
function authState(cb){api('/auth/state',{uid:UID}).then(function(j){if(j.ok){AUTH=j;if(cb)cb()}})}
function inApp(){return /KAKAOTALK|Instagram|FBAN|FBAV|Line\/|Barcelona|Threads|NAVER\(inapp|DaumApps|Twitter|; wv\)/i.test(navigator.userAgent||'')}
var AKEYS=['clisa_game_nick','clisa_game_nickask','clisa_game_pushsync','clisa_game_seenres','clisa_game_justsealed'];
function authGo(uid,nick,msg){AKEYS.forEach(function(k){try{localStorage.removeItem(k)}catch(e){}});store('clisa_game_uid',uid);store('clisa_game_rank','99');if(nick)store('clisa_game_nick',nick);try{if(msg)sessionStorage.setItem('clisa_game_authmsg',msg)}catch(e){}sfx('stamp');setTimeout(function(){location.replace(location.pathname+'#/id');location.reload()},400)}
function gisLoad(cb){if(window.google&&google.accounts&&google.accounts.id)return cb();if(GISQ){GISQ.push(cb);return}GISQ=[cb];var s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=function(){var q=GISQ;GISQ=0;q.forEach(function(f){f()})};s.onerror=function(){GISQ=0};document.head.appendChild(s)}
function gisCred(r){api('/auth/google',{uid:UID,cred:r&&r.credential}).then(function(j){if(!j.ok){toast(AL.fail);return}AUTH=j;if(j.uid!==UID){authGo(j.uid,j.nick,AL.sw(j.merged));return}if(j.nick&&!NICK){NICK=j.nick;store('clisa_game_nick',NICK)}sfx('stamp');toast(AL.ok);if(location.hash==='#/id')vId()})}
function gisButton(el){if(!GCID||inApp())return;gisLoad(function(){try{google.accounts.id.initialize({client_id:GCID,callback:gisCred,ux_mode:'popup',auto_select:false,itp_support:true});el.innerHTML='';google.accounts.id.renderButton(el,{type:'standard',theme:'outline',size:'large',text:'continue_with',shape:'rectangular',logo_alignment:'left',width:Math.min(320,el.clientWidth||300),locale:'en'})}catch(e){}})}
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
function infoSheet(title,body){var ov=document.createElement('div');ov.className='ov sheet';ov.innerHTML='<div class="open"><div class="oh"><span>'+title+'</span><button type="button" data-close>Close ✕</button></div><div class="ob rules">'+body+'</div></div>';document.body.appendChild(ov);sfx('page');
 var close=function(){ov.remove()};ov.querySelector('[data-close]').onclick=close;ov.addEventListener('click',function(e){if(e.target===ov)close()})}
function rulesHtml(){var row=function(p){var a=pts(p,1),b=pts(p,0),f=function(v){return(v>0?'+':v<0?'−':'')+Math.abs(v)};return '<tr><td>'+p+'%</td><td class="'+(a?'y':'')+'">'+f(a)+'</td><td class="'+(b?'n':'')+'">'+f(b)+'</td></tr>'};
 return '<section><h4>01 Scoring</h4><p>Your score depends on whether you were right and how confident you were (a Brier-score system). The more confident you are, the more you gain when you’re right and the more you lose when you’re wrong.</p>'+
 '<table class="sct"><tr><th>Your call</th><th>If right</th><th>If wrong</th></tr>'+[90,70,50].map(row).join('')+'</table><div class="cap">Points for holding the same assessment for the whole scoring period</div></section>'+
 '<section><h4>02 Revising your assessment</h4><p>You can revise your assessment at any time before the deadline. Points are awarded in proportion to how long each assessment stood, so the earlier you’re right, the more you score. The first 24 hours after a case is issued don’t count toward the scoring period, so analysts in every time zone start on equal footing.</p></section>'+
 '<section><h4>03 Missed cases</h4><p>Once you’ve filed your first assessment, you lose 7 points for every case issued after that which you leave unanswered by the deadline. Flash cases, whose outcomes are known within one to seven days of being issued, carry no penalty if you skip them.</p></section>'+
 '<section><h4>04 Resolution and early closure</h4><p>Each case is resolved only by the official announcement named in advance. If an official announcement that effectively settles the outcome comes before the resolution date, submissions close at that moment, and any assessment filed or revised afterward is not scored.</p></section>'+
 '<section><h4>05 Promotion</h4><p>Promotion depends on both your total points and your rank by average score per case (among analysts with at least 10 resolved cases). The ranking condition applies only to promotion. If your total falls below the threshold for your current rank, you are demoted. The Director is the one Deputy Director with at least 10 resolved cases and the highest total score.</p></section>'+
 '<section><h4>06 Reasoning and comments</h4><p>On any case you’ve filed, you can explain your assessment, and you can like or comment on other analysts’ reasoning. Other analysts’ assessments and reasoning become visible only after you file on that case or after submissions close, and that includes analysts you follow. Reasoning can be posted or edited only until submissions close. Profanity, insults, contact details, links and advertising are not allowed, and any post reported by three people is hidden immediately.</p></section>'+
 '<section><h4>07 Prizes</h4><p>There is no money or prize at stake.</p></section>'}
document.addEventListener('click',function(e){var t=e.target.closest('[data-rules],[data-privacy]');if(!t)return;
 if(t.hasAttribute('data-rules'))infoSheet('Rules',rulesHtml());
 else infoSheet('Privacy','<section><p>To keep your record, this page stores a random ID number in your browser. The server stores only that number, your codename, the probabilities you chose and when, and the reasoning, comments, likes and follows you leave. We never ask for your real name or email address. Your reasoning and comments, and your follower and following counts, are visible to other players. If you turn on case alerts, the server also stores your device’s push address and time zone, and deletes them when you turn alerts off.</p></section>')});

var _infoSheet0=infoSheet;infoSheet=function(t,h){if(t===PHT.privT&&h.indexOf(PHT.priv)<0)h=h.replace(/<\/p><\/section>\s*$/,' '+PHT.priv+'</p></section>');return _infoSheet0(t,h)};
var _rules0=rulesHtml;rulesHtml=function(){return _rules0().replace(/(<h4>06[\s\S]*?)(<\/p><\/section>)/,'$1 '+PHT.rule+'$2')};

function render(){if(TYPING)TYPING.finish();document.querySelectorAll('.ov.sheet').forEach(function(e){e.remove()});var h=location.hash||'#/',m;
 if(h==='#/'||h==='#')return vTitle();if(h==='#/cases')return vCases();if(h==='#/id')return vId();if(h==='#/rank')return vRank();if((m=h.match(/^#\/u\/([a-f0-9]{12})$/)))return vUser(m[1]);
 if((m=h.match(/^#\/c\/([a-z0-9]+)(?:\/(i|o|m|d|p|r))?(?:\/(\w+))?$/))){var c=caseById(m[1]);if(!c)return vCases();if(c.flash&&(!m[2]||m[2]==='i'||m[2]==='o'||(m[2]==='d'&&!hasRef(c))))return vFlash(c);if(!m[2])return vBrief(c);if(m[2]==='i')return vImpact(c);if(m[2]==='o')return vOrder(c);if(m[2]==='m')return vMeet(c);if(m[2]==='d')return vDocs(c,m[3]);if(m[2]==='p')return vPick(c);return vResult(c)}
 vTitle()}
window.addEventListener('hashchange',function(){sfx('page');render();if(SND.on&&!CUR)bgm()});
document.addEventListener('pointerdown',function f(){if(SND.on)bgm();document.removeEventListener('pointerdown',f)},{once:true});


var SGT={btn:'Suggest a question',lead:'Suggest a new question about world affairs. If it’s adopted, we’ll issue it as a new case and credit you by name in the case file.',q:'Question',qh:'A one-sentence question that can be answered yes or no',qp:'Will Russia and Ukraine sign a ceasefire by March 31, 2027?',due:'Deadline',src:'Where to check the outcome',srcp:'e.g., government statements, major wire service reports',send:'Send suggestion',done:'We’ve received your suggestion. If it’s adopted, we’ll send you an alert.',by:function(n){return 'Suggested by Analyst '+n},need:'Please fill in the question, the deadline and where to check the outcome.',fail:'Please try again in a moment.',priv:'Anything you send through the question suggestion box is used only to review it for adoption and to build case files.'};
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

function evCh(){var s=(location.search.match(/[?&]src=([a-z]+)/)||[])[1];if(s==='app')return 'app';var r='';try{r=new URL(document.referrer).hostname}catch(e){}
 if(/(^|\.)(t\.co|x\.com|twitter\.com)$/.test(r))return 'x';if(/threads\.(net|com)$/.test(r))return 'threads';if(/facebook\.com$|fb\.com$/.test(r))return 'facebook';if(/(^|\.)google\./.test(r))return 'google';if(/naver\.com$/.test(r))return 'naver';if(/clisa\.ai$/.test(r))return 'clisa';return r?'other':'direct'}
function evt(k){var key='woi_ev_'+k;try{if(sessionStorage.getItem(key))return;sessionStorage.setItem(key,'1')}catch(e){}
 try{fetch(API+'/ev',{method:'POST',keepalive:true,headers:{'Content-Type':'text/plain'},body:JSON.stringify({uid:UID,ev:k,lang:LANG,ch:evCh()})}).catch(function(){})}catch(e){}}
function evHook(){var h=location.hash||'';if(/^#\/c\/[^\/]+/.test(h))evt('case');if(/^#\/c\/[^\/]+\/p$/.test(h))evt('pick')}
(function(){var f=!store('clisa_game_seen')&&!store('clisa_game_ev1');evt('visit');if(f){evt('first');store('clisa_game_ev1','1')}})();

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

var RPT={btn:'Replay this case from the start',back:'Back to results'};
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

var SGOK={t:'The question you suggested has been issued as a new case.',x:'Close',w:function(n){return n===1?'We’re still reviewing the other question you suggested.':'We’re still reviewing the other '+(['','one','two','three','four','five','six','seven','eight','nine'][n]||n)+' questions you suggested.'}};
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

var SGRV={ban:'We’re reviewing a revised version of the question you suggested.',open:'See the revision',title:'A revised version of your question',orig:'Your question',rev:'Revision under review',why:'Why we changed it',due:'Comments due by',ok:'Looks good',say:'Send comments',close:'Close',ph:'Your comments (optional)',done:'Thanks, we’ve received your comments and will review them.',fail:'Please try again in a moment.',need:'Please enter at least 5 characters.',dd:function(d){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(d||'');return m?['January','February','March','April','May','June','July','August','September','October','November','December'][+m[2]-1]+' '+(+m[3]):d||''}};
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

var SGX={ask:'Want to be notified when we’ve reviewed your suggestion?',on:'Turn on notifications',dec:'We won’t be using your suggested question as a case this time.',mine:'My suggestions',close:'Close',st:{'new':'Received',review:'Under review',revise:'Revision ready for your comments',issued:'Issued',declined:'Not adopted this time'},okT:'Notifications are on',failT:'Couldn’t turn on notifications. Please try again in a moment.'};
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

var SGAT={t:'Adopted suggestions'};
function sgaHtml(ids){var L=(ids||[]).map(function(id){return caseById(id)}).filter(Boolean);if(!L.length)return '';
 return '<section class="pcard sgmine sga"><h3>'+SGAT.t+'</h3>'+L.map(function(c){return '<div class="sgm go2" data-go="#/c/'+esc(c.id)+'" role="button" tabindex="0"><span class="q">'+esc(c.no+' · '+c.q)+'</span></div>'}).join('')+'</section>'}
var _show6=show;show=function(h,c){try{if(typeof h==='string'&&h.indexOf(' sga"')<0){var hh=location.hash||'',ids=null,m=hh.match(/^#\/u\/([a-f0-9]{12})$/);
 if(hh==='#/id')ids=(SGS&&SGS.l||[]).filter(function(i){return i.st==='issued'&&i.qid}).map(function(i){return i.qid});else if(m&&UPC[m[1]])ids=UPC[m[1]].sga;
 var x=ids&&ids.length?sgaHtml(ids):'',k=h.indexOf('<div class="pfh">');if(x&&k>0)h=h.slice(0,k)+x+h.slice(k)}}catch(e){}_show6(h,c)};

var LIM=LANG==='en'?400:200;
var CMX={ph:'Add a comment',up:'Post',ld:'Loading…',min:'Please enter at least 2 characters.',fail:'Couldn’t post your comment. Please try again.'};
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

var OPS={t:'Situation board',live:'Open',wait:'To file',done:'Filed',flash:'Flash',all:'Show all cases',here:'at this location',cnt:function(n){return n===1?'1 case':n+' cases'},dd:'',more:'+',hint:'Click a pin to filter the case list',next:'Next outcome in',dh:function(d){return d?d+'d ':''},swipe:'Drag to pan · tap a pin to filter'};
var OPSLOC={s001:[35.2,31.8,'Jerusalem','l'],k2:[116.4,39.9,'Beijing'],f01:[36.5,48.2,'Ukraine front line'],f03:[56.4,26.6,'Strait of Hormuz'],f04:[51.4,35.7,'Tehran','t'],u01:[21.0,52.2,'Warsaw','t'],k3:[-80.2,25.8,'Miami'],f73:[4.4,50.8,'Brussels','l'],f13:[1.7,61.0,'North Sea (Brent)','l'],f07:[120.2,24.0,'Taiwan Strait','b'],f39:[-77.0,38.9,'Washington'],u02:[24.5,59.8,'Gulf of Finland','t'],u03:[30.5,50.4,'Kyiv','t'],u04:[103.4,14.3,'Thailand–Cambodia border']};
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
 pop.innerHTML='<div class="h"><span>'+(l[2]?esc(l[2])+': '+OPS.cnt(g.m.length):OPS.cnt(g.m.length)+' '+OPS.here)+'</span><button type="button" class="x" id="opsx">'+OPS.all+'</button></div>'+g.m.map(function(p){var it=ST[p.c.id]||{};return '<a href="#/c/'+p.c.id+(it.mine?'/r':'')+'" class="s-'+p.s+'"><small>'+esc(p.c.no)+'<em></em>'+'Outcome '+dd(dday(p.c.due))+(p.s==='d'?'<em></em>'+OPS.done:'')+'</small>'+esc(p.c.q)+'</a>'}).join('');
 pop.hidden=false;document.getElementById('opsx').onclick=function(){document.querySelectorAll('.ops-pin.on').forEach(function(x){x.classList.remove('on')});opsHi(g,false);opsFilter(null)}}
function opsFilter(ids){OPSF=ids;
 document.querySelectorAll('.folder[data-go]').forEach(function(f){var m=/#\/c\/([a-z0-9]+)/.exec(f.dataset.go||'');f.style.display=!ids||(m&&ids.indexOf(m[1])>=0)?'':'none'});
 document.querySelectorAll('.scr .wk').forEach(function(w){var n=w.nextElementSibling,vis=false;while(n&&!n.classList.contains('wk')){if(n.classList.contains('folder')&&n.style.display!=='none')vis=true;n=n.nextElementSibling}w.style.display=vis?'':'none'});
 if(!ids)document.getElementById('opspop').hidden=true}
var _vCasesOps=vCases;vCases=function(){_vCasesOps.apply(this,arguments);OPSF=null;opsMount()};

var FBT={btn:'Send feedback',lead:'Tell us about anything that’s broken or wrong in the game, anything you’d like changed, or features you’d like to see. If you’d like a reply, include your email address. You can also email us at ',mail:'clisageo@clisa.ai',body:'Your message',email:'Email address (optional)',send:'Send',done:'Thanks, we’ve received your feedback.',need:'Please enter at least 5 characters.',bad:'Please check your email address.',fail:'Please try again in a moment.',priv:'Anything you send through “Send feedback,” including your email address, is used only to review your feedback and reply to it.'};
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


var DRL={t:'Daily Drill',go:'Five questions, three minutes',done:function(p,k){return 'Done: '+p+' · streak: '+k},href:'/en/game/drill/',pt:function(v){return (v>0?'+':v<0?'−':'')+Math.abs(v)+(Math.abs(v)===1?' pt':' pts')}},DRS=null,DRB=false;
function drlLoad(){if(DRS||DRB)return;DRB=true;fetch('/game/data/drill.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(j){DRS=j;drlPaint()}).catch(function(){})}
function drlHtml(cls){var st=null;try{st=JSON.parse(localStorage.getItem('clisa_drill')||'null')}catch(e){}
 var cur=DRS&&DRS.cur,set=cur&&DRS.sets[cur],m=st&&st.sets&&set&&st.sets[cur+(set.rev?'r'+set.rev:'')],sub=DRL.go,dn=false;
 if(set&&m&&m.at&&m.ans){var tot=0;m.ans.forEach(function(p,i){var a=set.q[i]?set.q[i].a:0;tot+=Math.round(18.75*(1-4*Math.pow(p/100-a,2)))});sub=DRL.done(DRL.pt(tot),(st.streak&&st.streak.n)||1);dn=true}
 return '<a class="drl '+cls+(dn?' dn':'')+'" href="'+DRL.href+'" data-drl><b>'+DRL.t+'</b><span>'+sub+'</span><em aria-hidden="true">'+(dn?'✓':'▸')+'</em></a>'}
function drlPaint(){var a=app.querySelector('.go.red[data-go="#/cases"]');if(a&&!app.querySelector('.drl.h')){a.insertAdjacentHTML('beforebegin',drlHtml('h'))}else{var o=app.querySelector('.drl.h');if(o)o.outerHTML=drlHtml('h')}
 var s=app.querySelector('.sec-s');if(s&&document.getElementById('astrip')){var c=app.querySelector('.drl.c');if(c)c.outerHTML=drlHtml('c');else s.insertAdjacentHTML('afterend',drlHtml('c'))}}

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

document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target||a.hasAttribute('data-drl')||a.protocol==='mailto:'||a.origin!==location.origin)return;var p=a.pathname||'';if(/^\/(en\/)?game\//.test(p))return;a.target='_blank';a.rel='noopener'},true);
var _vTitleDrl=vTitle;vTitle=function(){_vTitleDrl.apply(this,arguments);drlPaint();drlLoad()};
var _vCasesDrl=vCases;vCases=function(){_vCasesDrl.apply(this,arguments);drlPaint();drlLoad()};

if(!location.hash&&window.GAME_START){try{history.replaceState(null,'',location.pathname+location.search+window.GAME_START)}catch(e){location.hash=window.GAME_START}}
app.innerHTML='<div style="padding:60px 0;text-align:center;font:500 13px var(--mono);letter-spacing:.1em">LOADING FILES…</div>';
Promise.all([fetch(DATA,{cache:'no-cache'}).then(function(r){return r.json()}),loadState(),fetch('/en/data/links.json').then(function(r){return r.ok?r.json():null}).catch(function(){return null}),fetch(REFP,{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})]).then(function(a){D=a[0];LK=a[2];REF=a[3];mergeFlash();
 if(!a[1].ok)toast('Couldn’t load participation data');render();checkPromo();if(window.GAME_SHEET==='rules'&&!sessionStorageGet('woi_rules_shown')){infoSheet('Rules',rulesHtml())}
 setTimeout(function(){store('clisa_game_seen',new Date(Date.now()+9*3600e3).toISOString().slice(0,10))},5000)}).catch(function(){app.innerHTML='<div class="paper">Couldn’t load the files. Please refresh the page.</div>'});
})();
