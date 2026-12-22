# Changelog

## Unreleased

- Renamed the project to Avdhesh Workbench. The local marketplace is now `avdhesh-workbench`, so the plugin ids are `avdhesh@avdhesh-workbench` and `context-bar@avdhesh-workbench`. An install made under `avdhesh-toolkit` keeps working until you remove it; run `sh scripts/install.sh` to register the new name. The plugin name `avdhesh`, its `/avdhesh:*` commands and the `toolkit` CLI are unchanged.
- Added the optional context-bar plugin (`plugins/context-bar`) to the local marketplace. It is installed only on request and `toolkit doctor` validates and tests it. It sits below the typing box, on the status line. Its skills section shows auto-loaded, typed and library skills in context. The catalog lists it as `context-bar`, so `/avdhesh:find` and `toolkit find` can suggest it.

## 0.1.0 — Local preview

The first milestone is discovery and user choice. Includes a searchable catalog, personal entries, optional stage hints, a local Claude Code plugin and four optional manual resources. No compulsory workflow, automatic third-party installation or public release.

## Backlog without assigned versions

- Compare provider compatibility and record tested upstream versions.
- Support more than one personal preference profile.
- Consider optional provider adapters after a demonstrated need.

Select one improvement after testing the preview. No backlog item is committed to the next version.
