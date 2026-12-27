# Porchlight 0.7.0

On one FM-1 (B36014), the owner confirmed stock V15 boot after an earlier 0.7.0 build, then startup and HOME/ARP on this release after V15. Readback passed for all 143 sectors written on the final install. Bytes outside the application region matched. A return from this exact file to V15, browser flashing and live microphone input were not tested in that run.

[Install and recovery](../source/0.7.0/INSTALL.md)

## Earlier tests

# Hardware validation · Porchlight 0.6.3 Lab 4

Package: `FM-1_8973000603` · build `E5D35056`.

## Confirmed on 22 December 2026

- One M-VAVE FM-1, new flash type B36014; stock bootloader retained.
- M-Flasher 0.12.1 (loader 1.3) on macOS installed Lab 4 over Porchlight 0.5.5.
- The complete 1 MiB flash backup was saved before writing; the firmware-only plan wrote 141 sectors. All written sectors were read back and verified. The settings region and bootloader were not written.
- The owner confirmed normal playback and liked the sound on that physical unit.

- A second session tested Lab 4 → official stock V15 → Lab 4 on the same unit. Both firmware-only writes covered 143 sectors (0x04000–0x92FFF); M-Flasher read back and verified every written sector. Normal startup and audio were confirmed on V15 and on the reinstalled Lab 4.
- The full backup read after booting V15 was byte-identical to the pre-rollback backup outside the firmware region, including bootloader, settings, pairing, sounds and device identity. Neither write targeted these areas. Stock V15 was returned to USB download mode using M-Flasher's **DOWNLOAD MODE** button.

## Not yet confirmed
- Save/recall after power-off on this release, and compatibility of specific existing songs on the physical unit.
- Other flash variant, Web MIDI/Hub installation, and sustained analog output measurements. Offline simulations cover both flash variants but do not establish these on-device results.

Back up before installing. Lab 4 reads v3–v8 saves; new v9 saves may appear empty in prior releases. Do not overwrite those slots after rollback. Track 5 plays trumpet rather than saxophone.
