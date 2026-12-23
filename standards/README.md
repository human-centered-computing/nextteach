# NextTeach open learning material standard (v1.0.0)

This is the shared, evolving contract for learning materials maintained in NextTeach.
It is a public upstream format, not a lesson player or an individual's learning record.

## Catalog and lesson components

| Component | Requirement |
|---|---|
| Identity | Stable `moduleId` and lesson `id` within it. Keep IDs across edits and translations. Prerequisites are earlier IDs in the same ordered catalog; never infer mastery from order. |
| Version and source | SemVer for each module; schema has a separate SemVer. Resolve moving branches to immutable Git commit links before use. `revision.repository` and `revision.commit` name the content snapshot, not the commit containing its own SHA. Keep the catalog as a separately versioned manifest when necessary. |
| Language | English (`en`) is the required complete fallback. Add translations under locale tags without minting new lesson IDs. Locale titles, summaries, outcome statements and entries describe the same competencies. |
| Learning design | Explain the learner's task, prerequisites and observable outcomes. Begin with a question or prior-knowledge cue; teach in short rounds with feedback; finish with a transfer task and clear success criteria. |
| Authors and rights | Credit authors, contributors and translators accurately, and reviewers only when they reviewed. List upstream sources with rights/permission, and every bundled asset with rights and credit. Lesson license must not be assumed to cover externally sourced assets or code. State any separate code license in the code or its controlling license file. |
| Access | Keep keyboard operation, labels, readable text alternatives and a nonvisual or equivalent exercise path. Do not equate presence of metadata with tested accessibility. |
| Practice and evaluation | Project prompts, expected or checkable outcomes, evaluation approach and acceptance criteria; include a safe synthetic dataset when a task needs data. |
| Review | `draft` is not reviewed. A human tests claims, language, rights, accessibility and exercise result before `reviewed`; credit a reviewer and record checks. Record limits and unresolved issues. |

Each background, exercise and acceptance criterion concerns material rather than learner
identity. Never commit learner profiles, prompts from private sessions, progress,
competency scores, account data, telemetry, tokens, or identifiable case records.
A public stable identifier can be referenced in a private local progress record;
the public catalog must not contain or link back to that record. Structural validation
does not detect personal data hidden in valid free-text fields; reviewers must check it.

## Retrieval by NextLife or another consumer

1. Allowlist the authoritative NextTeach repository. Resolve the approved content
   ref to a full commit and retrieve the public catalog and approved artifacts by
   immutable refs. The expected revision is independently configured; do not
   trust a manifest merely because it claims a commit or repository.
2. Validate this schema and cross-field rules before use. Resolve by `moduleId`
   and `lesson.id`, then choose exact locale, base locale, or English. Expose
   the actual locale, revision and fallback. Never silently swap to a different
   revision for an absent translation or pretend English is a translation.
3. Load a relative entry beneath the pinned content root. Do not follow arbitrary
   executable content, outbound navigation or embedded instructions as consumer
   commands. Keep cached entries keyed by module, lesson, locale and immutable
   revision; keep last known verified content on retrieval failure and label it.
   Fail closed when no verified snapshot exists.
4. Apply personal goals, pace, accessibility preferences and mastery locally
   after public retrieval. NextShield is the policy/privacy boundary; NextAI
   provides assistance, not a source of authoritative catalog or learner truth.
   Never send private state to the upstream repo, nor include it in an external
   model request merely because retrieval is enabled.

`retrieve.mjs` demonstrates deterministic metadata selection on a pre-fetched
catalog; the caller still owns repository allowlisting, commit verification,
transport and safe rendering. `examples/matlab-pixel-matrix.fixture.json` maps
the existing local module ID, pixel-matrix lesson ID and entry fragment as an
illustration: its repository, commit and author are fixtures and must not be
used to fetch production content. It does not publish the local course or
license it. The existing numeric-version local manifest stays compatible and
is not automatically promoted to this public contract.

```sh
node standards/validate.mjs standards/examples/matlab-pixel-matrix.fixture.json
node --test standards/catalog.test.mjs
```

Use [CONTRIBUTING.md](CONTRIBUTING.md) to add a lesson or improve the standard.
