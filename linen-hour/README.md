# Linen Hour

Crochet pattern brand: five PDF patterns ("The Hours" collection), a brand sheet and shop images.

- `output/`: the finished PDFs and square listing images.
- `build/`: the files that make them.
  - `calc.py`: every stitch count and measurement, with checks.
  - `content.py`: the pattern text.
  - `scenes.py`: the painted-style scenes on the covers and shop images.
  - `art.py`: the logo, schematics, charts and diagrams.
  - `build.py` and `brand.py`: page layout.
  - `fonts/`: Cormorant Garamond and Jost (SIL Open Font License).

To rebuild after a change, run `python3 build.py` from `build/`. It needs Python with `pypdf`, plus Node with Playwright's Chromium.

Before selling:
- Test-make every pattern and correct the yarn amounts.
- Put the shop email in `CONTACT` in `build.py`.
- Change `VERSION` to `v1.0`.
