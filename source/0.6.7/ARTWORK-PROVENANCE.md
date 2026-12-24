# Porchlight display artwork

The 16 backgrounds in 0.6.3 Lab 4 are also the first 16 in the 25-preset edition. Thirteen come from four AI-generated project images. The other three were drawn with project code. Art1 introduces nine project drawings in place of the generic skylines used in Turn2. The seven archived projects retain their skyline renderer.

The project team selected, adapted and integrated the artwork. The available records support a project credit. They do not identify a separate illustrator for each scene. The names in the music column identify listening references. They imply no authorship or endorsement by those artists.

## The original 16

The table identifies the actual image region or drawing routine. Coordinates start at the top left and use width × height + x + y. The intermediate PNGs are in the 0.3 archive’s `dist/` directory. For rows 2–12 the visible scenes are described without attributing them to any particular album, photographer or location. The surviving records do not establish more specific visual references for these rows.

| No. | Preset | Music | Source and intermediate | Scene and documented context |
| ---: | --- | --- | --- | --- |
| 1 | Urbana | American Football | A · full → `urbana.png` | Lit porch at dusk. The house on American Football’s first album is the documented reference. |
| 2 | Kansas City | The Get Up Kids | B · 1536x512+0+0 → `kansas.png` | Sunset, a van and a garage. The source title names Kansas City. |
| 3 | Champaign | Braid | B · 1536x512+0+512 → `champaign.png` | Rain, lamps and a water tower. The source title names Champaign. |
| 4 | Oak Park | Cap'n Jazz | C · 718x235+3+3 → `style3.png` | Bridge and graffiti at sunset. |
| 5 | Seattle | Sunny Day Real Estate | C · 718x235+727+3 → `style4.png` | Lightning over a forest lookout. |
| 6 | Austin | Mineral | C · 718x235+1451+3 → `style5.png` | A lone tree at sunset. |
| 7 | Milwaukee | The Promise Ring | C · 718x235+3+244 → `style6.png` | Ice cream stand with a striped awning. |
| 8 | Denver | Christie Front Drive | C · 718x235+727+244 → `style7.png` | Mountains reflected in a lake. |
| 9 | Westport | Boys Life | C · 718x235+1451+244 → `style8.png` | Freight train passing silos. |
| 10 | Madison | Rainer Maria | C · 718x235+3+485 → `style9.png` | Red canoe at an autumn shoreline. |
| 11 | Chicago | Joan of Arc | C · 718x235+727+485 → `style10.png` | Elevated train at night. |
| 12 | Brooklyn | Texas Is the Reason | C · 718x235+1451+485 → `style11.png` | Suspension bridge against a red sky. |
| 13 | Berwyn | Owen | D · full → `cover12.idx` | Washer door and acoustic guitar strings. The project notes name the [World’s Largest Laundromat](https://www.worldslargestlaundromat.com/). |
| 14 | Logan Square | Into It. Over It. | `draw.cpp` · `logan()` → `cover13.idx` | Eagle atop the [Illinois Centennial Monument](https://www.choosechicago.com/listing/illinois-centennial-monument/). The notes also cite the song “Logan Square”. |
| 15 | Wicker Park | Owls | `draw.cpp` · `wicker()` → `cover14.idx` | A train at [Damen](https://www.transitchicago.com/station/damo/). The notes link Owls to [Wicker Park Fest 2014](https://www.dnainfo.com/chicago/20140515/wicker-park/wicker-park-fest-2014-headliners-include-owls-lydia-loveless-more/). |
| 16 | Elgin | Tuesday | `draw.cpp` · `elgin()` → `cover15.idx` | Clock tower across the water. The notes connect Tuesday to former members of Slapstick from the Elgin area. |

## Selected additions for Art1

The Porchlight project produced the nine designs programmatically with the drawing routines in `draw.cjs`. The approved files are the **A** variants of the nine-city study. The letter identifies the artwork choice across all arrangements. These are original pixel scenes. The drawing routines use geometry, palettes and deterministic texture. Album and song titles below explain creative references. The encoder takes no album scans or music files as inputs.

| No. | City | Artist reference | Design and context | Native file |
|---:|---|---|---|---|
| 17 | Lawrence | The Appleseed Cast | [Owl and river · Low Level Owl, Vol. 1](https://deepelmrecords.bandcamp.com/album/low-level-owl-vol-1) | `17-Lawrence-A.rgb565` |
| 18 | Mesa | Jimmy Eat World | [Desert flight · Goodbye Sky Harbor, Phoenix](https://music.apple.com/us/album/clarity-bonus-track-version/718997679) | `18-Mesa-A.rgb565` |
| 19 | Yardley | Algernon Cadwallader | [Imaginary fountain · Spit Fountain](https://algernoncadwallader.bandcamp.com/album/fun) | `19-Yardley-A.rgb565` |
| 20 | Lehigh Valley | Snowing | [Bethlehem steelworks in snow · Snowing](https://squareofoppositionrecords.bandcamp.com/album/i-could-do-whatever-i-wanted-if-i-wanted) | `20-Lehigh-Valley-A.rgb565` |
| 21 | Worcester | The Hotelier | [Triple-decker and flowers · Among the Wildflowers](https://thehotelier.bandcamp.com/album/home-like-noplace-is-there-2) | `21-Worcester-A.rgb565` |
| 22 | St Louis | Foxing | [Gateway Arch and seabird · The Albatross](https://foxingtheband.bandcamp.com/album/the-albatross) | `22-St-Louis-A.rgb565` |
| 23 | Scranton | Tigers Jaw | [Electric City and pizza · Tigers Jaw](https://tigersjaw.bandcamp.com/album/tigers-jaw) | `23-Scranton-A.rgb565` |
| 24 | Torrance | Joyce Manor | [Lifeguard tower · Catalina Fight Song](https://joycemanor.bandcamp.com/album/never-hungover-again) | `24-Torrance-A.rgb565` |
| 25 | Philadelphia | Modern Baseball | [Row houses and graduation cap · Your Graduation](https://modernbaseballpa.bandcamp.com/album/youre-gonna-miss-it-all) | `25-Philadelphia-A.rgb565` |

Each file stores 240 × 80 little-endian RGB565 pixels, before UI text and shading. The original drawing code and mask reproduced the approved files exactly. The [artwork directory](artwork/) contains the selected planes, palette records and checksums. The encoder reconstructs the deterministic title-area mask at display time and range-codes the remaining indices using the preceding coded index and the pixel above. The nine streams occupy 11,075 bytes plus 362 bytes of palette, offsets, seeds and parameters. Run `python3 encode.py` inside the kit’s artwork folder and compare scenes.h to ../firmware/scenes.h. The intermediate planes are the editable inputs to this encoding step.

## Image sources

The archived files are identified by their original filenames and SHA-256 hashes. The project’s asset library marks each as model-generated. These are the image outputs used by the project. Their metadata does not list the generation inputs.

| Key | Generated file | Dimensions | SHA-256 |
| --- | --- | --- | --- |
| A | Glowing porch beneath a Midwestern dusk.png | 2172 × 724 | `1569006b74cbc9de6e8af1af442f2c2a63bf0134392307460d0b8421a4bbb0ef` |
| B | Kansas City Sunset, Champaign Rain.png | 1536 × 1024 | `4646b1891a9bd8bc59fc5bdca3125ee77f33a15a198bc7bb6fa99d858ba38bbf` |
| C | Nine nostalgic pixel-art landscapes.png | 2172 × 724 | `f64ceb45b04af001397170ff85c6cf3c6bb708b5659e13ab2791adcfd1df973e` |
| D | Silver washer guitar pixel banner.png | 2172 × 724 | `05cea5b4bd5c1a512b07ed7acf531357ff1a27daa8806c8f39f256ad032dab09` |

## How the pixels were verified

These are reproducible conversions found in the audit. Exact matches establish a path to the stored pixels. They cannot identify an unrecorded historical command or prompt.

1. **Urbana.** FFmpeg 7.1.6, `-vf scale=240:80:flags=lanczos -f rawvideo -pix_fmt rgb565le`, reproduces all 19,200 words of the early 0.1 and 0.2 arrays from A. Raw SHA-256 is `fd0b7d8d753aaaa8ed5c4869c286d5e022ea93dcc6a18c6d5e4012d7d4e415cf`. Expanding the three channels by left shifts of 3, 2 and 3 bits and using ImageMagick `+dither -colors 248` reproduces the RGB pixels of `urbana.png`. This resolves the conversion gap recorded in the [0.5.3 review](https://github.com/andreashxc/porchlight/blob/ef6612fc3afc1d4b787e9308536644f3090c0b46/source/RIGHTS.md).
2. **Kansas City through Brooklyn.** Crop B or C as listed, then apply `+repage -resize 240x80!` in ImageMagick 7.1.1-43. For B also apply `+dither -colors 240`. The decoded RGB values match all eleven 0.3 PNGs.
3. **Packing the first twelve.** The 0.3 script `scripts/art-pack.py` reproduces its header byte for byte. It resizes Urbana to 240 × 80 and the others to 156 × 52, quantizes to 16 colors without dithering and packs the low index first in each byte. Unpacking the 0.5.3 run-length stream returns those same palettes and indices. The later context encoder preserves them. On screen the smaller planes expand by nearest-neighbor lookup to 240 × 80.
4. **Berwyn.** The original 16-preset drawing and the Lab 2 revision precede the current image. For Lab 3, divide D into 240 × 80 cells. Round each source boundary to the nearest integer with half values rounded up. Take the integer floor of the mean of each channel in each cell. This reproduces all 57,600 bytes of `tools/asset.rgb`. The archived `tools/index.cpp` maps colors to a fixed palette, reserves the left field and snaps six strings to the grid. Its 19,200 index bytes match `tools/cover12.idx` and the current compressed plane.
5. **Logan Square, Wicker Park and Elgin.** The archived 16-preset kit’s `tools/draw.cpp` draws these scenes with primitives and no raster input. Running the full program in its original order with g++ 14.2, glibc and `-O2` preserves the random sequence. The three resulting index planes, packaged using the project palette and `tools/artcode.py`, match Lab 1 through Lab 4 and the 25-preset edition.
6. **Display check.** All 16 original and seven archived backgrounds match Turn2 byte for byte. The Art1 drawing function matched all 172,800 pixels of the nine selected backgrounds. The standalone web emulator loaded the Art1 image at STOP and matched the nine approved title previews in RGB565. The connected view draws artwork locally. A Turn2 device can therefore show its earlier skyline while the Art1 interface displays the new illustration.

## Visual references and permissions

The creative brief names the house on [American Football’s first album](https://www.polyvinylrecords.com/products/american-football-american-football). Polyvinyl credits Chris Strong for the original album photography and layout. That credit belongs to the album. The available evidence establishes visual inspiration for Urbana and does not establish that the album photograph was supplied to the generator or copied. Berwyn’s laundromat reference likewise establishes the subject only.

The owner reports that the team did not insert existing album covers as-is. The earlier brief asked for original interpretations. The available project records show no evidence that an album cover was inserted as-is. A shared subject or a reference to an album is not proof of copying. The missing input logs for A–D limit what can be independently established about every generation step. No license to any external album artwork is asserted.

The conversion notes above record earlier work. For this source snapshot, the packed art.h has the same Git blob ID as the published 0.6.3 source. The selected artwork for 17–25 was separately verified against the stored planes and the packed scenes.h. See [the evidence summary](PROVENANCE.md).
