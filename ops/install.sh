#!/bin/sh
# Local installation from a reviewed checkout only. No credentials or inbound ports.
set -eu
test -f /docker/rijlab/docker-compose.yml
python3 -B ops/test_release.py
install -d -m 700 /var/lib/rijlab-release
install -m 600 .github/workflows/course-checks.yml /var/lib/rijlab-release/checks.yml
install -m 700 ops/release.py /usr/local/sbin/rijlab-release
cat >/etc/systemd/system/rijlab-release.service <<'UNIT'
[Unit]
Description=Build and verify approved driving theory releases
After=docker.service network-online.target
[Service]
Type=oneshot
TimeoutStartSec=40min
Environment=GIT_TERMINAL_PROMPT=0
ExecStart=/usr/bin/python3 -I -u /usr/local/sbin/rijlab-release
UNIT
cat >/etc/systemd/system/rijlab-release.timer <<'UNIT'
[Unit]
Description=Check for approved driving theory releases
[Timer]
OnActiveSec=15s
OnUnitInactiveSec=5min
AccuracySec=5s
[Install]
WantedBy=timers.target
UNIT
systemctl daemon-reload
systemctl enable --now rijlab-release.timer
