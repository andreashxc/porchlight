# Porchlight 0.7.0 for FM-1
Verify the 616895-byte file `porchlight-0.7.0.fwsc` with `shasum -a 256 porchlight-0.7.0.fwsc` or sha256sum. Compare the result with SHA256SUMS in the same release. A USB product name alone cannot identify the file.

Use one identified FM-1 and an official compatible updater. Stop playback. Export all important projects separately and make a verified full backup of this exact unit, including the current installed firmware. Keep it offline. Confirm the profile and normal application update plan. Stop on an unknown profile, unexpected erase, missing backup, readback error or identity mismatch. Never use another unit’s flash dump or bypass the updater’s protection.

After a separately authorized update verify readback, cold start, soft volume, both outputs, REC and SAVE using an expendable slot, reload after power cycle and confirm the original slots. If a problem occurs, stop writing, retain evidence and follow the updater’s documented recovery procedure for this unit with its verified previous build and backup. A prior candidate is not a personal recovery image. The emulator cannot confirm recovery on hardware.

## Stock V15

Keep a verified full backup of your own FM-1 and export your projects before any update. Check your profile and compatibility in the [M-Flasher guide](https://jvitkauskas.github.io/m-apps/flasher/guide/). Use the normal supported firmware update path with the [official stock image](https://github.com/m-vave/fm1_open/blob/b108106635303cba1303393f4bb7e387c41e5ded/sdk/firmware/FM-1_015.fwsc) only after checking its digest. Stop on an unknown profile, missing backup, unexpected erase, mismatched file or failed verification. Never write a raw range or another unit's backup. Verify readback and restart at low volume. Stock firmware does not restore your projects.

Run `shasum -a 256 FM-1_015.fwsc` on the 699956-byte file. Expected SHA-256 is `db1642b2b6fa5c2cccb11ffd13878068bb28601678d3644049f99dc40e7edb8a`.

On one FM-1 (B36014), the owner confirmed stock V15 boot after an earlier 0.7.0 build, then startup and HOME/ARP on this release after V15. Readback passed for all 143 sectors written on the final install. Bytes outside the application region matched. A return from this exact file to V15, browser flashing and live microphone input were not tested in that run.
