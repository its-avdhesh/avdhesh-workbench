export type Bar = {
  /** Context used, whole percent 0-100, or null before the first reading. */
  percent: number | null
  /** Skills the person typed as /name, since the last compaction. */
  userSkills: number
  /** Skills Claude loaded itself (Skill tool, main conversation), since the last compaction. */
  modelSkills: number
  /** Of those, how many are entries in the workbench catalog or personal.json. */
  libSkills: number
  /** Subagents started for the current task. */
  agentsStarted: number
  /** Subagents of the current task that have reported back. */
  agentsDone: number
}

declare module 'claude-code' {
  interface PluginState {
    'context-bar': { bar: Bar; now: number }
  }
}
