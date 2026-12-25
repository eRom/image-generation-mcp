# Seedream 5.5

`bytedance-seed/seedream-5-5`. True transparency down to semi-transparent parts, stable edits over many rounds, small text in many scripts.

## Structure

State the job first: the first words shape everything else.

1. **Image type**: product photo, poster, sticker, headshot, storyboard frame, local edit
2. **Subject**: material, age, colour, and one or two details that must survive edits
3. **Scene and light**: a real place, a light source, its direction, the time of day
4. **Camera**: lens, height, distance, depth of field
5. **Text**: quoted, with position, size, weight, reading order
6. **Keep or change**, for edits

Short sentences, each naming something visible. Stay well under 600 words: beyond that it drops elements.

Avoid mood words such as "dreamy" or "premium". Replace "perfect skin" with "visible pores, soft shadow, no gloss".

## Transparent background

Its best trick: the alpha channel is generated, so glass, wings and veils stay see-through. Set `background: transparent` and write "transparent background, PNG with alpha channel, no drop shadow". A "transparent look" without the setting exports a white box.

> A die-cut sticker of a glass koi fish, translucent film fins, thin white keyline, transparent background, PNG with alpha channel, no drop shadow, centred.

Render thin outlines in 2K. Check the result on a dark and a light background.

## Text

Quote every line, then give the grid and the ranks: "title in heavy serif at the top, subtitle beneath, six captions under the photos, two-column grid". Use 2K. Long paragraphs in tiny type still fail: shorten the copy.

## Edit

Change and keep go in separate sentences, in every round:

> Change the mug to matte black ceramic. Keep the steam, the table grain and the window light.

- References are "reference 1", "reference 2", one role each: "Reference 1 provides the face and hair. Reference 2 provides the jacket."
- Each reference adds to the cost. Send only the useful ones.
- For a recurring character, choose three fixed anchors (a mole, a hairline, one accessory) and repeat them in every prompt, with the same light.

## Weak and strong

Weak: "A woman in a kitchen, nice light, realistic."

Strong: "Editorial photo of a woman in her early thirties at a kitchen counter, sleeves rolled up, hands resting on a wooden board. Warm window light from the left, soft shadow on the wall. 50mm lens at waist height, shallow depth of field. Visible skin texture, no gloss, muted linen shirt."

## When it goes wrong

- Everything changed, not just the target: the keep list was missing.
- Straight lines bend after moving furniture: name window frame, skirting and table edges in the keep list.
- Too many objects to count, or one to remove among lookalikes: use Nano Banana or MAI.
