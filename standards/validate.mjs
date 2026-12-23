import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const schema = JSON.parse(fs.readFileSync(new URL('./catalog.v1.schema.json', import.meta.url), 'utf8'));

function structural(rule, val, at, errors) {
  if (rule.const !== undefined && val !== rule.const) errors.push(at + ': unexpected constant');
  if (rule.enum && !rule.enum.includes(val)) errors.push(at + ': invalid value');
  const type = Array.isArray(val) ? 'array' : val === null ? 'null' : typeof val;
  if (rule.type && type !== rule.type) return void errors.push(at + ': expected ' + rule.type);
  if (type === 'string') {
    if (rule.minLength && val.trim().length < rule.minLength) errors.push(at + ': text must not be blank');
    if (rule.pattern && !new RegExp(rule.pattern, 'u').test(val)) errors.push(at + ': invalid format');
  }
  if (type === 'array') {
    if (val.length < (rule.minItems ?? 0)) errors.push(at + ': not enough items');
    if (rule.items) val.forEach((entry, i) => structural(rule.items, entry, `${at}[${i}]`, errors));
  }
  if (type === 'object') {
    for (const key of rule.required ?? []) {
      if (!Object.hasOwn(val, key)) errors.push(at + '.' + key + ': required');
    }
    for (const [key, item] of Object.entries(val)) {
      const loc = at + '.' + key;
      if (rule.propertyNames) structural({type:'string', ...rule.propertyNames}, key, loc, errors);
      const itemRule = Object.hasOwn(rule.properties ?? {}, key) ? rule.properties[key] : rule.additionalProperties;
      if (itemRule === false) errors.push(loc + ': unsupported field');
      else if (typeof itemRule === 'object') structural(itemRule, item, loc, errors);
    }
  }
}

export function validate(catalog) {
  const errors=[];
  structural(schema, catalog, '$', errors);
  if (errors.length) return errors;
  const seen=new Set();
  for (const lesson of catalog.lessons) {
    if (seen.has(lesson.id)) errors.push('duplicate lesson: ' + lesson.id);
    if (!lesson.credits.some(c => c.role === 'author')) errors.push(lesson.id + ': author required');
    if (lesson.review.status === 'reviewed' && !lesson.credits.some(c => c.role === 'reviewer')) {
      errors.push(lesson.id + ': reviewed status needs reviewer credit');
    }
    for (const prerequisite of lesson.prerequisites) {
      if (!seen.has(prerequisite)) errors.push(lesson.id + ': prerequisite must be an earlier lesson: ' + prerequisite);
    }
    if (new Set(lesson.prerequisites).size !== lesson.prerequisites.length) errors.push(lesson.id + ': duplicate prerequisite');
    for (const p of [...Object.values(lesson.locales).map(x => x.entry), ...lesson.assets.map(x => x.path)]) {
      if (p.slice(2).split('#')[0].split('/').some(seg => seg === '.' || seg === '..')) errors.push(lesson.id + ': path traversal');
    }
    seen.add(lesson.id);
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = process.argv.slice(2);
  if (!files.length) {
    console.error('Usage: node standards/validate.mjs CATALOG.json [...]');
    process.exitCode = 2;
  }
  for (const file of files) {
    try {
      const errors = validate(JSON.parse(fs.readFileSync(file, 'utf8')));
      if (errors.length) {
        console.error(file + ':\n' + errors.join('\n'));
        process.exitCode = 1;
      } else console.log(file + ': valid');
    } catch (error) {
      console.error(file + ': ' + error.message);
      process.exitCode = 1;
    }
  }
}
