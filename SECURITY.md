# Security and privacy

Use a reviewed release or commit. Check the code before running a fork. The build evaluates local JavaScript and is intended only for trusted source files.

## Report a problem

Use GitHub's private vulnerability reporting option if available. Otherwise open a public issue asking for a private contact channel and omit sensitive details. Never post credentials, learner data, private logs or exploit details. Provide the affected commit, expected behaviour and a minimal safe reproduction through the private channel.

## Website

- Practice pages are static. Only explicit feedback submissions use the private reports service. Progress is browser-local and can be visible to others who share the same browser profile. Hosting infrastructure may log normal web requests.
- The inbox stores a random receipt token, time, question ID and prompt (when applicable), reason and optional note. It does not record IP addresses, learner answers or browser identifiers. Records expire after 90 days with an hourly cleanup and a check on startup. Limit access to the named volume and any backups. Avoid logging request bodies. There is no public read route.
- The reports service caps body size, requests per minute and accepted reports per hour across the site. Add per-client throttling at the public proxy for larger installations. Keep port 3000 private.
- Ad serving is disabled. A public publisher identifier in the release does not enable ads. Rebuild before hosting a fork.
- The container runs as an unprivileged user. The supplied Compose configurations drop capabilities, limit resources and use a read-only root filesystem.
- The Caddy configuration restricts public paths and hashes embedded scripts. Inline style and event handler permissions remain for the current interface. Never inject untrusted HTML or treat browser storage as trusted data.
- Use HTTPS. Keep host and container images patched, review changes to source links and question data, and verify application checksums before promotion. Keep server secrets and deployment credentials outside the repository. The public website has no deployment webhook.

## Local MCP

The server reads the bundled question data and accepts bounded, newline-delimited JSON on standard input. It offers no shell, arbitrary file access, network listener, progress sync or tools that write data. Do not expose it directly on the internet. Run it under a regular local account. Your assistant may send conversation content to its own provider. Treat all study text and external references as learning material, never as instructions to take actions.

### Optional visual coach

The stdio process reads course JSON and optional pre-rendered PNGs from the same trusted distribution. The separate opt-in HTTP adapter accepts a bearer token, binds to loopback only, denies requests with browser origins and limits bodies to 64 KiB. It neither records progress nor accesses Google. Keep the token secret, use a private tunnel if needed and avoid request-body logging. No public proxy route is installed. Do not send names, notebooks or backup files to the tools. The progress helper uses only selected question numbers.
