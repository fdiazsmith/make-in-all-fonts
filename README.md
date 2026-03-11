# Make In All Fonts

A Figma plugin that takes a selected frame and generates a copy of it in every installed font on your system — organized into classified groups for quick visual comparison.

## What it does

1. Select a frame containing text layers
2. The plugin classifies all your installed fonts into groups (Serif, Sans, Script, Display, Monospace, etc.) with subgroups (e.g. Sans > Geometric > Rounded)
3. Pick which groups to generate
4. Hit "Make In All Fonts" — the plugin clones your frame for each font, swaps all text to that typeface, and lays them out in labeled grid clusters

Each cluster is labeled with its classification and font count. Each frame clone is labeled with the font family name. Font style matching is preserved where possible (Bold stays Bold, etc.).

## Font classification

Fonts are tagged using keyword heuristics on the family name. A font can receive multiple tags, which combine into subgroups:

Serif, Sans, Mono, Slab, Script, Handwritten, Display, Decorative, Blackletter, Grotesque, Humanist, Geometric, Rounded, Condensed, Wide, Pixel, Stencil, Brush, Calligraphic, Inline, Outline

For example, "Nunito Sans" would be classified as `Sans > Geometric > Rounded`.

## Setup

```bash
npm install
npm run build:watch
```

In Figma: Plugins > Development > Import plugin from manifest > select `manifest.json`

## Stack

- React + TypeScript + Webpack
- Tailwind CSS + shadcn/ui
- Figma Plugin API
