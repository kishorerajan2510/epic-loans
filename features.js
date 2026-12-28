(()=>{
const load=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch(e){return d}},save=(k,v)=>localStorage[k]=JSON.stringify(v);
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const emi=(p,r,n)=>{const i=r/1200;return i?p*i/(1-(1+i)**-n):p/n};
const el=(h)=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
const css=el(`<style>.xp{position:fixed;inset:0;z-index:60;background:#f8fafc;color:#002970;overflow:auto;padding:16px 16px 40px;font:14px sans-serif}.xp input,.xp select{width:100%;padding:12px;margin:4px 0;border:1px solid #cbd5e1;border-radius:12px;font-size:16px}.xp button,#ai{padding:12px 16px;margin:4px 4px 4px 0;border:0;border-radius:12px;background:#002970;color:#fff;font-weight:700}.xp .c{background:#fff;border-radius:16px;padding:14px;margin:10px 0;box-shadow:0 2px 10px #0001}#ai{position:fixed;right:14px;bottom:96px;z-index:39;background:#6d28d9;border-radius:99px}</style>`);document.head.appendChild(css);
const page=(title,h)=>{document.querySelector('.xp')?.remove();const p=el(`<div class="xp"><button class="x">← Back</button><h2>${title} <small>(demo)</small></h2>${h}</div>`);p.querySelector('.x').onclick=()=>p.remove();document.body.appendChild(p);return p.querySelector.bind(p)};
const rates={Personal:12,Education:9.5,Business:14,Home:10.5};
function loans(){const q=page('Loan tools',`<div class="c"><select id="t">${Object.keys(rates).map(k=>`<option>${k}</option>`).join('')}</select><input id="a" type="number" value="200000" placeholder="Amount"><input id="m" type="number" value="24" placeholder="Months"><input id="pp" type="number" value="0" placeholder="Prepayment now"><div id="o"></div><button id="ap">Apply (simulated)</button></div><div class="c"><b>My applications</b><div id="ls"></div></div>`);
const draft=load('xDraft',{});['t','a','m'].forEach(i=>draft[i]&&(q('#'+i).value=draft[i]));
const vals=()=>({t:q('#t').value,a:+q('#a').value,m:+q('#m').value});
const calc=()=>{const{t,a,m}=vals();save('xDraft',vals());if(!(a>0&&m>0))return q('#o').textContent='Enter amount and months';const r=rates[t],e=emi(a,r,m),b=Math.max(a-q('#pp').value,0);
q('#o').innerHTML=`<p>EMI <b>${inr(e)}</b> at ${r}% · interest ${inr(e*m-a)}</p><p>After prepayment: EMI ${inr(emi(b,r,m))}, saves ${inr((e-emi(b,r,m))*m-(a-b))} interest</p><p>Compare: ${Object.entries(rates).map(([k,v])=>k+' '+inr(emi(a,v,m))).join(' · ')}</p>`};
const list=()=>q('#ls').innerHTML=load('xApps',[]).map(x=>`<p>${x.t} ${inr(x.a)} · ${x.m} mo · <b>${Date.now()-x.at>60000?'Approved (sample)':'Under review'}</b></p>`).join('')||'<p>None yet</p>';
['t','a','m','pp'].forEach(i=>q('#'+i).oninput=calc);q('#ap').onclick=()=>{const v=vals();if(!(v.a>0&&v.m>0))return;save('xApps',[{...v,at:Date.now()},...load('xApps',[])]);list()};calc();list()}
function pay(){const w=load('xWallet',{bal:25000,tx:[]});const q=page('Send money',`<div class="c">Practice wallet <b>${inr(w.bal)}</b><input id="to" placeholder="Demo UPI ID, e.g. priya@demo"><input id="am" type="number" placeholder="Amount"><button id="go">Pay</button><div id="o"></div></div><div class="c"><input id="s" placeholder="Search history"><div id="h"></div></div>`);
const list=()=>{q('#h').textContent='';w.tx.filter(x=>x.to.includes(q('#s').value)).forEach(x=>q('#h').appendChild(el('<p></p>')).textContent=`${x.to} · ${inr(x.am)} · ${x.ref}`)};
q('#s').oninput=list;q('#go').onclick=()=>{const to=q('#to').value.trim(),am=+q('#am').value;if(!/^[\w.]+@demo$/.test(to)||!(am>0)||am>w.bal)return q('#o').textContent='❌ Failed: use an ID ending @demo and an amount within balance';
const x={to,am,ref:'DEMO'+Date.now()};w.bal-=am;w.tx.unshift(x);save('xWallet',w);pay();const o=document.querySelector('.xp');const b=el('<button>✅ Paid. Download receipt</button>');b.onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([`Epic Loan DEMO receipt (no real money)\nTo: ${to}\nAmount: ${inr(am)}\nRef: ${x.ref}`]));a.download=x.ref+'.txt';a.click()};o.appendChild(b)};list()}
function reply(t){const s=t.toLowerCase(),n=(s.match(/\d+(\.\d+)?/g)||[]).map(Number),ta=/[\u0B80-\u0BFF]/.test(t);const w=load('xWallet',{bal:25000,tx:[]});
if(/emi|தவணை/.test(s)&&n.length>=3)return(ta?'மாதத் தவணை: ':'Monthly EMI: ')+inr(emi(...n));
if(/balance|இருப்பு/.test(s))return(ta?'பயிற்சி பணப்பை இருப்பு: ':'Practice wallet balance: ')+inr(w.bal);
if(/spen|செலவு/.test(s))return(ta?'மொத்த செலவு: ':'Total practice spend: ')+inr(w.tx.reduce((a,x)=>a+x.am,0));
if(/loan|கடன்/.test(s))return(ta?'கடன் வட்டி (மாதிரி): ':'Sample rates: ')+Object.entries(rates).map(([k,v])=>k+' '+v+'%').join(', ');
return ta?'இருப்பு, செலவு, கடன் அல்லது "தவணை 100000 12 24" என்று கேளுங்கள்.':'Ask about balance, spending, loans, or type "EMI 100000 12 24" (amount, rate, months).'}
function chat(){const q=page('Epic Assist',`<div id="log"></div><div id="sg"></div><input id="in" placeholder="Type here / இங்கே எழுதுங்கள்"><button id="se">Send</button><button id="mic">🎤</button>`);const log=load('xChat',[]);
const draw=()=>{q('#log').textContent='';log.slice(-20).forEach(m=>q('#log').appendChild(el('<div class="c"></div>')).textContent=m)};
const send=v=>{if(!v.trim())return;log.push('You: '+v,'Assist: '+reply(v));save('xChat',log.slice(-40));q('#in').value='';draw()};
['Balance','Loan rates','Spending','இருப்பு'].forEach(v=>{const b=q('#sg').appendChild(el(`<button>${v}</button>`));b.onclick=()=>send(v)});
q('#se').onclick=()=>send(q('#in').value);q('#in').onkeydown=e=>e.key==='Enter'&&send(e.target.value);
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)q('#mic').remove();else q('#mic').onclick=()=>{const r=new SR();r.lang='en-IN';r.onresult=e=>send(e.results[0][0].transcript);r.start()};draw()}
const fab=el('<button id="ai">✨ Assist</button>');fab.onclick=chat;document.body.appendChild(fab);
const lv=document.getElementById('loginView'),sync=()=>fab.style.display=lv.classList.contains('hidden')?'':'none';new MutationObserver(sync).observe(lv,{attributes:true});sync();
for(const[n,f]of[['🧮 Loan tools',loans],['💸 Send money',pay]]){const b=el(`<button>${n}</button>`);b.onclick=()=>{document.getElementById('sheet').classList.remove('on');f()};document.getElementById('sheet').appendChild(b)}
})();
