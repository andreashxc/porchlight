# Source coverage and editing workflows

The build uses the committed headers. Compilation and the preferred form for making changes are different questions. This is the current inventory of this directory, not a certification of a binary distribution.

| Scope | Supplied | What remains to check |
|---|---|---|
| Application | All 29 inputs in firmware/, build.sh, audit.py and the exact hashes. | Verify a clean build using the committed sources, pinned source trees and documented tools. |
| Paint | color.h and paint.h. color.h refers to music/colors.txt. | No music/colors.txt or matching converter in this tree. Determine whether the maintained source is the C table or an external definition. Include the latter and its converter if used for editing. |
| Display | night.h, night_data.h, panel.png, font notices. | No separate style table, panel.py, art.py or font rasterization inputs here. Identify the current editable source of the styles and glyphs. Include the actual generators and inputs if used. |
| Instrument library | The same bank.h and CLIPS.tsv as 0.6.3, with attribution. | No verified bank preparation workflow for the final clip selection, including IDs 103–104, in this tree. Determine the actual editing process and supply the necessary sources and scripts if part of the covered work. |
| Artwork 1–13 | art.h, documented generated image hashes A–D and conversion history. | The original working images and old scripts/art-pack.py, tools/index.cpp, tools/artcode.py and Berwyn intermediates are absent here. Identify the preferred working form. Intermediate files that can be recreated automatically from included sources may be unnecessary. |
| Artwork 14–16 | Packed art.h and conversion record. | The historical tools/draw.cpp and packing workflow are absent here. Include the maintained drawing source and conversion tools if used to modify these scenes. |
| Artwork 17–25 | [Drawing code, palette parameters, index planes, raw reference images and encoder](artwork/README.md). | The nine raw planes and packed header were verified against the working copy. |
| External platform | [Exact Git trees, BSP loader, SDK identifiers and build commands](SOURCE.md). | Verify anonymous access and any local deltas. Establish the role of uboot.boot, cfg_tool.bin and cfg/eq_cfg_hw.bin. Identify preferred sources or an applicable exclusion where required. An SDK license alone cannot establish this. |

No original compiler, proprietary SDK binary, project backup or previous build output is bundled. Old chat logs, an ELF and an original link map are not automatically required by GPL section 1. General-purpose tools and automatically regenerable files are subject to the actual conditions in that section.
