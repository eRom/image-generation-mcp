# Nano Banana 3

`google/gemini-nano-banana-3`. The all-rounder. It reasons about the scene before drawing, so it follows spatial instructions, counts, reflections and exact colours better than most.

## Structure

A narrative scene in full sentences, not a list of keywords:

**subject + action + place + composition + style and light**

For realism, write a photographer's brief: camera or film format, lens, film stock, light source, one imperfect texture, then a short avoid list ("Avoid: airbrushed skin, HDR, CGI sheen, stock-photo posing").

## What it responds to

- **HEX colours**: "warm terracotta bouclé (#C86D49)". Far more reliable than "brand orange".
- **Named fonts or type styles**, for common fonts. Proprietary ones fall back to a lookalike.
- **Named light sources**: "lit only by the amber lamp, no ceiling lights" prevents phantom light.
- **Surface physics** for packaging: how the label curves, creases, sits under droplets.
- **Positive framing**: "empty cobblestone street", not "no cars".

## Text

Quote each string with its role: headline "...", date line "...". Good on titles and short blocks. For long exact copy, use GPT Sunburst.

## Transparent background

Set `background: transparent` and also write "isolated on a transparent background". Do not mention a floor, plinth or backdrop: it competes with transparency. Choose the shadow explicitly: "no cast shadow", or "soft semi-transparent contact shadow". For stickers, ask for "a thick even white die-cut contour, generous margin on all sides". Name the holes: "keep the space inside the handle transparent".

## Edit

**change + target + material or colour + keep clause**

> Reupholster the cobalt sofa in warm terracotta bouclé (#C86D49). Keep the lamp, floor, daylight and camera angle identical. Change nothing else.

- Point at one element, by position ("the pendant lamp on the left") or by image number ("image 2").
- References are "image 1", "image 2". Give each a role and say what not to copy.
- Branch variants from the best master in one or two hops: quality softens along long chains.
- Upscale last: pass the approved image as the only reference, same ratio, higher resolution, and ask for no change.

## Weak and strong

Weak: "A beautiful coffee cup, professional photo, high quality."

Strong: "A matte ceramic espresso cup with a thin gold rim, steam rising from fresh crema, resting on a travertine counter in morning window light. Low angle, cup in the left third, clean empty space on the right for copy. Medium-format film, 105mm lens, natural grain. No text, no logos."

## When it goes wrong

- Untouched areas moved: add or lengthen the keep clause.
- Plastic people: describe skin concretely (fine lines, pores, freckles) and how the scene's light falls on it.
- Unwanted logos or text: "no logos, no extra text", and remove any word you do not want drawn.
