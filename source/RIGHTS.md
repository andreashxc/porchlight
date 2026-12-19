# Distribution review · private only

Reviewed package: Porchlight 0.5.3 RC1, build `9AD63BC2`, package `FM-1_8973000503`, SHA-256 `7331ede82cf3fe66ea1e7ccbefaf60d3d8d9be1d7e62209dfe6421b1ac5c610e`. This review does not grant a new license or approve public distribution.

## Open: preset illustrations

All 12 preset graphics match the firmware data. Eleven can be traced pixel-for-pixel to two model-generated sheets. Urbana matches the early Porchlight artwork, but one earlier conversion is not fully reconstructed. The creation record mentions the American Football LP1 cover as a visual reference. It does not establish that the original photo was uploaded or copied. The complete generation inputs and permissions for any third-party images used have not been established. Review the actual inputs and compare Urbana with the LP1 photo before release. If the record cannot resolve the question, use independently made artwork. Apply this review to the embedded art, guide illustrations derived from it, screenshots and preview videos. Do not extend the code's MIT terms to images by default.

## Audio: provenance documented

The 103 direct clips map to pinned CC0 libraries. The five Keyboardia inputs map to exact delivered files with [CC0 declarations](https://github.com/adewale/keyboardia/blob/aa67598560f8eaf2509a3ad4bc73edee2f8bea8a/app/public/instruments/LICENSE.md); the four underlying libraries also publish CC0 terms. Their exact historical conversion recipes are not known. [CC0](https://creativecommons.org/publicdomain/zero/1.0/legalcode) does not require reproducing those recipes; this gap limits claims about the historical masters, not what the identified CC0 terms allow. Retain [credits](CREDITS.md). Do not claim master-level proof or blanket coverage by the MIT code license.

## JieLi: three verified SDK files

The shipped `uboot.boot`, `cfg_tool.bin`, and `cfg/eq_cfg_hw.bin` match the pinned [AC79 SDK](https://gitee.com/Jieli-Tech/fw-AC79_AIoT_SDK/tree/d179b4484759423312073f5fbb232501aa491047/cpu/wl82/tools) byte for byte. The SDK root provides Apache-2.0, and both [fm1-base](https://github.com/charlesvestal/fm1-base/blob/72e48cbb3021f0ad5ceaaf922dd0c6d02d003ca2/LICENSING.md) and [felucca-bsp](https://github.com/hugelton/felucca-bsp/blob/135fe4ba3ae1c7988a0c95e41eda4cf22d556844/LICENSING.md) identify these three as Apache-2.0. The review found no separate terms for these files; no independent per-file vendor confirmation was obtained. Ship the full Apache text and applicable notices. Do not extend this finding to the full SDK, vendor tooling, radio libraries, stock firmware or recovery images.

## MPL: corresponding source and delivery

Give recipients of the binary the MPL text and clear, free access to the exact covered sources. Include both pinned trees: [fm1-base at 72e48cb](https://github.com/charlesvestal/fm1-base/tree/72e48cbb3021f0ad5ceaaf922dd0c6d02d003ca2) and [felucca-bsp at 135fe4b, including its update loader](https://github.com/hugelton/felucca-bsp/tree/135fe4ba3ae1c7988a0c95e41eda4cf22d556844). The base repository's automatic ZIP does not supply the contents of the BSP submodule. Preserve the two NOTICE files and original license headers, and include any local modifications to covered files if a future build makes them. Keep a backup of the covered sources to serve if upstream becomes unavailable. See [MPL 2.0 §3](https://www.mozilla.org/en-US/MPL/2.0/#responsibilities).

## Release checklist

- Resolve art provenance or replace affected art, and check contributor authority for original code and arrangements. Preserve the existing MIT text and the third-party Apache, MPL and OFL texts; pin font inputs before regenerating masks.
- Prepare one ZIP with the checked FWSC, checksum, source-access instructions, credits and applicable licenses. Check anonymous access to both MPL source revisions and verify that every public download route, including a direct firmware installer, makes the notices and source available.
- Startup, audio, song retention after power-off and recovery on hardware are separate release checks. A verified write and readback on one unit do not establish those outcomes.
- Keep internal reports, device identifiers, backups, raw reads, SDK caches, logs, credentials and rollback images out of public distribution.
