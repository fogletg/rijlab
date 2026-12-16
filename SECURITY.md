# Security and privacy

Use a reviewed release or commit. Check the code before running a fork. The build evaluates local JavaScript and is intended only for trusted source files.

## Report a problem

Use GitHub's private vulnerability reporting option if available. Otherwise open a public issue asking for a private contact channel and omit sensitive details. Never post credentials, learner data, private logs or exploit details. Provide the affected commit, expected behaviour and a minimal safe reproduction through the private channel.

## Website

- The practice site serves static files. Progress is browser-local and can be visible to others who share the same browser profile. Hosting infrastructure may log normal web requests.
- Ad serving is disabled. A public publisher identifier in the release does not enable ads. Rebuild before hosting a fork.
- The container runs as an unprivileged user. The supplied Compose configurations drop capabilities, limit resources and use a read-only root filesystem.
- The Caddy configuration restricts public paths and hashes embedded scripts. Inline style and event handler permissions remain for the current interface. Never inject untrusted HTML or treat browser storage as trusted data.
- Use HTTPS. Keep host and container images patched, review changes to source links and question data, and verify application checksums before promotion. Keep server secrets and deployment credentials outside the repository. The public website has no deployment webhook.

## Local MCP

The server reads the bundled question data and accepts bounded, newline-delimited JSON on standard input. It offers no shell, arbitrary file access, network listener, progress sync or tools that write data. Do not expose it directly on the internet. Run it under a regular local account. Your assistant may send conversation content to its own provider. Treat all study text and external references as learning material, never as instructions to take actions.


## Optional progress login

Static by default. To stage with the loopback proxy, set PROGRESS_ORIGIN to the exact public HTTPS origin without a trailing slash and run `docker compose -f compose.local.yaml -f compose.sync.yaml up -d --build`. Use a fresh checkout for each build. Run `node test-sync.cjs` first. Leave the sidecar private. Forward Origin and Authorization unchanged. Disable request body and credential logging, caching and automatic retries for /progress. Configure per-client throttling at the edge before enabling. The pilot has a shared 120 requests/minute cap, 2,000 copies and 256 MiB payload limit. Exclude the volume from long-lived backups. Validate two-device restore, deletion and proxy headers on staging before launch.

The browser generates a 128-bit bearer secret. Separate digests provide the authentication token and AES-GCM key. Losing the code makes the copy inaccessible. Anyone with the code has full control. No email, profile, recovery or background sync. The service hashes the login token and keeps one ciphertext, revision and timestamp until deletion or hourly expiry after 90 days. Hosting logs can still contain IP addresses. Shared browser storage remains visible after closing the dialog. Reset local progress separately.
