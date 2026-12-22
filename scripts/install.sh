#!/bin/sh
# Register only this local plugin at Claude Code user scope.
set -eu
cd "$(dirname "$0")/.."
command -v claude >/dev/null || { echo "Claude Code is required for plugin installation." >&2; exit 1; }
python3 toolkit doctor
python3 - <<'PY'
import json
import subprocess
from pathlib import Path

def listing(*args):
    return json.loads(subprocess.check_output(['claude','plugin',*args,'--json'], text=True))

root = Path.cwd().resolve()
name = 'avdhesh-workbench'
for store in listing('marketplace','list'):
    if store.get('name') == name:
        if store.get('source') != 'directory' or Path(store.get('path') or store.get('installLocation') or '/').resolve() != root:
            raise SystemExit('The marketplace name already belongs to another location. No changes made.')
        break

def installed():
    for row in listing('list'):
        if row.get('id')=='avdhesh@avdhesh-workbench':
            if not row.get('enabled'):
                raise SystemExit('Already installed but disabled. Your preference was preserved.')
            if row.get('readFromFolder') and Path(row['readFromFolder']).resolve()!=root/'plugins/avdhesh':
                raise SystemExit('A different plugin folder is active. No changes made.')
            return True
    return False

if installed():
    print('Plugin already enabled. No installation needed.')
else:
    subprocess.run(['claude','plugin','install','avdhesh','--marketplace',str(root),'--scope','user'],check=True)
    if not installed():
        raise SystemExit('Could not confirm the installation. Check claude plugin list.')
print('Keep this folder in place. Start a new Claude Code session and enter /avdhesh:find')
PY
