# GPT Image 2.6 Sunburst

`openai/gpt-image-2.6-sunburst`. The precise one: dense layouts, long text, strict constraints. Slow and among the most expensive, so arrive with a finished brief. The same guide applies to [Flare](openai-gpt-image-2.6-flare.md).

## Structure

Write a spec for a deliverable, not a description of a picture. For anything complex, use labelled sections:

> Deliverable: ...
> Scene or layout: ...
> Exact text: ...
> Style: ...
> Constraints: ...

Name the artefact and its audience first ("a pitch-deck slide", "a classroom handout for high school students", "a shipped mobile app screen"): it sets the visual conventions.

## What it responds to

- **Hierarchy spelled out**: what is read first, second, third, and where each block sits.
- **Real content**: give every label and number. Anything left open may be filled with invented copy.
- **Strict exclusions**: it obeys them well. "No gradients, no clip art, no drop shadows, no extra text."
- **Body and action**: "full body visible, feet included", "looking down at the open book".
- **The word "photorealistic" or "real photograph"** when that is the goal, with film grain, worn materials, "honest and unposed", "no heavy retouching".

For UI, describe a product that already ships. Concept-art language gives concept art.

## Text

> Text (exact, verbatim, no extra characters): "Fresh and clean"
> Typography: bold sans-serif, high contrast, centred. The text appears once.

Spell rare names letter by letter. For small print, raise `quality` to `high`: `quality` buys fine detail, not a better idea. Set it yourself: `auto` leaves the cost open.

## Transparent background

Set `background: transparent` and write "fully transparent background, clean alpha edges, no halo, no checkerboard, no backdrop". Repeat it at every following edit.

## Edit

> Change only the lamp to brushed brass. Keep identity, geometry, layout, lighting, camera angle, saturation and labels unchanged. Do not add anything.

- References are "image 1", "image 2": number each one and give its purpose.
- To translate a visual: "Translate the text to Spanish. Do not change any other aspect of the image."
- For a sketch: "Preserve the exact layout, proportions and perspective. Do not add new elements or text."
- If it drifts across turns, repeat the critical constraints in full. "Same as before" is not enough.

## Weak and strong

Weak: "An infographic about how coffee is made, modern and clean."

Strong:

> Deliverable: a portrait infographic for the wall of a coffee shop, read from two metres away.
> Layout: title at the top, then four numbered steps stacked vertically, one line drawing on the left of each, its label on the right. Wide margins.
> Exact text: title "From cherry to cup"; steps "1 Pick", "2 Wash", "3 Roast", "4 Brew". No other text.
> Style: two-colour screen print, deep green on cream paper, even line weight, sturdy grotesque type.
> Constraints: no gradients, no photos, no decorative beans.

## When it goes wrong

- Unwanted filler copy: list all the text, then "no other text".
- Layout right but small print soft: same prompt, higher `quality`.
- Layout wrong: rewrite the layout section. Higher `quality` will not fix it.
