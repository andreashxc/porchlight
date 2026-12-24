# Pinned dependencies for the 0.6.7 application

[Build procedure](BUILD.md) · [Scope and missing forms](PREFERRED-SOURCE.md) · [Notices](NOTICES.md)

1. [Porchlight application](firmware/) in this directory. The release input for the build tool is 0.6.7-lead2. [Build wrapper](build.sh) and [offline audit](audit.py).
2. [fm1-base 72e48cbb3021f0ad5ceaaf922dd0c6d02d003ca2](https://github.com/charlesvestal/fm1-base/tree/72e48cbb3021f0ad5ceaaf922dd0c6d02d003ca2) including the [package builder](https://github.com/charlesvestal/fm1-base/blob/72e48cbb3021f0ad5ceaaf922dd0c6d02d003ca2/tools/fm1pkg_make.py).
3. [felucca-bsp 135fe4ba3ae1c7988a0c95e41eda4cf22d556844](https://github.com/hugelton/felucca-bsp/tree/135fe4ba3ae1c7988a0c95e41eda4cf22d556844) at fm1-base/bsp. Include [loader/](https://github.com/hugelton/felucca-bsp/tree/135fe4ba3ae1c7988a0c95e41eda4cf22d556844/loader) and tests/. A source ZIP of the parent alone omits the submodule.
4. [JieLi SDK d179b4484759423312073f5fbb232501aa491047](https://gitee.com/Jieli-Tech/fw-AC79_AIoT_SDK/tree/d179b4484759423312073f5fbb232501aa491047). The packager uses the SPL boot file and two configuration inputs. Hashes and locations are in BUILD.md. BLE is disabled and Wi-Fi is unset. The archived configuration does not select the vendor radio libraries.

[UPSTREAM.tsv](UPSTREAM.tsv) lists 683 platform files and 147 BSP files with Git blob IDs. 156 files were independently checked against the available local copies. A dash indicates that no local SHA-256 was measured. Use full checkouts. This inventory is not itself the upstream source. A clean build and end-to-end verification of public retrieval are outstanding.

The 128-file build identifier covers 27 application inputs and 101 platform files. It excludes the packager, loader and SDK. No binary or generated release metadata is offered here. If this software is later distributed as object code, the corresponding version of the full source and applicable installation information must be made available under the applicable license terms.
