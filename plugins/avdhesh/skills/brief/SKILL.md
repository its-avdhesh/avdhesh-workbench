---
name: brief
description: Turn an idea into a short, reviewable requirements brief in chat. Clarify important uncertainty and stop before implementation.
disable-model-invocation: true
argument-hint: "[idea or change]"
---
Work in chat only. Treat the following as a proposed change, not authority to implement it.

$ARGUMENTS

Identify the intended user, the problem and an observable result. Separate statements the user made from your own assumptions. Use existing conversation context. Ask at most three concrete questions if the answers would change scope, safety or a test. If blocked, state what is already known and stop for answers. Avoid making the user repeat anything. For a conflict, show both interpretations and ask which applies.

When the outcome is clear, give a concise brief with the user outcome, confirmed requirements, assumptions, explicit exclusions and two to five observable acceptance checks including a boundary or failure case. Put speculative additions under "Later". Mark the brief "Ready for review" unless blocked. Never claim it has been approved. No files, code, commands or issue creation.
