import { expect, test } from 'claude-code/testing'

import { clockText, contextColor, inLibrary, libraryNames, prettyModel, sameSkill, toolkitStatus } from './register'

const CORE = { plugin: 'core', tier: 'core' } as const

const BAND = {
  plugin: 'context-bar',
  component: 'StatusLine',
  props: {
    text: null,
    isManaged: false,
    isWorking: false,
    maxRows: 5,
    columns: 140,
  },
} as const

test('model ids read as names', () => {
  expect(prettyModel('claude-opus-5-5')).toBe('Opus 5.5')
  expect(prettyModel('claude-sonnet-5-5[1m]')).toBe('Sonnet 5.5')
  expect(prettyModel('claude-haiku-5-5-20260101')).toBe('Haiku 5.5')
  expect(prettyModel('gpt-x')).toBe('gpt-x')
  expect(contextColor(10)).toBe('#9fb08a')
  expect(contextColor(70)).toBe('#d8a657')
  expect(contextColor(90)).toBe('#e06c5a')
  expect(clockText(new Date(2026, 0, 1, 9, 5).getTime())).toBe('09:05')
})

test('skill names match with or without a plugin prefix', () => {
  expect(sameSkill('avdhesh:find', 'find')).toBe(true)
  expect(sameSkill('/avdhesh:find', 'avdhesh:find')).toBe(true)
  expect(sameSkill('avdhesh:find', 'other:find')).toBe(false)
  expect(sameSkill('find', 'review')).toBe(false)
  const names = libraryNames([{ id: 'find', command: '/avdhesh:find' }, { id: 'graphify' }, { id: 7 }])
  expect(names).toEqual(['find', 'avdhesh:find', 'graphify'])
  expect(inLibrary('graphify', names)).toBe(true)
  expect(inLibrary('dataviz', names)).toBe(false)
})

test('the workbench hint says whether the avdhesh plugin is in this session', () => {
  const other = { name: 'context-bar', scope: 'session', state: 'enabled' } as const
  expect(toolkitStatus(undefined)).toBe(null)
  expect(toolkitStatus([])?.text).toBe('kit–')
  expect(toolkitStatus([other])?.text).toBe('kit–')
  expect(toolkitStatus([other, { name: 'avdhesh', scope: 'user', state: 'enabled' }])?.text).toBe('kit✓')
  expect(toolkitStatus([{ name: 'avdhesh@avdhesh-workbench', scope: 'project', state: 'enabled' }])?.text).toBe('kit✓')
  expect(toolkitStatus([{ name: 'avdhesh', scope: 'user', state: 'disabled' }])?.text).toBe('kit○')
  expect(toolkitStatus([{ name: 'avdhesh', scope: 'user', state: 'failed' }])?.text).toBe('kit✗')
  expect(toolkitStatus([{ name: 'avdhesh-extra', scope: 'user', state: 'enabled' }])?.text).toBe('kit–')
})

const CATALOG = JSON.stringify({ entries: [{ id: 'find', command: '/avdhesh:find' }, { id: 'graphify' }] })
const PERSONAL = JSON.stringify({ entries: [{ id: 'my-notes', command: '/my-notes' }], hidden: [] })

test('the status line keeps the statusLine command output beneath it', async ($, on) => {
  on('session.model', () => ({ value: 'claude-opus-5-5' }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { window: 200000 }, rateLimits: [] } }))
  on('clock.now', () => ({ value: new Date(2026, 0, 1, 17, 42).getTime() }))
  on('clock.every', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  // Stands for the engine's own line, which the plugin reaches through next(e).
  on('ui.render', { component: 'StatusLine' }, ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine line</Text>
  })

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, text: 'branch main' }, surface: 'terminal' })
  expect((await ui.find({ type: 'Text', text: /Opus 5\.5/ }))?.text).toBe('◆ Opus 5.5')
  expect((await ui.find({ type: 'Text', text: /engine line/ }))?.text).toBe('engine line')
  await ui.unmount()
})

test('the band counts skills and subagents, on the terminal status line', async ($, on) => {
  on('session.model', () => ({ value: 'claude-opus-5-5' }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { window: 200000 }, rateLimits: [] } }))
  on('clock.now', () => ({ value: new Date(2026, 0, 1, 17, 42).getTime() }))
  on('clock.every', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.measure', (_, e) => ({ changed: e.changed }))
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('tool.call', () => ({ result: {} }))
  on('agent.spawn', () => ({ model: 'claude-haiku-5-5' }))
  on('agent.report', (_, e) => ({ text: e.text }))
  on('skill.prompt', (_, e) => ({ text: e.text }))
  on('fs.read', (_, e) => {
    const path = String((e as { path: string }).path)
    if (path.endsWith('/avdhesh/library/catalog.json')) return { value: CATALOG }
    if (path.endsWith('/avdhesh/library/personal.json')) return { value: PERSONAL }
    throw new Error('ENOENT ' + path)
  })

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.session.measure({ context: { window: 200000, tokens: 128000, percent: 64 }, rateLimits: [], changed: [] })
  // A new task: the person types a library skill, which expands as a skill prompt.
  await $.prompt.submit({ text: '/avdhesh:find x', command: { name: 'avdhesh:find', args: 'x' }, wait: false, origin: { kind: 'composer' } })
  await $.skill.prompt({ skill: 'find', pluginName: 'avdhesh', text: 'body' })
  // A typed skill outside the library counts as yours, not as library.
  await $.prompt.submit({ text: '/release-notes', command: { name: 'release-notes', args: '' }, turnId: 't1', wait: false, origin: { kind: 'composer' } })
  await $.skill.prompt({ skill: 'release-notes', text: 'body' })
  // A built-in command expands no skill, so it is not counted.
  await $.prompt.submit({ text: '/model', command: { name: 'model', args: '' }, turnId: 't1', wait: false, origin: { kind: 'composer' } })
  // A skill preloaded into a subagent is not the person's and not in main context.
  await $.skill.prompt({ skill: 'helper', text: 'body' })
  // Claude loads one library skill and one other; a subagent's own load is not counted.
  await $.tool.call({ tool: 'Skill', skill: 'graphify' })
  await $.tool.call({ tool: 'Skill', skill: 'dataviz' })
  await $.tool.call({ tool: 'Skill', skill: 'tdd', agentId: 'sub-1' })
  for (const id of ['a', 'b', 'c']) {
    await $.agent.spawn({ tool_use_id: id, prompt: 'p', description: 'd', subagentType: 'Explore', provider: CORE, parentModel: 'm', background: false, fork: false })
  }
  await $.agent.report({ agentId: 'a', subagentType: 'Explore', provider: CORE, status: 'completed', text: '' })
  // A background subagent's completion notice arrives as a prompt: it must not reset the task.
  await $.prompt.submit({ text: '<task-notification/>', wait: false, origin: { kind: 'task-notification' } })

  for (const surface of ['terminal'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect((await ui.find({ type: 'Text', text: /Opus 5\.5/ }))?.text).toBe('◆ Opus 5.5')
    expect((await ui.find({ type: 'Text', text: /64%/ }))?.text).toBe(' 64%')
    expect((await ui.find({ type: 'Text', text: /17:42/ }))?.text).toBe('🕒 17:42')
    expect((await ui.find({ type: 'Text', text: /^auto / }))?.text).toBe('auto 2')
    expect((await ui.find({ type: 'Text', text: /^you / }))?.text).toBe('you 2')
    expect((await ui.find({ type: 'Text', text: /^lib / }))?.text).toBe('lib 2')
    expect((await ui.find({ type: 'Text', text: /^total / }))?.text).toBe('total 4')
    expect((await ui.find({ type: 'Text', text: /1\/3/ }))?.text).toBe('▰▱▱ 1/3')
    await ui.unmount()
  }
})
