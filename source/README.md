# Porchlight · FM-1 · 0.5.3 RC1

**Private source snapshot.** Keep the repository, tags, attachments and any test output private. Public distribution is pending the checks in [RIGHTS.md](RIGHTS.md).

Porchlight arranges eight parts across twelve styles on the M‑VAVE FM‑1. This candidate uses the preset artwork and palette for the LCD and shows parameter feedback during adjustment. It retains the 0.5.2 RC1 audio engine, project format and input handling.

| Release identity | Value |
|---|---|
| Firmware build ID | `9AD63BC2` |
| Product ID | `FM-1_8973000503` |
| Separate release asset | `porchlight-0.5.3-rc1.fwsc` |
| Asset size | 616,895 bytes |
| Asset SHA-256 | `7331ede82cf3fe66ea1e7ccbefaf60d3d8d9be1d7e62209dfe6421b1ac5c610e` |

## Verification status

The archived candidate previously reproduced byte for byte. Prior tests covered the package structure, audio timing in the CPU emulator, all twelve LCD covers, knob transitions, save slots and simulated rollback. Packaging this snapshot did not run the compiler or repeat those tests.

On 19 December at 21:45 Belgrade time, the installation record for one B36014 FM‑1 reports a full backup on the Mac, the standard bootloader and successful writing and readback of 138 sectors from 0x04000 through 0x8DFFF. Booting the application, audio output and restoration on that instrument remain unconfirmed. Keep the backup with the owner.

## Using this snapshot

- Verify the unpacked tree with `sha256sum -c SHA256SUMS`. [BUILD.md](BUILD.md) lists the pinned toolchain, build and offline test commands.
- Upload the contents of the single top-level directory to a **private** source repository, including dotfiles. Preserve the original bytes. Keep the FWSC with its checksum as a separate private release asset. No firmware image is in this ZIP.
- For credits see [CREDITS.md](CREDITS.md), [the clip index](CLIPS.tsv) and [licenses](licenses/). The existing MIT text in [LICENSE](LICENSE) applies to original Porchlight code. The archive grants no new rights over third-party components, sounds or artwork.

## Scope

Every file in `firmware/`, the build script, the included generator and test sources, and the original license texts are unchanged from the verified archive. `UPSTREAM.sha256` identifies the files copied verbatim. This is a source export without application Git history. The build ID is not a Git commit.

The export omits release binaries, rollback images, vendor SDK files, compiler outputs, private test fixtures, captures, reports, and the two optional environment-specific utilities for regenerating LCD masks and comparing the private artwork sheet. Firmware compilation uses the committed mask and asset headers. The original project URL and reader dictionary URL remain in the source. The metadata screenshot predates the revised LCD and should be reviewed before any listing.
