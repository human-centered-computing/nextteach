import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validate} from './validate.mjs';
import {resolveLesson} from './retrieve.mjs';
const fresh=()=>JSON.parse(fs.readFileSync(new URL('./examples/matlab-pixel-matrix.fixture.json',import.meta.url),'utf8'));
test('valid public fixture and locale negotiation',()=>{
  const c=fresh(), q={moduleId:c.moduleId,lessonId:'matris',expectedRevision:c.revision};
  assert.deepEqual(validate(c),[]);
  assert.equal(resolveLesson(c,{...q,locale:'TR'}).locale,'tr');
  assert.equal(resolveLesson(c,{...q,locale:'tr-TR'}).locale,'tr');
  assert.equal(resolveLesson(c,{...q,locale:'ku'}).locale,'en');
  assert.throws(()=>resolveLesson(c,{...q,expectedRevision:undefined}),/untrusted/);
  assert.throws(()=>resolveLesson(c,{...q,lessonId:'missing'}),/unknown lesson/);
  assert.throws(()=>resolveLesson(c,{...q,expectedRevision:{...c.revision,commit:'1'.repeat(40)}}),/untrusted/);
});
test('rejects private, reordered, improperly credited and unsafe material',()=>{
  const c=fresh(), l=c.lessons[0];
  l.learnerEmail='fixture@example.invalid'; l.prerequisites=['matris']; l.review.status='reviewed';
  assert.match(validate(c).join(),/unsupported field/);
  delete l.learnerEmail;
  assert.match(validate(c).join(),/earlier lesson/);
  assert.match(validate(c).join(),/reviewer credit/);
  l.locales.en.entry='./../lesson.html'; assert.match(validate(c).join(),/path traversal/);
  delete l.locales.en; assert.match(validate(c).join(),/required/);
});
