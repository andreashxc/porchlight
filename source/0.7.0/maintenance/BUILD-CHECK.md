# Physical build check · 0.6.7

Static reproduction from the [source snapshot](https://github.com/andreashxc/porchlight/tree/9c91f5205b6317e83d0830188decd486ca686038/source/0.6.7), 24 December 2026. The application and loader were compiled and linked. The standard release check stopped before packaging. No hardware or emulated playback was involved.

## Inputs and result

The 29 firmware files, build.sh, audit.py, CLIPS.tsv and 30 drawing inputs matched 62 Git blobs. [STATIC.json](STATIC.json) records the computed ID F95F6850 and the independent SHA-256 checks. The [platform inventory](../UPSTREAM.tsv) matched the 830 Git blob IDs and sizes in the two pinned trees. 159 files were checked locally. The remaining inventory includes unrelated targets.

For the partial build, the pinned platform directory contained the verified files rather than a complete Git checkout. The script build.sh requires Git metadata and was not used here. Its underlying command `python3 "$FM1_BASE/tools/build.py" firmware --release 0.6.7-lead2` ran in a fresh source copy on Linux x86-64 with Python 3.12, Pillow 13.0.0, no FM1B overrides, the SDK described below and JieLi 20260730.1 matching tools/toolchain.lock. The warning in device/main_fm1.c:1490 concerned an unused supply_t variable.

| Stage | Bytes | SHA-256 |
|---|---:|---|
| Application | 581144 | f555b0a87492ecf4f08a19f008cb3f52fd95f33bc4442adafeb9ab0e3ebde9ec |
| Update loader | 13739 | abc0d7e0c7a8db08bfa27aa72cbcf57209dbfb07e6341270e0b84be085c238bc |
| In-memory package comparison | 616895 | 34392ddcccceab4d092fdc2bd92330c64deb70307cd4c3780b66bb4a72e2aea0 |

The slot holds 581564 bytes, leaving 420 bytes. Static SRAM allocation is 434944 of 475136 bytes, leaving 40192 bytes. No vendor radio library was selected. Neither linked ELF has a named unresolved symbol or any of the seven Bluetooth markers in tools/build.py.

**Verification boundary.** The [stock check](https://github.com/charlesvestal/fm1-base/blob/72e48cbb3021f0ad5ceaaf922dd0c6d02d003ca2/tools/build.py#L1804) stopped on a missing import of [tools/romref.py](https://github.com/charlesvestal/fm1-base/blob/72e48cbb3021f0ad5ceaaf922dd0c6d02d003ca2/tools/romref.py) in the partial copy. The pinned tree lists 2456 bytes, Git blob 572db0e7e524faa9d4a5f896a03f121079b41dcc. No replacement or stub was used. The original packaging functions in tools/fm1pkg_make.py were used separately in memory to compare hashes of the package representation with the archived digest. No installer was saved. The digest matched. This does not complete the ROM reference check, subsequent validation or the installation simulation. Use the unmodified [clean checkout procedure](../BUILD.md) to perform those checks. The simulated installer sources tests/install_test.py, bsp/tests/install_fast_test.py and bsp/tests/ldr_pipe.c were checked against their Git blob IDs. The C harness passed syntax checking only.

## JieLi components and attribution

Source of the package inputs: [JieLi AC79 AIoT SDK, d179b4484759423312073f5fbb232501aa491047](https://gitee.com/Jieli-Tech/fw-AC79_AIoT_SDK/tree/d179b4484759423312073f5fbb232501aa491047), Zhuhai JieLi Technology. The [repository license](https://gitee.com/Jieli-Tech/fw-AC79_AIoT_SDK/blob/d179b4484759423312073f5fbb232501aa491047/LICENSE) matches [Apache 2.0](../licenses/Apache-2.0.txt) byte for byte. Both platform licensing guides identify these exact inputs as Apache 2.0. The complete SDK tree response contained 17360 entries. No root NOTICE or separate NOTICE under cpu/wl82/tools was located. The two network component notices found belong to uC-HTTPc, outside this build.

| Relative to cpu/wl82/tools | Bytes | Upstream Git blob | Role |
|---|---:|---|---|
| uboot.boot | 14536 | 1cc0f0131b81de404dadd413c414c28da7e5573f | Standard SPL, own record at 0xA0 in flash.bin |
| cfg_tool.bin | 383 | e197b6dbe4e983c0b2f2b87a8d8159f665314aa9 | Configuration after the app slot at 0x920DC |
| cfg/eq_cfg_hw.bin | 655 | 3917b5662ef800a4087d91e82873f2610479cd26 | Nested default EQ configuration at 0x9229B |

All three SHA-256 values were measured and matched [BUILD.md](../BUILD.md). The original input files are unchanged. The [packager](https://github.com/charlesvestal/fm1-base/blob/72e48cbb3021f0ad5ceaaf922dd0c6d02d003ca2/tools/fm1pkg_make.py#L133-L187) applies container formatting to copies after linking. The SDK also supplies identical configuration blobs in loader_tools/cfg_tool.bin and AC791N_config_tool/eq_cfg_hw_mode0.bin respectively. No equivalent source rebuild of the SPL or original editor project for these settings was established.

The application and the BSP update loader link separately from these files. The application starts at the [existing board boot interface](https://github.com/hugelton/felucca-bsp/blob/135fe4ba3ae1c7988a0c95e41eda4cf22d556844/chip/crt0.S#L3-L7). The [BSP loader](https://github.com/hugelton/felucca-bsp/blob/135fe4ba3ae1c7988a0c95e41eda4cf22d556844/loader/ldr_core.c#L20-L23) leaves the installed SPL in place. Packaging the SPL and settings as independent vendor components is consistent with that design. The startup handoff and the [OTA record](https://github.com/hugelton/felucca-bsp/blob/135fe4ba3ae1c7988a0c95e41eda4cf22d556844/chip/ota.c#L319) are real dependencies. The separate records alone cannot settle the legal classification. No System Library exception is assumed.

Keep the full Apache license, applicable notices and change attributions alongside every future package. Retain per-file MPL and MIT terms, the original font notices and the CC0 credits. The combination is offered under the [documented terms](../NOTICES.md). The legacy build input still produces MIT metadata. Do not use that generated field as the terms for a new combined distribution. Provide the exact application source, BSP including loader, packaging scripts, licenses and accessible installation instructions alongside any future release.
