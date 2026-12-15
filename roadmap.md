# Current work

Completed: Firestick VOD uses Custom Player 1 direct providers in the native player, starts automatically, tries alternate streams on errors/timeouts, and exposes AutoEmbed/VidLink fallback with Menu source selection. Web-player defaults remain unchanged. GitHub Actions run 49471012687 passed Android tests and compilation; the released APK downloaded publicly and its manifest verified build 4 / version 0.3.1. The updater default now matches that verified release.

Waiting on user action:
- Publish the website to advertise build 4 on the Firestick service address. The existing updater checks on launch, at most once every six hours.
- Test playback and installation on a real Firestick. Runner-generated debug signing may require uninstalling the previous version; a stable signing key is needed for reliable in-place updates.
