# Porchlight 0.6.7 · physical source companion

Maintenance tools for the [physical application](../firmware/) as of 24 December 2026. These scripts live outside the firmware build. They document how to work on the supplied snapshot. The historical converters remain [separate](../historical-tools/README.md).

## Offline checks

Run from this folder under Python 3.11+ with the three variables set to existing local directories. S is the pinned source/0.6.7, B the fm1-base checkout including its BSP, J the official SDK root. Use absolute paths. No program below downloads anything.

```sh
sha256sum -c SHA256SUMS
python3 -B audit_source.py "$S" --base "$B"
python3 -B probe.py "$S/firmware" "$B"
python3 -B test_edit.py "$S/firmware"
python3 -B audit_source.py "$S" --base "$B" --sdk "$J" --strict
```

The final command demands the entire 830-entry inventory plus the three package inputs and the SDK license. It is a conservative release check of pinned copies, including many files never compiled. A successful check alone cannot prove permission, continued availability or successful linking. A partial tree may still verify the ID. The [recorded check](STATIC.json) reflects the partial run. See [physical build evidence](BUILD-CHECK.md) for the linked outputs and the incomplete release check. In a split development checkout use --wrappers for the directory with build.sh, audit.py, UPSTREAM.tsv and LEAD2-INPUTS.sha256 and --artwork for artwork/. CLIPS.tsv remains in S.

probe.py uses GCC-compatible cc, no linker. Its panel test substitutes declarations for canvas/font functions and includes the actual plat.h, app.h and app.c. It uses -iquote to avoid shadowing the host's `<strings.h>`. Its -MM -MG probe enumerates headers in a host preprocessing pass. It cannot validate generated declarations, every target flag, assembly or runtime behavior. No file is executed from the checked tree. Use only trusted project source and toolchains.

## Editing path for the existing display

Work on a branch or disposable source copy. Keep all outputs outside the application folder until reviewed. The following commands demonstrate a no-change conversion. Both output directories must be new.

```sh
python3 -B display_source.py "$S/firmware" --export editable
python3 -B display_source.py "$S/firmware" --input editable --headers roundtrip
cmp "$S/firmware/art.h" roundtrip/art.h
cmp "$S/firmware/night_data.h" roundtrip/night_data.h
```

* covers.json has one object per original ID, a 16-color RGB565 palette and one row per scanline. Each lower-case hexadecimal digit selects a palette entry. IDs 1 and 13–16 have 240 × 80 pixels. IDs 2–12 have 156 × 52 pixels. The original on-device scaler is unchanged. The startup screen samples cover 1. Berwyn is ID 13 from the current header, including its reserved title area.
* display.json has 32 style records in canonical order. The three fonts each map character codes 32–122 to shared zero-based glyph records. Width, height, advance and top are in pixels. Coverage digits range from 0 to 3. Check all references when editing a shared glyph. The two small numeric tables retain their signed and unsigned ranges. Keep the OFL terms for the font material.
* Edit the JSON, then use --input with a new --headers destination. Only if necessary, add --reindex to try equivalent palette permutations when an arithmetic interval is exhausted. It validates the RGB565 value of every indexed position. The operation can fail for unrepresentable edits or overflow. Never truncate. A changed compressed length may exceed the historical flash budget. All changes require normal build and display QA before use.
* For nine additional scenes keep the supplied artwork/ sources, raw references and planes with their own encoder. For archived procedural backgrounds see firmware/app.c. Never replace the current headers with output from the old Lab16 tree.
* Keep the editable indexed representation and this adapter together. Preserve hand-edited inputs and the adapter revision when modifying the project. For the supplied snapshot the JSON is automatically recoverable from the headers. The adapter works on the native artwork and bitmap masks. It does not recover a high-resolution illustration, vector font or historical generator.

## Direct C maintenance

Use firmware/paint.h with the Color definition in color.h. Rows 3–18 correspond to stable one-based IDs 17–32. Each row has A–D in order. The four named byte fields in declaration order are gain, air, bass and hat. The latter two are packed fields. Consult color.h for their interpretation. Preserve stable IDs and the archived rows. The older Colors input differs in four rows and should never overwrite this table. This check validates structure and exact snapshot hashes. It makes no musical edits.

For firmware/bank.h, Clip records begin at the clips array, followed by the forecast lookup table and the opaque CC0 data. CLIPS.tsv is the encoded boundary and attribution ledger. Offset is measured from the start of data_pl. The row index is clip_id. The storage size is 17 bytes per 32 frames rounded up. The validator checks every boundary, packed hash and the final length without decoding. It does not provide waveform editing or assert that the original conversion scripts were recovered. If external edits become the working master, preserve those masters and any required preparation tools alongside the source.

## Build and notices

Follow the [build instructions](../BUILD.md) from the parent folder and read the [installation precautions](../INSTALL.md). See [source coverage](../PREFERRED-SOURCE.md) for open checks. Before building on a clean authorized host, remove inherited FM1B_* and X0X_* overrides from the build shell, in addition to the documented environment cleanup. For example, in a fresh Bash subshell before setting FM1_BASE and the documented paths, run `for key in ${!FM1B_@} ${!X0X_@}; do unset "$key"; done`. Check the exact upstream copies and SDK notices first. No installation is needed to test source completeness.

New companion tools and documentation, 2026 Porchlight contributors, GPL-3.0-only. See [the license](../LICENSE). Distributed without warranty to the extent permitted by law. Preserved materials retain their own notices under [the notices](../NOTICES.md) and [licenses](../licenses/). No authorization to redistribute third-party assets or proprietary tools is implied.
