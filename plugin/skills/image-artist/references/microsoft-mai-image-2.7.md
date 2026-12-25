# MAI-Image-2.7

`microsoft/mai-image-2.7`. The retoucher. Best pick when one property changes and the rest must hold: colour, material, a line of text, an object to remove. Also a sober photographer and poster maker.

## Structure

Keep prompts dense and short: its context is small, and a long brief dilutes the instruction.

**Edit**, in three parts:

> Change only [target and where it is] from [current state] to [new state]. Keep [geometry, material, text, framing]. Allow [shadow, reflection] to adapt only as required.

The third part matters. If an object moves, its shadow must follow; if nothing may adapt, the result looks pasted on.

**Generation**:

> Create a [deliverable]. Put [subject] at [location], [size]. Camera at [height and angle]. [Light: direction, size, quality], shadow falling [where]. Reserve [area] for [copy]. Exclude [elements].

## What it responds to

- **Retouching vocabulary**: hue without touching the lightness gradient, satin or brushed finish, contact shadow, rim light, spill, grain direction.
- **"Camera left" and "camera right"** for light. "Left" alone is ambiguous when there is a person.
- **The name of the process**: "screenprinted poster", "35mm flash photo", "editorial architectural photograph".
- **A blank label asked for explicitly**, or it may invent small branding.

A simple recolour needs no essay: "Change the red leaves to green" already works. Add detail only to aim for a specific finish.

## Text

Quote the old and the new string and locate the line:

> Replace only the lower line on the curved label, "COASTAL BLEND", with "NIGHT HARVEST". Match the lettering style, scale, curvature and perspective. Keep "TIDELINE" and the copper divider in place.

## References

"Photo 1", "photo 2", five at most. One role each, with what to leave behind: "Use photo 3 only for its low warm side light. Exclude its radio, props and background."

If a reference leaks its objects into the scene, split the work: combine scene and product first, relight in a second edit.

## Transparent background

Set `background: transparent` and write "isolated on a transparent background, no backdrop, no floor shadow, no painted checkerboard". Fine translucent edges such as fringe or smoke are its weak spot: prefer Seedream.

## Weak and strong

Weak: "Make the backpack look nicer, maybe burgundy."

Strong: "Change only the shell of the backpack from orange nylon to burgundy corduroy (#6B1F2E). Keep its shape, zips, stitching, folds and printed logo, the backdrop, the studio light and the framing. Allow only the sheen of the fabric to adapt."

## When it goes wrong

- One property missed: fix the shortest clause about it and run again from the same source.
- A flat, painted colour: ask to preserve the original light-to-dark gradient.
- Second edit undoes the first: name the first result in the keep list ("keep the brushed finish").
