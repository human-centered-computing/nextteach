import test from 'node:test';import assert from 'node:assert/strict';import {encode,decode,openStore} from '../workspace/data.mjs';
const stamp='2026-12-19T08:00:00.000Z';
const c={id:'11111111-1111-4111-8111-111111111111',title:'Örnek ders',note:'Not',state:'Sürüyor',updatedAt:stamp};
const p={id:'22222222-2222-4222-8222-222222222222',name:'Deneme',courses:[c],updatedAt:stamp};
test('JSON round-trip preserves the person and education record',()=>assert.deepEqual(decode(encode(p,stamp)),p));
test('malformed, oversized and unrelated files are rejected',()=>{for(const s of ['not json','{"version":2}','x'.repeat(5000001)])assert.throws(()=>decode(s));});
test('invalid fields and duplicate course ids are rejected',()=>{for(const v of [{...p,name:''},{...p,courses:[c,c]},{...p,courses:[{...c,state:'Unsupported'}]},{...p,id:'bad'}])assert.throws(()=>encode(v,stamp));});
test('unknown incoming properties are not persisted',()=>{const j=JSON.parse(encode(p,stamp));j.person.unexpected='extra';j.person.courses[0].unexpected='extra';assert.deepEqual(decode(JSON.stringify(j)),p);});
test('without database support, startup fails honestly',async()=>assert.rejects(openStore(null),/yerel veritabanı/));
