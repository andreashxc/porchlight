# Nine original scenes · presets 17–25

This directory contains the selected A artwork only. A identifies the design choice for each city across all four arrangements. [Visual references](SOURCES.md) date from the concept round. The historical notes may mention alternatives.

In a disposable copy of this directory, run the checks below. The first validates the raw 240 × 80 RGB565 reference planes and writes the index planes and palette settings. The second packs the nine scenes. Neither tool fetches inputs.

```sh
node draw.cjs
python3 -B encode.py
cmp scenes.h ../firmware/scenes.h
```

Work from a copy beside firmware/ for the comparison. See [provenance](../ARTWORK-PROVENANCE.md).
