# porchlight

Midwest emo for the M-VAVE FM-1  /  Player’s guide  /  0.5.3 RC1

## 01 / Getting started

Porchlight is alternative firmware for the M-VAVE FM-1. Play a riff and hear two guitars trade phrases over bass and drums. Change parts as you play, record your own melody and turn a verse and a chorus into a song.

### First jam

Start at low volume with the default Urbana setup (94 BPM, Easy, RIFFS, LOOP). Count each row from the left. The lower row has 16 keys and the upper row has 11.

1. Press lower 1 to start the TAPPING riff with the backing parts.
2. After two bars, press SEL. The underline moves to Gtr 2. Look for RHYTHM at the bottom.
3. Press upper 3 (Pick). Listen for the second guitar answering the lead. Press PLAY/STOP to stop.

### Urbana / Verse, bar 2 / Before Pick

| Track | Beat 1 | Beat 2 | Beat 3 | Beat 4 |
| --- | --- | --- | --- | --- |
| Gtr 1 | ● ● ● ● | · ● ● · | ● ● · · | · · · · |
| Gtr 2 | ● · · · | · · · · | ● · · · | ● · · · |
| Bass | ● · · · | · · · · | · ● · · | · · · · |
| Drums | ● · ● · | ● · ● ● | ● · ● · | ● · ● · |

Filled dots mark attacks on a sixteenth-note grid. On beat four, the lead leaves space and Gtr 2 answers with a single A over the snare.

### How the sound is built

The guitars combine sampled attacks with modelled strings. Separate amps and cabinets give Gtr 2 a darker edge. A shared stereo room carries the tails across rests. All audio runs on the FM-1.

## 02 / Controls for live playing

### Levels and tempo / Easy

![Easy screen diagram for 0.5.3 RC1](Porchlight-0.5.3-RC1-Urbana-Easy.png)

MASTER sets volume. SELECT sets tempo (55–205 BPM). SEL selects a track. GLO switches banks, keeping the same position. K1 and K2 control the top tiles, K3 and K4 the bottom pair.

| Mixer | K1 | K2 | K3 | K4 |
| --- | --- | --- | --- | --- |
| GLO off | Gtr 1 | Gtr 2 | Bass | Drums |
| GLO on | Sax | Brush | Vibes | Str |

Each tile shows the section level. An underline marks the selected track. M means muted or at zero, S means solo and > marks a queued change. HOME selects Gtr 1, clears solo, stops recording and drops the riff. It keeps the upper-row mode.

### Change a part / Easy upper row

Keys 1–8 change the selected part in the current section from the next event. Key 1 restores the style pattern. The lit key shows the choice. On the second bank, 2–8 shift the pattern by one to seven steps.

| Track | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Gtr 1 | Melody | Space | Thirds | Low | Invert | Pedal | Octaves | Legato |
| Gtr 2 | Backing | Ring | Pick | Offbeat | Group | Palm | Down | Build |
| Bass | Bassline | Hold | Fifth | Sync | Group | Octave | Pulse | Walk |
| Drums | Groove | Rim | Half | Sync | Group | Toms | Punk | Ride |

9 toggles SOLO, which follows SEL. Press 9 again for the mix. 10 and 11 undo and redo edits across the song. If parts are queued, either key cancels the queue first.

On the main riff screen, hold GLO and tap HOME to cycle Easy → Band → Chords → Easy. In Band the upper keys swap Gtr 2, bass and drums together. In Chords they play chord stabs.

### Shape a track / FX, ENV, LFO

Press FX, ENV or LFO from the mixer. Press again to return. K1 and K2 affect both sections. In ENV, turn K2 to see the Decay curve in place of the cover for about 1.2 seconds.

| Page | K1 | K2 | K3 | K4 |
| --- | --- | --- | --- | --- |
| FX | Drive · saturation | Dark · low-pass | Level | Part |
| ENV | Rise · slower attack | Damp · faster decay | Level | Part |
| LFO | Rate · tremolo speed | Depth · amount | Level | Part |

K3 sets the section level. During playback, K4 queues a part (Queued) to replace the current one (Now) at the next bar (Next bar), even across a section change. Turning K4 while stopped starts playback.

### Play riffs or individual notes

OCT−/+ selects a bank of 16 lower keys. RIFFS plays melodic figures, EUCLID spaces pulses evenly, PHASE shifts a repeating cell against the bar and MIRROR answers in reverse with inverted intervals.

SEQ cycles ONE SHOT, LOOP and HOLD. ONE SHOT plays a full phrase, LOOP repeats it and HOLD plays until release. Starting with PLAY/STOP keeps the backing going when a one-shot ends. ARP switches to Keys for individual notes. OCT−/+ now shifts octave and ALGORITHM transposes the song. In riff mode ALGORITHM changes the seed.

## 03 / Build and save a song

### Choose an EDIT page

Press HOME, then EDIT as many times as shown. Button functions change, so check the display.

| EDIT | K1 | K2 | K3 | K4 |
| --- | --- | --- | --- | --- |
| 1  Part | Part · track | Var · pattern | Rate · density | Pan · 50 centre |
| 2  Chords | Bar 1 | Bar 2 | Bar 3 | Bar 4 |
| 3  Amp | Gain | Tone | Palm | Room |
| 4  Steps | Bar | Note | Vel | Art |
| 5  Song | Len · length | Pos · position | A/B · section | Swng · swing |
| 6  Generator | Seed | Var · amount | Turn · rotation | Bars · interval |

### Two ways to jam

**Open up the chorus.** In Urbana, use Song in riff mode. Lower 9 selects Verse (A). Start playback, press HOME, then SEL for Gtr 2. In Easy, choose upper 2 (Ring). Return to Song and tap lower 10 to cue Chorus (B). Once Chorus appears, use HOME, SEL and upper 8 (Build). Hear the rhythm guitar pick up speed.

**Move the accents.** Save your song, then select Champaign with PRESETS. Count 7/8 in groups of 3+2+2. In Easy, select Drums with SEL and tap upper 5 (Group). Set SEQ to LOOP. Select PHASE with OCT−/+ and play lower 14. Follow the five-step figure as it shifts against the fourteen-step bar.

During playback, PRESETS resets tempo, key, chords and amp settings at the next bar. The 12 styles use 16 steps in 4/4, 14 in 7/8 or 12 in 6/8.

### Chain verses and choruses / Song

Each section lasts four bars, with one chord per bar. Song chains up to eight A/B entries. Repeated letters share edits. Try A A B A B B for a 24-bar form. Lower 11 cues Auto from the start of the chain. Lower 12 requests a fill. Section changes land on the next bar during playback.

**Keep a riff.** While it plays, press EDIT six times from the main screen to open Generator. FX pins the riff to all four bars of this section. SEL unpins it. PHRASE SAVED confirms the edit. Save the song separately.

**Record a line.** Select a track with SEL. In Amp, ENV toggles Rec 1 bar and Rec 4 bars. Press REC to enter Keys and play. Attacks snap to sixteenths. In one-bar mode your first note replaces the entire section on that track with a repeating bar. Four-bar mode replaces each bar you play into. Press REC again to finish if REC is still lit.

**Repair a step.** In Steps, use K1 for the bar, a lower key for the step and an upper key to enter a note. K2 can also select Rest for silence or Auto for the generated part. A live riff overrides Gtr 1 steps until you drop it with HOME.

### Save or load a song / Memory

Stop and press SAVE. In Memory, a dot below a slot number means it’s in use. Select a slot with lower keys 1–8 or SELECT. HOME exits.

**Save** · Press SAVE again. At SAVE AGAIN TO REPLACE, press SAVE once more to overwrite. Wait for SONG SAVED. If you see SAVE ERROR, leave the unit on and try a free slot.

**Load** · Save your current work first. In Memory, select the slot and press PLAY/STOP. Look for SONG LOADED. Press PLAY/STOP again to listen.

## 04 / Installation and recovery

**Package ID** `FM-1_8973000503` · **Release candidate** 0.5.3 RC1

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

## 05 / The 12 presets

Turn PRESETS to choose an arrangement. Each one has its own tempo, chords, drum groove and guitar tone. While playing, the change lands at the next bar.

| PRESETS | BPM | Meter | Sound | Musical reference |
| --- | ---: | :---: | --- | --- |
| Urbana | 94 | 4/4 | Two clean guitars trade open arpeggios, leaving space for each other. | American Football (first album) |
| Kansas City | 168 | 4/4 | Palm-muted guitars, driven power chords and a punchy snare push the verse forward. | The Get Up Kids (Four Minute Mile) |
| Champaign | 142 | 7/8 | A 3+2+2 pulse with interlocking picked guitar and syncopated bass. | Braid |
| Oak Park | 181 | 4/4 | Short, asymmetric guitar calls and abrupt gaps over a half-time verse snare. | Cap’n Jazz |
| Seattle | 113 | 4/4 | Dark, sparse verse guitar opens into sustained power chords in the chorus. | Sunny Day Real Estate |
| Austin | 78 | 6/8 | Slow, roomy arpeggios; the kit enters gradually. | Mineral |
| Milwaukee | 154 | 4/4 | Bright, crunchy guitar with a tight, partly palm-muted pulse. | The Promise Ring |
| Denver | 101 | 4/4 | Spacious clean chords, soft drums and occasional triplet-like guitar replies. | Christie Front Drive |
| Westport | 129 | 4/4 | Darker overdrive, clipped guitar strokes and syncopated low end. | Boys Life |
| Madison | 148 | 4/4 | A rising and falling lead, bass octave lifts and a steady backbeat. | Rainer Maria |
| Chicago | 126 | 7/8 | Bright, low-drive guitar with room around an offset drum groove. | Joan of Arc |
| Brooklyn | 161 | 4/4 | Heavy palm mutes and high drive; a half-time verse opens into fuller strumming. | Texas Is the Reason |
