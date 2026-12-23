# Contributing open materials to NextTeach

Anyone can propose a new lesson or improve one. Search open changes first.
For an improvement such as the MATLAB pixel matrix, keep the existing IDs,
explain the learning problem, and include the small change and the outcome to test.

1. Begin an isolated branch. Change only relevant files; document the earlier
   and proposed outcome if the lesson's teaching intent changes.
2. Write original text/code or verify source rights. Credit people for their
   actual contributions. Use synthetic artifacts by default. Do not commit
   private learner records or raw participant data.
3. Provide English and any checked translations, plus equivalent access and
   a runnable or checkable exercise. Only include translations actually made.
4. Validate the catalog and run the example tests. Open every localized entry
   and try keyboard-only flow, the alternate exercise path and at least one
   failing and one passing answer. Check source links/rights and retain a concise
   test report in the PR.
5. Ask for a human content review. Include version impact, evidence and open
   issues. Keep work draft until its safeguards and checks are satisfied. Do not
   merge solely because a schema passes.

Compatible corrections can use a patch version; added lessons/material features
use a minor version; changes breaking interpretation of identities, outcomes
or the existing consumer contract require a major version and migration.
To improve this standard, propose the rule, rationale, compatibility impact,
and a positive and negative test in a separate PR. GitHub enforcement is a
separate decision; this document alone does not enable branch protection.
