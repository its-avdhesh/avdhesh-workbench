# Avdhesh Claude Toolkit

**v0.1.0 · Local preview** · A personal library for choosing engineering capabilities.

Ask “What can I use to understand this unfamiliar repository?” or “Which of my tools can review a release without changing files?” Browse options, compare their limitations and choose independently. Start anywhere. No required sequence, automatic provider selection or external setup.

## Start in two minutes

Unzip the full folder. Open **Library.html** in a browser for offline search, optional stage and source filters, a saved shortlist, and a form for adding entries. No web server or account is needed for this view. If you cloned the source, run `python3 toolkit build` first.

To try the plugin once, run this from the extracted folder in a terminal with Claude Code on PATH and an authenticated session available.

```sh
claude --plugin-dir ./plugins/avdhesh
```

Inside Claude Code try one request.

```text
/avdhesh:find I need to review a change against the agreed release scope. What do I already have?
```

To use the plugin from another project without permanent setup, pass the **absolute** path to the extracted plugins/avdhesh folder to the same option from that project.

## Optional persistent installation

Keep this folder in a permanent location. Use the following on macOS or Linux with Python 3.9+ and Claude Code installed. No pip packages are needed for the library or installer. The installer uses the Claude Code CLI tested at 2.1.353.

```sh
sh scripts/install.sh
```

This validates the catalog and manifests, registers the local marketplace at **user scope**, and installs only the avdhesh plugin. That makes its skills and agent available across projects. The installer preserves an existing disabled state and refuses a different location under the same marketplace name. Start a fresh session afterwards. Use either the persistent installation or the one-session option.

## Choose a capability

| Entry point | What it does |
|---|---|
| `/avdhesh:find` | Compare relevant options from the library. Accepts a task, stage, type or provider |
| `/avdhesh:brief` | Turn an idea into a short requirements brief in chat |
| `/avdhesh:scope` | Separate required changes from optional ideas and reason about a release |
| `/avdhesh:review` | Review supplied evidence against agreed requirements |
| `avdhesh:scope-auditor` | Ask Claude to use this read-only agent for a second assessment |
| `plugins/avdhesh/resources/` | Optional release template, project instruction template, scope rule and small-change checklist |

The four skills are explicitly invoked. The agent has Read, Glob and Grep. The library search is instructed to recommend only. Skill instructions guide the model and do not enforce a security boundary. Set tool permissions in Claude Code itself. The avdhesh plugin activates no hooks or MCP servers.

**Included** means a local file ships with the plugin. **Upstream** means a reference to an independent project. **Personal** means a record you registered. These last two labels make no claim about installation. Matt Pocock Skills, Spec Kit, ECC, Graphify, Claude-Mem and the MCP projects are links to third parties. No third-party implementation is bundled or installed. Check their current documentation, compatibility, privacy and permissions before adoption.

## Optional context bar

`plugins/context-bar` is a separate plugin that draws one coloured row below the typing box: the model, how full the context window is, the time, skills in context (loaded automatically, typed by you, and how many are in this library), and subagent progress for the current task. It uses an observe-only hooks module, so it is never installed by `scripts/install.sh`. Try it for one session with `claude --plugin-dir ./plugins/context-bar`, or after running the installer keep it with `claude plugin install context-bar@avdhesh-toolkit --scope user`. See [its README](plugins/context-bar/README.md).

## Use the library offline

```sh
python3 toolkit find "scope creep"
python3 toolkit find "map dependencies" --limit 3
python3 toolkit list --stage L4 --access included
python3 toolkit list --kind mcp
python3 toolkit show graphify
python3 toolkit --help
```

The offline tools rank matching English keywords in names, identifiers, tags, providers and summaries. Use short keywords for best results. Claude Code can reason about a longer request using the same records. Their rankings may differ. An explicit filter narrows the current view only.

| Optional hint | Meaning |
|---|---|
| L1 | Product discovery |
| L2 | Project management |
| L3 | Software engineering |
| L4 | Quality and release |
| U | Useful across activities |

A component can appear under several hints. Any activity can use any component. Tags serve as navigation. The library never enforces process order.

## Add your own entries

1. Open Library.html and choose **Add entry**. Enter a skill, agent, plugin, rule, instruction, tool, MCP server, hook, template, memory option or workflow. Choose one or more hints. Download the JSON record.
2. In the extracted folder, run the import command the form displays. If your download went elsewhere, use that file's actual path.
3. Reopen the generated Library.html. Start a new Claude session for the latest catalog. The original standalone browser copy is a snapshot.
4. To register an actual custom Claude skill, see [Extending the library](docs/extending.md). Registering a record alone never activates its source.

Try a complete example with a bundled checklist.

```sh
python3 toolkit add examples/component.json
python3 toolkit find "API compatibility"
python3 toolkit hide my-api-review
python3 toolkit unhide my-api-review
python3 toolkit remove my-api-review
```

Hiding affects recommendations only. Removal unregisters a personal entry without deleting its source. No CLI command here uninstalls external tools. The search page stores stars in local browser storage when available.

## Privacy and maintenance

Personal entries and hidden IDs live in `plugins/avdhesh/library/personal.json`. The generated HTML contains all **visible** entries. Both files are ignored by Git by default. Keep backups and review exports before sharing. Claude can read catalog records into a model conversation when you use the find skill, including any hidden records in the source files. Never store secrets or private client information here. The offline page makes no network requests unless you open an external link.

Validate with `python3 toolkit check`, run the tests with `python3 -m unittest discover -s tests -v`, or run `python3 toolkit doctor` for Claude CLI and manifest checks. See [maintenance and recovery](docs/maintenance.md) and [behavior checks](docs/behavior.md).
