# Preview verification

Tested locally on Linux with Python 3.12 and Claude Code 2.1.353 using a separate Claude configuration directory.

- Strict marketplace and plugin validation passed. Plugin inventory listed four skills and one agent.
- Local marketplace registration, user installation, second installation and removal succeeded in the temporary profile.
- Eight Python tests cover record integrity, ranking, filters, visibility, registration, invalid input, HTML escaping and repeatable exports.
- Chromium desktop and mobile layout checks covered search, detail navigation, filters, saved items, empty results, the quick-start dialog and JSON download. A generated record was imported and removed.
- No authenticated model session, third-party setup, public publication, native macOS run or deployment was performed. Follow behavior.md for model checks.
