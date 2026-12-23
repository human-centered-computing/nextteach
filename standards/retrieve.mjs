import {validate} from './validate.mjs';

/** No network, execution, profile access or learner telemetry. */
export function resolveLesson(catalog, {moduleId, lessonId, locale='en', expectedRevision}) {
  const errors=validate(catalog);
  if (errors.length) throw new TypeError(errors.join('; '));
  if (!expectedRevision || catalog.revision.repository !== expectedRevision.repository ||
    catalog.revision.commit !== expectedRevision.commit) throw new Error('untrusted catalog revision');
  if (catalog.moduleId !== moduleId) throw new Error('unknown module');
  const lesson=catalog.lessons.find(x=>x.id===lessonId);
  if (!lesson) throw new Error('unknown lesson');
  const normalized=typeof locale==='string' ? locale.trim().toLowerCase() : '';
  const keys=Object.keys(lesson.locales);
  const selected=keys.find(x=>x.toLowerCase()===normalized) ??
    keys.find(x=>x.toLowerCase()===normalized.split('-')[0]) ?? catalog.defaultLocale;
  return {moduleId, lessonId, locale:selected, fallback:selected.toLowerCase()!==normalized,
    version:catalog.version, revision:{...catalog.revision}, ...structuredClone(lesson.locales[selected])};
}
