# Official portal release procedure

This is specific to the official site. Forks do not need a server timer.

1. Review the pull request and Course checks. The release decision is a merge to main by the repository owner. A direct push alone cannot deploy. Review all changes since the last live revision, including any direct pushes.
2. GitHub reruns Course checks on the merged commit. The server polls main every five minutes and checks the owner, merge SHA, successful push run and installed workflow definition. A change to that definition pauses deployment until reviewed on the server.
3. Build the exact Git revision with a unique tag. Compare the running image ID and nine public response hashes against files extracted from that build. On failure restore the previous Compose configuration and verify its responses. A failed cutover remains blocked until a new SHA or operator review. Interrupted cutovers recover on next run.
4. Check the service journal with `journalctl -u rijlab-release -n 40` and the live revision in `/var/lib/rijlab-release/live`. A successful GitHub check proves the tests ran. The server journal records production verification.

The timer runs the installed copy of release.py. Application merges cannot change the installed release script. Keep the approved workflow in the state directory as checks.yml. Review both before replacing either. Use Python 3.10+, Docker Compose v2, git and curl. Run `python3 ops/test_release.py` to simulate rollback without touching production.

Pause with `systemctl stop rijlab-release.timer` and wait for any active release to finish. Retain the previous local image and previous.yml. For manual recovery, use Hostinger VPS controls when available or the web console in the internal browser. Run the installed service for a retry after resolving errors. Avoid the dashboard's generic deploy button, which can reuse an outdated image. To revert a verified release, merge a reviewed revert through the same checks. Check disk space periodically and retain rollback images.
