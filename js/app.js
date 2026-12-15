// Logika aplikacji. Dane zapisywane są tylko na tym urządzeniu (localStorage).
{
const KEY='ciaza-v1';
const DAY=864e5;
let st={},prof=null,filter='all',fw=null;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const diff=(a,b)=>Math.round((a-b)/DAY);
const fmt=(d,y)=>d.toLocaleDateString('pl-PL',y?{day:'numeric',month:'long',year:'numeric'}:{day:'numeric',month:'short'});
const plural=(n,a,b,c)=>n==1?a:(n%10>=2&&n%10<=4&&(n%100<10||n%100>=20))?b:c;

// --- Zapis ---
function load(){try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');st=o.st||{};prof=o.prof||null}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify({st,prof}))}catch(e){alert('Nie udało się zapisać danych na tym urządzeniu.')}}

// --- Dziecko tydzień po tygodniu ---
function fruit(){
 const cur=Math.floor(diff(today(),pd(prof.lmp))/7);
 const w=Math.min(40,Math.max(4,fw??cur)),b=BABY[w];
 $('fsvg').innerHTML=FR[b[0]]||'';
 $('fwk').textContent=(w===cur?'Ten tydzień · ':'')+w+' tydzień ciąży';
 $('fname').textContent=b[0][0].toUpperCase()+b[0].slice(1);
 $('fsize').textContent=w<8?'Zarodek ma około '+String(b[1]).replace('.',',')+' cm':'Około '+String(b[1]).replace('.',',')+' cm i '+b[2].toLocaleString('pl-PL')+' g';
 const v=DEV[w];$('finfo').innerHTML='<p><b>Dziecko</b>'+v[0]+'</p><p><b>Twoje ciało</b>'+v[1]+'</p>';
 $('fprev').disabled=w<=4;$('fnext').disabled=w>=40;
 $('fnow').classList.toggle('hide',w===cur||cur<4||cur>40);
}
const curWeek=()=>Math.floor(diff(today(),pd(prof.lmp))/7);
$('fprev').onclick=()=>{fw=Math.max(4,Math.min(40,fw??curWeek())-1);fruit()};
$('fnext').onclick=()=>{fw=Math.min(40,Math.max(4,fw??curWeek())+1);fruit()};
$('fnow').onclick=()=>{fw=null;fruit()};

// --- Harmonogram ---
function range(it){const L=pd(prof.lmp);return[add(L,it.a*7),add(L,it.b*7+6)]}
function status(it){const x=st['s-'+it.id];if(x&&x.done)return'done';const[s,e]=range(it),t=today();return t<s?'next':t>e?'late':'now'}

function render(){
 const has=!!(prof&&prof.lmp);
 $('setup').classList.toggle('hide',has);$('hero').classList.toggle('hide',!has);$('main').classList.toggle('hide',!has);$('editBtn').classList.toggle('hide',!has);
 if(!has)return;
 const L=pd(prof.lmp),t=today(),days=diff(t,L),due=add(L,280);
 const w=Math.floor(days/7),d=((days%7)+7)%7;
 $('wk').innerHTML=days<0?'–':'<b>'+w+'</b>';
 $('wkd').textContent=days<0?'':w+'+'+d+' tc';
 $('arc').setAttribute('stroke-dasharray',(2*Math.PI*52*Math.min(Math.max(days,0),280)/280).toFixed(1)+' 999');
 $('due').textContent=fmt(due,true);
 $('tri').textContent=w<14?'I':w<28?'II':'III';
 const left=diff(due,t);
 $('left').textContent=left>=0?left+' '+plural(left,'dzień','dni','dni'):'po terminie';
 fruit();
 // najbliższe
 const up=S.filter(i=>{const s=status(i);return s=='now'||s=='next'}).sort((x,y)=>x.b-y.b||x.a-y.a);
 const cu=Object.entries(st).filter(([k,v])=>k.startsWith('c-')&&v.date&&pd(v.date)>=t).sort((x,y)=>x[1].date.localeCompare(y[1].date)||(x[1].time||'').localeCompare(y[1].time||''));
 let n='';
 if(cu.length){const c=cu[0][1];n='<span class="sm">Najbliższa wizyta</span><b>'+esc(c.title)+'</b>'+fmt(pd(c.date),true)+(c.time?', '+esc(c.time):'')}
 if(up.length){const i=up[0],[s,e]=range(i);n+=(n?'<div style="height:10px"></div>':'')+'<span class="sm">'+(status(i)=='now'?'Czas na':'Następne w harmonogramie')+'</span><b>'+esc(i.t)+'</b>'+fmt(s)+' – '+fmt(e)}
 $('next').innerHTML=n||'Wszystko z harmonogramu jest zrobione.';
 // lista
 const items=S.slice().sort((x,y)=>x.a-y.a||x.b-y.b);
 const groups=[['I trymestr · do 13+6 tc',0,13],['II trymestr · 14–27+6 tc',14,27],['III trymestr · od 28 tc',28,99]];
 let h='';
 for(const[g,lo,hi]of groups){
  const rows=items.filter(i=>i.a>=lo&&i.a<=hi&&(filter=='all'||(filter=='done')==(status(i)=='done')));
  if(!rows.length)continue;
  h+='<h3 class="tri">'+g+'</h3>'+rows.map(row).join('');
 }
 $('list').innerHTML=h||'<p>Brak pozycji w tym widoku.</p>';
 // moje wizyty
 const all=Object.entries(st).filter(([k])=>k.startsWith('c-')).sort((x,y)=>(x[1].date||'').localeCompare(y[1].date||''));
 $('custom').innerHTML=all.length?all.map(([k,c])=>{const dd=c.date?pd(c.date):null,past=dd&&dd<t;return'<div class="cu" style="'+(past?'opacity:.55':'')+'"><div><b>'+esc(c.title)+'</b><small>'+(dd?fmt(dd,true):'')+(c.time?', '+esc(c.time):'')+(dd&&!past?' · za '+diff(dd,t)+' '+plural(diff(dd,t),'dzień','dni','dni'):'')+'</small>'+(c.note?'<small>'+esc(c.note)+'</small>':'')+'</div><button class="x" data-del="'+esc(k)+'" aria-label="Usuń">×</button></div>'}).join(''):'<p style="margin:0 0 4px;color:var(--mut);font-size:15px">Dodaj umówione terminy, a pokażą się na górze jako najbliższa wizyta.</p>';
}
function row(i){
 const s=status(i),[a,e]=range(i),x=st['s-'+i.id]||{};
 const lab={now:'<span class="st-now">teraz</span>',late:'<span class="st-late">termin minął</span>',next:'',done:x.date?'zrobione '+fmt(pd(x.date)):'zrobione'}[s];
 return'<div class="it '+s+'" data-id="'+i.id+'"><button class="chk" data-tog="'+i.id+'" aria-label="Oznacz jako zrobione" aria-pressed="'+(s=='done')+'">✓</button><div><div class="ttl">'+esc(i.t)+'</div><div class="meta"><span class="tag k-'+i.k+'">'+i.k+'</span><span>'+i.w+'</span><span>'+fmt(a)+' – '+fmt(e)+'</span>'+lab+'</div></div>'+
 '<details'+(s=='now'?' open':'')+'><summary>Szczegóły i notatki</summary><ul>'+i.d.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'+
 '<div class="row2"><label class="f">Data wykonania<input type="date" data-date="'+i.id+'" value="'+esc(x.date||'')+'"></label></div>'+
 '<label class="f">Wyniki, notatki<textarea data-note="'+i.id+'" placeholder="np. hemoglobina 12,4; wszystko w normie">'+esc(x.note||'')+'</textarea></label></details></div>';
}
function setItem(id,patch){const k='s-'+id;st[k]={...(st[k]||{}),...patch};save()}

// --- Zdarzenia ---
document.addEventListener('click',e=>{
 const tg=e.target.closest('[data-tog]');
 if(tg){const id=tg.dataset.tog,x=st['s-'+id]||{},done=!x.done;setItem(id,{done,date:done?(x.date||ymd(today())):x.date});render();return}
 const del=e.target.closest('[data-del]');
 if(del){if(!confirm('Usunąć tę wizytę?'))return;delete st[del.dataset.del];save();render();return}
 const f=e.target.closest('#filt button');
 if(f){filter=f.dataset.f;document.querySelectorAll('#filt button').forEach(b=>b.setAttribute('aria-pressed',b===f));render()}
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.dataset.date){setItem(t.dataset.date,{date:t.value,done:t.value?true:(st['s-'+t.dataset.date]||{}).done});render()}
 else if(t.dataset.note){setItem(t.dataset.note,{note:t.value})}
});
$('mode').onchange=()=>{$('dlab').textContent=$('mode').value=='lmp'?'Pierwszy dzień OM':'Termin porodu'};
$('setup').onsubmit=e=>{
 e.preventDefault();const v=$('dateIn').value;if(!v)return;
 const lmp=$('mode').value=='lmp'?v:ymd(add(pd(v),-280));
 prof={lmp};save();render();
};
$('editBtn').onclick=()=>{$('setup').classList.remove('hide');$('hero').classList.add('hide');$('cancelSetup').classList.remove('hide');$('mode').value='lmp';$('dateIn').value=prof.lmp;$('dlab').textContent='Pierwszy dzień OM'};
$('cancelSetup').onclick=render;
$('addForm').onsubmit=e=>{
 e.preventDefault();const k='c-'+Date.now();
 st[k]={title:$('cTitle').value.trim(),date:$('cDate').value,time:$('cTime').value,note:$('cNote').value.trim()};
 save();e.target.reset();render();
};
$('copyBtn').onclick=async()=>{
 const L=pd(prof.lmp),days=diff(today(),L);
 let s='Ciąża: '+Math.floor(days/7)+'+'+(days%7)+' tc, termin porodu '+fmt(add(L,280),true)+'\n\n';
 for(const i of S.slice().sort((x,y)=>x.a-y.a)){const[a,e]=range(i),x=st['s-'+i.id]||{};s+=(x.done?'[x] ':'[ ] ')+i.t+' ('+fmt(a)+' – '+fmt(e)+')'+(x.note?' — '+x.note:'')+'\n'}
 try{await navigator.clipboard.writeText(s);$('copyBtn').textContent='Skopiowano'}catch(e){$('copyBtn').textContent='Nie udało się skopiować'}
 setTimeout(()=>$('copyBtn').textContent='Kopiuj podsumowanie',2000);
};

// --- Kopia zapasowa ---
$('expBtn').onclick=async()=>{
 const name='moja-ciaza-kopia-'+ymd(today())+'.json';
 const blob=new Blob([JSON.stringify({app:'moja-ciaza',v:1,saved:new Date().toISOString(),prof,st},null,1)],{type:'application/json'});
 const file=new File([blob],name,{type:'application/json'});
 try{
  if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:name});return}
 }catch(e){if(e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
$('impBtn').onclick=()=>$('impFile').click();
$('impFile').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{
  const o=JSON.parse(await f.text());
  if(!o||typeof o.st!=='object'||!o.prof||!o.prof.lmp)throw new Error();
  if(!confirm('Wczytać kopię z pliku? Obecne dane na tym urządzeniu zostaną zastąpione.'))return;
  st=o.st;prof=o.prof;save();fw=null;render();alert('Kopia wczytana.');
 }catch(err){alert('To nie wygląda na plik kopii z tej aplikacji.')}
};

// --- Start ---
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)$('installBox').classList.add('hide');
load();render();
// Odśwież po północy / po powrocie do aplikacji, żeby tydzień się zgadzał
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!(document.activeElement&&document.activeElement.matches('textarea,input')))render()});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
}
