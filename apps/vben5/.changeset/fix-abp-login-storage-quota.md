---
"@abp/core": patch
"@abp/app-antd": patch
---

Persist only the selected tenant in the ABP store and discard obsolete server snapshots before startup storage writes, preventing configuration and translation caches from exhausting login storage across upgrades.
