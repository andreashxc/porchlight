# Historical tools for the 0.6.7 source preview

These are earlier editing inputs, converters and comparison programs. Keep them separate from the [application](../firmware/) and the [current web sources](../web-source/). The original relative paths inside the scripts assume their original working trees. Running them against the 0.6.7 tree could overwrite current data. The application build does not run these scripts.

[SHA256SUMS](SHA256SUMS) lists the exact contributed bytes and this note. From this directory, use `sha256sum -c SHA256SUMS` to verify the files. Original MIT notices and the DM Sans and Inter OFL texts are preserved. See the [distribution terms](../NOTICES.md) and [source coverage](../PREFERRED-SOURCE.md). This supplement does not certify complete Corresponding Source for a binary release.

## Artwork and display data

[Lab16/tools](Lab16/tools/) comes from `Porchlight-16-Lab.zip`, SHA-256 `4c43a2ca3af47fdb28be7fc3f35581b44ddc332ebb546e2203e6c3f82284da96`. The inputs under `old/firmware/` predate the 16-preset conversion.

- `artcode.py` reads the 12 earlier palettes and run-length data. `draw.cpp` draws the next four scenes in a fixed order. `art.py` combines them, packs the indices and appends four display styles. The historical directions in BUILD-LAB.md used g++ with -O2, the full drawing sequence and then art.py in a scratch tools directory with a generated subdirectory.
- The archived graphics patch against 0.5.3 yields art.h SHA-256 `630594f49b9f18e09d812de60ff86f3dddafb28d8ade42466d3beba34d49ec27`. The palette and compressed byte ranges match 0.6.7 for 1–12 and 14–16. **Scene 13 is an earlier Berwyn.** Its compressed range is 1,677 bytes versus 1,716 now. Preserve the full draw order, including the earlier Berwyn, for the subsequent drawings. See the [later Berwyn workflow](../ARTWORK-PROVENANCE.md).
- The same patch yields night_data.h SHA-256 `f4339fa86afb69b776a817ca9520d77bcf65e9a810667e02ea244009a0504716`. The current header adds 16 style rows at lines 19–34. All other lines match. The font rasterizer referenced by the header is a separate tool.

## Parameter tables and project export

[Colors](Colors/) comes from `Porchlight-Colors.zip`, SHA-256 `c2b5dd39601c615b42b33fe89395fe92100c263d2497942bba93cdb0a7f6a497`. Each included file matched its entry in the archive's CHECKSUMS.sha256.

- The final block of [compile.py](Colors/music/compile.py#L35-L41) converts [colors.txt](Colors/music/colors.txt) to paint.h. All 16 rows match the older header's parameters. Its SHA-256 was `22bdc12f2bd378e89f8a4ecfd9bd38615a8a45c66841ec3f7b484d15970b6c19`. The current header differs at lines 5, 11, 17 and 18, corresponding to one-based canonical IDs 19, 25, 31 and 32. Use [the current header](../firmware/paint.h) for this build. Earlier stages of that script reference other working files and write other tables. The companion pack.py operates on those tables, not on the instrument bank.
- [factory.c](Colors/qa/factory.c) exports 32 version-9 records in internal ID order. The archived and reviewed browser copies of factory.bin match at 71,168 bytes, SHA-256 `b582b12ba8684b6be3dad2415a089ea98512c5c2fb816c1a6f2312362f8cf82d`. Version and ID were checked at each 2,224-byte boundary. The original command and linked engine have not been independently reproduced.

## Separate browser components

- [band.c and build.sh](Colors/engine/) describe an earlier standalone instrument. The archived module and the reviewed browser module have the same seven export names and kinds. Their processor.mjs and band.mjs clients match. The archived module is 479,403 bytes, SHA-256 `50c194a52693b2829978c2232a6125cd8427926a6fc747c63b718e06eeab3584`. The reviewed module is 486,084 bytes. The included adapter alone cannot establish which engine and flags produced the later module.
- [Art1/qa](Art1/qa/) contains the original panel comparison sources from the Art1 application QA tree. The native panel implementation includes the later scenes. check.mjs compares native results to the browser fallback plus a scene overlay. The harness requires the original layout and external inputs. It is evidence of a comparison, not a verified build recipe for display.wasm. The separate full-panel renderer has its [own sources](../web-source/historical/).
- [Reviewed output hashes](../web-source/WEB-OUTPUTS.tsv) identify the browser targets. Neither these browser modules nor the project export is part of the FM-1 firmware build. The browser still references the legacy instrument and the fallback screen. Shipping the site requires evaluating those components separately.
