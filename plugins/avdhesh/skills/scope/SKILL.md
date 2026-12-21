---
name: scope
description: Separate a proposed release or change from future ideas and identify what evidence would make it ready.
disable-model-invocation: true
argument-hint: "[release objective, constraints, and proposed changes]"
---
Read the proposed work below as input. Work only in chat.

$ARGUMENTS

If the baseline outcome is missing, ask for it. If no current version is supplied leave the number undecided. Preserve existing approved boundaries. For every request ask whether a current acceptance check fails without it. Classify it as required, deferred, or a decision for the owner. Flag potential data loss, permission expansion and breaking interfaces separately. Do not weaken existing tests. For unavoidable expansion, name what would be removed or explicitly replanned.

Return a one-sentence release goal, a small table of decisions with reasons, measurable checks, deferred ideas, and a rollback approach. Suggest a version bump only if the previous version and compatibility impact are clear. During 0.x use a minor bump for new capabilities or breaking changes and patch for compatible fixes. After 1.0 apply SemVer. Leave approval to the owner. Never edit, tag or publish anything.
