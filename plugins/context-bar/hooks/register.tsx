import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Bar } from '../types'

const EMPTY: Bar = {
  percent: null,
  userSkills: 0,
  modelSkills: 0,
  libSkills: 0,
  agentsStarted: 0,
  agentsDone: 0,
}

const bar = atom({ plugin: 'context-bar', key: 'bar' } as const, EMPTY)
const now = atom({ plugin: 'context-bar', key: 'now' } as const, 0)

const CELLS = 12

/** The toolkit library, beside this plugin: plugins/avdhesh/library/. */
const LIBRARY = ['catalog.json', 'personal.json']

/** `avdhesh:find` -> `find`; a bare name is its own short name. */
function short(name: string): string {
  return name.replace(/^\//, '').split(':').pop() ?? name
}

/** Two skill names are the same skill, allowing one side to omit the plugin prefix. */
export function sameSkill(a: string, b: string): boolean {
  const x = a.replace(/^\//, '')
  const y = b.replace(/^\//, '')
  if (x === y) return true
  return (!x.includes(':') || !y.includes(':')) && short(x) === short(y)
}

type Entry = { id?: unknown; command?: unknown }

/** Names the library knows: each entry's id and its command without the slash. */
export function libraryNames(entries: readonly Entry[]): string[] {
  const names: string[] = []
  for (const d of entries) {
    if (typeof d.id === 'string') names.push(d.id)
    if (typeof d.command === 'string') names.push(d.command.replace(/^\//, ''))
  }
  return names
}

export function inLibrary(name: string, names: readonly string[]): boolean {
  return names.some(n => sameSkill(name, n))
}

/** Catppuccin Mocha: one soft pastel per part of the bar, on a dark terminal. */
export const C = {
  mauve: '#cba6f7', // model
  blue: '#89b4fa', // ctx label, lib skills
  sky: '#89dceb', // clock
  peach: '#fab387', // skills label, task running
  yellow: '#f9e2af', // you; ctx 60-84%
  teal: '#94e2d5', // auto skills
  pink: '#f5c2e7', // total
  lavender: '#b4befe', // task label
  green: '#a6e3a1', // ctx under 60%; task done
  red: '#f38ba8', // ctx 85%+
  surface: '#45475a', // empty bar cells
  overlay: '#6c7086', // separators, idle
} as const

/** The toolkit plugin this bar reports on, as the engine names it. */
export const TOOLKIT = 'avdhesh'

type LoadedPlugin = { name: string; scope: string; state: 'enabled' | 'disabled' | 'failed' }

/**
 * Whether this session has the avdhesh toolkit plugin, from the engine's list of
 * loaded plugins. `undefined` means the host does not say.
 */
export function toolkitStatus(
  plugins: readonly LoadedPlugin[] | undefined,
): { text: string; color: string } | null {
  if (plugins === undefined) return null
  const mine = plugins.filter(p => p.name === TOOLKIT || p.name.startsWith(`${TOOLKIT}@`))
  if (mine.some(p => p.state === 'enabled')) return { text: 'kit✓', color: C.green }
  if (mine.some(p => p.state === 'failed')) return { text: 'kit✗', color: C.red }
  if (mine.some(p => p.state === 'disabled')) return { text: 'kit○', color: C.yellow }
  return { text: 'kit–', color: C.overlay }
}

/** claude-opus-5-5[1m] -> Opus 5.5 */
export function prettyModel(id: string): string {
  const m = /claude-([a-z]+)-(\d+)(?:-(\d{1,2}))?(?!\d)/i.exec(id)
  const [, name = '', major = '', minor] = m ?? []
  if (!name) return id
  const family = name.charAt(0).toUpperCase() + name.slice(1)
  return `${family} ${major}${minor ? `.${minor}` : ''}`
}

export function contextColor(percent: number): string {
  if (percent >= 85) return C.red
  if (percent >= 60) return C.yellow
  return C.green
}

export function clockText(ms: number): string {
  const d = new Date(ms)
  const two = (n: number) => String(n).padStart(2, '0')
  return `${two(d.getHours())}:${two(d.getMinutes())}`
}

/** Reads catalog.json and personal.json fresh, so new personal entries count. */
async function readLibrary($: EngineInterface): Promise<string[]> {
  const names: string[] = []
  for (const file of LIBRARY) {
    try {
      const text = await $.fs.read(`${$.plugin.root}/../avdhesh/library/${file}`)
      const data: unknown = JSON.parse(typeof text === 'string' ? text : '{}')
      const entries = (data as { entries?: unknown })?.entries
      names.push(...libraryNames(Array.isArray(entries) ? (entries as Entry[]) : []))
    } catch {
      // Missing (plugin used outside the toolkit) or unreadable: counts as empty.
    }
  }
  return names
}

export const register: Register = on => {
  let stopTick: (() => void) | undefined
  /** The slash command the person last typed, until a skill.prompt claims it. */
  let typed: string | undefined
  /** The skill a main-conversation Skill tool call is loading right now. */
  let viaTool: string | undefined


  on('session.start', async ($, e, next) => {
    await update($, now, () => 0)
    stopTick?.()
    const tick = async () => {
      const ms = await $.clock.now()
      await update($, now, () => ms)
    }
    await tick()
    const timer = $.clock.every(15_000, () => void tick())
    stopTick = () => timer.cancel()
    try {
      const usage = await $.session.usage()
      await update($, bar, b => ({ ...b, percent: usage.context.percent ?? b.percent }))
    } catch {
      // No reading yet: the bar stays empty until the first response.
    }
    return next(e)
  }).catch(($, e, next) => next(e)) // observer: fail open

  // Context fill, pushed by the engine after each response.
  on('session.measure', async ($, e, next) => {
    const percent = e.context.percent
    if (percent !== undefined) {
      await update($, bar, b => (b.percent === percent ? b : { ...b, percent }))
    }
    return next(e)
  }).catch(($, e, next) => next(e)) // observer: fail open

  // A user prompt from idle starts a new task. A typed /name is remembered so the
  // skill.prompt it expands to counts as the person's.
  on('prompt.submit', async ($, e, next) => {
    if (e.origin.kind === 'composer') typed = e.command?.name
    // Only a prompt the person typed starts a task: a background subagent's
    // completion notice also arrives as a prompt, and must not reset the count.
    const isNewTask =
      e.origin.kind === 'composer' && e.turnId === undefined && e.isMeta !== true
    if (isNewTask) {
      await update($, bar, b => ({ ...b, agentsStarted: 0, agentsDone: 0 }))
    }
    return next(e)
  }).catch(($, e, next) => next(e)) // observer: fail open

  // A skill the person typed: claim the remembered /name. Skill tool loads are
  // counted at tool.call, and a skill preloaded into a subagent is not counted.
  on('skill.prompt', async ($, e, next) => {
    const full = e.pluginName ? `${e.pluginName}:${e.skill}` : e.skill
    const isTool = viaTool !== undefined && sameSkill(viaTool, full)
    if (!isTool && typed !== undefined && sameSkill(typed, full)) {
      typed = undefined
      const isLib = inLibrary(full, await readLibrary($))
      await update($, bar, b => ({
        ...b,
        userSkills: b.userSkills + 1,
        libSkills: (b.libSkills ?? 0) + (isLib ? 1 : 0),
      }))
    }
    return next(e)
  }).catch(($, e, next) => next(e)) // observer: fail open

  // Skills Claude loads into the main conversation (not a subagent's own context).
  on('tool.call', { tool: 'Skill' }, async ($, e, next) => {
    const isMain = e.agentId === undefined
    if (isMain) viaTool = e.skill
    let result
    try {
      result = await next(e)
    } finally {
      if (isMain) viaTool = undefined
    }
    if (isMain && result.deny === undefined && result.isError !== true) {
      const isLib = inLibrary(e.skill, await readLibrary($))
      await update($, bar, b => ({
        ...b,
        modelSkills: b.modelSkills + 1,
        libSkills: (b.libSkills ?? 0) + (isLib ? 1 : 0),
      }))
    }
    return result
  }).catch(($, e, next) => next(e)) // observer: fail open

  on('agent.spawn', async ($, e, next) => {
    await update($, bar, b => ({ ...b, agentsStarted: b.agentsStarted + 1 }))
    return next(e)
  }).catch(($, e, next) => next(e)) // observer: fail open

  on('agent.report', async ($, e, next) => {
    await update($, bar, b => ({
      ...b,
      // A report from a subagent started before this task began is ignored by the cap.
      agentsDone: Math.min(b.agentsDone + 1, b.agentsStarted),
    }))
    return next(e)
  }).catch(($, e, next) => next(e)) // observer: fail open

  // Compaction summarizes away loaded skill bodies, so the counts start over.
  on('session.compact', async ($, e, next) => {
    const result = await next(e)
    if (e.agentId === undefined && e.trigger !== 'precompute') {
      await update($, bar, b => ({ ...b, userSkills: 0, modelSkills: 0, libSkills: 0 }))
    }
    return result
  }).catch(($, e, next) => next(e)) // observer: fail open

  // The status line under the typing box, above the hint line (terminal only).
  on('ui.render', { component: 'StatusLine' }, async ($, e, next) => {
    const { Box, Text } = $.ui.resolve(e)
    // Spread over EMPTY so a value stored by an older version gains new fields.
    const b = { ...EMPTY, ...(await read($, bar)) }
    const ms = await read($, now)
    let model = ''
    try {
      model = prettyModel(await $.session.model())
    } catch {
      model = '?'
    }

    let plugins: readonly LoadedPlugin[] | undefined
    try {
      // Reading it while drawing redraws the bar when the loaded plugins change.
      plugins = await read($, { plugin: 'engine', key: 'plugins' })
    } catch {
      plugins = undefined
    }
    const kit = toolkitStatus(plugins)

    const pct = b.percent
    const filled = pct === null ? 0 : Math.round((pct / 100) * CELLS)
    const ctxColor = pct === null ? C.overlay : contextColor(pct)
    const total = b.userSkills + b.modelSkills
    const isTaskOn = b.agentsStarted > 0
    const isTaskDone = isTaskOn && b.agentsDone >= b.agentsStarted
    const pips = Math.min(b.agentsStarted, 10)
    const donePips = b.agentsStarted === 0 ? 0 : Math.round((b.agentsDone / b.agentsStarted) * pips)
    const sep = <Text color={C.overlay}> │ </Text>
    // Keep a statusLine command's output (if the person has one) on the row under ours.
    const beneath = e.props.text ? await next(e) : null

    return (
      // Directly under the typing box, with one empty line before the hint line.
      <Box flexDirection="column" marginBottom={1}>
      <Box>
        <Text color={C.mauve} bold>◆ {model}</Text>
        {kit && <Text color={kit.color}> {kit.text}</Text>}
        {sep}
        <Text color={C.blue}>ctx </Text>
        <Text color={ctxColor}>{'█'.repeat(filled)}</Text>
        <Text color={C.surface}>{'░'.repeat(CELLS - filled)}</Text>
        <Text color={ctxColor} bold> {pct === null ? '--' : `${pct}%`}</Text>
        {sep}
        <Text color={C.sky}>🕒 {ms ? clockText(ms) : '--:--'}</Text>
        {sep}
        <Text color={C.peach}>skills </Text>
        <Text color={C.teal}>auto {b.modelSkills}</Text>
        <Text color={C.overlay}> · </Text>
        <Text color={C.yellow}>you {b.userSkills}</Text>
        <Text color={C.overlay}> · </Text>
        <Text color={C.blue}>lib {b.libSkills}</Text>
        <Text color={C.overlay}> · </Text>
        <Text color={C.pink} bold>total {total}</Text>
        {sep}
        <Text color={C.lavender}>task </Text>
        {isTaskOn ? (
          <Text>
            <Text color={isTaskDone ? C.green : C.peach}>{'▰'.repeat(donePips)}</Text>
            <Text color={C.surface}>{'▱'.repeat(pips - donePips)}</Text>
            <Text color={isTaskDone ? C.green : C.peach} bold>
              {` ${b.agentsDone}/${b.agentsStarted}${isTaskDone ? ' ✓' : ''}`}
            </Text>
          </Text>
        ) : (
          <Text color={C.overlay}>idle</Text>
        )}
      </Box>
      {beneath}
      </Box>
    )
  }).catch(($, e, next) => next(e)) // observer: fail open
}
