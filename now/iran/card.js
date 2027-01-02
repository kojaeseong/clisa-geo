// 첫 화면 '오늘의 정세 브리핑' 바로 위에 특보 카드를 단다. 앱 첫 화면(/app/)에도 같은 자리에 단다. UNTIL이 지나면 저절로 내려간다.
{
const UNTIL='2027-01-06T00:00Z',ON=Date.now()<Date.parse(UNTIL),KO=document.documentElement.lang!='en';
const T=KO?{u:'/now/iran/',k:'이란 전쟁 특보',t:'공습 발표 전, 투자금이 먼저 움직였다',s:'공습 이후',n:['브렌트유','나스닥100','코스피200'],go:'비밀 합의부터 발표까지 보기 →'}
:{u:'/en/now/iran/',k:'Iran war special report',t:'The money moved before the strikes were announced',s:'Since the strikes began',n:['Brent crude','S&P 500','Nasdaq 100'],go:'See how it unfolded →'};
// 공습이 시작된 1월 2일 오전 7시(한국 시간) 가격
const B=KO?{BRENTOIL:92.237,XYZ100:27181,KR200:769.55}:{BRENTOIL:92.237,SP500:7240.2,XYZ100:27181};
const el=(t,c,x)=>{const e=document.createElement(t);e.className=c;if(x!=null)e.textContent=x;return e};
if(ON){
 const st=el('style');st.textContent=`.nowc{display:block;color:inherit;text-decoration:none;background:var(--panel,#fff);border:1.5px solid var(--conflict,#D63A1F);border-radius:18px;padding:18px 24px;margin:0 0 16px}.nowc:hover .nt{text-decoration:underline}.nowc .nk{font-size:14px;font-weight:700;color:var(--conflict,#D63A1F)}.nowc .nt{display:block;font-size:21px;font-weight:800;line-height:1.35;letter-spacing:-.02em;margin:4px 0 10px}.nowc .nv{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:15px;color:var(--muted,#6B7580)}.nowc .nv[hidden]{display:none}.nowc .nv b{font-variant-numeric:tabular-nums;color:#0B7A53;margin-left:4px}.nowc .nv b.dn{color:#C8321B}[data-theme=dark] .nowc .nv b{color:#4CC98A}[data-theme=dark] .nowc .nv b.dn{color:#FF7B7F}.nowc .ng{display:block;margin-top:10px;font-size:15px;font-weight:700;color:var(--accent,#1F4FD8)}@media(max-width:600px){.nowc{padding:16px 18px}.nowc .nt{font-size:19px}}`;document.head.append(st);
 const a=el('a','nowc');a.href=T.u;const v=el('div','nv');v.hidden=true;a.append(el('span','nk',T.k),el('b','nt',T.t),v,el('span','ng',T.go));
 const put=()=>{const b=document.querySelector('#door .dr-br')||document.querySelector('.st > a.rw2');if(b&&a.nextElementSibling!==b)b.before(a)};
 put();new MutationObserver(put).observe(document.getElementById('pane-overview')||document.body,{childList:true,subtree:true});
 const get=()=>fetch('https://api.hyperliquid.xyz/info',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"type":"allMids","dex":"xyz"}'}).then(r=>r.ok?r.json():Promise.reject()).then(m=>{const q=Object.keys(B).map((c,i)=>[T.n[i],(m['xyz:'+c]/B[c]-1)*100]);if(q.some(x=>!isFinite(x[1])))return;v.replaceChildren(el('span','',T.s),...q.map(([n,x])=>{const s=el('span','',n);s.append(el('b',x<0?'dn':'',(x<0?'−':'+')+Math.abs(x).toFixed(1)+'%'));return s}));v.hidden=false}).catch(()=>{});
 get();setInterval(()=>document.hidden||get(),60000);
}
}
