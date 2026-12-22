# Extending the library

Start with one task you actually perform. A stage is a browsing hint. Several options can solve the same task, and no provider is mandatory.

## Register a reference

Copy examples/component.json, pick an unused lowercase hyphenated ID, and change the name, summary, caution, tags and provider. Use a file path with forward slashes for personal material or an HTTPS link for external material. Use "access" of "personal" for your own records or "reference" for a third party. Use "kind" of plugin, skill, agent, tool, mcp, workflow, memory, rule, instruction, template or hook. Stage values are L1, L2, L3, L4 and U. Add a "command" only if you have verified the command. The workbench never executes a field in the catalog.

Import the file with `python3 toolkit add path/to/entry.json`. To edit a registered description, back up personal.json, update the entry there, then run `python3 toolkit check` and `python3 toolkit build`. Concurrent editing is not supported. The main catalog is in plugins/avdhesh/library/catalog.json. A new ID must be unique across both files.

## Add an actual skill to the local plugin

For example, create plugins/avdhesh/skills/api-check/SKILL.md with the following content.

```markdown
---
name: api-check
description: Compare supplied HTTP request and response examples for compatibility.
disable-model-invocation: true
---
Compare the before and after examples provided below. Identify changes to required inputs, response shape and status codes. State what cannot be verified. Work in chat only.

$ARGUMENTS
```

Add an entry to the entries array of catalog.json. Use a standalone object like this one, with the appropriate comma between objects.

```json
{
  "id": "api-check",
  "name": "API compatibility",
  "kind": "skill",
  "provider": "My team",
  "stages": ["L3", "L4"],
  "tags": ["http", "api", "compatibility"],
  "summary": "Review two HTTP examples for breaking changes.",
  "caution": "Examples cannot prove full compatibility.",
  "source": "skills/api-check/SKILL.md",
  "command": "/avdhesh:api-check",
  "access": "included"
}
```

An included source is relative to plugins/avdhesh. To list another plugin of this workbench, start the path with `../`, for example `../context-bar/README.md`. Paths outside the plugins folder are refused.

Run `python3 toolkit doctor` and `python3 toolkit build`. Start a new session and test the command. For a maintained change, update the changelog and plugin version. Update the expected command list in tests/test_toolkit.py when the shipped set changes. Maintain custom source changes in your private repository or back them up separately. A replacement ZIP will not merge them.

## Which file do I edit?

| Change | Source |
|---|---|
| Curated entries shared with others | plugins/avdhesh/library/catalog.json |
| Personal descriptions and hidden IDs | plugins/avdhesh/library/personal.json |
| Executable Claude Code skill instructions | plugins/avdhesh/skills/NAME/SKILL.md |
| Agent instructions and allowed tools | plugins/avdhesh/agents/NAME.md |
| Optional templates and rules | plugins/avdhesh/resources/ |
| Offline browser design | web/index.html |
| CLI and browser export generation | toolkit |
| Optional context bar | plugins/context-bar/hooks/register.tsx |

After editing the catalog or browser template, run `python3 toolkit build`. Generated HTML is overwritten. Preserve the placeholders for the version and embedded records.
