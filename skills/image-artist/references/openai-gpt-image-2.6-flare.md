# GPT Image 2.6 Flare

`openai/gpt-image-2.6-flare`. Sunburst's fast sibling: about four times quicker, same settings, same way of reading a prompt.

**The prompting guide is [openai-gpt-image-2.6-sunburst.md](openai-gpt-image-2.6-sunburst.md). Read it now**: everything in it applies here. This page only covers the differences.

## When to prefer Flare

- Exploring a layout or several concepts before committing.
- A simple edit: remove an object, change a setting, place a product.
- A short text on an image, or a UI preview.

## When to move to Sunburst

- Very dense composition, or a lot of small text.
- Four references or more to respect at once.
- A long chain of edits: small details erode faster on Flare.

## Working in two stages

1. Explore on Flare with `quality` at `low` or `medium`. Faster does not mean cheaper: at equal quality both models cost about the same, so `quality` is what controls the bill.
2. Once the layout is approved, send the same prompt to Sunburst for the final version. It will be a new image, not a sharper copy. To keep the approved composition, pass the Flare image as image 1 and ask to preserve its layout exactly.
