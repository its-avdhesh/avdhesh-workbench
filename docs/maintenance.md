# Maintenance and recovery

## Before changing anything

Record the current plugin version with `python3 toolkit --version`. Keep the working folder and a private backup of personal.json plus any custom source files. For a one-session trial, exit the session to unload the plugin. No marketplace removal is needed.

## Persistent installation

Check `claude plugin list` and `claude plugin marketplace list`. For the local marketplace, keep the original folder at its registered path. Claude Code can load edits from that folder. Treat every change to local plugin code as a change to what Claude can run.

To disable temporarily use `claude plugin disable avdhesh@avdhesh-workbench`. To re-enable use `claude plugin enable avdhesh@avdhesh-workbench`.

To remove this plugin from user scope and keep plugin data, run the commands below. Only remove the local marketplace if it is still your own avdhesh-workbench marketplace with no other needed plugins.

```sh
claude plugin uninstall avdhesh@avdhesh-workbench --keep-data
claude plugin marketplace remove avdhesh-workbench
```

The source folder remains yours. If registration succeeded but installation was interrupted, inspect the marketplace list and rerun the installer from the same folder. Resolve collisions manually instead of overwriting another marketplace.

## Upgrade and rollback

Test any replacement unpacked in a separate folder with catalog checks and CLI manifest validation. To change the persistent location, remove the old registration as above and reinstall from the desired folder. Restore personal entries after checking for conflicting IDs. Review any modified source files separately. Rebuild Library.html and restart Claude. To roll back, repeat with the retained working folder and matching personal backup. This preview has no automated updater.

## Version policy

The owned plugin manifest is the version source. For initial development, increment the patch for compatible fixes and the minor for new capabilities or breaking changes. Flag any break explicitly. After 1.0 apply [Semantic Versioning](https://semver.org/). Keep third-party versions independent. Current upstream links track their maintainers and do not pin or certify compatibility.

## Technical references

- [Claude Code plugin manifests](https://code.claude.com/docs/en/plugins/manifest-reference)
- [Local marketplaces](https://code.claude.com/docs/en/plugins/create-marketplace)
- [Skill invocation](https://code.claude.com/docs/en/skills)
- [Spec Kit](https://github.github.com/spec-kit/)
- [Matt Pocock's skill catalog](https://github.com/mattpocock/skills)

Each upstream entry in the browser links directly to its project or skill source.
