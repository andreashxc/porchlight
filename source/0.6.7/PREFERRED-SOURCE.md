# Source coverage and editing workflows

The build uses the committed headers. Compilation and the preferred form for making changes are different questions. This is the current inventory of this directory, not a certification of a binary distribution.

| Scope | Supplied | What remains to check |
|---|---|---|
| Application | All 29 inputs in firmware/, build.sh, audit.py and the exact hashes. | Verify a clean build using the committed sources, pinned source trees and documented tools. |
| Paint | color.h, paint.h and [earlier editable parameters and converter](historical-tools/README.md#parameter-tables-and-project-export). | Four historical rows differ. Confirm the current editing workflow and supply the maintained definitions if edited externally. |
| Display | night.h, night_data.h, panel.png, font notices and the [historical style extension](historical-tools/Lab16/tools/art.py). | Identify the source for the additional 16 styles and the glyph workflow, including scripts/panel.py and font inputs if used to edit these tables. |
| Instrument library | The same bank.h and CLIPS.tsv as 0.6.3, with attribution. | No verified bank preparation workflow for the final clip selection, including IDs 103–104, in this tree. Determine the actual editing process and supply the necessary sources and scripts if part of the covered work. |
| Artwork 1–13 | art.h, [the earlier 12-scene header and packer](historical-tools/Lab16/tools/), [Lab 4 Berwyn converter](historical-tools/Lab4/tools/index.cpp), documented image hashes A–D and conversion history. | The Lab16 Berwyn differs. Confirm the later editable image input and the earlier artwork workflow, including scripts/art-pack.py if still used. Automatically regenerable intermediates may be unnecessary. |
| Artwork 14–16 | [Drawing and packing sources](historical-tools/Lab16/tools/), original input headers and [comparison](historical-tools/README.md#artwork-and-display-data). | The archived palettes and compressed ranges match all three. Keep the historical drawing order. |
| Artwork 17–25 | [Drawing code, palette parameters, index planes, raw reference images and encoder](artwork/README.md). | The nine raw planes and packed header were verified against the working copy. |
| External platform | [Exact Git trees, BSP loader, SDK identifiers and build commands](SOURCE.md). | Verify anonymous access and any local deltas. Establish the role of uboot.boot, cfg_tool.bin and cfg/eq_cfg_hw.bin. Identify preferred sources or an applicable exclusion where required. An SDK license alone cannot establish this. |

No original compiler, proprietary SDK binary, project backup or previous build output is bundled. Old chat logs, an ELF and an original link map are not automatically required by GPL section 1. General-purpose tools and automatically regenerable files are subject to the actual conditions in that section.
