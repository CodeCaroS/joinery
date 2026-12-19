# joinery brand

![The joinery logo in light and dark, the mark and the app icon](preview.png)

## The idea

joinery is about how parts fit together. The j of the logo is built from two boards: a stem and a foot. Where they meet sits the joint, the only orange piece. Everything else stays navy, so the eye goes to the joint, the way the registry puts the relations between elements first.

The other letters are Archivo ExtraBold, turned into outlines so the logo needs no font.

## Files

| File | Use |
|---|---|
| `joinery-logo.svg` | Logo on light backgrounds (README, docs, website) |
| `joinery-logo-dark.svg` | Logo on dark backgrounds |
| `joinery-logo-black.svg`, `joinery-logo-white.svg` | One color only: print, stamps, embossing |
| `joinery-logo.png` | Logo as an image, 1200 px wide |
| `joinery-mark.svg`, `joinery-mark-dark.svg` | The j alone, where the name is already written next to it |
| `joinery-icon.svg`, `joinery-icon-light.svg` | Square app icon: navy tile or white tile |
| `joinery-icon-512.png`, `apple-touch-icon.png` | Icon as PNG (512 and 180 px) |
| `favicon.svg`, `favicon.ico` | Browser tab (the ICO holds 16, 32 and 48 px) |
| `joinery-social.png` | GitHub social preview, 1280 × 640 (Settings → General → Social preview) |

The app icon has its own 16-unit grid, so at 16 px every board is exactly 3 pixels wide, with 2 pixels between dot and stem, and stays sharp.

## Colors

| Name | Hex | Use |
|---|---|---|
| Deep Navy | `#14213D` | Letters, boards, dark tiles |
| Signal Orange | `#FCA311` | The joint, and nothing else in the logo |
| Light Grey | `#E5E5E5` | Quiet surfaces next to the logo |
| White | `#FFFFFF` | Background; letters on dark |
| Black | `#000000` | One-color version |
| Dark Amber | `#A65F00` | Orange text on white (4.5:1); the orange itself is too light for text |

## Rules

- Keep space around the logo at least as wide as the joint square.
- Smallest size: 16 px tall for the logo, 16 px for the icon.
- The joint stays orange in color versions and is never moved, rotated or used as a bullet. One-color versions cut a thin gap around it, so the joint still reads without color.
- No shadows, gradients or outlines; don't set "joinery" in another font next to the mark.

`build.py` makes every SVG from the font, so a change happens there, not in the files.
