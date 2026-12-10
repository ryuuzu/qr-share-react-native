# tar-compat

Forces every `tar` in the dependency tree to tar@8 (patched for
GHSA-ffhw-4r4q-5cwv / CVE-2026-140239) via `overrides` in the root
`package.json`, while staying compatible with `@expo/cli`, which loads tar
through Babel's default-import interop.

Remove this folder and the `tar` override once Expo ships a CLI that depends on
tar >= 8 directly.
