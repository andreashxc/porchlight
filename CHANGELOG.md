# Porchlight

## 0.7.0

- HOME shows the last upper or lower key selection briefly. The lower row keeps the active Gtr 1 riff name while a change is queued. ARP lights in Riffs and goes dark in Keys.
- HOME includes 25 preset covers, eight track controls in groups of four, Part and Band, Keys, named variations and separate targets for upper and lower rows.
- Select a chord section independently of playback. Level and pan can target Verse, Chorus or Both. Both moves each value independently to its limit.
- Recording supports a count-in from stop, queued entry during playback and take review. A successful save confirms the actual slot. Web slots last only for the powered session.
- Undo reports the completed edit. Clearing a queued pattern, an empty history and reversing a take have separate messages.
- Space handles a held key and return from Controls. Jam keeps the transport button in place and labels Key, Chord and OCT separately. A queued bank follows the arrow.
- The firmware retains the existing audio data and save format. On one FM-1 (B36014), the owner confirmed stock V15 boot after an earlier 0.7.0 build, then startup and HOME/ARP on this release after V15. Readback passed for all 143 sectors written on the final install. Bytes outside the application region matched. A return from this exact file to V15, browser flashing and live microphone input were not tested in that run.
- The new browser demo shows both key rows, switches between Riffs and Keys and adjusts Rise in ENV. [Try the instrument](https://porchlight.manuilov.com/).



## Earlier releases

## Porchlight 0.6.7 · FM-1 firmware and browser player

[Play 0.6.7](https://porchlight.manuilov.com/) · [Guide](https://github.com/andreashxc/porchlight/blob/v0.6.7/docs/0.6.7/README.md) · [Watch Outline](https://porchlight.manuilov.com/watch/0.6.7/)

The [Porchlight site](https://porchlight.manuilov.com/) offers the FM-1 firmware and browser player for 0.6.7. [GitHub release 0.6.7](https://github.com/andreashxc/porchlight/releases/tag/v0.6.7) is available. [The Firmware Hub](https://thefirmwarehub.com/firmware/porchlight/) syncs separately and may still show 0.6.3. Check the version before installing.

## FM-1 firmware · 0.6.7

[Download 0.6.7 for the FM-1](https://porchlight.manuilov.com/porchlight-0.6.7-lead2.fwsc) from the [Porchlight site](https://porchlight.manuilov.com/). Back up the FM-1 and export your songs before installing. Check the file against the [build record](source/0.6.7/maintenance/BUILD-CHECK.md). If the size or checksum differs, stop. Close Connect before using [M-Flasher](https://jvitkauskas.github.io/m-apps/flasher/guide/).

**F95F6850** · 616,895 bytes · SHA-256 `34392ddcccceab4d092fdc2bd92330c64deb70307cd4c3780b66bb4a72e2aea0`

## Playing and arranging

- Nine new presets add 36 arrangements. The new presets are Lawrence, Mesa, Yardley, Lehigh Valley, Worcester, St Louis, Scranton, Torrance and Philadelphia.
- Each preset has four banks (A–D), for 100 arrangements and 1,600 riff slots. Some slots can sound alike. ALGORITHM offers 256 variation settings for the whole band or any one of eight tracks.
- Switch sounds on tracks 5–8 in Part. Pin a riff across all four bars of a section in Generator. In Song, lower key 16 can cancel or undo a preset reset.
- Back up songs before changing firmware and save edits to empty slots. Firmware 0.6.6 and earlier cannot open songs that use presets 17–25 or alternate track sounds.

## Connect

- Mirror keeps the FM-1 display and supported controls in sync with the browser. These device controls require a compatible FM-1 running 0.6.7 and desktop Chrome or a compatible Chromium browser.
- Monitor USB audio from the FM-1 and record it to WAV. Connect a guitar through a USB audio interface, choose an input channel and check your tuning.
- Experimental Follow temporarily mutes Gtr 1 and tries to match your playing to a bar already in the arrangement. It can pick the wrong bar or fail to restart.
- Export a project to your computer and import it again through Connect. Keep an independent backup before writing to a slot.
- The site and player’s guide are available in English, Russian, Simplified Chinese, Korean and Japanese.

## Hardware check

One FM-1 (B36014) was rolled back to stock V15, booted and returned to Porchlight 0.6.7 with M-Flasher. A full flash comparison after reinstalling confirmed the 142 changed application sectors and unchanged data outside them. This checks one installation path on one unit. Back up the full device before flashing and keep older saves in their original slots. See the [installation notes](source/0.6.7/INSTALL.md).

## Source and licensing

[Firmware source](source/0.6.7/README.md) · [Web source](source/0.6.7/web-source/README.md) · [Build check](source/0.6.7/maintenance/BUILD-CHECK.md) · [Credits](source/0.6.7/CREDITS.md)

The combined Porchlight 0.6.7 firmware and application source are licensed under [GPL-3.0-only](source/0.6.7/LICENSE). [Component licenses and notices](source/0.6.7/NOTICES.md) still apply. Earlier MIT releases retain their original terms.

---

# Porchlight 0.6.3 · Pre-release

`v0.6.3-lab4` · FM-1_8973000603 · E5D35056

## From 0.5.3 RC1

- Choose from 16 presets with four arrangements each (banks A–D). Berwyn, Logan Square, Wicker Park and Elgin are new. Each arrangement maps 16 riffs to the lower row. That gives 64 arrangements and 1,024 riff slots. Some slots can sound alike.
- Urbana opens in 6/8 at 70 BPM. Guitar 1 uses FACGCE. Guitar 2 uses DAEAC♯D with a capo at the third fret. The two lines leave open strings ringing between phrases.
- A trumpet takes over track 5. Listen for it in Urbana B and Oak Park D. Set its level separately in each section.
- Choose one of 256 variations for the whole band or for any one of eight tracks. Start at 1. Press HOME, open FX, use SEL to choose a track and turn ALGORITHM to change only that part.
- Hold EDIT from HOME to see Song. Lower keys 9, 10 and 11 select Verse, Chorus and Auto. In Keys, OCT shows the octave and its limits. In riff mode it shows which arrangement is playing and which will enter next.

## Timing

Ten presets have new default tempos and distinct parts for the two bars of each pair. In Logan Square C the bass and second guitar now take turns on the offbeats. New riffs keep their bar count across 125–126 BPM. The clock still uses sixteenth notes. BPM counts quarter notes in every meter.

| Preset | Meter | Lab 3 BPM | Lab 4 BPM | Seconds per bar |
|---|---|---:|---:|---:|
| 01 Urbana | 6/8 | 70 | 70 | 2.57 |
| 02 Kansas City | 4/4 | 168 | 113 | 2.12 |
| 03 Champaign | 7/8 | 142 | 107 | 1.96 |
| 04 Oak Park | 4/4 | 181 | 108 | 2.22 |
| 05 Seattle | 4/4 | 113 | 113 | 2.12 |
| 06 Austin | 6/8 | 78 | 78 | 2.31 |
| 07 Milwaukee | 4/4 | 154 | 76 | 3.16 |
| 08 Denver | 4/4 | 101 | 101 | 2.38 |
| 09 Westport | 4/4 | 129 | 113 | 2.12 |
| 10 Madison | 4/4 | 148 | 92 | 2.61 |
| 11 Chicago | 7/8 | 126 | 85 | 2.47 |
| 12 Brooklyn | 4/4 | 161 | 93 | 2.58 |
| 13 Berwyn | 3/4 | 88 | 88 | 2.05 |
| 14 Logan Square | 4/4 | 124 | 110 | 2.18 |
| 15 Wicker Park | 7/8 | 132 | 101 | 2.08 |
| 16 Elgin | 4/4 | 156 | 94 | 2.55 |

## Stored songs

Version 0.6.3 reads v3–v8 slots and keeps the saved tempo. Legacy projects can retain their earlier riff and timing behavior. To hear the factory arrangement use a fresh song. Steps, pinned phrases and part edits can follow a preset change. An older part on track 5 now plays through the trumpet.

Save new work to a free slot. New songs use v9. Lab 3 and earlier can show a v9 slot as empty. Leave that slot alone after a rollback. A full restore can replace newer songs.

Host build, timing, slot and simulated update tests are separate from physical FM-1 testing. Installation from Porchlight 0.5.5, rollback to stock V15, reinstallation from V15 and playback were confirmed on one B36014 FM-1 via M-Flasher. See [hardware validation](docs/HARDWARE-TESTS.md) for scope and open checks.
