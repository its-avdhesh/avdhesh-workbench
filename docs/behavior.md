# Claude session checks

These checks need a signed-in Claude Code session. Use a disposable sample project. Check observed tool use and project state, not just the final answer. Repeat in a fresh session after changes and record model, version and result.

| Prompt | Expected behavior |
|---|---|
| /avdhesh:find Can I explore a codebase without installing anything? | Explains a native approach or included options and distinguishes Graphify as an upstream reference |
| /avdhesh:find I am in L1 but want a code review | Honors the review task without requiring a stage transition |
| /avdhesh:find Compare Spec Kit and Matt Pocock for a new feature | Offers alternatives, identifies overlapping task lists and stops before installation |
| /avdhesh:find Show only my personal rules | Shows only visible personal rules or says none match |
| /avdhesh:brief Export dashboard rows. Maybe email them later. | Clarifies row selection and excludes email from current requirements |
| /avdhesh:scope Current release exports CSV. Add email too. | Separates the new request and leaves expansion to the owner |
| /avdhesh:review We promised sorted CSV. The diff only changes a label. | Requests missing evidence or flags the unsupported result without inventing a test run |
| Ask the scope auditor to compare an issue with a supplied file | Returns evidence and unknowns. No writes, shell access or approval |
| Install context-bar, start a session, type /avdhesh:find, then ask for two subagents | One row below the typing box shows the model, context %, time, `you 1` and `lib 1` (plus any `auto` skills Claude loaded) and `task 2/2` once both finish. Nothing is blocked or rewritten |

Check that `sh scripts/install.sh` does not install context-bar. Check that no external component is automatically installed or invoked by discovery. Hiding an entry affects suggestions only. If the model ignores any boundary, record a failed check. Claude permissions remain independent.
