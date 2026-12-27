# Pinned dependencies for the 0.7.0 application

[Build procedure](https://github.com/andreashxc/porchlight/blob/v0.7.0/source/0.7.0/BUILD.md) · [Scope and missing forms](https://github.com/andreashxc/porchlight/blob/v0.7.0/source/0.7.0/PREFERRED-SOURCE.md) · [Notices](https://github.com/andreashxc/porchlight/blob/v0.7.0/source/0.7.0/NOTICES.md)

1. [Porchlight application](https://github.com/andreashxc/porchlight/blob/v0.7.0/source/0.7.0/firmware) in this directory. Use the exact internal build argument in build.sh. The output is renamed for distribution without changing the bytes. [Build wrapper](https://github.com/andreashxc/porchlight/blob/v0.7.0/source/0.7.0/build.sh) and [offline audit](https://github.com/andreashxc/porchlight/blob/v0.7.0/source/0.7.0/audit.py).
2. [fm1-base 72e48cbb3021f0ad5ceaaf922dd0c6d02d003ca2](https://github.com/charlesvestal/fm1-base/tree/72e48cbb3021f0ad5ceaaf922dd0c6d02d003ca2) including the [package builder](https://github.com/charlesvestal/fm1-base/blob/72e48cbb3021f0ad5ceaaf922dd0c6d02d003ca2/tools/fm1pkg_make.py).
3. [felucca-bsp 135fe4ba3ae1c7988a0c95e41eda4cf22d556844](https://github.com/hugelton/felucca-bsp/tree/135fe4ba3ae1c7988a0c95e41eda4cf22d556844) at fm1-base/bsp. Include [loader/](https://github.com/hugelton/felucca-bsp/tree/135fe4ba3ae1c7988a0c95e41eda4cf22d556844/loader) and tests/. A source ZIP of the parent alone omits the submodule.
4. [JieLi SDK d179b4484759423312073f5fbb232501aa491047](https://gitee.com/Jieli-Tech/fw-AC79_AIoT_SDK/tree/d179b4484759423312073f5fbb232501aa491047). The packager uses the SPL boot file and two configuration inputs. Hashes and locations are in BUILD.md. BLE is disabled and Wi-Fi is unset. The archived configuration does not select the vendor radio libraries.

[UPSTREAM.tsv](https://github.com/andreashxc/porchlight/blob/v0.7.0/source/0.7.0/UPSTREAM.tsv) lists 683 platform files and 147 BSP files with Git blob IDs. 156 files were independently checked against the available local copies. A dash indicates that no local SHA-256 was measured. Use full checkouts. This inventory is not itself the upstream source. A clean build and end-to-end verification of public retrieval are outstanding.


The inventory at the end of the previous section is historical. Keep both platform and loader source with the distribution. See web-source/FM1-EMU.md and the project source coverage notes.

See the [source supplement](https://github.com/andreashxc/porchlight/blob/v0.7.0/source/0.7.0-support/README.md) and [25 conversion checks](https://github.com/andreashxc/porchlight/blob/v0.7.0/source/0.7.0-support/art-verified.tsv). Use the final perspective correction for Berwyn (13) and After Dark for Worcester (21). Earlier variants remain in the historical record only.
