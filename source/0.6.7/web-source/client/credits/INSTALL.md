# Porchlight 0.6.3 Lab 4 · M-VAVE FM-1

Experimental build E5D35056 · FM-1_8973000603

Read section 06 of the player’s guide before writing.

[English](https://github.com/andreashxc/porchlight/blob/v0.6.3-lab4/docs/Porchlight-en.md) · [Русский](https://github.com/andreashxc/porchlight/blob/v0.6.3-lab4/docs/Porchlight-ru.md) · [简体中文](https://github.com/andreashxc/porchlight/blob/v0.6.3-lab4/docs/Porchlight-zh-cn.md) · [한국어](https://github.com/andreashxc/porchlight/blob/v0.6.3-lab4/docs/Porchlight-ko.md) · [日本語](https://github.com/andreashxc/porchlight/blob/v0.6.3-lab4/docs/Porchlight-ja.md)

Experimental build. Installation, playback and a stock V15 round trip confirmed on one FM-1 (B36014); other hardware and Web MIDI testing are pending. Back up before writing. Lab 4 reads v3–v8 songs at the saved tempo. Track 5 now plays trumpet. Save to a free slot. New v9 songs can look empty in Lab 3 and earlier. Leave those slots untouched if you roll back.

## Verify the download

Extract the ZIP or use the separate release asset. The only firmware file is `porchlight-0.6.3-lab4.fwsc` (616,895 bytes). Match its SHA-256 before use.

```text
b6d3d472dc06fb778084e015058755ded3c96855390100887a68b4102eb030de  porchlight-0.6.3-lab4.fwsc
```

### Back up and install with M-Flasher

Check compatibility first. Interrupting a write can prevent startup.

1. **Identify the unit.** Connect one FM-1 directly by USB data cable. In M-Flasher, use DOWNLOAD MODE if offered. Check the model, installed firmware, bootloader and flash against the package notes. Stop if anything is unknown or mismatched.

2. **Back up first.** Choose BACKUP FULL FLASH → SAVE FULL BACKUP. Open BACKUPS and check the 1 MiB image and its metadata. Keep a private, dated copy for this unit offline.

3. **Review the update.** Use a verified package for your setup. Choose FLASH FIRMWARE → CHOOSE FILE, select the extracted .fwsc and use REVIEW & FLASH. Check the map. Stop on warnings, bootloader changes or unexpected writes to user data.

4. **Write and verify.** Choose WRITE … SECTORS only after review. Leave USB and power connected through verification. After success, disconnect and power-cycle at low volume. Check playback and a save/load cycle in a free slot.

### Recovery / If the FM-1 won’t start

**In download mode** · To return to an earlier state, use RESTORE FULL FLASH with this unit’s own backup. Review the date and map in REVIEW & RESTORE. A restore can overwrite newer songs. Confirm WRITE … SECTORS only when ready and wait for verification.

**No connection** · Once any write has ended, try a known data cable and a direct USB port. With m-bootloader already installed, hold REC at power-on for download mode. If the unit still goes undetected, stop and consult the recovery guide. Avoid a full erase or bootloader replacement.

[M-Flasher guide](https://jvitkauskas.github.io/m-apps/flasher/guide/) · [FM-1 recovery](https://fm1-dev.github.io/wiki/Recovery.html)


## First playback

Press HOME. Use PRESETS to find Urbana, bank A. Press PLAY/STOP. Listen for the two guitars in 6/8 at 70 BPM. Tap OCT + once. The filled card is playing. The underlined B starts at the next bar. Give the trumpet two bars. Press lower 1 to take over the lead with a riff. HOME brings the original line back. PLAY/STOP stops the band.

Keep the [corresponding source links](SOURCE.md), [credits](CREDITS.md) and license files with this package. Report problems via [GitHub](https://github.com/andreashxc/porchlight/issues/new/choose). Exclude backups, personal data and device serial numbers.
