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

