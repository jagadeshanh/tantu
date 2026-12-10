# Architecture

Tantu is an Electron desktop application. The renderer (`src/renderer`) contains the HTML interface, Tailwind CSS, Monaco editor and interaction code. The preload bridge (`src/main/preload.js`) exposes IPC calls to the main process (`src/main/main.js`). The main process owns connection lifecycle, file dialogs and operations, local workspace state, the credential vault, SSH tunnels and database drivers.

`src/main/drivers/registry.js` defines the connection catalog; engine drivers and shared table-data, database-operation and explain helpers live alongside it. Driver capabilities vary. `connectionStore.js` separates metadata from an encrypted credentials vault; `workspaceStore.js` persists workspace state. `sshTunnel.js` manages tunnels. Packaging is configured in `electron-builder.yml` and the release workflow.

The IPC and driver boundaries are security-sensitive. Review changes to SQL construction, file access, credential handling and read-only behavior against each affected engine. See [SECURITY.md](../SECURITY.md).
