# Context bar

An optional, separate plugin. It draws one coloured row below the Claude Code typing box:

```
◆ Opus 5.5 kit✓ │ ctx ██░░░░░░░░░░ 18% │ 🕒 17:56 │ skills auto 2 · you 1 · lib 2 · total 3 │ task ▰▰▱ 2/3
```

| Part | Meaning |
|---|---|
| Model | The session's current model |
| kit | Next to the model: whether this session has the avdhesh plugin. Olive `kit✓` loaded, dim `kit–` not installed, amber `kit○` disabled, vermilion `kit✗` failed to load. Hidden when Claude Code does not report plugins |
| ctx | Context window used. Olive under 60%, amber to 84%, vermilion from 85% |
| Clock | Local time, refreshed every 15 seconds |
| skills auto | Skills Claude loaded by itself through its Skill tool, in the main conversation |
| skills you | Skills you typed as `/name` (any skill, not built-in commands like `/model`) |
| skills lib | How many of those loaded skills are entries in the workbench catalog or your `personal.json`, matched by id or command |
| skills total | auto + you |
| task | Subagents finished out of subagents started since your last typed prompt |

Counts are approximations. Skill counts are invocations since the last compaction, which resets them. Skills preloaded into a subagent are not counted. The library is read from `../avdhesh/library/` next to this plugin, so `lib` stays 0 when the plugin is used outside the workbench folder. Task progress counts subagents, not progress inside one. Colours are a warm crimson-and-cream set for dark terminals: cream for numbers, taupe for labels, brick red for the model, with olive, amber and vermilion kept for context fill, task state and the kit tag.

## Install

Installing the avdhesh plugin does not install this one. Choose one of these.

One session only, from the workbench folder:

```sh
claude --plugin-dir ./plugins/context-bar
```

Every session, after `sh scripts/install.sh` has registered the local marketplace:

```sh
claude plugin install context-bar@avdhesh-workbench --scope user
```

Start a new session afterwards. To stop it, run `claude plugin disable context-bar@avdhesh-workbench` or `claude plugin uninstall context-bar@avdhesh-workbench`.

## What it runs

A hooks module (`hooks/register.tsx`) that only observes events: prompts, skill prompts, Skill tool calls, subagent start and finish, compaction and context usage. It never blocks or rewrites anything, makes no network requests and writes no files. It reads only the workbench's `catalog.json` and `personal.json`. Requires a Claude Code version with mod support (tested with 2.1.353).

Check it with `claude plugin validate plugins/context-bar` and `claude plugin test plugins/context-bar`.
