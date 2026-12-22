# Hardware validation · Porchlight 0.6.3 Lab 4

Package: `FM-1_8973000603` · build `E5D35056`.

## Confirmed on 22 December 2026

- One M-VAVE FM-1, new flash type B36014; stock bootloader retained.
- M-Flasher 0.12.1 (loader 1.3) on macOS installed Lab 4 over Porchlight 0.5.5.
- The complete 1 MiB flash backup was saved before writing; the firmware-only plan wrote 141 sectors. All written sectors were read back and verified. The settings region and bootloader were not written.
- The owner confirmed normal playback and liked the sound on that physical unit.

## Not yet confirmed

- Direct upgrade V15 → Lab 4 and Lab 4 → factory V15 on hardware.
- Save/recall after power-off on this release, and compatibility of specific existing songs on the physical unit.
- Other flash variant, Web MIDI/Hub installation, and sustained analog output measurements. Offline simulations cover both flash variants but do not establish these on-device results.

Back up before installing. Lab 4 reads v3–v8 saves; new v9 saves may appear empty in prior releases. Do not overwrite those slots after rollback. Track 5 plays trumpet rather than saxophone.
