import {openStore,encode,decode,states} from './data.mjs';
const $=id=>document.getElementById(id);
const head=['people','courses','backup'];
const now=()=>new Date().toISOString();
let db, profiles=[], selected='', panel='people', mode='simple', busy=false;
function message(text,error=false){const s=$('status');s.textContent=text;s.toggleAttribute('data-error',error);}
const pref={get(k){try{return localStorage.getItem('nextteach.ui.'+k);}catch{return null;}},set(k,v){try{localStorage.setItem('nextteach.ui.'+k,v);}catch{}}};
function element(tag,text){const e=document.createElement(tag);e.textContent=text;return e;}
function view(next=panel,detail=mode){
  if(head.includes(next))panel=next;
  mode=detail==='detail'?'detail':'simple';
  pref.set('view',mode);
  for(const k of head){$(k+'-panel').hidden=k!==panel;const b=document.querySelector('[data-panel="'+k+'"]');if(k===panel)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
  for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  for(const v of document.querySelectorAll('.detail'))v.hidden=mode!=='detail';
}
function updateButton(){
  $('export').disabled=!selected||busy;
  $('scope').disabled=!db||busy;
}
async function refresh(){
  profiles=(await db.all()).sort((a,b)=>a.name.localeCompare(b.name,'tr'));
  if(!profiles.some(p=>p.id===selected))selected=profiles[0]?.id||'';
  const select=$('person');select.replaceChildren(new Option('Kişi seç',''));
  for(const p of profiles)select.add(new Option(p.name,p.id));
  select.value=selected;pref.set('person',selected);renderCourses();updateButton();
}
function renderCourses(){
  const p=profiles.find(x=>x.id===selected), ul=$('course-list');ul.replaceChildren();
  $('course-form').hidden=!p;
  $('courses-empty').textContent=!p?'Önce bir kişi ekleyin.':p.courses.length?'':'Bu kişinin henüz eğitimi yok.';
  for(const c of p?.courses??[]){
    const li=element('li','');li.append(element('strong',c.title));
    const s=document.createElement('select');s.setAttribute('aria-label',c.title+' ilerleme durumu');
    for(const state of states)s.add(new Option(state,state));
    s.value=c.state;s.disabled=busy;
    s.onchange=()=>act(async()=>{const id=p.id,state=s.value;await db.update(id,p=>({...p,updatedAt:now(),courses:p.courses.map(x=>x.id===c.id?{...x,state,updatedAt:now()}:x)}));await refresh();message('İlerleme kaydedildi.');});
    li.append(s);
    if(c.note){const note=element('p',c.note);note.className='detail';note.hidden=mode!=='detail';li.append(note);}
    ul.append(li);
  }
}
async function act(fn){
  if(!db||busy)return;
  busy=true;updateButton();
  try{await fn();}catch(e){message(e.name==='ConstraintError'?'Bu kişi zaten kayıtlı. Yedek mevcut kaydın üzerine yazılmadı.':e.message||'İşlem tamamlanamadı.',true);}
  finally{busy=false;updateButton();renderCourses();}
}
for(const b of document.querySelectorAll('[data-panel]'))b.addEventListener('click',()=>view(b.dataset.panel));
for(const b of document.querySelectorAll('[data-mode]'))b.addEventListener('click',()=>view(panel,b.dataset.mode));
$('person').addEventListener('change',()=>{selected=$('person').value;pref.set('person',selected);$('course-form').reset();renderCourses();updateButton();message('');});
$('people-form').addEventListener('submit',e=>{e.preventDefault();act(async()=>{
  const p={id:crypto.randomUUID(),name:$('name').value,courses:[],updatedAt:now()};await db.add(p);selected=p.id;$('people-form').reset();await refresh();message('Kişi bu tarayıcıya kaydedildi.');
});});
$('course-form').addEventListener('submit',e=>{e.preventDefault();act(async()=>{
  const id=selected;if(!id)return;
  const course={id:crypto.randomUUID(),title:$('course-title').value,state:states[0],note:$('course-note').value,updatedAt:now()};
  await db.update(id,p=>({...p,updatedAt:now(),courses:[...p.courses,course]}));$('course-form').reset();await refresh();message('Eğitim yerel kayda eklendi.');
});});
$('export').addEventListener('click',()=>act(async()=>{
  const p=(await db.all()).find(x=>x.id===selected);if(!p)throw new Error('Kişi bulunamadı.');
  const url=URL.createObjectURL(new Blob([encode(p)],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='nextteach-'+new Date().toISOString().slice(0,10)+'.json';
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);message('JSON yedeği hazırlandı.');
}));
$('import-form').addEventListener('submit',e=>{e.preventDefault();act(async()=>{
  const f=$('backup-file').files[0];if(!f)return;
  if(f.size>5_000_000)throw new Error('Yedek dosyası 5 MB sınırını aşıyor.');
  const p=decode(await f.text());await db.add(p);selected=p.id;$('import-form').reset();await refresh();message('Yedek yeni kişi olarak içe aktarıldı.');
});});
view('people',pref.get('view'));
try{db=await openStore();selected=pref.get('person')||'';await refresh();}catch(e){message('Yerel kayıt açılamadı. Sayfayı aynı tarayıcıda localhost üzerinden açmayı deneyin.',true);for(const b of document.querySelectorAll('form button'))b.disabled=true;}
