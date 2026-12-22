export const format = 'nextteach-person', version = 1;
export const states = ['Başlanmadı', 'Sürüyor', 'Tamamlandı'];
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function str(v,max,optional=false) {
  if(typeof v!=='string'||v.trim().length>(max)||(!optional&&!v.trim())) throw new Error('Geçersiz veya çok uzun metin.');
  return v.trim();
}
function time(v) {if(typeof v!=='string'||v.length>32||!Number.isFinite(Date.parse(v)))throw new Error('Geçersiz kayıt tarihi.');return v;}
export function person(p) {
  if(!p||typeof p.id!=='string'||!uuid.test(p.id)||!Array.isArray(p.courses)||p.courses.length>1000)throw new Error('Geçersiz kişi kaydı.');
  const ids=new Set();
  const courses=p.courses.map(c=>{
    if(!c||typeof c.id!=='string'||!uuid.test(c.id)||ids.has(c.id)||!states.includes(c.state))throw new Error('Geçersiz veya yinelenen eğitim kaydı.');
    ids.add(c.id);
    return {id:c.id,title:str(c.title,140),state:c.state,note:str(c.note,4000,true),updatedAt:time(c.updatedAt)};
  });
  return {id:p.id,name:str(p.name,100),courses,updatedAt:time(p.updatedAt)};
}
export function encode(p, exportedAt=new Date().toISOString()) {
  return JSON.stringify({format,version,exportedAt:time(exportedAt),person:person(p)},null,2);
}
export function decode(text) {
  if(typeof text!=='string'||text.length>5_000_000)throw new Error('Yedek dosyası çok büyük.');
  let data;try{data=JSON.parse(text);}catch{throw new Error('Dosya geçerli bir JSON değil.');}
  if(data?.format!==format||data?.version!==version)throw new Error('Desteklenmeyen NextTeach yedek biçimi.');
  time(data.exportedAt);return person(data.person);
}
export function openStore(impl=globalThis.indexedDB){
  if(!impl)return Promise.reject(new Error('Bu tarayıcı yerel veritabanını açamıyor.'));
  return new Promise((resolve,reject)=>{
    const r=impl.open('nextteach-local',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('persons',{keyPath:'id'});
    r.onerror=()=>reject(r.error);
    r.onblocked=()=>reject(new Error('Yerel veritabanı başka bir sekme tarafından açık tutuluyor.'));
    r.onsuccess=()=>{
      const db=r.result;db.onversionchange=()=>db.close();
      const tx=(mode,op)=>new Promise((ok,fail)=>{
        const t=db.transaction('persons',mode);
        let request, err;
        try{request=op(t.objectStore('persons'));}catch(e){t.abort();fail(e);return;}
        request.onerror=()=>{err=request.error;};
        t.oncomplete=()=>ok(request.result);
        t.onabort=()=>fail(err||t.error||new Error('Kayıt tamamlanamadı.'));
      });
      return resolve({
        all:()=>tx('readonly',s=>s.getAll()),
        add:p=>tx('readwrite',s=>s.add(person(p))),
        update(id,change){ return new Promise((ok,fail)=>{
          const t=db.transaction('persons','readwrite'),s=t.objectStore('persons');let err;
          const r=s.get(id);r.onsuccess=()=>{try{
            if(!r.result)throw new Error('Kişi bulunamadı.');const p=person(change(r.result));
            if(p.id!==id)throw new Error('Kişi kimliği değiştirilemez.');s.put(p);
          } catch(e){err=e;t.abort();}};
          t.oncomplete=()=>ok();t.onabort=()=>fail(err||t.error||new Error('Kayıt tamamlanamadı.'));
        });},
        close:()=>db.close()
      });
    };
  });
}
