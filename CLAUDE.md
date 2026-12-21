# Maintaining the Avdhesh Claude Toolkit

This repository helps people choose capabilities for a task. Preserve user choice. A stage is a hint, never a required sequence. Keep discovery separate from execution and upstream references distinct from included files.

- Keep changes limited to the requested outcome. Record extra ideas separately.
- Never install upstream providers, add global hooks, change permissions, publish or tag as a side effect of catalog work.
- Preserve personal.json and third-party ownership. Do not commit personal data or generated private exports.
- Edit web/index.html to change the browser. Regenerate with python3 toolkit build.
- Run python3 toolkit check and python3 -m unittest discover -s tests -v. If Claude Code is available also run python3 toolkit doctor.
- For behavior changes use docs/behavior.md. Report only checks actually performed.
