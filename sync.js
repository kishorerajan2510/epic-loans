(()=>{
// Demo safety: sensitive-looking fields hold fictional values only
const fake={loginPin:'1234',heroPan:'ABCDE1234F',appPan:'ABCDE1234F',newUpiPinInput:'1234',appOtpInput:'482910'};
for(const[id,v]of Object.entries(fake)){const e=document.getElementById(id);if(e){e.value=v;e.readOnly=true;e.title='Demo value'}}
const skip=['token','theme'];
const dump=()=>JSON.stringify(Object.fromEntries(Object.keys(localStorage).filter(k=>!skip.includes(k)).map(k=>[k,localStorage[k]])));
const api=async(path,method='GET',body)=>{const r=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json',Authorization:'Bearer '+(localStorage.token||'')},body:body&&JSON.stringify(body)});const j=await r.json();if(!r.ok)throw Error(j.error);return j};
let last='';
const push=async()=>{const d=dump();if(!localStorage.token||d===last)return;try{await api('state','PUT',{data:JSON.parse(d)});last=d}catch(e){}};
const btn=document.createElement('button');const label=()=>btn.textContent=localStorage.token?'☁️ Stop cloud sync':'☁️ Sync across devices';
btn.onclick=async()=>{
 if(localStorage.token){await push();delete localStorage.token;return label()}
 const username=prompt('Choose a demo username (3-20 letters or numbers)');if(!username)return;
 const password=prompt('Password (8+ characters). Do not reuse a real password.');if(!password)return;
 const create=confirm('OK = create a new account\nCancel = log in to an existing one');
 try{const{token}=await api(create?'register':'login','POST',{username,password});localStorage.token=token;
  const{data}=await api('state');
  if(!create&&data){Object.keys(localStorage).filter(k=>!skip.includes(k)).forEach(k=>localStorage.removeItem(k));Object.assign(localStorage,data);location.reload()}else await push();
  label();alert('Sync is on')}catch(e){alert(e.message||'Could not reach the server')}};
label();document.getElementById('sheet').appendChild(btn);
setInterval(push,5000);
})();
